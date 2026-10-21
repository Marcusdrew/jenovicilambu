import { queryOptions } from "@tanstack/react-query";
import { getGithubProjects } from "./github-projects.functions";
import { GITHUB_SYNC_INTERVAL } from "./github-projects";

export const githubProjectsQuery = queryOptions({
  queryKey: ["github-projects", "Marcusdrew"],
  queryFn: () => getGithubProjects(),
  staleTime: GITHUB_SYNC_INTERVAL,
  refetchInterval: GITHUB_SYNC_INTERVAL,
  refetchOnWindowFocus: true,
});