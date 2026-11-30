import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, ShieldCheck, Sparkles, MapPin, Search, Clock3, Users, Check, ChevronDown, UserRound, BriefcaseBusiness } from "lucide-react";
import { services } from "@/lib/content";

const popular = [
  { title: "Personal Assistant", icon: "✦", href: "/services?category=personal-assistant" },
  { title: "Companion Support", icon: "♡", href: "/services?category=companion-support" },
  { title: "Shopping & Errands", icon: "⌖", href: "/services?category=shopping-errands" },
  { title: "Home & Repairs", icon: "⌂", href: "/services?category=home-repairs" },
  { title: "Daily Life Help", icon: "☼", href: "/services?category=daily-life" },
  { title: "Family Support", icon: "♧", href: "/services?category=family-support" },
];

const steps = [
  { n: "01", title: "Tell us what you need", text: "Choose a category or describe the help you are looking for." },
  { n: "02", title: "Explore the right people", text: "Compare available support options and choose who feels right." },
  { n: "03", title: "Connect and get it done", text: "Discuss the details and arrange help that fits your day." },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <section className="hero-shell relative">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="container relative z-10 grid items-center gap-10 pb-16 pt-12 md:grid-cols-[1.02fr_.98fr] md:pb-24 md:pt-16">
          <div className="max-w-2xl">
            <div className="eyebrow"><span className="eyebrow-dot" /> DAILY LIFE, A LITTLE EASIER</div>
            <h1 className="hero-title mt-6">What do you need help with <span>today?</span></h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 md:text-lg">Find trusted everyday assistance, discover helpful people and make more room for what matters.</p>
            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-700"/> People-first support</span>
              <span className="inline-flex items-center gap-2"><Heart size={17} className="text-emerald-700"/> Help for your family</span>
            </div>
          </div>
          <div className="hero-art relative mx-auto w-full max-w-[520px]">
            <div className="hero-art-backdrop" />
            <div className="hero-main-card">
              <div className="flex items-center justify-between"><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold tracking-wide text-emerald-800">YOUR EVERYDAY SUPPORT</span><span className="grid size-10 place-items-center rounded-full bg-amber-100 text-amber-700"><Sparkles size={19}/></span></div>
              <div className="hero-illustration mt-5"><div className="illustration-sun"/><div className="illustration-arch"><div className="person person-one"><span className="person-head"/><span className="person-body"/></div><div className="person person-two"><span className="person-head"/><span className="person-body"/></div><div className="illustration-plant"><i/><i/><i/></div></div></div>
              <div className="mt-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">A helping hand, when you need it</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">Make room for what matters.</h2><p className="mt-2 text-sm leading-6 text-slate-500">From everyday errands to thoughtful family support, start with what you need.</p></div>
            </div>
            <div className="floating-note floating-note-top"><span className="note-icon"><ShieldCheck size={17}/></span><span><b>Support that fits you</b><small>Flexible everyday assistance</small></span></div>
            <div className="floating-note floating-note-bottom"><span className="note-icon note-icon-warm"><Heart size={17}/></span><span><b>For the people you love</b><small>Family support across distance</small></span></div>
          </div>
        </div>
        <div className="container relative z-20 -mb-12">
          <div className="home-search-wrap">
            <div className="home-search-heading"><div><p className="section-kicker">START YOUR SEARCH</p><h2>What are you looking for?</h2></div><span className="search-heading-note">One place for everyday help</span></div>
            <div className="search-choice-grid">
              <form action="/services" className="search-choice-card">
                <span className="search-choice-icon"><BriefcaseBusiness size={21}/></span>
                <div className="search-choice-copy"><strong>Find a service</strong><small>What kind of help do you need?</small></div>
                <label className="search-field"><Search size={18}/><span className="sr-only">Service you need</span><input name="q" placeholder="e.g. Personal assistant, errands..." /></label>
                <label className="search-field"><MapPin size={18}/><span className="sr-only">Location</span><input name="location" placeholder="City or area" /></label>
                <button className="btn btn-primary search-submit">Search services <ArrowRight size={17}/></button>
              </form>
              <form action="/services" className="search-choice-card search-choice-card-alt">
                <input type="hidden" name="type" value="assistant"/>
                <span className="search-choice-icon search-choice-icon-gold"><UserRound size={21}/></span>
                <div className="search-choice-copy"><strong>Find a person</strong><small>Who would you like to find?</small></div>
                <label className="search-field"><UserRound size={18}/><span className="sr-only">Person or skill</span><input name="q" placeholder="Name, skill or type of support" /></label>
                <label className="search-field"><MapPin size={18}/><span className="sr-only">Location</span><input name="location" placeholder="City or area" /></label>
                <button className="btn btn-secondary search-submit">Find assistance <ArrowRight size={17}/></button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-28 md:pt-32">
        <div className="container">
          <div className="section-heading-row"><div><p className="section-kicker">BROWSE BY CATEGORY</p><h2 className="section-title">Explore the help you need.</h2><p className="section-intro">Start with a category. Find the right kind of everyday support for your plans, home and family.</p></div><Link href="/services" className="text-link hidden sm:inline-flex">All categories <ArrowUpRight size={17}/></Link></div>
          <div className="category-browse-grid mt-9">{popular.map((item, index) => <Link href={item.href} key={item.title} className="category-browse-card"><span className={`category-browse-icon category-browse-icon-${index % 3}`}>{item.icon}</span><span className="category-browse-title">{item.title}</span><ArrowUpRight size={17} className="category-browse-arrow"/></Link>)}</div>
        </div>
      </section>

      <section className="section bg-[#f6f9f7]">
        <div className="container">
          <div className="section-heading-row"><div><p className="section-kicker">WAYS WE CAN HELP</p><h2 className="section-title">Support for real life.</h2><p className="section-intro">Different days call for different kinds of help. Discover the support that fits your life.</p></div><Link href="/services" className="text-link hidden sm:inline-flex">Explore all services <ArrowUpRight size={17}/></Link></div>
          <div className="service-grid mt-9">{services.map((service, index) => <Link href={`/services?category=${service.slug}`} key={service.title} className="service-tile group"><div className="flex items-start justify-between"><span className={`service-icon service-icon-${index % 3}`}>{service.icon}</span><ArrowUpRight size={19} className="mt-1 text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-700"/></div><h3 className="mt-6 text-lg font-bold text-slate-900">{service.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{service.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">Explore category <span aria-hidden="true">→</span></span></Link>)}</div>
        </div>
      </section>

      <section className="section"><div className="container grid gap-12 md:grid-cols-[.8fr_1.2fr] md:items-center"><div><p className="section-kicker">HOW DLA WORKS</p><h2 className="section-title">Getting a helping hand should feel easy.</h2><p className="section-intro mt-4">A clear path from the first search to the support you need.</p><Link href="/how-it-works" className="btn btn-primary mt-7">How it works <ArrowRight size={17}/></Link></div><div className="steps-list">{steps.map((step) => <div className="step-row" key={step.n}><span className="step-number">{step.n}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><Check className="step-check" size={20}/></div>)}</div></div></section>

      <section className="section bg-[#f6f9f7]"><div className="container"><div className="family-panel"><div className="family-copy"><p className="section-kicker !text-amber-200">A LITTLE CLOSER, EVEN FROM FAR AWAY</p><h2>Care for your family.<br/><span>Peace of mind for you.</span></h2><p>Live in another city or country? Explore ways to arrange everyday assistance for the people who matter to you.</p><Link href="/family-booking" className="btn btn-light mt-7">Discover family booking <ArrowRight size={17}/></Link></div><div className="family-art" aria-hidden="true"><div className="family-ring ring-one"/><div className="family-ring ring-two"/><div className="family-heart"><Heart size={54} fill="currentColor"/></div><span className="family-caption caption-one">A thoughtful gesture</span><span className="family-caption caption-two">Across any distance</span></div></div></div></section>

      <section className="section pt-0"><div className="container"><div className="provider-panel"><div><p className="section-kicker">FOR PEOPLE WHO MAKE A DIFFERENCE</p><h2 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">Your skills can make someone’s day easier.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Offer your time, experience and practical skills to people looking for everyday support.</p></div><Link href="/become-a-provider" className="btn btn-primary shrink-0">Become a provider <ArrowUpRight size={17}/></Link></div></div></section>
    </main>
  );
}
