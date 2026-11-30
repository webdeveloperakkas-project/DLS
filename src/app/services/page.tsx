
import Link from "next/link";
import { ArrowRight, Search, UserRound } from "lucide-react";
import { services } from "@/lib/content";

type SearchParams = { q?: string; category?: string; type?: string; location?: string };

export default async function Services({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = (params.q || "").trim().toLowerCase();
  const category = (params.category || "").trim().toLowerCase();
  const assistantMode = params.type === "assistant";
  const filtered = services.filter((service) => {
    const matchesCategory = !category || service.slug === category;
    const matchesQuery = !query || `${service.title} ${service.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return (
    <main className="container section">
      <p className="font-bold uppercase tracking-widest text-emerald-700">{assistantMode ? "Find people who can help" : "DLA marketplace"}</p>
      <h1 className="mt-2 text-4xl font-black">{assistantMode ? "Find the right person" : "Explore everyday support"}</h1>
      <p className="mt-3 max-w-2xl text-slate-600">{assistantMode ? "Choose the kind of support or skill you need. Provider discovery will grow here as profiles become available." : "Browse practical, personal and family support for everyday life."}</p>
      <form action="/services" className="mt-7 grid gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:grid-cols-[1fr_1fr_auto]">
        {assistantMode && <input type="hidden" name="type" value="assistant" />}
        <label className="search-field"><Search size={18}/><span className="sr-only">Search</span><input name="q" defaultValue={params.q || ""} placeholder={assistantMode ? "Search by skill or support type" : "What kind of help do you need?"}/></label>
        <label className="search-field"><span className="sr-only">Location</span><input name="location" defaultValue={params.location || ""} placeholder="City or area"/></label>
        <button className="btn btn-primary"><span>{assistantMode ? "Search people" : "Search services"}</span><ArrowRight size={17}/></button>
      </form>
      {query && <p className="mt-6 text-sm text-slate-500">Showing category matches for <strong className="text-slate-800">“{params.q}”</strong></p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => <Link href={`/services?category=${service.slug}`} key={service.slug} className="card"><div className="text-3xl text-emerald-700">{service.icon}</div><h2 className="mt-4 text-xl font-bold">{service.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{service.description}</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800">Explore category <ArrowRight size={15}/></span></Link>)}
      </div>
      {filtered.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-8 text-center"><UserRound className="mx-auto text-emerald-700" size={28}/><h2 className="mt-3 text-lg font-bold text-slate-900">No exact category match yet</h2><p className="mt-2 text-sm text-slate-600">Try a broader search or browse all available categories.</p><Link href="/services" className="btn btn-primary mt-5">View all services</Link></div>}
    </main>
  );
}
