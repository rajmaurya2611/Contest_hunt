import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { STATIC_PAGES } from "../lib/seoPages";

const SITE = "https://contesthunt.in";
// Only brand image currently available (512x512). A dedicated 1200x630 social
// image does not exist yet.
const SOCIAL_IMAGE = `${SITE}/contesthunt.png`;
const SOCIAL_IMAGE_ALT = "ContestHunt logo";

type PageMetaProps = {
  title: string;
  description: string;
  /** Canonical path (lowercase, no trailing slash except "/"). */
  path: string;
  /**
   * noindex pages get `noindex, follow`, NO canonical and NO og:url, and are
   * left out of the sitemap by scripts/prerender.mjs.
   */
  noindex?: boolean;
};

/**
 * Head metadata for one page. Static routes use it through <SEO/> below;
 * dynamic routes (platform and event pages) render it themselves.
 */
export function PageMeta({ title, description, path, noindex = false }: PageMetaProps) {
  const canonical = `${SITE}${path === "/" ? "/" : path}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? (
        <meta name="robots" content="noindex, follow" />
      ) : (
        <link rel="canonical" href={canonical} />
      )}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {!noindex && <meta property="og:url" content={canonical} />}
      <meta property="og:type" content="website" />
      <meta property="og:image" content={SOCIAL_IMAGE} />
      <meta property="og:image:alt" content={SOCIAL_IMAGE_ALT} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={SOCIAL_IMAGE} />
      <meta name="twitter:image:alt" content={SOCIAL_IMAGE_ALT} />
    </Helmet>
  );
}

/** Metadata for the static routes listed in src/lib/seoPages.ts. */
export default function SEO() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = STATIC_PAGES[path];

  if (!page) return null;

  return <PageMeta title={page.title} description={page.description} path={path} noindex={page.noindex} />;
}
