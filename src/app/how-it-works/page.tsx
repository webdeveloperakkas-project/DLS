import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, Search, UserRoundCheck } from "lucide-react";

const steps = [
  { icon: Search, number: "01", title: "Tell us what you need", text: "Explore the support categories and search by the task, service or skill you have in mind." },
  { icon: UserRoundCheck, number: "02", title: "Review your options", text: "Read service details and compare the information available so you can decide what suits you." },
  { icon: ClipboardList, number: "03", title: "Arrange the support", text: "Follow the booking process and share the details needed to coordinate the help you’re looking for." },
];

export default function HowItWorks() {
  return <main>
    <section className="bg-[#f5f8f6] py-16 sm:py-24"><div className="container"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700">Simple by design</p><h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">A clearer path from need to support.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">DLA is designed to make finding everyday assistance feel straightforward, with useful information at each step.</p></div></section>
    <section className="container section"><div className="grid gap-5 md:grid-cols-3">{steps.map(({icon:Icon,number,title,text})=><article className="card relative overflow-hidden" key={number}><div className="flex items-center justify-between"><span className="text-sm font-black tracking-widest text-emerald-700">STEP {number}</span><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Icon size={22}/></span></div><h2 className="mt-7 text-xl font-bold text-slate-950">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{text}</p></article>)}</div>
      <div className="mt-10 rounded-3xl border border-emerald-100 bg-white p-7 sm:p-10"><div className="flex flex-col gap-5 sm:flex-row sm:items-start"><CheckCircle2 className="shrink-0 text-emerald-700" size={26}/><div><h2 className="text-2xl font-black text-slate-950">Designed around informed choices</h2><p className="mt-3 max-w-3xl leading-7 text-slate-600">Service availability, provider profiles, booking confirmation and payment options will depend on the features enabled in each launch area. Always review the details shown before arranging support.</p></div></div></div>
      <div className="mt-10 text-center"><h2 className="text-2xl font-black text-slate-950">Ready to explore?</h2><p className="mt-2 text-slate-600">Start with the kind of help you’re looking for.</p><Link href="/services" className="btn btn-primary mt-5">Browse support <ArrowRight size={17}/></Link></div>
    </section>
  </main>;
}
