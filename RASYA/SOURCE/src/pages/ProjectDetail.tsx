import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProject, projects } from '../data/projects';
import Lightbox, { type LightboxItem } from '../components/Lightbox';
import Reveal from '../components/Reveal';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = slug ? getProject(slug) : undefined;
  const [lb, setLb] = useState<number | null>(null);

  if (!project) return <NotFound />;

  const idx = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(idx + 1) % projects.length];
  const items: LightboxItem[] = project.gallery.map((g) => ({
    src: g.src,
    title: g.caption,
    meta: [project.title],
  }));

  return (
    <article>
      <header className="relative flex min-h-[70svh] items-end overflow-hidden bg-ink text-paper grain">
        <img src={project.cover} alt={`${project.title} cover`} className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/50" />
        <div className="container-x relative z-10 pb-14 pt-40">
          <Link to="/projects" className="link-underline text-[11px] uppercase tracking-[0.25em] text-paper/70">
            ← All projects
          </Link>
          <p className="eyebrow mt-8 !text-paper/60">
            {project.category} · {project.year} · {project.status}
          </p>
          <h1 className="display t-h1 mt-3">{project.title}</h1>
        </div>
      </header>

      <section className="container-x grid gap-16 py-24 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="font-serif text-3xl font-light leading-snug sm:text-4xl">{project.intro}</p>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
          <dl className="divide-y divide-ink/15 border-y border-ink/15">
            {project.details.map((d) => (
              <div key={d.label} className="flex justify-between gap-6 py-4 text-sm">
                <dt className="text-[11px] uppercase tracking-[0.2em] text-stone">{d.label}</dt>
                <dd className="text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
          {project.progress !== undefined && (
            <div className="mt-8">
              <div className="flex justify-between text-[11px] uppercase tracking-[0.2em] text-stone">
                <span>Progress (contoh)</span>
                <span>{project.progress}%</span>
              </div>
              <div className="mt-3 h-px bg-ink/20">
                <div className="h-[3px] -translate-y-px bg-ink transition-all duration-1000" style={{ width: `${project.progress}%` }} />
              </div>
            </div>
          )}
          {project.cta && (
            <Link to={project.cta.href} className="btn btn-dark mt-10">{project.cta.label}</Link>
          )}
        </Reveal>
      </section>

      <section className="container-x">
        <div className="grid gap-px bg-ink/15 md:grid-cols-2">
          {project.sections.map((s, i) => (
            <Reveal key={s.heading} delay={(i % 2) * 0.08} className="bg-paper py-10 md:pr-12">
              <span className="font-serif text-lg text-stone">0{i + 1}</span>
              <h2 className="mt-4 font-serif text-3xl font-light">{s.heading}</h2>
              <p className="mt-4 leading-relaxed text-ink/70">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-24">
        <Reveal>
          <p className="eyebrow">Gallery</p>
          <h2 className="display t-h2 mt-3">Process &amp; <em className="italic">visuals</em></h2>
        </Reveal>
        <div className="masonry mt-12">
          {project.gallery.map((g, i) => (
            <Reveal key={g.src}>
              <button type="button" onClick={() => setLb(i)} className="group block w-full overflow-hidden bg-charcoal text-left" aria-label={`Open ${g.caption}`}>
                <img src={g.src} alt={g.caption} loading="lazy" className="h-auto w-full transition-transform duration-[1200ms] group-hover:scale-105" />
              </button>
              <p className="mt-2 text-xs text-stone">{g.caption}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-charcoal py-20 text-paper">
        <div className="container-x">
          <p className="eyebrow !text-paper/50">Next project</p>
          <Link to={`/projects/${next.slug}`} className="display t-h1 mt-4 block transition-opacity hover:opacity-70">
            {next.title} →
          </Link>
        </div>
      </section>

      <Lightbox items={items} index={lb} onClose={() => setLb(null)} onChange={setLb} />
    </article>
  );
}
