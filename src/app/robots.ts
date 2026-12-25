import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const hidden = ["/api/", "/auth/", "/dashboard", "/resume", "/jobs", "/gap", "/roadmap", "/practice", "/compare", "/saved", "/report", "/college", "/profile", "/settings", "/reset-password"];
  return { rules: { userAgent: "*", allow: "/", disallow: hidden }, sitemap: `${siteUrl()}/sitemap.xml` };
}
