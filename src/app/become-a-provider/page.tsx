import Link from "next/link";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarCheck, HandHeart } from "lucide-react";

const highlights = [
  { icon: BriefcaseBusiness, title: "Showcase your skills", text: "Describe the practical support you can confidently provide." },
  { icon: CalendarCheck, title: "Share your availability", text: "Help people understand when and where you may be able to help." },
  { icon: BadgeCheck, title: "Build trust responsibly", text: "Submit accurate details and complete any checks required for your service." },
];

export default function BecomeProvider() {
  return <main>
    <section className="bg-[#f5f8f6] py-16 sm:py-24"><div className="container grid gap-10 lg:grid-cols-[1fr_.8fr] lg:items-center"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-emerald-700">Join the DLA community</p><h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">Make your skills matter in someone’s day.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Connect your experience with people looking for practical, personal and everyday assistance.</p><Link href="/signup?role=provider" className="btn btn-primary mt-8">Start your provider profile <ArrowRight size={17}/></Link></div><div className="rounded-[2rem] bg-[#0d6848] p-8 text-white sm:p-10"><HandHeart size={30}/><p className="mt-7 text-xs font-extrabold uppercase tracking-[.2em] text-emerald-100">A helpful community</p><h2 className="mt-3 text-3xl font-black">Good work begins with care.</h2><p className="mt-4 text-sm leading-7 text-emerald-50/85">Be clear about your skills, experience, service area and availability. Only offer tasks you are qualified and comfortable to perform.</p></div></div></section>
    <section className="container section"><h2 className="text-3xl font-black text-slate-950">Getting started</h2><div className="mt-8 grid gap-5 md:grid-cols-3">{highlights.map(({icon:Icon,title,text})=><article className="card" key={title}><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Icon size={21}/></span><h3 className="mt-5 text-lg font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{text}</p></article>)}</div><p className="mt-8 max-w-3xl text-sm leading-7 text-slate-500">Provider registration and profile review are being prepared. A verified label must only be displayed after the relevant checks have actually been completed. Registration does not guarantee work or income.</p></section>
  </main>;
}
