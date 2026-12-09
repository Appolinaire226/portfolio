import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { skillGroups } from "./data/skills";

const text = z.string().trim().min(1);
const skillIds = new Set(skillGroups.map((group) => group.id));

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: ({ image }) => z.object({
    title: text,
    summary: text.max(200),
    status: z.enum(["completed", "in-progress", "planned"]),
    period: text.optional(),
    context: z.enum(["academic", "personal", "professional"]),
    technologies: z.array(text).min(1),
    skills: z.array(text.refine((id) => skillIds.has(id), "Unknown skill group")),
    featured: z.boolean().default(false),
    order: z.number().optional(),
    repo: z.url().regex(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/).optional(),
    cover: image().optional(),
    evidence: z.array(z.object({
      label: text,
      file: text.regex(/^(?:\/(?!\/)|https:\/\/)/),
    })).optional(),
  }).refine((data) => data.status !== "completed" || Boolean(data.period), {
    path: ["period"],
    message: "Completed projects require a period.",
  }),
});

export const collections = { projects };
