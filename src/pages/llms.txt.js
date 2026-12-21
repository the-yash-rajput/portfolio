/** /llms.txt: the whole profile as plain text, for the "Chat with my resume" button and any LLM. */
import {achievements, education, experience, focus, hero, impact, openSource, person, socials, stack} from "../data/profile.js";
import {packages, prs} from "../data/prs.js";

const list = items => items.map(i => `- ${i}`).join("\n");

const text = [
  `# ${person.name}`,
  `> ${person.role}, ${person.location}. ${hero.lede}`,
  hero.status,

  "## Links",
  list(socials.map(s => `${s.label}: ${s.url.replace("mailto:", "")}`).concat(`Resume (PDF): ${person.resume}`)),

  "## Current work",
  ...focus.cards.map(c => `### ${c.title}\n${c.body}\nStack: ${c.stack.join(", ")}`),

  "## Measured outcomes",
  list(impact.rows.map(r => `${r.value} ${r.unit}: ${r.what} (${r.where})`)),

  "## Experience",
  ...experience.jobs.flatMap(job =>
    job.roles.map(r => `### ${r.role}, ${job.org} (${r.period ?? job.period})\n${r.summary}\n${list(r.bullets)}`)
  ),

  "## Skills",
  list(stack.groups.map(g => `${g.name}: ${g.items.join(", ")}`)),

  "## Open source",
  openSource.lede,
  "Merged pull requests:",
  list(prs.map(p => `${p.title} (${p.repo}): ${p.url}`)),
  packages.length ? `npm packages:\n${list(packages.map(p => `${p.name}: ${p.description} ${p.url}`))}` : "",

  "## Awards",
  list(achievements.cards.map(c => `${c.title}: ${c.datum} ${c.unit}. ${c.body}`)),

  "## Education",
  list(education.schools.map(s => `${s.degree}, ${s.name} (${s.period})`))
]
  .filter(Boolean)
  .join("\n\n");

export const GET = () => new Response(text + "\n", {headers: {"Content-Type": "text/plain; charset=utf-8"}});
