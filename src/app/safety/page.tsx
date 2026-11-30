import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  HeartHandshake,
  LockKeyhole,
  MessageCircleWarning,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";

const principles = [
  {
    icon: UserRoundCheck,
    title: "Know who you are booking",
    text: "Review a provider’s profile, experience, service details and any verification information shown before you make a decision.",
  },
  {
    icon: ClipboardCheck,
    title: "Keep booking details clear",
    text: "Agree on the task, timing, location, responsibilities and price before the service begins. Keep important details in your booking records where available.",
  },
  {
    icon: MessageCircleWarning,
    title: "Speak up about a concern",
    text: "If something feels wrong, pause the arrangement and contact the DLA team through the available support channel. Share clear details so the concern can be reviewed.",
  },
  {
    icon: LockKeyhole,
    title: "Share information thoughtfully",
    text: "Only provide information needed to arrange the service. Avoid sharing passwords, banking PINs, one-time codes or other sensitive credentials with anyone.",
  },
];

const beforeBooking = [
  "Read the provider profile and service description carefully.",
  "Confirm the total price, schedule, location and scope of work in advance.",
  "For an in-person visit, let someone you trust know the arrangement.",
  "Keep communication and any agreed changes documented.",
  "Do not send passwords, PINs, OTPs or unnecessary identity documents.",
];

export default function Safety() {
  return (
    <main className="overflow-hidden bg-white">
      <section className="relative border-b border-emerald-950/[0.06] bg-[linear-gradient(120deg,#f0f8f2_0%,#f8fbf8_58%,#fff8e9_100%)]">
        <div className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-emerald-100/70 blur-3xl" />
        <div className="container relative grid gap-12 py-16 md:grid-cols-[1.15fr_.85fr] md:items-center md:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[.16em] text-emerald-800">
              <ShieldCheck size={15} /> Safety &amp; trust
            </div>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-[1.06] tracking-[-.055em] text-[#17382b] sm:text-5xl lg:text-6xl">
              Everyday help should feel <span className="text-[#159c65]">safe and clear.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              Trust is built through clear information, thoughtful decisions and honest communication. Here are practical ways DLA users can make more informed choices when arranging everyday assistance.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/services" className="btn btn-primary">Explore services <ArrowRight size={16} /></Link>
              <a href="#before-you-book" className="btn btn-quiet">Before you book</a>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[390px]">
            <div className="absolute inset-5 rounded-[38px] bg-[#dcefe1] rotate-6" />
            <div className="relative rounded-[30px] border border-white bg-white/90 p-7 shadow-[0_25px_70px_rgba(25,65,43,.13)] backdrop-blur">
              <div className="grid size-16 place-items-center rounded-2xl bg-[#e7f4eb] text-[#128253]">
                <ShieldCheck size={34} strokeWidth={1.8} />
              </div>
              <p className="mt-7 text-xs font-extrabold uppercase tracking-[.16em] text-emerald-700">The DLA approach</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#17382b]">Clarity before convenience.</h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Know the service, understand the arrangement and make a choice that feels right for you.
              </p>
              <div className="mt-7 space-y-3 border-t border-slate-100 pt-5">
                {["Clear service information", "Informed booking decisions", "Respectful communication"].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <span className="grid size-6 place-items-center rounded-full bg-emerald-50 text-emerald-700"><BadgeCheck size={15} /></span>
                    {item}
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[11px] leading-5 text-slate-400">
                These are safety principles, not a guarantee that every provider or service has been independently verified.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="max-w-2xl">
          <p className="section-kicker">A thoughtful marketplace</p>
          <h2 className="section-title">Make informed choices at every step.</h2>
          <p className="section-intro">
            A good experience starts with useful information and realistic expectations. Keep these four principles in mind when using a daily assistance service.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {principles.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="rounded-[22px] border border-[#e6eee9] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(25,65,43,.07)] sm:p-7">
              <div className={`grid size-12 place-items-center rounded-2xl ${index % 2 === 0 ? "bg-[#e8f5ec] text-[#138257]" : "bg-[#fff3dc] text-[#a8731e]"}`}>
                <Icon size={23} strokeWidth={1.8} />
              </div>
              <h3 className="mt-5 text-lg font-extrabold tracking-tight text-[#1c3a2c]">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-500">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="before-you-book" className="bg-[#f5f8f6]">
        <div className="container grid gap-10 py-16 md:grid-cols-[.85fr_1.15fr] md:items-center md:py-20">
          <div>
            <p className="section-kicker">A quick checklist</p>
            <h2 className="section-title">Before you book, take a moment.</h2>
            <p className="section-intro">
              A few simple checks can help prevent misunderstandings and make expectations clear for both sides.
            </p>
            <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-800 shadow-sm">
              <HeartHandshake size={16} /> Your comfort matters
            </div>
          </div>
          <div className="rounded-[24px] border border-[#e4ece6] bg-white p-6 shadow-[0_16px_45px_rgba(25,65,43,.05)] sm:p-8">
            <ul className="space-y-5">
              {beforeBooking.map((item, index) => (
                <li key={item} className="flex gap-4">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8f5ec] text-xs font-extrabold text-[#138257]">{index + 1}</span>
                  <span className="pt-0.5 text-sm leading-6 text-slate-600">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0d6848] px-7 py-10 text-white sm:px-11 sm:py-12">
          <div className="absolute -right-16 -top-24 size-72 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-10 size-48 rounded-full border border-white/10" />
          <div className="relative max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#f3ce76]">
              <HeartHandshake size={16} /> Need help?
            </div>
            <h2 className="mt-4 text-3xl font-black tracking-[-.04em] sm:text-4xl">If something doesn’t feel right, don’t ignore it.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/80">
              Stop the interaction if you feel unsafe. In an immediate emergency, contact your local emergency services first. For a booking-related concern, use the support or contact options available on DLA and provide the relevant details.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/about" className="btn btn-light">Contact &amp; about DLA <ArrowRight size={16} /></Link>
              <Link href="/how-it-works" className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-5 text-sm font-bold text-white transition hover:bg-white/10">How it works</Link>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-7 max-w-3xl text-center text-xs leading-6 text-slate-400">
          DLA’s safety information is intended as general guidance. Features, checks and support processes may vary by location and service. Do not assume a provider is verified unless the platform explicitly displays a completed verification status.
        </p>
      </section>
    </main>
  );
}
