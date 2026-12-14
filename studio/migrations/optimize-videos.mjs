/**
 * One-off (run 2026-12-14): shrink heavy MP4 assets and add small menu previews for cover videos.
 *
 *   set -a; . ./.env.local; set +a; node migrations/optimize-videos.mjs [--dry]
 *
 * - Every video over MIN_KB is re-encoded (H.264, at most 1920px wide, CRF 24). If the result is at
 *   least 30% smaller it is uploaded and every document referencing the old asset is repointed.
 * - Every project with a coverVideo but no coverVideoPreview gets a 640px preview.
 * Old assets are left in the media library (unreferenced). Needs ffmpeg on PATH.
 */
import { createClient } from "@sanity/client";
import { execFileSync } from "node:child_process";
import { createReadStream, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const DRY = process.argv.includes("--dry");
const MIN_KB = 900;
const WORK = join(tmpdir(), "anna-video-opt");
mkdirSync(WORK, { recursive: true });

const client = createClient({
  projectId: "7kppucy7",
  dataset: "production",
  apiVersion: "2025-01-01",
  token: process.env.SANITY_AUTH_TOKEN,
  useCdn: false,
  perspective: "raw",
});

const download = async (url, file) => writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
const ffmpeg = (input, output, width, crf) =>
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-i", input,
    "-vf", `scale='min(${width},iw)':-2:flags=lanczos`,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf),
    "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart", output,
  ]);
const upload = (file, filename) =>
  client.assets.upload("file", createReadStream(file), { filename, contentType: "video/mp4" });

/** Repoint every reference to oldId (in published docs and drafts) at newId. */
async function repoint(oldId, newId) {
  const docs = await client.fetch(`*[references($id)]`, { id: oldId });
  const tx = client.transaction();
  for (const doc of docs) {
    const next = JSON.parse(JSON.stringify(doc).replaceAll(`"${oldId}"`, `"${newId}"`));
    tx.createOrReplace(next);
  }
  if (docs.length) await tx.commit();
  return docs.map((d) => d._id);
}

// 1. Shrink heavy videos.
const assets = await client.fetch(
  `*[_type == "sanity.fileAsset" && mimeType == "video/mp4" && size > $min] | order(size desc){_id, url, size, originalFilename}`,
  { min: MIN_KB * 1024 },
);
for (const a of assets) {
  const src = join(WORK, `${a._id}.mp4`);
  const out = join(WORK, `${a._id}.opt.mp4`);
  await download(a.url, src);
  ffmpeg(src, out, 1920, 24);
  const newSize = statSync(out).size;
  const ratio = newSize / a.size;
  const line = `${a.originalFilename}: ${(a.size / 1024) | 0} KB -> ${(newSize / 1024) | 0} KB (${Math.round(ratio * 100)}%)`;
  if (ratio > 0.7) {
    console.log(`${line}, kept original`);
    continue;
  }
  if (DRY) {
    console.log(`${line}, would replace`);
    continue;
  }
  const uploaded = await upload(out, a.originalFilename);
  const ids = await repoint(a._id, uploaded._id);
  console.log(`${line}, replaced in ${ids.join(", ")}`);
}

// 2. Menu previews for cover videos.
const projects = await client.fetch(
  `*[_type == "project" && defined(coverVideo) && !defined(coverVideoPreview)]{_id, "slug": slug.current, "url": coverVideo.asset->url}`,
);
for (const p of projects) {
  const src = join(WORK, `${p.slug}-cover.mp4`);
  const out = join(WORK, `${p.slug}-preview.mp4`);
  await download(p.url, src);
  ffmpeg(src, out, 640, 27);
  const size = (statSync(out).size / 1024) | 0;
  if (DRY) {
    console.log(`${p._id}: preview ${size} KB (dry)`);
    continue;
  }
  const uploaded = await upload(out, `${p.slug}_cover_preview.mp4`);
  await client
    .patch(p._id)
    .set({ coverVideoPreview: { _type: "file", asset: { _type: "reference", _ref: uploaded._id } } })
    .commit();
  console.log(`${p._id}: preview ${size} KB added`);
}
