import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { featuredPhotos } from '../data/photos';
import { projects } from '../data/projects';
import { introPillars, site } from '../data/site';
import { lowestPrice, priceLabel, services } from '../data/services';
import Lightbox, { photoToItem } from '../components/Lightbox';
import PhotoCard from '../components/PhotoCard';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-paper grain">
      <motion.img
        src="images/hero.svg"
        alt="Hero photograph"
        style={{ y }}
        className="absolute inset-0 h-[115%] w-full object-cover"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/40" />

      <motion.div style={{ opacity }} className="container-x relative z-10 pb-16 pt-40 sm:pb-24">
        <motion.p
          className="eyebrow !text-paper/70"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.8 }}
        >
          Photography &amp; Creative Studio — {site.location}
        </motion.p>
        <div className="overflow-hidden">
          <motion.h1
            className="display mt-3 text-[26vw] sm:text-[20vw] lg:text-[17vw]"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ delay: 1.5, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            RASYA
          </motion.h1>
        </div>
        <motion.div
          className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.0, duration: 0.9 }}
        >
          <p className="max-w-md font-serif text-3xl font-light italic sm:text-4xl">{site.tagline}</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/photography" className="btn btn-light">Explore My Work</Link>
            <Link to="/booking" className="btn btn-outline-light">Book Now</Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

export default function Home() {
  const [lb, setLb] = useState<number | null>(null);
  const items = featuredPhotos.map(photoToItem);

  return (
    <>
      <Hero />

      {/* Introduction */}
      <section className="container-x py-28 sm:py-40">
        <div className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">Introduction</p>
            <h2 className="display t-h2 mt-5">
              Saya fotografer yang percaya bahwa <em className="italic text-stone">cahaya</em> selalu punya cerita.
            </h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9 lg:pt-6">
            <p className="leading-relaxed text-ink/75">
              Saya Rasya — fotografer sekaligus creative enthusiast. Dari potret, jalanan, hingga arsitektur, saya
              mencari momen yang jujur. Di luar kamera, saya mengerjakan proyek independen: buku foto, game, dan
              eksperimen visual. <span className="text-stone">(Teks contoh, silakan edit.)</span>
            </p>
            <Link to="/about" className="link-underline mt-8 text-[11px] uppercase tracking-[0.25em]">
              More about me →
            </Link>
          </Reveal>
        </div>

        <div className="mt-24 grid gap-px bg-ink/15 sm:grid-cols-2 lg:grid-cols-4">
          {introPillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08} className="bg-paper py-10 pr-6 lg:px-6 lg:first:pl-0">
              <span className="font-serif text-lg text-stone">0{i + 1}</span>
              <h3 className="mt-6 font-serif text-3xl font-light">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured Photography */}
      <section className="bg-charcoal py-28 text-paper sm:py-40">
        <div className="container-x">
          <SectionHeading
            light
            eyebrow="Featured Photography"
            title={<>Selected <em className="italic">frames</em></>}
            right={<Link to="/photography" className="btn btn-outline-light">View full gallery</Link>}
          />
          <div className="masonry mt-16">
            {featuredPhotos.map((p, i) => (
              <PhotoCard key={p.id} photo={p} index={i} onOpen={() => setLb(i)} />
            ))}
          </div>
        </div>
      </section>

      {/* Services & Booking CTA */}
      <section className="container-x py-28 sm:py-36" aria-labelledby="home-services">
        <SectionHeading
          eyebrow="Services & Pricing"
          title={<span id="home-services">Sesi <em className="italic">foto</em></span>}
          right={<Link to="/booking" className="btn btn-dark">Book Now</Link>}
        />
        <ul className="mt-14 divide-y divide-ink/15 border-y border-ink/15">
          {services.map((s) => {
            const from = lowestPrice(s);
            return (
              <li key={s.id}>
                <Link to={`/booking?service=${s.id}`} className="group flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between" aria-label={`Book ${s.label}`}>
                  <span className="font-serif text-2xl font-light transition-transform duration-500 group-hover:translate-x-2 sm:text-3xl">{s.label}</span>
                  <span className="flex items-center gap-6 text-sm text-ink/70">
                    <span>{from !== null ? `mulai ${priceLabel(from)}` : 'Sesuai penawaran'}</span>
                    <span className="text-xs font-medium uppercase tracking-[0.2em] text-ink">Book →</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm text-stone">
          <Link to="/services" className="link-underline">Lihat semua paket &amp; detail harga</Link>
        </p>
      </section>

      {/* Selected Projects */}
      <section className="container-x py-28 sm:py-40">
        <SectionHeading
          eyebrow="Selected Projects"
          title={<>Beyond the <em className="italic">frame</em></>}
          right={<Link to="/projects" className="btn btn-outline-dark">All projects</Link>}
        />
        <div className="mt-16 grid gap-x-10 gap-y-20 md:grid-cols-2">
          {projects.slice(0, 3).map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 0.1} className={i === 1 ? 'md:mt-24' : i === 2 ? 'md:col-span-1 md:-mt-12' : ''}>
              <ProjectCard project={p} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pb-8 text-center">
        <Reveal>
          <p className="eyebrow">Have a story to tell?</p>
          <h2 className="display t-h2 mx-auto mt-5 max-w-4xl">
            Mari ciptakan sesuatu yang <em className="italic">berkesan</em>.
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/booking" className="btn btn-dark">Book a Session</Link>
            <Link to="/contact" className="btn btn-outline-dark">Contact</Link>
          </div>
        </Reveal>
      </section>

      <Lightbox items={items} index={lb} onClose={() => setLb(null)} onChange={setLb} />
    </>
  );
}
