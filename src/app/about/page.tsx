/* eslint-disable @next/next/no-img-element -- logos are small SVGs straight from Sanity's CDN */
import type { Metadata } from "next";
import RichText from "@/components/richText";
import SanityImage from "@/components/sanityImage";
import { getAbout, getSiteSettings } from "@/sanity/queries";
import { pageMetadata } from "@/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()]);
  const name = settings?.name ?? "Anna Pazyuk";
  return pageMetadata({ title: `${name} | About`, description: about?.seoDescription, path: "/about/", image: about?.avatar, siteName: name });
}

export default async function About() {
  const about = await getAbout();

  return (
    <div className="max-w-screen-xl pt-[5.5rem] sm:pt-24 px-6 text-base grid grid-cols-1 sm:grid-cols-2 gap-6 mb-20">
      <div className="mr-6 max-w-xl">
        <div className="mb-8 flex flex-col gap-2">
          <RichText value={about?.intro} variant="plain" />
        </div>
        <div className="flex flex-wrap gap-6 items-center mb-8">
          {about?.clients?.map((c) =>
            c.logo ? <img key={c._key} src={c.logo.asset.url} alt={c.name} style={{ height: c.height ?? 32 }} /> : null,
          )}
        </div>
        <ul className="flex flex-col gap-1 mb-4">
          {about?.awards?.map((a) => (
            <li key={a._key} className="flex items-center">
              {a.logo && (
                <img src={a.logo.asset.url} alt="" className="mr-2 object-contain" style={{ width: a.logoWidth ?? 16, height: 16 }} />
              )}
              {a.url ? (
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline whitespace-nowrap">
                  {a.title}
                </a>
              ) : (
                <span>{a.title}</span>
              )}
            </li>
          ))}
        </ul>
        <RichText value={about?.contact} variant="plain" />
      </div>
      {about?.avatar && (
        <div className="relative w-full pr-12 aspect-square bg-neutral-900 rounded-sm overflow-hidden order-first sm:order-last">
          <SanityImage image={about.avatar} alt="This is me" fill priority sizes="(max-width: 640px) 100vw, 50vw" />
        </div>
      )}
    </div>
  );
}
