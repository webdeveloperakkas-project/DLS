import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles, Users } from "lucide-react";

const values = [
  { icon: HeartHandshake, title: "People come first", text: "Good support starts by listening, understanding each person’s needs and treating everyone with dignity." },
  { icon: ShieldCheck, title: "Trust through clarity", text: "Clear service information, honest expectations and responsible verification are central to a dependable experience." },
  { icon: Sparkles, title: "Everyday life, made easier", text: "From a small errand to ongoing family support, we want it to feel simpler to find the right help." },
];

export default function About() {
  return <main>
    <section className="relative overflow-hidden bg-[#f5f8f6] py-20 sm:py-28">
      <div className="container relative">
        <p className="text-xs font-extrabold uppercase tracking-[.22em] text-emerald-700">A little about DLA</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">Life feels lighter when the right help is close.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">Daily Life Assistant is being built to make everyday assistance easier to discover, understand and arrange—for yourself and for the people you care about.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href="/services" className="btn btn-primary">Explore support <ArrowRight size={17}/></Link><Link href="/how-it-works" className="btn">How DLA works</Link></div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-emerald-100/70 blur-3xl"/>
    </section>
    <section className="container section">
      <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700">Our purpose</p><h2 className="mt-4 text-3xl font-black leading-tight text-slate-950 sm:text-4xl">A more thoughtful way to get everyday support.</h2></div>
        <div className="space-y-5 text-base leading-8 text-slate-600"><p>Finding help should not feel like another task on an already busy day. DLA brings different kinds of personal, practical and family assistance into one easy-to-explore place.</p><p>We are shaping the experience around clear choices, useful information and a smooth journey from discovering a service to arranging the support that fits.</p></div>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-3">{values.map(({icon:Icon,title,text})=><article className="card" key={title}><span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Icon size={21}/></span><h3 className="mt-5 text-xl font-bold text-slate-950">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{text}</p></article>)}</div>
      <div className="mt-14 rounded-3xl bg-[#0d6848] px-7 py-10 text-white sm:px-12 sm:py-12"><div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"><div><Users size={25}/><h2 className="mt-4 text-2xl font-black">Let’s make everyday life easier.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/85">Explore the support you need or join the community of people who want to help.</p></div><Link href="/services" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-emerald-900">Find support <ArrowRight size={16}/></Link></div></div>
    </section>
  </main>;
}
