import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { nav } from "@/lib/content";
import { Location } from "./location";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/[0.07] bg-white/95 backdrop-blur-xl">
      <div className="container flex min-h-[76px] items-center justify-between gap-5">
        <Link href="/" aria-label="DLA home" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-[14px] bg-emerald-700 text-sm font-black tracking-tight text-white shadow-sm">D</span>
          <span className="leading-tight"><span className="block text-[22px] font-black tracking-[-.06em] text-[#17382b]">DLA<span className="text-amber-500">.</span></span><span className="block text-[8px] font-bold uppercase tracking-[.17em] text-slate-500">Daily Life Assistant</span></span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className="text-[13px] font-semibold text-slate-600 transition hover:text-emerald-700">{item.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden md:block"><Location /></div>
          <Link href="/login" className="hidden text-sm font-bold text-slate-700 transition hover:text-emerald-700 sm:block">Log in</Link>
          <Link href="/signup" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-emerald-700 px-4 text-xs font-bold text-white transition hover:bg-emerald-800 sm:px-5 sm:text-sm">Get started <ArrowUpRight size={15}/></Link>
        </div>
      </div>
      <nav className="container flex gap-6 overflow-x-auto pb-3 lg:hidden" aria-label="Mobile navigation">
        {nav.map((item) => <Link key={item.href} href={item.href} className="shrink-0 text-xs font-semibold text-slate-600">{item.label}</Link>)}
        <Link href="/family-booking" className="shrink-0 text-xs font-semibold text-emerald-700">Family booking</Link>
      </nav>
    </header>
  );
}
