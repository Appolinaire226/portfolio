import { getCollection, type CollectionEntry } from "astro:content";
import { locales, type Locale } from "../i18n/routes";

export type Project = CollectionEntry<"projects">;

const statusOrder = { completed: 0, "in-progress": 1, planned: 2 };
export const statusColor = {
  completed: "text-green-400",
  "in-progress": "text-cyan-400",
  planned: "text-amber-300",
};

export function projectSlug(project: Project) {
  const [locale, slug, ...rest] = project.id.split("/");
  if (!locales.some((lang) => lang === locale) || !slug || rest.length) {
    throw new Error(`Expected a project ID of the form <locale>/<slug>: ${project.id}`);
  }
  return slug;
}

export async function projectsFor(locale: Locale) {
  const entries = await getCollection("projects", (entry) => entry.id.startsWith(locale + "/"));
  return entries.sort((a, b) =>
    statusOrder[a.data.status] - statusOrder[b.data.status] ||
    (a.data.order ?? Infinity) - (b.data.order ?? Infinity) ||
    a.id.localeCompare(b.id)
  );
}

export async function projectPaths() {
  const entries = await getCollection("projects");
  const ids = new Set(entries.map((project) => project.id));
  return entries.map((project) => {
    const slug = projectSlug(project);
    for (const lang of locales) {
      if (!ids.has(`${lang}/${slug}`)) throw new Error(`Missing project translation: ${lang}/${slug}`);
    }
    const locale: Locale = project.id.startsWith("en/") ? "en" : "fr";
    return { params: { locale: locale === "fr" ? undefined : locale, slug }, props: { locale, project } };
  });
}
