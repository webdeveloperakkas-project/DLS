
import Link from "next/link";
const sections=["header","footer","services","media","operations"];
export function generateStaticParams(){return sections.map(section=>({section}));}
export default async function AdminSection({params}:{params:Promise<{section:string}>}){const {section}=await params;return <main className="container section"><Link href="/admin" className="text-sm font-bold text-emerald-700">← CMS Dashboard</Link><h1 className="mt-4 text-3xl font-black capitalize">{section.replaceAll("-"," ")}</h1><p className="mt-3 max-w-2xl text-slate-600">This CMS module is scaffolded. Connect create, edit, delete, ordering and publish workflows to Supabase with server-side authorization.</p></main>}
