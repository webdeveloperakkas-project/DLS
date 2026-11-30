import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, UserRound, BriefcaseBusiness, HeartHandshake, House, ShoppingBag, Users, Wrench, Sparkles } from "lucide-react";
import { Location } from "./location";

const serviceGroups = [
  { title: "Personal support", items: [{ label: "Personal Assistant", href: "/services?category=personal-assistant", icon: UserRound }, { label: "Companion Support", href: "/services?category=companion-support", icon: HeartHandshake }, { label: "Elderly & Family Support", href: "/services?category=family-support", icon: Users }] },
  { title: "Everyday tasks", items: [{ label: "Shopping & Errands", href: "/services?category=shopping-errands", icon: ShoppingBag }, { label: "Daily Life Assistance", href: "/services?category=daily-life", icon: Sparkles }, { label: "Home & Repairs", href: "/services?category=home-repairs", icon: House }] },
];

export function Header() {
  return (
    <header className="site-header sticky top-0 z-50">
      <div className="container header-main">
        <Link href="/" aria-label="DLA home" className="brand-lockup">
          <span className="brand-mark">D</span>
          <span className="brand-type"><strong>DLA<span>.</span></strong><small>DAILY LIFE ASSISTANT</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/services" className="nav-link">Find help</Link>
          <details className="nav-dropdown">
            <summary className="nav-link nav-summary">Categories <ChevronDown size={14}/></summary>
            <div className="mega-menu">
              <div className="mega-menu-top"><div><span className="mega-eyebrow">EXPLORE DLA</span><h3>What can we help with?</h3><p>Browse support by the things that matter in everyday life.</p></div><Link href="/services" className="mega-all-link">All categories <ArrowUpRight size={15}/></Link></div>
              <div className="mega-groups">{serviceGroups.map((group) => <div className="mega-group" key={group.title}><h4>{group.title}</h4>{group.items.map((item) => { const Icon = item.icon; return <Link href={item.href} key={item.label} className="mega-item"><span><Icon size={17}/></span>{item.label}<ArrowUpRight size={14}/></Link>; })}</div>)}</div>
              <Link href="/family-booking" className="mega-family"><span><HeartHandshake size={19}/></span><div><strong>Family Booking</strong><small>Arrange thoughtful support for loved ones, wherever you are.</small></div><ArrowUpRight size={16}/></Link>
            </div>
          </details>
          <Link href="/how-it-works" className="nav-link">How it works</Link>
          <Link href="/become-a-provider" className="nav-link">Earn with DLA</Link>
          <Link href="/about" className="nav-link">About</Link>
        </nav>
        <div className="header-actions">
          <div className="header-location"><Location /></div>
          <Link href="/login" className="login-link">Log in</Link>
          <Link href="/signup" className="header-cta">Get started <ArrowUpRight size={15}/></Link>
          <details className="mobile-menu">
            <summary aria-label="Open navigation menu"><Menu size={22}/></summary>
            <div className="mobile-menu-panel">
              <Link href="/services">Find help</Link><Link href="/services">Browse categories</Link><Link href="/how-it-works">How it works</Link><Link href="/become-a-provider">Earn with DLA</Link><Link href="/family-booking">Family Booking</Link><Link href="/about">About DLA</Link><Link href="/login">Log in</Link><Link href="/signup">Get started</Link>
            </div>
          </details>
        </div>
      </div>
      <div className="category-ribbon"><div className="container category-ribbon-inner"><span className="ribbon-label">POPULAR:</span>{serviceGroups.flatMap(group => group.items).slice(0,5).map(item => <Link href={item.href} key={item.label}>{item.label}</Link>)}<Link href="/services" className="ribbon-all">View all <ArrowUpRight size={13}/></Link></div></div>
    </header>
  );
}
