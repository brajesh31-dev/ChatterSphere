import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const repository = process.env.GITHUB_REPOSITORY;
if (!repository || !/^[\w.-]+\/[\w.-]+$/.test(repository)) throw new Error("Repository is required");
const get = (endpoint) => JSON.parse(execFileSync("gh", ["api", endpoint], { encoding: "utf8" }));
const repo = get("repos/" + repository);
const branch = get("repos/" + repository + "/branches/main").commit.sha;
const history = get("repos/" + repository + "/commits?sha=" + branch + "&per_page=100");
const latestSource = history.find(({ commit }) =>
  commit.message !== "docs: refresh verified repository status" ||
  commit.author.name !== "github-actions[bot]");
if (!latestSource) throw new Error("No source commit found in recent history");
const source = latestSource.sha;
const release = get("repos/" + repository + "/releases?per_page=10").find((item) => !item.draft);

function workflow(name, ref) {
  const params = new URLSearchParams({ head_sha: ref, per_page: "1" });
  const run = get("repos/" + repository + "/actions/workflows/" + name + "/runs?" + params).workflow_runs[0];
  return run ? "[" + (run.conclusion || run.status) + "](" + run.html_url + ")" : "No recorded run";
}

const ci = workflow("ci.yml", source);
const pages = workflow("deploy-pages.yml", source);
const releaseRef = release && get("repos/" + repository + "/commits/" + encodeURIComponent(release.tag_name)).sha;
const cdn = releaseRef ? workflow("cdn-check.yml", releaseRef) : "No published release";
const lines = [
  "| Check | Recorded status |",
  "| --- | --- |",
  "| Reviewed source commit | `" + source.slice(0, 12) + "` |",
  "| Stars / forks | " + repo.stargazers_count + " / " + repo.forks_count + " |",
  "| Frontend build, backend integration, dependency audits and generated documentation site | " + ci + " |",
  "| Pages | " + pages + " |",
  "| Release | " + (release ? "[" + release.tag_name + "](" + release.html_url + ")" : "No published release") + " |",
  "| CDN | " + cdn + " |",
];
const path = "README.md";
const original = readFileSync(path, "utf8");
const start = "<!-- CHATTERSPHERE_STATUS_START -->";
const end = "<!-- CHATTERSPHERE_STATUS_END -->";
const startAt = original.indexOf(start);
const endAt = original.indexOf(end);
if (startAt < 0 || endAt < startAt) throw new Error("Expected README status markers");
const updated = original.slice(0, startAt + start.length) + "\n" + lines.join("\n") + "\n" + original.slice(endAt);
if (updated !== original) writeFileSync(path, updated);
