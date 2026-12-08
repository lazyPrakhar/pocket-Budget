import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Pocket Budget", short_name: "Pocket Budget",
    description: "A calmer way to track spending, plan budgets, and reach savings goals.",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#101722", theme_color: "#101722", categories: ["finance", "productivity"],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }]
  };
}