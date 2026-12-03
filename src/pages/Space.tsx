import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SPACES, SpaceSlug, IMG } from '../content/site';
import { WordReveal, Reveal, Parallax } from '../components/ui/motion';
import { Seo, Chapter } from '../components/ui';
import { PageHero, CtaBand, SectionHead } from '../components/sections';

const Space = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, currentLang } = useLanguage();
  if (!slug || !(slug in SPACES)) return <Navigate to="/vie-scolaire" replace />;
  const s = SPACES[slug as SpaceSlug];
  const others = Object.values(SPACES).filter((o) => o.slug !== slug);
  // Photos complémentaires (photos réelles de l'école, légendées ainsi sur agc.ma)
  const gallery = slug === 'sports'
    ? [IMG.place.sportsGround, IMG.activities[0]]
    : slug === 'labs'
      ? [IMG.place.labsPrimary, IMG.place.labs, IMG.activities[3]]
      : [IMG.place.computers, IMG.kids];

  return (
    <main>
      <Seo title={`${s.title[currentLang]} | ${t.nav.life} — Georges Claude Private Academy El Jadida`} description={s.intro[currentLang]} path={`/espaces/${slug}`} image={s.image} breadcrumbs={[{ name: t.nav.life, path: '/vie-scolaire' }, { name: s.title[currentLang], path: `/espaces/${slug}` }]} />
      <PageHero chapter={`${t.copy.spaceChapter} — ${t.common.infrastructure}`} title={s.title[currentLang]} lead={s.intro[currentLang]}>
        <Link to="/vie-scolaire" className="btn btn-ghost-light"><ArrowLeft size={16} /> {t.ui.spaceBack}</Link>
      </PageHero>

      <section className="section bg-salt">
        <div className="wrap">
          <div className="max-w-[1100px]">
            <div className="aspect-[16/8] overflow-hidden bg-sea/40"><img src={s.image} alt={s.title[currentLang]} loading="lazy" referrerPolicy="no-referrer" className="w-full h-full object-cover" /></div>
            <div className={`mt-4 grid gap-4 ${gallery.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {gallery.map((src, i) => (
                <Reveal key={src} delay={0.06 * i} className="img-frame img-zoom aspect-[4/3]"><img src={src} alt={`${s.title[currentLang]} ${i + 2}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" /></Reveal>
              ))}
            </div>
          </div>
          <div className="mt-14"><SectionHead chapter={t.common.infrastructure} title={s.title[currentLang]} /></div>
          <ul className="mt-10 divide-y divide-ink/12 border-y border-ink/12 max-w-[900px]">
            {s.features[currentLang].map(([title, desc], i) => (
              <Reveal key={i} as="li" delay={0.05 * i} amount={0.5} className="py-6 grid sm:grid-cols-[1fr_1.6fr] gap-2 sm:gap-8">
                <span className="t-h4">{title}</span>
                <span className="t-body text-mute">{desc}</span>
              </Reveal>
            ))}
          </ul>
          <div className="mt-12">
            <p className="t-meta mb-4">{t.ui.spaceOthers}</p>
            <div className="flex flex-wrap gap-3">
              {others.map((o) => <Link key={o.slug} to={`/espaces/${o.slug}`} className="btn btn-ghost">{o.title[currentLang]} <ArrowUpRight size={16} /></Link>)}
            </div>
          </div>
        </div>
      </section>

      <CtaBand tone="sea" />
    </main>
  );
};

export default Space;
