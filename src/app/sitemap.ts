import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/demo", "/privacy", "/signup", "/login"].map((p) => ({ url: `${siteUrl()}${p}` }));
}
