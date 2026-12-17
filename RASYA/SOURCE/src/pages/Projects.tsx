import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';

export default function Projects() {
  return (
    <div className="container-x pb-8 pt-36 sm:pt-44">
      <p className="eyebrow">Independent Projects</p>
      <h1 className="display t-h1 mt-4">
        Beyond <em className="italic">photography</em>
      </h1>
      <p className="t-sub mt-6 max-w-xl">
        Karya kreatif di luar pemotretan klien: buku, game, eksperimen, dan dokumentasi. Semua project di bawah masih
        berupa contoh konten yang bisa Anda edit — tidak ada yang diklaim selesai.
      </p>

      <div className="mt-20 grid gap-x-10 gap-y-24 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.slug} className={i % 2 === 1 ? 'md:mt-28' : ''}>
            <ProjectCard project={p} index={i} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-32 border-t border-ink/15 pt-12 text-center">
        <p className="font-serif text-3xl font-light italic sm:text-4xl">Tertarik berkolaborasi di proyek independen?</p>
        <Link to="/contact" className="btn btn-dark mt-8">Get in touch</Link>
      </Reveal>
    </div>
  );
}
