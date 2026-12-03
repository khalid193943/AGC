import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Check, Loader2, Phone, Mail, FileText, Handshake, ClipboardCheck, BadgeCheck, Send } from 'lucide-react';
import { WhatsAppIcon } from '../components/ui/Social';
import { db } from '../firebase';
import { withTimeout, whatsappWithText } from '../utils/formFallback';
import { useLanguage } from '../contexts/LanguageContext';
import { SITE, IMG, REQUIREMENTS } from '../content/site';
import { FAQ } from '../content/faq';
import { WordReveal, Reveal } from '../components/ui/motion';
import { Seo, Chapter, Button, Accordion, scrollToId } from '../components/ui';
import { PageHero, SectionHead } from '../components/sections';

const Enrollment = () => {
  const { t, currentLang } = useLanguage();
  const fr = currentLang === 'FR';
  const e = t.enrollment;
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', grade: '', message: '' });
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const faqs = FAQ[currentLang];

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setState('sending');
    try {
      await withTimeout(addDoc(collection(db, 'messages'), {
        name: form.fullName, email: form.email, phone: form.phone,
        message: `Niveau: ${form.grade}. ${form.message || ''}`.trim(),
        type: 'admissions', status: 'new', createdAt: serverTimestamp(),
      }));
      setState('done');
      setForm({ fullName: '', phone: '', email: '', grade: '', message: '' });
    } catch { setState('error'); }
  };

  // Secours si l'enregistrement en ligne échoue : la demande part par WhatsApp, déjà rédigée.
  const fallbackText = currentLang === 'FR'
    ? `Bonjour, je souhaite une préinscription (demande envoyée depuis le site agc.ma).\nNom : ${form.fullName}\nTéléphone : ${form.phone}\nE-mail : ${form.email}\nNiveau : ${form.grade}\n\n${form.message}`
    : `Hello, I would like to pre-enrol (request sent from the agc.ma website).\nName: ${form.fullName}\nPhone: ${form.phone}\nEmail: ${form.email}\nLevel: ${form.grade}\n\n${form.message}`;

  return (
    <main>
      <Seo title={`${fr ? 'Inscription en ligne' : 'Online enrolment'} ${SITE.year} | Georges Claude Private Academy El Jadida`} description={e.heroDesc} path="/inscription" image={IMG.kids} faq={faqs} breadcrumbs={[{ name: t.nav.admissions, path: '/inscription' }]} />
      <PageHero chapter={`${t.nav.admissions} ${SITE.year}`} title={t.copy.enrollTitle} lead={t.copy.enrollLead}>
        <a href="#formulaire" onClick={scrollToId('formulaire')} className="btn btn-saffron">{e.formTitle}</a>
        <a href={SITE.phoneHref} className="btn btn-ghost-light"><Phone size={16} /> {SITE.phone}</a>
      </PageHero>

      {/* Étapes */}
      <section className="section bg-salt">
        <div className="wrap">
          <SectionHead chapter={t.admissionsPage.journey} title={t.ui.stepsTitle} lead={t.admissions.requirementsDesc} />
          <ol className="grid md:grid-cols-4 gap-px bg-ink/12 border border-ink/12 rounded-none overflow-hidden mt-12">
            {e.steps.map((s: any, i: number) => {
              const Ico = [FileText, Handshake, ClipboardCheck, BadgeCheck][i] || BadgeCheck;
              return (
              <Reveal key={i} as="li" delay={0.08 * i} className="bg-salt p-7 md:p-8">
                <div className="flex items-center justify-between"><span className="font-display text-saffron text-4xl font-medium">{s.number}</span><span className="w-11 h-11 rounded-full bg-ink text-saffron flex items-center justify-center"><Ico size={18} /></span></div>
                <p className="t-h4 mt-5">{s.title}</p>
                <p className="t-small text-mute mt-2">{s.desc}</p>
              </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Formulaire + aide */}
      <section id="formulaire" className="section bg-ink text-salt on-dark grain relative overflow-hidden scroll-mt-16">
        <div className="wrap grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <SectionHead dark chapter={e.formTitle} title={t.copy.enrollFormTitle} lead={e.formDesc} />
            <Reveal delay={0.2} className="mt-10 space-y-6">
              <div>
                <p className="t-meta mb-3">{t.enrollment.whyTitle}</p>
                <ul className="space-y-3">
                  {e.whyItems.map((w: any) => <li key={w.title} className="flex gap-3"><Check size={18} className="text-saffron shrink-0 mt-0.5" /><span><strong className="font-semibold">{w.title}</strong> <span className="text-sea-2">— {w.desc}</span></span></li>)}
                </ul>
              </div>
              <div className="card-dark p-6">
                <p className="font-semibold mb-3">{e.helpTitle}</p>
                <div className="space-y-2 text-[15px]">
                  <a href={SITE.phoneHref} className="flex items-center gap-3 hover:text-saffron transition-colors"><Phone size={15} /> {SITE.phone}</a>
                  <a href={SITE.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-saffron transition-colors"><WhatsAppIcon size={15} /> {SITE.mobile} (WhatsApp)</a>
                  <a href={`mailto:${SITE.emailAdmissions}`} className="flex items-center gap-3 hover:text-saffron transition-colors"><Mail size={15} /> {SITE.emailAdmissions}</a>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-6 lg:col-start-7" delay={0.15}>
            <div className="card-dark p-7 md:p-10 backdrop-blur-sm">
              {state === 'error' ? (
                <div className="py-8 text-center" role="alert">
                  <p className="t-h3">{currentLang === 'FR' ? 'L’envoi n’a pas abouti' : 'Your request could not be sent'}</p>
                  <p className="t-body text-sea mt-3 max-w-[42ch] mx-auto">{currentLang === 'FR' ? 'Notre formulaire rencontre un problème technique. Envoyez-nous votre demande par WhatsApp : votre message est déjà rédigé.' : 'Our form is having a technical issue. Send us your request on WhatsApp: your message is already written.'}</p>
                  <a href={whatsappWithText(fallbackText)} target="_blank" rel="noopener noreferrer" className="btn btn-saffron btn-lg mt-6 inline-flex items-center gap-2"><WhatsAppIcon size={18} /> {currentLang === 'FR' ? 'Envoyer par WhatsApp' : 'Send on WhatsApp'}</a>
                  <p className="t-small text-sea mt-4">{currentLang === 'FR' ? 'Ou appelez-nous au' : 'Or call us on'} <a className="ulink" href={SITE.phoneHref}>{SITE.phone}</a></p>
                  <button className="ulink font-semibold mt-6" onClick={() => setState('idle')}>{currentLang === 'FR' ? 'Retour au formulaire' : 'Back to the form'}</button>
                </div>
              ) : state === 'done' ? (
                <div className="py-10 text-center">
                  <span className="mx-auto w-14 h-14 rounded-full bg-saffron text-ink flex items-center justify-center mb-5"><Check size={24} /></span>
                  <p className="t-h3">{e.successTitle}</p>
                  <p className="t-body text-sea mt-3 max-w-[40ch] mx-auto">{e.successDesc}</p>
                  <button className="ulink font-semibold mt-6" onClick={() => setState('idle')}>{e.newRequest}</button>
                </div>
              ) : (
                <form onSubmit={submit} className="grid sm:grid-cols-2 gap-5">
                  <div className="field sm:col-span-2"><label htmlFor="f-name">{e.fullName} *</label><input id="f-name" required value={form.fullName} onChange={(ev) => setForm({ ...form, fullName: ev.target.value })} placeholder={e.fullNamePlaceholder} autoComplete="name" /></div>
                  <div className="field"><label htmlFor="f-phone">{e.phone} *</label><input id="f-phone" type="tel" required value={form.phone} onChange={(ev) => setForm({ ...form, phone: ev.target.value })} autoComplete="tel" /></div>
                  <div className="field"><label htmlFor="f-email">{e.email}</label><input id="f-email" type="email" value={form.email} onChange={(ev) => setForm({ ...form, email: ev.target.value })} autoComplete="email" /></div>
                  <div className="field sm:col-span-2">
                    <label htmlFor="f-grade">{e.grade} *</label>
                    <select id="f-grade" required value={form.grade} onChange={(ev) => setForm({ ...form, grade: ev.target.value })}>
                      <option value="">{e.gradePlaceholder}</option>
                      <option value="maternelle">{t.programs.p1.title} — {t.ui.cycleAges.maternelle}</option>
                      <option value="primaire">{t.programs.p2.title} — {t.ui.cycleAges.primaire}</option>
                      <option value="college">{t.programs.p3.title} — {t.ui.cycleAges.college}</option>
                      <option value="lycee">{t.programs.p4.title} — {t.ui.cycleAges.lycee}</option>
                    </select>
                  </div>
                  <div className="field sm:col-span-2"><label htmlFor="f-msg">{e.message}</label><textarea id="f-msg" rows={4} value={form.message} onChange={(ev) => setForm({ ...form, message: ev.target.value })} placeholder={e.messagePlaceholder} /></div>
                  <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="t-meta">* {t.ui.requiredNote}</p>
                    <Button type="submit" variant="saffron" size="lg" disabled={state === 'sending'} icon="none">{state === 'sending' ? <Loader2 className="animate-spin" size={18} /> : <><Send size={16} /> {e.submitBtn}</>}</Button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Dossier */}
      <section className="section bg-salt">
        <div className="wrap">
          <SectionHead chapter={t.admissions.requirementsTitle} title={t.ui.requirementsTitle} lead={t.ui.requirementsDesc} />
          <ul className="mt-10 grid sm:grid-cols-2 gap-x-10 divide-y sm:divide-y-0 divide-ink/12 max-w-[1000px]">
            {REQUIREMENTS[currentLang].map((r, i) => (
              <Reveal key={i} as="li" delay={0.04 * i} amount={0.6} className="py-4 flex gap-4 sm:border-t sm:border-ink/12"><span className="w-7 h-7 rounded-full bg-sea/50 flex items-center justify-center shrink-0 text-ink"><Check size={14} /></span><span className="t-body">{r}</span></Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-salt-2/70">
        <div className="wrap-narrow">
          <SectionHead chapter={t.faq.label} title={t.faq.title} className="mb-10" />
          <Accordion items={faqs} />
          <p className="t-small text-mute mt-6">{t.faq.contactUsDesc} <Link to="/contact" className="ulink font-semibold text-ink">{t.faq.contactUs}</Link></p>
        </div>
      </section>
    </main>
  );
};

export default Enrollment;
