import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { api } from '../api/client';
import { BRAND } from '../lib/brand';

const makes = [
  { title: 'Ready-to-wear', text: 'Contemporary everyday pieces designed for individuality and personal expression.' },
  { title: 'Custom-fitted', text: 'Tailored apparel solutions for individuals, organisations and businesses.' },
  { title: 'Premium basics', text: 'Everyday essentials designed to become part of your personal expression.' },
  { title: 'Limited drops', text: 'Collections and special collaborations released in limited quantities.' },
];

const defaultPhotos = [{
  src: '/brand/photo/man-looking-up.webp',
  alt: 'A man in a stone-coloured jacket and white tee looks up, lit by warm sun against curved concrete',
}];

// Photos are managed in Admin > Home sections > About page; the original is the fallback.
function AboutPhotos() {
  const [photos, setPhotos] = useState(defaultPhotos);
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    let live = true;
    api('/home-tiles', { token: null }).then((res) => live && res.about?.length && setPhotos(res.about), () => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (reduceMotion || photos.length < 2) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % photos.length), 4000);
    return () => clearInterval(id);
  }, [reduceMotion, photos.length]);
  return (
    <div className="relative min-h-[24rem] bg-chalk">
      {photos.map((p, i) => (
        <img
          key={p.id ?? p.src}
          src={p.src}
          alt={i === index ? p.alt : ''}
          aria-hidden={i !== index}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-[1200ms] motion-reduce:transition-none ${i === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </div>
  );
}

export default function About() {
  return (
    <div>
      <section className="grid lg:grid-cols-2" aria-labelledby="about-title">
        <div className="flex flex-col justify-center px-4 py-14 sm:px-6 lg:px-10 xl:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))]">
          <h1 id="about-title" className="display text-3xl sm:text-4xl">Who we are</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed">
            <strong>Santo Veste</strong> is a contemporary African fashion label shaped by faith, identity and heritage.
          </p>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-charcoal">
            We create contemporary clothing shaped by conviction, designed for individuality and rooted in identity.
          </p>
        </div>
        <AboutPhotos />
      </section>

      <section className="container-x mt-20 grid gap-10 md:grid-cols-2" aria-label="Mission and vision">
        <div>
          <h2 className="display text-lg">Mission</h2>
          <p className="mt-4 text-xl leading-snug">We exist to help you boldly express what matters.</p>
        </div>
        <div>
          <h2 className="display text-lg">Vision</h2>
          <p className="mt-4 text-xl leading-snug">
            A contemporary fashion label rooted in faith, expressed through culture and defined by conviction.
          </p>
        </div>
      </section>

      <section className="mt-20 bg-asphalt text-paper" aria-labelledby="idea-title">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="idea-title" className="display text-2xl sm:text-3xl">
            Faith. Identity. Heritage.
          </h2>
          <div className="space-y-4 text-lg leading-relaxed text-paper/85">
            <p>Fashion establishes the desire. Identity creates the connection. Belief gives the brand its meaning.</p>
            <p>Santo Veste is a contemporary African fashion label creating expressive everyday clothing shaped by faith, identity and heritage.</p>
            <p>Faith, identity and heritage are the three expressions behind every collection.</p>
          </div>
        </div>
      </section>

      {BRAND.whatsappChannel && (
        <section className="container-x mt-20" aria-labelledby="channel-title">
          <div className="flex flex-col items-start gap-6 bg-chalk p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 id="channel-title" className="display text-xl sm:text-2xl">Join our WhatsApp Channel</h2>
              <p className="mt-2 max-w-xl text-muted">Be first to see new drops and collections. We post them on the channel's status before anyone else.</p>
            </div>
            <a href={BRAND.whatsappChannel} target="_blank" rel="noopener noreferrer" className="btn-solid shrink-0">Join the channel</a>
          </div>
        </section>
      )}

      <section className="container-x mt-20" aria-labelledby="make-title">
        <h2 id="make-title" className="display text-xl sm:text-2xl">What we create</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {makes.map((m) => (
            <li key={m.title} className="border-t border-asphalt pt-4">
              <h3 className="font-semibold">{m.title}</h3>
              <p className="mt-2 text-muted">{m.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/shop" className="btn-solid">Shop the collection</Link>
          <Link to="/custom" className="btn-outline">Custom and bulk orders</Link>
        </div>
      </section>
    </div>
  );
}
