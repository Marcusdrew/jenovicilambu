import { createServerFn } from "@tanstack/react-start";

// Public, read-only, fixed account; no caller-selected repositories or private data.
export const getGithubProjects = createServerFn({ method: "GET" }).handler(async () => {
  const { readGithubProjects } = await import("./github-projects.server");
  return readGithubProjects(process.env["LOVABLE_API_KEY"], process.env["GITHUB_API_KEY"]);
});