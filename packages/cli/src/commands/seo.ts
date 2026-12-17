import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot } from "../utils/project.js";

const SEO_COMPONENT = `import { useEffect } from "react";

interface SeoHeadProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: "summary" | "summary_large_image";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

export function SeoHead({
  title,
  description,
  canonical,
  ogImage,
  ogType = "website",
  twitterCard = "summary_large_image",
  noindex = false,
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    if (title) document.title = title;

    const setMeta = (name: string, content: string, attr = "name") => {
      let el = document.querySelector(\`meta[\${attr}="\${name}"]\`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    if (description) {
      setMeta("description", description);
      setMeta("og:description", description, "property");
    }
    if (title) {
      setMeta("og:title", title, "property");
      setMeta("twitter:title", title);
    }
    if (ogImage) {
      setMeta("og:image", ogImage, "property");
      setMeta("twitter:image", ogImage);
    }
    if (ogType) setMeta("og:type", ogType, "property");
    if (twitterCard) setMeta("twitter:card", twitterCard);
    if (canonical) {
      setMeta("og:url", canonical, "property");
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = canonical;
    }
    if (noindex) setMeta("robots", "noindex,nofollow");

    // JSON-LD structured data
    if (jsonLd) {
      const id = "seo-jsonld";
      let script = document.getElementById(id) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = id;
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify({ "@context": "https://schema.org", ...jsonLd });
    }
  }, [title, description, canonical, ogImage, ogType, twitterCard, noindex, jsonLd]);

  return null;
}
`;

const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/

Sitemap: SITE_URL/sitemap.xml
`;

const SITEMAP_GENERATOR = `export interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

export function generateSitemap(baseUrl: string, entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) => \`  <url>
    <loc>\${baseUrl}\${e.url}</loc>\${e.lastmod ? \`\\n    <lastmod>\${e.lastmod}</lastmod>\` : ""}\${e.changefreq ? \`\\n    <changefreq>\${e.changefreq}</changefreq>\` : ""}\${e.priority !== undefined ? \`\\n    <priority>\${e.priority}</priority>\` : ""}
  </url>\`
    )
    .join("\\n");

  return \`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
\${urls}
</urlset>\`;
}

// Default pages to include
export const defaultPages: SitemapEntry[] = [
  { url: "/", changefreq: "daily", priority: 1.0 },
  { url: "/about", changefreq: "monthly", priority: 0.8 },
  { url: "/contact", changefreq: "monthly", priority: 0.5 },
  { url: "/blog", changefreq: "daily", priority: 0.9 },
  { url: "/pricing", changefreq: "weekly", priority: 0.9 },
];
`;

export function registerSeoCommand(program: Command) {
  program
    .command("seo:init")
    .description("Add SEO tooling: SeoHead component, sitemap generator, robots.txt, Open Graph")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found.");
        process.exitCode = 1;
        return;
      }

      const componentPath = path.join(webDir, "src", "components", "SeoHead.tsx");
      if (await fs.pathExists(componentPath)) {
        log.warn("SEO already initialized (SeoHead.tsx exists).");
        return;
      }

      await fs.ensureDir(path.dirname(componentPath));
      await fs.writeFile(componentPath, SEO_COMPONENT, "utf8");
      log.success("Created apps/web/src/components/SeoHead.tsx");

      const sitemapPath = path.join(webDir, "src", "lib", "sitemap.ts");
      await fs.ensureDir(path.dirname(sitemapPath));
      await fs.writeFile(sitemapPath, SITEMAP_GENERATOR, "utf8");
      log.success("Created apps/web/src/lib/sitemap.ts");

      const publicDir = path.join(webDir, "public");
      await fs.ensureDir(publicDir);

      const robotsPath = path.join(publicDir, "robots.txt");
      if (!(await fs.pathExists(robotsPath))) {
        const siteUrl = process.env.SITE_URL ?? "https://yourdomain.com";
        await fs.writeFile(robotsPath, ROBOTS_TXT.replace("SITE_URL", siteUrl), "utf8");
        log.success("Created apps/web/public/robots.txt");
      }

      log.title("SEO initialized!");
      console.log("  Component: apps/web/src/components/SeoHead.tsx");
      console.log("  Sitemap:   apps/web/src/lib/sitemap.ts");
      console.log("  Robots:    apps/web/public/robots.txt");
      console.log("");
      console.log("  Usage:");
      console.log('    import { SeoHead } from "../components/SeoHead";');
      console.log("    <SeoHead");
      console.log('      title="My Page | MySaaS"');
      console.log('      description="A great page"');
      console.log('      ogImage="/og-image.png"');
      console.log('      jsonLd={{ "@type": "WebSite", name: "MySaaS" }}');
      console.log("    />");
    });
}
