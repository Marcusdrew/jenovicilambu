import { z } from "zod";
import { GITHUB_SYNC_INTERVAL, mergeGithubProjects } from "./github-projects";
import snapshot from "@/data/github-repositories.json";
import type { Project } from "@/data/portfolio";

const repositorySchema = z.object({
  name: z.string(), full_name: z.string(), html_url: z.string().url(),
  description: z.string().nullable(), homepage: z.string().nullable(),
  language: z.string().nullable(), created_at: z.string(),
  private: z.boolean(), fork: z.boolean(), topics: z.array(z.string()).optional(),
});

let cached: { projects: Project[]; expires: number } | undefined;
let pending: Promise<Project[]> | undefined;

export async function readGithubProjects(apiKey: string | undefined, connectionKey: string | undefined): Promise<Project[]> {
  if (cached && cached.expires > Date.now()) return cached.projects;
  if (pending) return pending;
  pending = (async () => {
    try {
      if (!apiKey || !connectionKey) throw new Error("GitHub connection is not configured");
      const repositories: z.infer<typeof repositorySchema>[] = [];
      for (let page = 1; ; page++) {
        const response = await fetch(`https://connector-gateway.lovable.dev/github/users/Marcusdrew/repos?type=owner&sort=updated&per_page=100&page=${page}`, {
          headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${apiKey}`, "X-Connection-Api-Key": connectionKey },
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) {
          const body = await response.text();
          console.error(`GitHub sync failed [${response.status}]: ${body}`);
          throw new Error(`GitHub sync failed [${response.status}]: ${body}`);
        }
        const batch = z.array(repositorySchema).parse(await response.json());
        repositories.push(...batch);
        if (batch.length < 100) break;
      }
      const projects = mergeGithubProjects(repositories);
      cached = { projects, expires: Date.now() + GITHUB_SYNC_INTERVAL };
      return projects;
    } catch (error) {
      console.error("GitHub sync unavailable; keeping the last project list", error);
      const projects = cached?.projects ?? mergeGithubProjects(snapshot);
      cached = { projects, expires: Date.now() + 60_000 };
      return projects;
    }
  })();
  try { return await pending; } finally { pending = undefined; }
}