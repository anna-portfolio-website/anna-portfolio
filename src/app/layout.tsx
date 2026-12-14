import type { Metadata } from "next";
import './globals.css'
import HeadBar from '../components/headbar.jsx'
import Socials from '@/components/socials'

import { DataProvider } from '@/context/dataProvider';
import { getAbout, getMenuProjects, getProjects, getSiteSettings } from '@/sanity/queries';
import { pageMetadata } from '@/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const [settings, about] = await Promise.all([getSiteSettings(), getAbout()]);
  const name = settings?.name ?? "Anna Pazyuk";
  return pageMetadata({ title: name, description: settings?.seoDescription, path: "/", image: about?.avatar, siteName: name });
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [menuProjects, allProjects, settings] = await Promise.all([getMenuProjects(), getProjects(), getSiteSettings()]);

  return (
    <html lang="en" className='bg-black h-full'>
      <head>
        <link rel="preload" href="/fonts/SuisseScreen-Regular-WebTrial.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/SuisseScreen-Bold-WebTrial.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="flex max-w-screen-2xl relative mx-auto h-full bg-neutral-950 text-white overflow-hidden">
        <DataProvider projects={menuProjects} allProjects={allProjects}>
          <HeadBar name={settings?.name ?? "Anna Pazyuk"} tagline={settings?.tagline ?? ""} />
          <Socials links={settings?.links ?? []} />
          {children}
        </DataProvider>
      </body>
    </html>
  )
}
