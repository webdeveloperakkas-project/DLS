import Link from "next/link";
import { siteContent } from "@/lib/content";

export function Footer() {
  return (
    <footer className="bg-[#103d2d] py-14 text-white">
      <div className="container grid gap-10 md:grid-cols-[1.35fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-3xl font-black tracking-tight">DLA<span className="text-amber-300">.</span></Link>
          <p className="mt-3 max-w-sm text-sm leading-7 text-emerald-50/75">{siteContent.footerText}</p>
          <p className="mt-5 text-xs font-bold uppercase tracking-[.15em] text-amber-300">{siteContent.tagline}</p>
        </div>
        <div><h3 className="text-sm font-bold">Explore</h3><div className="mt-5 grid gap-3 text-sm text-emerald-50/75"><Link href="/services">All services</Link><Link href="/how-it-works">How it works</Link><Link href="/family-booking">Family booking</Link><Link href="/become-a-provider">Become a provider</Link></div></div>
        <div><h3 className="text-sm font-bold">Help & information</h3><div className="mt-5 grid gap-3 text-sm text-emerald-50/75"><Link href="/safety">Safety & trust</Link><Link href="/about">About DLA</Link><Link href="/login">Account help</Link><Link href="/signup">Create an account</Link></div></div>
      </div>
      <div className="container mt-10 border-t border-white/15 pt-5 text-xs text-emerald-50/55">© {new Date().getFullYear()} DLA — Daily Life Assistant. All rights reserved.</div>
    </footer>
  );
}
