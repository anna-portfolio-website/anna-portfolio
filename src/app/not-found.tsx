import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col justify-center gap-4 px-6 pb-24">
      <p className="text-sm tracking-wide opacity-60">404</p>
      <h2 className="text-2xl sm:text-4xl font-bold">This page doesn’t exist.</h2>
      <p className="text-sm sm:text-base max-w-md">The link may be old or mistyped. The work is all on the home page.</p>
      <Link href="/" className="underline underline-offset-4 w-fit hover:opacity-80">
        Back to projects
      </Link>
    </main>
  );
}
