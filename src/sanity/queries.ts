import { client } from "./client";
import type { About, Project, ProjectSummary, SiteSettings } from "./types";

const IMAGE = `{..., asset->{_id, url, metadata{dimensions, lqip}}}`;

const SUMMARY = `title, "slug": slug.current, role, description, cover${IMAGE}, "coverVideoUrl": coverVideo.asset->url`;

export const getProjects = () =>
  client.fetch<ProjectSummary[]>(`*[_type == "project" && defined(slug.current)] | order(order asc) {${SUMMARY}}`);

export const getProject = (slug: string) =>
  client.fetch<Project | null>(
    `*[_type == "project" && slug.current == $slug][0]{
      ${SUMMARY},
      seoDescription,
      blocks[]{
        ...,
        _type == "imageBlock" => { image${IMAGE} },
        _type == "loopVideoBlock" => { "videoUrl": video.asset->url }
      }
    }`,
    { slug },
  );

export const getSiteSettings = () =>
  client.fetch<SiteSettings>(`*[_id == "siteSettings"][0]{name, tagline, seoDescription, links}`);

export const getAbout = () =>
  client.fetch<About>(
    `*[_id == "about"][0]{
      intro, contact, seoDescription,
      avatar${IMAGE},
      clients[]{_key, name, height, logo${IMAGE}},
      awards[]{_key, title, url, logoWidth, logo${IMAGE}}
    }`,
  );
