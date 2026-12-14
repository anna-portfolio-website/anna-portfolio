import Socials from "@/components/socials";
import { getSiteSettings } from "@/sanity/queries";

/** Scrolling page shell for project pages and About (body itself doesn't scroll). */
export default async function PageLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <main className="flex-1 pb-8 max-w-screen-2xl overflow-y-auto">
      {children}
      <Socials links={settings?.links ?? []} variant="footer" />
    </main>
  );
}
