import { projects as curatedProjects, siteShot, type Project } from "@/data/portfolio";

export const GITHUB_SYNC_INTERVAL = 5 * 60 * 1000;
export type GithubRepository = {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  created_at: string;
  private: boolean;
  fork: boolean;
  topics?: string[];
};

const excludedRepositories = new Set([
  "marcusdrew/jenovicilambu",
  "marcusdrew/mon-portfolio",
  "marcusdrew/shiku-audience-prototype",
]);

export function websiteUrl(value: string | null): string | undefined {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(/^https?:\/\//i.test(value.trim()) ? value.trim() : `https://${value.trim()}`);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return undefined;
    if (!url.hostname.includes(".")) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

export function mergeGithubProjects(repositories: GithubRepository[]): Project[] {
  const curated = new Map(curatedProjects.map((project) => [project.github.toLowerCase(), project]));
  return repositories
    .filter((repo) => !repo.private && !repo.fork && repo.full_name.toLowerCase().startsWith("marcusdrew/") && !excludedRepositories.has(repo.full_name.toLowerCase()))
    .map((repo) => {
      const existing = curated.get(repo.html_url.toLowerCase());
      const demo = websiteUrl(repo.homepage);
      const title = existing?.title ?? repo.name.replace(/[-_]+/g, " ").trim();
      const description = repo.description?.trim() || existing?.description || `Projet ${title}.`;
      return {
        ...existing,
        slug: existing?.slug ?? repo.name.toLowerCase(),
        title,
        description,
        stack: existing?.stack ?? (repo.language ? [repo.language] : []),
        github: repo.html_url,
        demo,
        category: existing?.category ?? "Projet web",
        year: existing?.year ?? repo.created_at.slice(0, 4),
        cover: demo ? siteShot(demo) : `https://opengraph.githubassets.com/1/${repo.full_name}`,
      };
    });
}

export function projectCounts(projects: Project[]) {
  return { total: projects.length, demos: projects.filter((project) => Boolean(project.demo)).length };
}