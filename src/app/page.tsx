import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, ShieldCheck, Sparkles, MapPin, Search, Clock3, Users, Check } from "lucide-react";
import { services, siteContent } from "@/lib/content";

const steps = [
  { n: "01", title: "Tell us what would help", text: "Choose a service and share a few details about what you need." },
  { n: "02", title: "Find your kind of support", text: "Explore the available service options and choose what feels right." },
  { n: "03", title: "Make everyday easier", text: "Arrange the help you need, at a time that works for you." },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <section className="hero-shell relative">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="container relative z-10 grid items-center gap-12 pb-16 pt-14 md:grid-cols-[1.05fr_.95fr] md:pb-24 md:pt-20">
          <div className="max-w-2xl">
            <div className="eyebrow"><span className="eyebrow-dot" /> EVERYDAY SUPPORT, WITH A HUMAN TOUCH</div>
            <h1 className="hero-title mt-6">A little help can make <span>every day</span> feel lighter.</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 md:text-lg">{siteContent.heroText}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/services" className="btn btn-primary">Explore assistance <ArrowRight size={18} /></Link>
              <Link href="/how-it-works" className="btn btn-quiet">See how it works <ArrowUpRight size={17} /></Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
              <span className="inline-flex items-center gap-2"><Heart size={16} className="text-emerald-700" /> People-first support</span>
              <span className="inline-flex items-center gap-2"><Clock3 size={16} className="text-emerald-700" /> Flexible help</span>
              <span className="inline-flex items-center gap-2"><Users size={16} className="text-emerald-700" /> Support for families</span>
            </div>
          </div>

          <div className="hero-art relative mx-auto w-full max-w-[540px]">
            <div className="hero-art-backdrop" />
            <div className="hero-main-card">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800">YOUR DAY, WITH A HAND</span>
                <span className="grid size-10 place-items-center rounded-full bg-amber-100 text-amber-700"><Sparkles size={19}/></span>
              </div>
              <div className="hero-illustration mt-5">
                <div className="illustration-sun" />
                <div className="illustration-arch">
                  <div className="person person-one"><span className="person-head"/><span className="person-body"/></div>
                  <div className="person person-two"><span className="person-head"/><span className="person-body"/></div>
                  <div className="illustration-plant"><i/><i/><i/></div>
                </div>
              </div>
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">A more supported everyday</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Make room for what matters.</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">From the little errands to the extra care, find support that fits your life.</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-slate-500">One place. Many ways to get help.</span>
                <span className="grid size-9 place-items-center rounded-full bg-emerald-700 text-white"><ArrowUpRight size={17}/></span>
              </div>
            </div>
            <div className="floating-note floating-note-top"><span className="note-icon"><ShieldCheck size={17}/></span><span><b>Carefully considered</b><small>Designed around trust</small></span></div>
            <div className="floating-note floating-note-bottom"><span className="note-icon note-icon-warm"><Heart size={17}/></span><span><b>Help for your people</b><small>Family support, wherever you are</small></span></div>
          </div>
        </div>

        <div className="container relative z-20 -mb-10">
          <form action="/services" className="search-panel grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto] md:items-center md:p-5">
            <label className="search-field"><Search size={19}/><span className="sr-only">Service</span><input name="q" placeholder="What kind of help do you need?" /></label>
            <label className="search-field"><MapPin size={19}/><span className="sr-only">Location</span><input name="location" placeholder="Your city or area" /></label>
            <button className="btn btn-primary search-submit">Find assistance <ArrowRight size={17}/></button>
          </form>
        </div>
      </section>

      <section className="section pt-28 md:pt-32">
        <div className="container">
          <div className="section-heading-row">
            <div><p className="section-kicker">WAYS WE CAN HELP</p><h2 className="section-title">Support for real life.</h2><p className="section-intro">Different days call for different kinds of help. Start with what you need today.</p></div>
            <Link href="/services" className="text-link hidden sm:inline-flex">Explore all services <ArrowUpRight size={17}/></Link>
          </div>
          <div className="service-grid mt-9">
            {services.map((service, index) => (
              <Link href="/services" key={service.title} className="service-tile group">
                <div className="flex items-start justify-between"><span className={`service-icon service-icon-${index % 3}`}>{service.icon}</span><ArrowUpRight size={19} className="mt-1 text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"/></div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">{service.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{service.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">Discover support <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-[#f6f9f7]">
        <div className="container grid gap-12 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div><p className="section-kicker">A SIMPLE WAY FORWARD</p><h2 className="section-title">Getting a helping hand should feel easy.</h2><p className="section-intro mt-4">A clear path from the first search to the support you need.</p><Link href="/how-it-works" className="btn btn-primary mt-7">How it works <ArrowRight size={17}/></Link></div>
          <div className="steps-list">{steps.map((step) => <div className="step-row" key={step.n}><span className="step-number">{step.n}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><Check className="step-check" size={20}/></div>)}</div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="family-panel">
            <div className="family-copy"><p className="section-kicker !text-amber-200">A LITTLE CLOSER, EVEN FROM FAR AWAY</p><h2>Care for your family.<br/><span>Peace of mind for you.</span></h2><p>Live in another city or country? Explore ways to arrange everyday assistance for the people who matter to you.</p><Link href="/family-booking" className="btn btn-light mt-7">Discover family booking <ArrowRight size={17}/></Link></div>
            <div className="family-art" aria-hidden="true"><div className="family-ring ring-one"/><div className="family-ring ring-two"/><div className="family-heart"><Heart size={54} fill="currentColor"/></div><span className="family-caption caption-one">A thoughtful gesture</span><span className="family-caption caption-two">Across any distance</span></div>
          </div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container">
          <div className="provider-panel"><div><p className="section-kicker">FOR PEOPLE WHO MAKE A DIFFERENCE</p><h2 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">Your skills can make someone’s day easier.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Offer your time, experience and practical skills to people looking for everyday support.</p></div><Link href="/become-a-provider" className="btn btn-primary shrink-0">Become a provider <ArrowUpRight size={17}/></Link></div>
        </div>
      </section>
    </main>
  );
}
