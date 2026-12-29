'use client'

import { useState, type ReactNode } from 'react'
import { Arrival, WireNode } from '../clubs/Arrival'
import type { Project } from '../content'
import { Weave } from './weave'

export type Floor = { club: string, about: string, href: string, ideas: string[], projects: Project[] }
const blinds = Array.from({ length: 22 }, (_, i) => `M0 ${6 + i * 11}H200`).join('')

function Window({ project, idea, someone }: { project?: Project, idea: string, someone?: number }) {
  return <figure>
    <div className="window">
      {project?.photo ? <img src={project.photo} alt={'Photo of ' + project.name} loading="lazy" /> : <span>{project ? project.name : 'Room for yours'}</span>}
      <svg className="blind" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true">
        {someone !== undefined && <path d={`M${someone - 17} 112a17 22 0 1 0 34 0a17 22 0 1 0-34 0M${someone - 6} 128h12v12q30 4 32 40v70h-76v-70q2-36 32-40z`} fill="#0b0910" />}
        <path d={blinds} stroke="#3a3249" strokeWidth="2" />
      </svg>
    </div>
    <figcaption>{project
      ? <><strong>{project.url ? <a href={project.url}>{project.name}</a> : project.name}</strong><span>{project.about}</span><span>{project.makers}, {project.year}</span></>
      : <><strong>Waiting for a project</strong><span>It could be {idea}.</span></>}
    </figcaption>
  </figure>
}

// Who is standing behind the blinds, by floor and window.
const someone: Record<string, number> = { '0-1': 130, '1-2': 60, '2-0': 150, '3-1': 100 }

export function Building({ floors, children }: { floors: Floor[], children: ReactNode }) {
  const [lit, setLit] = useState(() => floors.map(() => true))
  const any = lit.some(Boolean)
  return <>
    <div className="sky">
      <section className="hero" aria-label="Projects">
        <div className="pitch">
          <h1>the lights<br />are still on</h1>
          <p>Things built by students at IIIT Guwahati. One floor for each club, one window for each project.</p>
          <button className="button" type="button" onClick={() => setLit(floors.map(() => !any))}>{any ? 'lights out' : 'lights on'}</button>
        </div>
        <div className="roof">
          <svg viewBox="0 0 1280 210" aria-hidden="true">
            <g><path d="M984 -40Q1200 20 1400 -120M984 -16Q1200 50 1400 -84M984 6Q1200 80 1400 -44" /><path d="M932 -38Q820 110 724 122M942 -16Q830 124 724 124" /></g>
            <path className="pulse" d="M1400 -120Q1200 20 984 -40" pathLength="100" />
            <path className="post" d="M0 194h1280v16H0zM560 128h170v70H560zM548 120h194v12H548zM612 150h30v48h-30zM976 -62h10v262h-10zM930 -40h102v7H930zM940 -18h82v6h-82zM948 4h66v6h-66zM1076 68h124v82h-124zM1066 60h144v12h-144zM1090 150h8v50h-8zM1178 150h8v50h-8zM1134 150h8v50h-8zM1080 168h116v5h-116z" />
          </svg>
          <Arrival />
          <WireNode x="64.06%" y="37.62%" />
        </div>
      </section>
      <div className="building">
        {floors.map(({ club, about, href, ideas, projects }, i) => {
          const number = floors.length - i
          return <section key={club} id={'floor-' + number} className="floor panel" data-lit={lit[i] ? 'on' : 'off'} aria-label={`Floor ${number}, ${club}`}>
            <div className="columns">
              <div>
                <p className="number" aria-hidden="true">{number}f</p>
                <h2>{club.toLowerCase()}</h2>
                <p>{about}</p>
                <div className="actions">
                  <button className="button hollow" type="button" role="switch" aria-checked={lit[i]} onClick={() => setLit(lit.with(i, !lit[i]))}>lights {lit[i] ? 'on' : 'off'}</button>
                  <a href={href}><span className="node" aria-hidden="true" />visit the club</a>
                </div>
              </div>
              <div className="windows" data-stagger="30">
                {Array.from({ length: Math.max(3, projects.length) }, (_, j) =>
                  <Window key={j} project={projects[j]} idea={ideas[j % 3]} someone={someone[`${i}-${j}`]} />)}
              </div>
            </div>
          </section>
        })}
      </div>
    </div>
    <Weave seed={lit.map(on => on ? 'on' : 'off').reverse().join('')} label="A gamosa border that changes with the lights" />
    {children}
  </>
}
