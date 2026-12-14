/**
 * One-off migration (already run 2026-12-14; media was then removed from /public — see commit 88c9743
 * for the originals). Reads the hand-written Next.js pages (src/app/projects/*, src/app/about)
 * and imports them into Sanity as documents, uploading every image/video from /public.
 *
 *   node migrations/import-from-pages.mjs --dry      # parse only, writes migrations/out/plan.json
 *   SANITY_AUTH_TOKEN=... node migrations/import-from-pages.mjs
 *
 * Re-runnable: documents use fixed _ids (createOrReplace) and Sanity dedupes assets by hash.
 */
import { createClient } from "@sanity/client";
import { createReadStream, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const PUBLIC = join(ROOT, "public");
const DRY = process.argv.includes("--dry");

// Project list (was hardcoded in src/context/dataProvider.jsx) — order = menu order.
const PROJECTS = [
  { id: "a4_award", title: "A4 Award", role: "Graphic Design", description: "Branding for short-film award" },
  { id: "builders", title: "Builders on the Block", role: "Art Direction", description: "Branding for a crypro online magazine" },
  { id: "gembox", title: "Gembox", role: "Graphic Design", description: "Branding for an online accessories store" },
  { id: "gravity_mall", title: "Gravity Mall", role: "Graphic Design", description: "Branding for a shopping mall" },
  { id: "n_NEW", title: "New Wallet", role: "Graphic Design", description: "Branding for local accessories brand" },
  { id: "sasha_kim", title: "Sasha Kim", role: "Graphic Design", description: "Branding for a luxury dress brand" },
  { id: "workaholic", title: "Workaholic", role: "Graphic Design", description: "Cold brew coffee packaging" },
  { id: "unlimint", title: "Unlimint", role: "Graphic Design", description: "Brand platform for global fintech company" },
];
const VIDEO_COVERS = new Set(["unlimint", "a4_award"]);

// ---------- helpers ----------
let keyCounter = 0;
const key = (prefix = "k") => `${prefix}${(++keyCounter).toString(36).padStart(6, "0")}`;

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\{["'`]\s*["'`]\}/g, " ") // {' '} / {" "}
    .replace(/\{\s*(["'])(.*?)\1\s*\}/g, "$2"); // {"text"}

const aspectOf = (cls) => {
  const m = cls.match(/aspect-\[([\d.]+)\]/);
  if (m) return Number(m[1]);
  if (/aspect-video/.test(cls)) return 16 / 9;
  if (/aspect-square/.test(cls)) return 1;
  return undefined;
};

/**
 * Convert inline JSX/HTML (inside <p>, <li>, <h3>) to Portable Text spans + link markDefs.
 * Handles <b>/<strong>, <a href>/<Link href>, <br/>. JSX whitespace rules: newlines+indent collapse.
 */
function inlineToSpans(html, extraMarks = []) {
  const children = [];
  const markDefs = [];
  const tokens = html.split(/(<\/?(?:b|strong|a|Link)\b[^>]*>|<br\s*\/?>)/);
  const stack = [...extraMarks];
  for (const tok of tokens) {
    if (!tok) continue;
    let m;
    if (/^<br/.test(tok)) {
      children.push({ _type: "span", _key: key("s"), text: "\n", marks: [...stack] });
    } else if ((m = tok.match(/^<(b|strong)\b/))) stack.push("strong");
    else if (/^<\/(b|strong)>/.test(tok)) stack.splice(stack.lastIndexOf("strong"), 1);
    else if ((m = tok.match(/^<(a|Link)\b[^>]*href=["']([^"']+)["']/))) {
      const k = key("l");
      markDefs.push({ _type: "link", _key: k, href: m[2] });
      stack.push(k);
    } else if (/^<\/(a|Link)>/.test(tok)) stack.pop();
    else {
      // JSX: whitespace containing a newline is removed entirely; other runs collapse to one space.
      const text = decode(tok.replace(/\s*\n\s*/g, (w, off, all) => (off === 0 || off + w.length === all.length ? "" : " ")).replace(/[ \t]+/g, " "));
      if (text) children.push({ _type: "span", _key: key("s"), text, marks: [...stack] });
    }
  }
  // merge "\n" spans into neighbours and trim spaces around line breaks
  const merged = [];
  for (const c of children) {
    const prev = merged[merged.length - 1];
    if (prev && prev.marks.join() === c.marks.join()) prev.text += c.text;
    else merged.push({ ...c });
  }
  for (const c of merged) c.text = c.text.replace(/ *\n */g, "\n");
  if (merged.length) {
    merged[0].text = merged[0].text.replace(/^\s+/, "");
    merged[merged.length - 1].text = merged[merged.length - 1].text.replace(/\s+$/, "");
  }
  return { children: merged.filter((c) => c.text.length), markDefs };
}

const block = (style, html, extra = {}) => {
  const { children, markDefs } = inlineToSpans(html, extra.marks);
  const b = { _type: "block", _key: key("b"), style, markDefs, children };
  if (extra.listItem) Object.assign(b, { listItem: extra.listItem, level: 1 });
  return b;
};

/** <p> may start with <span className='text-xl ...'>Heading</span><br/> — split that into its own block. */
function paragraphBlocks(inner) {
  const out = [];
  let rest = inner;
  const re = /<span className=['"]([^'"]*text-xl[^'"]*)['"]>([\s\S]*?)<\/span>\s*(<br\s*\/?>)?/;
  let m;
  while ((m = rest.match(re))) {
    const before = rest.slice(0, m.index);
    if (before.trim()) out.push(block("normal", before));
    out.push(block("large", m[2], { marks: /font-bold/.test(m[1]) ? ["strong"] : [] }));
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest.trim()) out.push(block("normal", rest));
  return out;
}

// ---------- page parsing ----------
const ELEMENT_RE = new RegExp(
  [
    // media wrapper: <div className="... aspect-[x] ..."> <DynamicImage|LoopVideo|DynamicVideo .../> </div>
    String.raw`<div className=["']([^"']*aspect[^"']*)["']>\s*(<(?:DynamicImage|LoopVideo|DynamicVideo)\b[\s\S]*?\/>)\s*<\/div>`,
    String.raw`<p\b[^>]*>([\s\S]*?)<\/p>`,
    String.raw`<h3\b[^>]*>([\s\S]*?)<\/h3>`,
    String.raw`<ul\b[^>]*>([\s\S]*?)<\/ul>`,
  ].join("|"),
  "g",
);

const attr = (tag, name) => tag.match(new RegExp(`${name}=["']([^"']*)["']`))?.[1];

function parseProjectPage(file) {
  const src = readFileSync(file, "utf8");
  const body = src.slice(src.indexOf("return ("));
  const blocks = [];
  let textRun = null; // consecutive text elements → one textBlock
  const pushText = (pt) => {
    if (!textRun) {
      textRun = { _type: "textBlock", _key: key("t"), body: [] };
      blocks.push(textRun);
    }
    textRun.body.push(...pt);
  };
  for (const m of body.matchAll(ELEMENT_RE)) {
    const [, wrapperCls, media, pInner, h3Inner, ulInner] = m;
    if (media) {
      textRun = null;
      const aspectRatio = aspectOf(wrapperCls);
      if (media.startsWith("<DynamicImage")) {
        blocks.push({ _type: "imageBlock", _key: key("i"), localImage: attr(media, "src"), alt: decode(attr(media, "alt") ?? "") });
      } else if (media.startsWith("<LoopVideo")) {
        blocks.push({ _type: "loopVideoBlock", _key: key("v"), localFile: attr(media, "src"), alt: decode(attr(media, "label") ?? ""), aspectRatio });
      } else {
        blocks.push({ _type: "vimeoBlock", _key: key("m"), url: attr(media, "url"), aspectRatio: aspectRatio ?? 16 / 9 });
      }
    } else if (pInner !== undefined) pushText(paragraphBlocks(pInner));
    else if (h3Inner !== undefined) pushText([block("h3", h3Inner)]);
    else if (ulInner !== undefined) {
      const items = [...ulInner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((li) => block("normal", li[1], { listItem: "bullet" }));
      pushText(items);
    }
  }
  const seo = src.match(/description:\s*['"`](.*?)['"`]/)?.[1];
  return { blocks, seoDescription: seo ? decode(seo) : undefined };
}

function parseAbout() {
  const src = readFileSync(join(ROOT, "src/app/about/page.tsx"), "utf8");
  const introDiv = src.match(/<div className='mb-8 flex flex-col gap-2'>([\s\S]*?)<\/div>/)[1];
  const intro = [...introDiv.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((p) => block("normal", p[1]));
  const heightPx = { "h-6": 24, "h-7": 28, "h-8": 32 };
  const clients = [...src.matchAll(/<img src="([^"]+)" alt="([^"]+)" className='([^']+)'/g)].map((m) => ({
    _type: "client",
    _key: key("c"),
    name: m[2],
    localImage: m[1],
    height: heightPx[m[3].trim()] ?? 32,
  }));
  const widthPx = { "w-4": 16, "w-7": 28 };
  const awards = [...src.matchAll(/<li className='flex[^']*'>\s*<div className='(w-\d)[^']*'>\s*<DynamicImage\s+src="([^"]+)"[\s\S]*?<Link href="([^"]+)"[^>]*>\s*([\s\S]*?)\s*<\/Link>/g)].map((m) => ({
    _type: "award",
    _key: key("a"),
    title: decode(m[4].trim()),
    url: m[3],
    localImage: m[2],
    logoWidth: widthPx[m[1]] ?? 16,
  }));
  const contactP = src.match(/<p>(Wanna work together\?[\s\S]*?)<\/p>/)[1];
  const seo = src.match(/description:\s*['"`](.*?)['"`]/)?.[1];
  return {
    _id: "about",
    _type: "about",
    intro,
    localAvatar: "/avatar.jpg",
    clients,
    awards,
    contact: [block("normal", contactP)],
    seoDescription: seo,
  };
}

// ---------- build plan ----------
const projects = PROJECTS.map((p, i) => {
  const { blocks, seoDescription } = parseProjectPage(join(ROOT, "src/app/projects", p.id, "page.tsx"));
  return {
    _id: `project-${p.id}`,
    _type: "project",
    title: p.title,
    slug: { _type: "slug", current: p.id },
    role: p.role,
    description: p.description,
    seoDescription,
    order: (i + 1) * 10,
    localCover: `/${p.id}/${p.id}_cover.jpg`,
    localCoverVideo: VIDEO_COVERS.has(p.id) ? `/${p.id}/${p.id}_cover.mp4` : undefined,
    blocks,
  };
});

const about = parseAbout();
const siteSettings = {
  _id: "siteSettings",
  _type: "siteSettings",
  name: "Anna Pazyuk",
  tagline: "Brand Designer & Art Director",
  seoDescription: "A brand designer and art-director currently based in Istanbul",
  links: [
    { _type: "socialLink", _key: key("x"), label: "Instagram", url: "https://www.instagram.com/pazyuk_design/" },
    { _type: "socialLink", _key: key("x"), label: "LinkedIn", url: "https://www.linkedin.com/in/anna-pazyuk-4043357a/" },
    { _type: "socialLink", _key: key("x"), label: "Behance", url: "https://www.behance.net/annagurova/" },
    { _type: "socialLink", _key: key("x"), label: "hello@pzk.design", url: "mailto:hello@pzk.design" },
  ],
};

const docs = [...projects, about, siteSettings];

// sanity-check: every referenced local file exists
const localRefs = [];
JSON.stringify(docs, (k, v) => {
  if (/^local/.test(k) && typeof v === "string") localRefs.push(v);
  return v;
});
const missing = localRefs.filter((p) => !existsSync(join(PUBLIC, p)));

mkdirSync(join(ROOT, "studio/migrations/out"), { recursive: true });
writeFileSync(join(ROOT, "studio/migrations/out/plan.json"), JSON.stringify(docs, null, 2));

const count = (t) => projects.reduce((n, p) => n + p.blocks.filter((b) => b._type === t).length, 0);
console.log(
  `projects: ${projects.length} | images: ${count("imageBlock")} | loops: ${count("loopVideoBlock")} | vimeo: ${count("vimeoBlock")} | text: ${count("textBlock")}`,
);
console.log(`about: ${about.intro.length} intro paras, ${about.clients.length} clients, ${about.awards.length} awards`);
console.log(`local files referenced: ${localRefs.length} (${new Set(localRefs).size} unique), missing: ${missing.length}`);
if (missing.length) {
  console.error("Missing files:\n" + missing.join("\n"));
  process.exit(1);
}
if (DRY) process.exit(0);

// ---------- upload ----------
const token = process.env.SANITY_AUTH_TOKEN;
if (!token) throw new Error("Set SANITY_AUTH_TOKEN (Editor token for project 7kppucy7)");
const client = createClient({ projectId: "7kppucy7", dataset: "production", apiVersion: "2025-01-01", token, useCdn: false });

const assetCache = new Map();
async function upload(localPath, kind) {
  if (assetCache.has(localPath)) return assetCache.get(localPath);
  const asset = await client.assets.upload(kind, createReadStream(join(PUBLIC, localPath)), { filename: basename(localPath) });
  const ref = { _type: "reference", _ref: asset._id };
  assetCache.set(localPath, ref);
  process.stdout.write(".");
  return ref;
}
const imageField = async (p) => ({ _type: "image", asset: await upload(p, "image") });
const fileField = async (p) => ({ _type: "file", asset: await upload(p, "file") });

async function resolveAssets(doc) {
  const out = { ...doc };
  if (out.localCover) out.cover = await imageField(out.localCover);
  if (out.localCoverVideo) out.coverVideo = await fileField(out.localCoverVideo);
  if (out.localAvatar) out.avatar = await imageField(out.localAvatar);
  delete out.localCover, delete out.localCoverVideo, delete out.localAvatar;
  for (const field of ["blocks", "clients", "awards"]) {
    if (!out[field]) continue;
    out[field] = [];
    for (const item of doc[field]) {
      const { localImage, localFile, ...rest } = item;
      if (localImage) {
        const img = await imageField(localImage);
        if (item._type === "imageBlock") rest.image = img;
        else rest.logo = img;
      }
      if (localFile) rest.video = await fileField(localFile);
      out[field].push(rest);
    }
  }
  return out;
}

for (const doc of docs) {
  process.stdout.write(`\n${doc._id} `);
  const resolved = await resolveAssets(doc);
  await client.createOrReplace(resolved);
}
console.log(`\nDone. ${assetCache.size} assets, ${docs.length} documents.`);
