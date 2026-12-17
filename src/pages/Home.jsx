import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useCategories, getProducts } from '../api/catalogue';
import { api } from '../api/client';
import useAsync from '../lib/useAsync';
import ProductCard from '../components/product/ProductCard';

// The one orchestrated moment on the site: the tagline rises line by line
// while the hero photographs fade in and begin to cycle.
const rise = {
  hidden: { y: '110%' },
  show: (i) => ({ y: 0, transition: { duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] } }),
};

function Hero() {
  return (
    <HeroSlideshow>
      <div className="container-x relative z-10 w-full pb-24 pt-14 lg:pb-20">
        <div className="max-w-xl text-paper">
          <h1 id="hero-title" className="display text-[clamp(1.9rem,4.3vw,3.9rem)]">
            {['Driven', 'by', 'belief.'].map((word, i) => (
              <span key={word} className="block overflow-hidden pb-[0.12em]">
                <motion.span className="block" variants={rise} custom={i} initial="hidden" animate="show">
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-paper/90">
            Fashion shaped by conviction.
          </p>
            <p className="mt-1 max-w-md text-lg leading-relaxed text-paper/90">
             Designed for individuality. Rooted in identity.
          </p>
          <p className="mt-3 max-w-md leading-relaxed text-paper/75">
            Santo Veste is a contemporary African fashion label exploring the relationship between what we believe, who
            we are and how we choose to express ourselves.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-light">
              Shop the collection
            </Link>
            <Link to="/custom" className="btn border border-paper text-paper hover:bg-paper hover:text-asphalt">
              Custom and bulk orders
            </Link>
          </div>
        </div>
      </div>
    </HeroSlideshow>
  );
}

const defaultSlides = [
  {
    src: '/brand/photo/hero-stairs.webp',
    focusX: 60,
    focusY: 40,
    alt: 'A man in a black corduroy shirt-jacket and cream trousers sits on pale concrete steps under a blue sky',
  },
  {
    src: '/brand/photo/pair-arch.webp',
    focusX: 40,
    focusY: 30,
    alt: 'A man and a woman in stone-coloured tees stand in front of an arched wall',
  },
  {
    src: '/brand/photo/man-looking-up.webp',
    focusX: 50,
    focusY: 30,
    alt: 'A man in a stone-coloured jacket and white tee looks up, lit by warm sun against curved concrete',
  },
  {
    src: '/brand/photo/pink-corduroy.webp',
    focusX: 50,
    focusY: 25,
    alt: 'A man in a pink corduroy jacket and cream trousers looks down at the camera',
  },
  {
    src: '/brand/photo/woman-black-tee.webp',
    focusX: 50,
    focusY: 25,
    alt: 'A woman in sunglasses and a black tee, lit by warm sun',
  },
];

const SLIDE_MS = 2500;

// Crossfades through the brand photographs. Autoplay pauses while the pointer
// or keyboard focus is on the panel, and is off for visitors who prefer
// reduced motion (they can still step through with the dots).
function HeroSlideshow({ children }) {
  // Slides are managed in Admin > Hero images. Nothing is drawn until they arrive; the original photos are the fallback.
  const [heroSlides, setHeroSlides] = useState([]);
  useEffect(() => {
    let live = true;
    api('/hero-slides', { token: null }).then(
      (res) => live && setHeroSlides(res.slides?.length ? res.slides : defaultSlides),
      () => live && setHeroSlides(defaultSlides),
    );
    return () => { live = false; };
  }, []);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion || heroSlides.length < 2) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % heroSlides.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [paused, reduceMotion, index, heroSlides.length]);

  return (
    <motion.section
      className="relative flex min-h-[34rem] flex-col justify-end overflow-hidden bg-asphalt lg:min-h-[calc(100svh-6.5rem)]"
      aria-labelledby="hero-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {heroSlides.map((slide, i) => {
        const active = i === index;
        return (
          <img
            key={slide.id ?? slide.src}
            src={slide.src}
            alt={active ? slide.alt : ''}
            aria-hidden={!active}
            style={{ objectPosition: `${slide.focusX}% ${slide.focusY}%` }}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1400ms] ease-out motion-reduce:transition-none ${
              active ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
            }`}
          />
        );
      })}

      <div className="absolute inset-0 bg-gradient-to-t from-asphalt/80 via-asphalt/35 to-asphalt/10" aria-hidden />

      {children}

      {heroSlides.length > 1 && <div className="absolute bottom-4 right-4 z-20 flex bg-paper/90 px-1 py-0.5" role="group" aria-label="Hero photographs">
        {heroSlides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show photograph ${i + 1} of ${heroSlides.length}`}
            aria-current={i === index}
            className="grid h-8 w-8 place-items-center"
          >
            <span className={`block h-0.5 w-5 transition-colors ${i === index ? 'bg-asphalt' : 'bg-asphalt/30'}`} />
          </button>
        ))}
      </div>}
    </motion.section>
  );
}

const defaultPillars = [
  {
    title: 'Faith',
    body: 'Our foundation is rooted in faith and the convictions that shape how we live. It informs our perspective, influences our creative expression and reminds us that what we stand for matters.',
    src: '/brand/photo/pillar-faith.webp',
    alt: 'A man with his eyes closed and face lifted to the sun, in a cream knit tee',
  },
  {
    title: 'Identity',
    body: 'Individuality is personal. Style is one way it becomes visible. We create clothing for people who understand that personal style is more than appearance. It is an expression of character, perspective and self-belief.',
    src: '/brand/photo/pillar-identity.webp',
    alt: 'A man in sunglasses and a black jacket looking to one side against warm concrete',
  },
  {
    title: 'Heritage',
    body: 'Our heritage is part of our identity, not a thing of the past. We draw from the richness of African culture and contemporary life to create a fashion language that feels relevant, individual and distinctly our own.',
    src: '/brand/photo/pillar-heritage.webp',
    alt: 'A man in a black and gold patterned shirt looking into the distance',
  },
];

// Cards are managed in Admin > Home sections; the originals are the fallback.
function useHomeTiles() {
  const [tiles, setTiles] = useState(null);
  useEffect(() => {
    let live = true;
    api('/home-tiles', { token: null }).then((res) => live && setTiles(res), () => live && setTiles({}));
    return () => { live = false; };
  }, []);
  return tiles;
}

function Pillars({ tiles }) {
  const pillars = tiles?.pillars?.length ? tiles.pillars : defaultPillars;
  return (
    <section className="mt-20" aria-labelledby="pillars-title">
      <div className="container-x">
        <h2 id="pillars-title" className="display max-w-3xl text-2xl sm:text-3xl">
          Faith. Identity. Heritage.
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-charcoal">
          Three expressions. One point of view. We believe what you wear can say something about who you are, where you
          come from and what matters to you. These convictions shape our approach to contemporary fashion and the
          stories behind every collection.
        </p>
      </div>
      <ul className="mt-10 grid md:grid-cols-3">
        {pillars.map((p) => (
          <li key={p.id ?? p.title} className="group relative aspect-[4/5] overflow-hidden bg-chalk">
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt/80 via-asphalt/40 to-transparent p-5 pt-24 text-paper sm:p-7 sm:pt-28">
              <h3 className="display text-lg sm:text-xl">{p.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-paper/90">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CategoryTiles() {
  const categories = useCategories();
  return (
    <section className="mt-24" aria-labelledby="cats-title">
      <h2 id="cats-title" className="display container-x mb-8 text-2xl sm:text-3xl">
        Shop by family
      </h2>
      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link to={`/shop/${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-chalk">
              {c.image && (
                <img
                  src={c.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt/70 to-transparent p-4 pt-16 text-paper sm:p-6 sm:pt-20">
                <span className="display block text-sm sm:text-lg">{c.name}</span>
                <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.2em] underline-offset-4 group-hover:underline">Shop now</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rail() {
  const { data, loading } = useAsync(() => getProducts(), []);
  const items = data?.slice(0, 8) ?? [];

  return (
    <section className="mt-24" aria-labelledby="rail-title">
      <div className="container-x mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 id="rail-title" className="display text-2xl sm:text-3xl">
            The Santo Veste collection
          </h2>
          <p className="mt-3 max-w-xl text-charcoal">
            Explore contemporary pieces designed to become part of your everyday expression.
          </p>
        </div>
        <Link to="/shop" className="shrink-0 text-sm font-semibold link-underline">
          Explore all collections
        </Link>
      </div>
      <ul className="scrollbar-hide flex snap-x scroll-pl-4 gap-3 overflow-x-auto px-4 sm:scroll-pl-6 sm:px-6 lg:scroll-pl-10 lg:px-10">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className="w-[68%] shrink-0 sm:w-[34%] lg:w-[23%]">
                <div className="aspect-[4/5] animate-pulse bg-chalk" />
              </li>
            ))
          : items.map((p) => (
              <li key={p.id} className="w-[68%] shrink-0 snap-start sm:w-[34%] lg:w-[23%]">
                <ProductCard product={p} />
              </li>
            ))}
      </ul>
    </section>
  );
}

const defaultLookbook = [
  { src: '/brand/photo/woman-black-tee.webp', alt: 'A woman in sunglasses and a black tee, lit by warm sun' },
  { src: '/brand/photo/pink-corduroy.webp', alt: 'A man in a pink corduroy jacket looking down at the camera' },
  { src: '/brand/photo/pair-arch.webp', alt: 'A man and a woman in stone-coloured tees in front of an arched wall' },
  { src: '/brand/photo/rack.webp', alt: 'Tees on a black rail in black, taupe, white and grey' },
  { src: '/brand/photo/label-detail.webp', alt: 'A woven Santo Veste monogram label on black fabric' },
];

// Mosaic pattern repeated for however many photos the admin adds.
const lookbookClasses = [
  'aspect-[3/4] md:row-span-2 md:aspect-auto',
  'aspect-[3/4] md:row-span-2 md:aspect-auto',
  'col-span-2 aspect-[16/9]',
  'aspect-square',
  'aspect-square',
];

function Lookbook({ tiles }) {
  const photos = tiles?.lookbook?.length ? tiles.lookbook : defaultLookbook;
  return (
    <section className="mt-24" aria-labelledby="look-title">
      <div className="container-x">
        <h2 id="look-title" className="display text-2xl sm:text-3xl">
          Wear what you believe in.
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-charcoal">
          Discover pieces that bring your convictions and individuality into everyday life.
        </p>
      </div>
      <div className="mt-10 grid grid-cols-2 md:grid-cols-4">
        {photos.map((p, i) => (
          <img key={p.id ?? p.src} src={p.src} alt={p.alt} loading="lazy" className={`h-full w-full object-cover ${lookbookClasses[i % lookbookClasses.length]}`} />
        ))}
      </div>
    </section>
  );
}

const defaultCustom = ['henley-polo-navy', 'band-collar-shirt-green', 'henley-sweatshirt-navy'].map((n) => ({ src: `/products/${n}.webp`, alt: '' }));

function CustomBand({ tiles }) {
  const images = tiles?.custom?.length ? tiles.custom : defaultCustom;
  return (
    <section className="mt-24 bg-asphalt text-paper" aria-labelledby="custom-title">
      <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id="custom-title" className="display text-2xl sm:text-3xl">
            Made for more than the everyday.
          </h2>
          <p className="mt-5 max-w-xl text-lg text-paper/80">
            From considered everyday essentials to custom clothing and collective identity, Santo Veste offers tailored
            apparel solutions for individuals, organisations and businesses.
          </p>
          <Link to="/custom" className="btn-light mt-8">
            Enquire about custom orders
          </Link>
        </div>
        <ul className="grid grid-cols-3 gap-3">
          {images.map((img) => (
            <li key={img.id ?? img.src} className="aspect-[3/4] overflow-hidden bg-charcoal">
              <img src={img.src} alt={img.alt} loading="lazy" className="h-full w-full object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const tiles = useHomeTiles();
  return (
    <>
      <Hero />
      <Lookbook tiles={tiles} />
      <CategoryTiles />
      <Rail />
      <Pillars tiles={tiles} />
      <CustomBand tiles={tiles} />
    </>
  );
}
