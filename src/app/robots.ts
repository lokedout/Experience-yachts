import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /wholesale is intentionally not listed here; naming it would advertise it.
      disallow: ["/dashboard", "/api", "/login", "/booking", "/offline"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
