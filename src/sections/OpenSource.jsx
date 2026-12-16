import React from "react";
import Section from "../components/Section";
import {openSource} from "../data/profile";
import {useReveal} from "../hooks/useReveal";
import "./OpenSource.css";

const RANK = {merged: 0, open: 1, discussion: 2, closed: 3};
// Array.sort is stable, so data order is kept within each status.
const prs = [...openSource.prs].sort((a, b) => RANK[a.status] - RANK[b.status]);
const count = status => prs.filter(pr => pr.status === status).length;

function Pr({pr, index}) {
  const ref = useReveal(index * 55);
  return (
    <li className="pr" ref={ref}>
      <a className="pr__link" href={pr.url} target="_blank" rel="noreferrer">
        <span className="pr__status mono" data-status={pr.status}>
          {pr.status}
        </span>
        <span className="pr__title">{pr.title}</span>
        <span className="mono pr__repo">{pr.repo}</span>
        <span className="mono pr__num">#{pr.number}</span>
      </a>
      {pr.issues && (
        <p className="mono pr__issues">
          <span>{pr.issues.length > 1 ? "fixes issues" : "fixes issue"}</span>
          {pr.issues.map(issue => (
            <a
              className="pr__issue"
              href={issue.url}
              target="_blank"
              rel="noreferrer"
              key={issue.url}
            >
              #{issue.number}
            </a>
          ))}
        </p>
      )}
    </li>
  );
}

export default function OpenSource() {
  const merged = count("merged");
  const open = count("open");

  return (
    <Section
      id="open-source"
      eyebrow={`${openSource.eyebrow} · ${merged + open} PRs`}
      title={openSource.title}
      lede={openSource.lede}
      aside={
        <dl className="os-stats">
          <div className="os-stat" data-status="merged">
            <dt className="mono">merged</dt>
            <dd>{merged}</dd>
          </div>
          <div className="os-stat" data-status="open">
            <dt className="mono">open</dt>
            <dd>{open}</dd>
          </div>
        </dl>
      }
    >
      <ul className="prs">
        {prs.map((pr, i) => (
          <Pr pr={pr} index={i} key={pr.url} />
        ))}
      </ul>
    </Section>
  );
}
