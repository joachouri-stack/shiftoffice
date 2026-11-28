import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /connexion n'est pas bloqué ici : la page porte un noindex, que les
      // robots doivent pouvoir lire (Disallow les en empêcherait).
      disallow: ["/espace", "/compte", "/generer/", "/auth/", "/api/", "/admin"],
    },
    sitemap: "https://shiftoffice.fr/sitemap.xml",
  };
}
