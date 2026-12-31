import { siteType } from "@/app/site-type";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className={`${siteType} page-width grid min-h-dvh place-content-center justify-items-center gap-4 text-center`}>
      <h1 className="text-4xl">This page is not here</h1>
      <p>The link may be old or mistyped.</p>
      <ButtonLink href="/">Go to the home page</ButtonLink>
    </main>
  );
}
