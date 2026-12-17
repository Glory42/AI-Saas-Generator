import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: process.env.DOCS_SITE_URL ?? "http://localhost:4321",
  integrations: [
    starlight({
      title: "AI SaaS Generator Docs",
      description:
        "Developer documentation for AI SaaS Generator: architecture, development workflows and the generated OpenAPI contract.",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/Glory42/ai-saas-generator",
        },
      ],
      editLink: {
        baseUrl: "https://github.com/Glory42/ai-saas-generator/edit/master/apps/docs/",
      },
      customCss: ["./src/styles/custom.css"],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Overview", slug: "getting-started/overview" },
            { label: "Installation", slug: "getting-started/installation" },
            { label: "Configuration", slug: "getting-started/configuration" },
          ],
        },
        {
          label: "Architecture",
          items: [
            { label: "System Architecture", slug: "architecture/overview" },
            { label: "Frontend", slug: "architecture/frontend" },
            { label: "Backend", slug: "architecture/backend" },
            { label: "Database", slug: "architecture/database" },
            { label: "Decision Records", items: [{ autogenerate: { directory: "architecture/adr" } }] },
          ],
        },
        {
          label: "Development",
          items: [
            { label: "Workflows", slug: "development/workflows" },
            { label: "Conventions", slug: "development/conventions" },
            { label: "Testing", slug: "development/testing" },
            { label: "Self-hosting", slug: "development/deployment" },
            { label: "Contributing", slug: "development/contributing" },
          ],
        },
        {
          label: "API Reference",
          items: [
            { label: "Overview", slug: "api/overview" },
            { label: "Interactive Reference", slug: "api/reference" },
          ],
        },
      ],
    }),
  ],
});
