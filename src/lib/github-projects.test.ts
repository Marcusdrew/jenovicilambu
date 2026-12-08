import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeGithubProjects, projectCounts, type GithubRepository } from "./github-projects";

const repo = (name: string, overrides: Partial<GithubRepository> = {}): GithubRepository => ({
  name, full_name: `Marcusdrew/${name}`, html_url: `https://github.com/Marcusdrew/${name}`,
  description: null, homepage: null, language: "TypeScript", created_at: "2026-10-21T00:00:00Z", private: false, fork: false, ...overrides,
});

test("excludes the portfolio itself", () => {
  assert.deepEqual(mergeGithubProjects([repo("jenovicilambu"), repo("Mon-Portfolio")]), []);
});
test("includes a newly added repository", () => {
  assert.equal(mergeGithubProjects([repo("Kbsl-Events")])[0]?.github, "https://github.com/Marcusdrew/Kbsl-Events");
});
test("updates the actual website from GitHub without changing existing detail URLs", () => {
  const project = mergeGithubProjects([repo("chessmasterdrc", { homepage: "https://chessmasterdrc.vercel.app/" })])[0];
  assert.equal(project?.demo, "https://chessmasterdrc.vercel.app/");
  assert.equal(project?.slug, "chessmasterdrc");
  assert.match(project?.cover ?? "", /chessmasterdrc.vercel.app/);
});
test("removing a GitHub website removes the obsolete demo", () => {
  assert.equal(mergeGithubProjects([repo("DrewMovie")])[0]?.demo, undefined);
});
test("updates descriptions from GitHub", () => {
  assert.equal(mergeGithubProjects([repo("DrewMovie", { description: "Nouvelle description" })])[0]?.description, "Nouvelle description");
});
test("never shows the confidential shiku audience prototype", () => {
  const projects = mergeGithubProjects([repo("shiku-audience-prototype"), repo("Kbsl-Events")]);
  assert.equal(projects.some((project) => project.github.toLowerCase().includes("shiku")), false);
  assert.deepEqual(projects.map((project) => project.github), ["https://github.com/Marcusdrew/Kbsl-Events"]);
});
test("counts the displayed projects and their current demo links", () => {
  const projects = mergeGithubProjects([repo("Kbsl-Events", { homepage: "https://kbsl-events.vercel.app" }), repo("museum-drc"), repo("jenovicilambu")]);
  assert.deepEqual(projectCounts(projects), { total: 2, demos: 1 });
});
test("does not expose private repositories or forks", () => {
  assert.deepEqual(mergeGithubProjects([repo("secret", { private: true }), repo("fork", { fork: true })]), []);
});