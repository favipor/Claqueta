import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const AI_BOTS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "CCBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "Bytespider",
  "PerplexityBot", "Amazonbot", "meta-externalagent", "FacebookBot", "Google-Extended", "Applebot-Extended",
  "cohere-ai", "Diffbot", "ImagesiftBot", "Omgilibot", "Timpibot", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "PetalBot",
];

// Qué puede indexar Google: lo público sí; lo personal (ajustes, mensajes, admin...) no
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/ajustes", "/mensajes", "/notificaciones", "/mi-lista", "/importar", "/bienvenida", "/api/", "/auth/", "/buscar"],
      },
      // Rastreadores de IA y de SEO: recorren miles de fichas (gasto de servidor) sin traer visitas
      { userAgent: AI_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
