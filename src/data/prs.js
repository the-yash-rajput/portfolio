/**
 * Every public PR (and issue) to someone else's repo, fetched from GitHub once per build,
 * merged over the hand-kept list in profile.js:
 * - GitHub decides status (so "merged" is never stale) and adds new PRs on its own.
 * - profile.js decides wording: its title and linked issues win, and it keeps
 *   entries GitHub's PR search doesn't return (issue-only discussions).
 * - openSource.hide drops a repo ("owner/name"), a single PR (its URL) or an npm package (its name).
 * If GitHub can't be reached the build still works, from profile.js alone.
 * Set GITHUB_TOKEN to lift the anonymous rate limit (10 searches a minute).
 */
import {openSource, socials} from "./profile.js";

const USER = socials.find(s => s.label === "GitHub").handle;

/** "fix(browser): close expired…" / "[BUG](auth): enforce…" → "Close expired…" */
const tidy = title => {
  const t = title.replace(/^\[[^\]]*\]/, "").replace(/^\s*\w+(\([^)]*\))?!?:\s*/, "").replace(/\.$/, "").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Public PRs or issues (`type`) by USER in other people's repos, as raw search items. */
async function search(type) {
  const q = encodeURIComponent(`author:${USER} type:${type} is:public -user:${USER}`);
  const token = import.meta.env.GITHUB_TOKEN ?? process.env.GITHUB_TOKEN;
  try {
    // ponytail: one page of 100; add paging when the count passes that
    const res = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=100`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "portfolio-build",
        ...(token && {Authorization: `Bearer ${token}`})
      },
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()).items;
  } catch (e) {
    console.warn(`[prs] GitHub ${type} search failed (${e.message}); using profile.js alone`);
    return [];
  }
}

const repoOf = item => item.repository_url.split("/repos/")[1];
const [prItems, issueItems] = await Promise.all([search("pr"), search("issue")]);

const byUrl = new Map(
  prItems.map(i => [
    i.html_url,
    {
      title: tidy(i.title),
      repo: repoOf(i),
      number: String(i.number),
      url: i.html_url,
      status: i.pull_request.merged_at ? "merged" : i.state === "open" ? "open" : "closed",
      date: i.created_at
    }
  ])
);
for (const local of openSource.prs) {
  const live = byUrl.get(local.url);
  byUrl.set(local.url, live ? {...live, ...local, status: live.status} : local);
}

const hidden = new Set(openSource.hide ?? []);
const shown = (repo, url) => !hidden.has(repo) && !hidden.has(url);

// Only merged work is shown; an open PR appears by itself once GitHub says it merged.
export const prs = [...byUrl.values()].filter(pr => pr.status === "merged" && shown(pr.repo, pr.url));

/** Issues raised or fixed: ones USER opened plus ones their merged PRs fix, each counted once. */
export const issues = new Set([
  ...issueItems.filter(i => shown(repoOf(i), i.html_url)).map(i => i.html_url),
  ...prs.flatMap(pr => (pr.issues ?? []).map(i => i.url.split("#")[0]))
]);

/** Packages USER publishes on npm (same handle as GitHub), with last-year downloads. */
async function npmPackages() {
  const get = url => fetch(url, {signal: AbortSignal.timeout(8000)}).then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
  try {
    const {objects} = await get(`https://registry.npmjs.org/-/v1/search?text=maintainer:${USER}&size=50`);
    return await Promise.all(
      objects.map(async ({package: p}) => {
        const [latest, dl] = await Promise.all([
          get(`https://registry.npmjs.org/${p.name}/latest`),
          get(`https://api.npmjs.org/downloads/point/last-year/${p.name}`).catch(() => ({}))
        ]);
        return {
          name: p.name,
          version: p.version,
          description: p.description,
          url: `https://www.npmjs.com/package/${p.name}`,
          downloads: dl.downloads,
          install: latest.bin ? `npm i -g ${p.name}` : `npm i ${p.name}`
        };
      })
    );
  } catch (e) {
    console.warn(`[prs] npm lookup failed (${e.message}); no package cards this build`);
    return [];
  }
}

export const packages = (await npmPackages()).filter(p => !hidden.has(p.name));
