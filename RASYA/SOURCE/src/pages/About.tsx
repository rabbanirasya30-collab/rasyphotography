import { Link } from 'react-router-dom';
import { about } from '../data/about';
import Reveal from '../components/Reveal';

export default function About() {
  return (
    <div>
      <section className="container-x grid gap-16 pb-24 pt-36 sm:pt-44 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div className="relative">
            <img src={about.portrait} alt="Profile portrait (placeholder)" className="aspect-[4/5] w-full object-cover" />
            <img
              src={about.field}
              alt="Field photograph (placeholder)"
              className="absolute -bottom-10 -right-4 hidden w-1/2 border-8 border-paper object-cover sm:block lg:-right-10"
            />
          </div>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7 lg:pt-10">
          <p className="eyebrow">About</p>
          <h1 className="display t-h2 mt-4">{about.headline}</h1>
          <div className="mt-10 space-y-5 leading-relaxed text-ink/75">
            {about.intro.map((t) => <p key={t}>{t}</p>)}
          </div>
          <div className="mt-10 flex gap-4">
            <Link to="/booking" className="btn btn-dark">Book a Session</Link>
            <Link to="/contact" className="btn btn-outline-dark">Contact</Link>
          </div>
        </Reveal>
      </section>

      <section className="container-x py-20">
        <div className="grid gap-12 border-t border-ink/15 pt-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Photography background</p>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <p className="font-serif text-3xl font-light leading-snug sm:text-4xl">{about.background}</p>
          </Reveal>
        </div>
      </section>

      <section className="bg-charcoal py-24 text-paper">
        <div className="container-x grid gap-16 md:grid-cols-2 lg:grid-cols-3">
          <Reveal>
            <p className="eyebrow !text-paper/50">Creative interests</p>
            <ul className="mt-6 space-y-3 font-serif text-3xl font-light">
              {about.interests.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow !text-paper/50">Skills</p>
            <ul className="mt-6 divide-y divide-paper/15 border-y border-paper/15 text-sm">
              {about.skills.map((s) => <li key={s} className="py-3">{s}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="eyebrow !text-paper/50">Software</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {about.software.map((s) => (
                <span key={s} className="border border-paper/30 px-4 py-2 text-[11px] uppercase tracking-[0.15em]">{s}</span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Equipment</p>
            <h2 className="display t-h2 mt-4">The <em className="italic">kit</em></h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
            <ul className="divide-y divide-ink/15 border-y border-ink/15">
              {about.equipment.map((e) => (
                <li key={e.name} className="flex justify-between gap-6 py-5">
                  <span className="font-serif text-2xl font-light">{e.name}</span>
                  <span className="text-sm text-stone">{e.note}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="container-x pb-8 pt-8">
        <Reveal>
          <p className="eyebrow">Creative journey</p>
          <h2 className="display t-h2 mt-4">The <em className="italic">path</em> so far</h2>
        </Reveal>
        <ol className="mt-16 border-l border-ink/20">
          {about.journey.map((j, i) => (
            <Reveal key={j.year} delay={i * 0.05}>
              <li className="relative grid gap-2 pb-14 pl-8 sm:grid-cols-[140px_1fr] sm:pl-12">
                <span className="absolute -left-[5px] top-3 h-[9px] w-[9px] rounded-full bg-ink" />
                <span className="font-serif text-5xl font-light text-stone">{j.year}</span>
                <div>
                  <h3 className="font-serif text-3xl font-light">{j.title}</h3>
                  <p className="mt-2 max-w-lg text-ink/70">{j.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
}
