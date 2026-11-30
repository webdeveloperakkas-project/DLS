import Link from "next/link";
import { ArrowUpRight, FileText, Image, LayoutTemplate, ListChecks, Settings2, Users } from "lucide-react";

const modules = [
  { title: "Website content", description: "Preview homepage text and page content.", href: "/admin/content", icon: FileText },
  { title: "Header & navigation", description: "Planned controls for menus and location options.", href: "/admin/header", icon: LayoutTemplate },
  { title: "Footer manager", description: "Planned controls for footer links and brand details.", href: "/admin/footer", icon: Settings2 },
  { title: "Services & categories", description: "Planned service descriptions, visibility and ordering.", href: "/admin/services", icon: ListChecks },
  { title: "Media library", description: "Planned connection for approved images and service media.", href: "/admin/media", icon: Image },
  { title: "Bookings & providers", description: "Planned operational tools for bookings and provider profiles.", href: "/admin/operations", icon: Users },
];

export default function Admin() {
  return <main className="min-h-[70vh] bg-[#f5f8f6] py-12"><div className="container">
    <p className="font-bold uppercase tracking-widest text-emerald-700">DLA control center</p>
    <h1 className="mt-2 text-4xl font-black text-slate-950">Website workspace</h1>
    <p className="mt-2 max-w-2xl text-slate-600">A starting point for managing the DLA website. The modules below are interface scaffolds, not connected publishing tools yet.</p>
    <div className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{modules.map(({title,description,href,icon:Icon})=><Link href={href} key={title} className="card transition hover:-translate-y-1 hover:border-emerald-300"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={20}/></span><h2 className="mt-4 text-xl font-bold text-slate-950">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p><span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">Open module <ArrowUpRight size={14}/></span></Link>)}</div>
    <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950"><strong>Important:</strong> Admin authentication, server-side role checks, database persistence and audit logging are not implemented yet. Do not use this scaffold to publish real content or manage live customer data until those protections are complete.</div>
  </div></main>;
}
