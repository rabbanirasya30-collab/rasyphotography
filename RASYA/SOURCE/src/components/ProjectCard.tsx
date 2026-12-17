import { Link } from 'react-router-dom';
import type { Project } from '../data/projects';

interface Props {
  project: Project;
  index?: number;
  dark?: boolean;
}

const statusStyle: Record<string, string> = {
  'In Progress': 'bg-accent text-ink',
  Ongoing: 'bg-paper text-ink',
  Concept: 'border border-current',
  Planned: 'border border-current',
};

export default function ProjectCard({ project, index = 0, dark }: Props) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group block"
      aria-label={`View project: ${project.title}`}
    >
      <div className="relative overflow-hidden bg-charcoal">
        <img
          src={project.cover}
          alt={`${project.title} cover`}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
        />
        <span className={`absolute left-4 top-4 px-3 py-1 text-[10px] uppercase tracking-[0.2em] ${statusStyle[project.status] ?? ''} ${project.status === 'Concept' || project.status === 'Planned' ? 'text-paper' : ''}`}>
          {project.status}
        </span>
        <span className="absolute right-4 top-4 font-serif text-xl text-paper/80">0{index + 1}</span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className={`eyebrow ${dark ? '!text-paper/50' : ''}`}>
            {project.category} · {project.year}
          </p>
          <h3 className="mt-2 font-serif text-3xl font-light transition-transform duration-500 group-hover:translate-x-2 sm:text-4xl">
            {project.title}
          </h3>
        </div>
        <span className="mt-6 hidden text-[11px] uppercase tracking-[0.25em] opacity-70 transition-all group-hover:translate-x-1 group-hover:opacity-100 sm:block">
          View Project →
        </span>
      </div>
      <p className={`mt-3 max-w-lg text-sm leading-relaxed ${dark ? 'text-paper/60' : 'text-stone'}`}>{project.summary}</p>
    </Link>
  );
}
