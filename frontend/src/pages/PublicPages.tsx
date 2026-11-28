import { Link } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, BadgeCheck, CalendarCheck, Check, ChevronRight,
  Clock3, HeartHandshake, MapPin, ShieldPlus, Sparkles, Stethoscope, UsersRound,
} from "lucide-react";
import { Button, Card } from "../components/ui";

const reasons = [
  { icon: HeartHandshake, title: "A familiar face beside you", text: "Choose an available, verified care companion for the hospital visit ahead." },
  { icon: MapPin, title: "Thoughtfully planned travel", text: "See the service and estimated companion travel costs before you confirm." },
  { icon: ShieldPlus, title: "Care with clarity", text: "Appointment details, booking progress, and payment confirmation stay together." },
];

export function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#eff8f4]">
        <div className="pointer-events-none absolute -right-36 -top-56 h-[650px] w-[650px] rounded-full border border-forest/10" />
        <div className="pointer-events-none absolute -right-12 -top-28 h-[470px] w-[470px] rounded-full border border-forest/10" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24 lg:px-8 lg:py-28">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white/80 px-3.5 py-2 text-xs font-semibold text-forest"><Sparkles size={14} /> Thoughtful support for the moments that matter</span>
            <h1 className="mt-7 max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-.045em] text-ink sm:text-6xl">Better care is <span className="text-forest">better together.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">A trusted companion for hospital visits, appointments and the journey around them — giving families a little more peace of mind.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/register"><Button className="px-6">Find a care companion <ArrowRight size={17} /></Button></Link><Link to="/how-it-works"><Button variant="secondary" className="px-6">How it works</Button></Link></div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-muted"><span className="inline-flex items-center gap-2"><BadgeCheck size={16} className="text-forest" />Verified companions</span><span className="inline-flex items-center gap-2"><CalendarCheck size={16} className="text-forest" />Simple scheduling</span><span className="inline-flex items-center gap-2"><Check size={16} className="text-forest" />Transparent estimates</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -left-7 top-16 z-10 rounded-2xl bg-white p-4 shadow-soft sm:-left-12"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-forest"><HeartHandshake size={20} /></span><p className="mt-3 text-sm font-bold text-ink">Care, on your side</p><p className="mt-1 text-xs text-muted">One step at a time</p></div>
            <div className="overflow-hidden rounded-[2rem] border border-white bg-[#dcefe7] p-4 shadow-soft sm:p-6">
              <div className="relative flex h-[330px] items-center justify-center overflow-hidden rounded-[1.5rem] bg-[#c4e1d5] sm:h-[390px]">
                <div className="absolute left-[-10%] top-[16%] h-56 w-56 rounded-full bg-[#f7efe2]" /><div className="absolute bottom-[-20%] right-[-8%] h-72 w-72 rounded-full bg-[#a7d0bc]" />
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(#176b57 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
                <div className="relative grid h-48 w-48 place-items-center rounded-full border-[18px] border-white/40 bg-[#f1c5a9] shadow-inner">
                  <div className="absolute -top-5 h-24 w-24 rounded-[48%] bg-[#45362f]" />
                  <div className="relative mt-20 flex h-28 w-32 items-center justify-center rounded-t-[55%] bg-forest text-white"><HeartHandshake size={45} /></div>
                </div>
                <span className="absolute bottom-6 left-5 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-ink shadow"><MapPin size={14} className="text-coral" />Hospital visit, made easier</span>
              </div>
            </div>
            <div className="absolute -bottom-5 right-0 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft sm:-right-7"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff3ec] text-coral"><Clock3 size={19} /></span><div><p className="text-sm font-bold text-ink">Support that fits</p><p className="mt-0.5 text-xs text-muted">Choose your service duration</p></div></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-forest">A little more support</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Make the day feel more manageable</h2><p className="mt-4 leading-7 text-muted">From finding a nearby companion to keeping the booking details in one place, StartoCare helps make care journeys feel less complicated.</p></div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">{reasons.map(({ icon: Icon, title, text }, index) => <Card key={title} className="relative overflow-hidden p-7"><span className="absolute right-5 top-5 text-xs font-bold text-[#a6b8b1]">0{index + 1}</span><span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><Icon size={22} /></span><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p></Card>)}</div>
      </section>
      <section className="bg-forest text-white"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center lg:px-8"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-white/65">Start with one simple step</p><h2 className="mt-3 text-3xl font-semibold">Let’s make your next visit easier.</h2></div><Link to="/register"><Button variant="secondary">Create your account <ArrowDownRight size={16} /></Button></Link></div></section>
    </>
  );
}

const pages: Record<string, { title: string; intro: string; points: { title: string; text: string }[] }> = {
  about: {
    title: "Care feels better when you’re not alone.",
    intro: "StartoCare connects families with verified companions for hospital visits and appointment journeys. We focus on making the practical steps — finding support, planning, and keeping details together — feel a little easier.",
    points: [{ title: "People first", text: "We build around the experience of patients and the families who care for them." }, { title: "Clear by design", text: "Booking details and backend-calculated estimates are presented before you commit." }, { title: "Local companions", text: "The service currently surfaces verified companions within the backend’s supported nearby search area." }],
  },
  services: {
    title: "Support around your appointment.",
    intro: "The current service supports booking a care companion for a scheduled hospital visit, with service duration and companion travel estimates based on the selected travel plan.",
    points: [{ title: "Companion booking", text: "Search for a verified companion near your chosen location and request their support." }, { title: "Appointment details", text: "Keep the patient, hospital, date, and time with the booking." }, { title: "Travel estimate", text: "The booking service calculates companion route legs and costs using its configured rates." }],
  },
  "how-it-works": {
    title: "A clearer path to care support.",
    intro: "StartoCare’s current booking flow connects verified companions, appointment details, server-calculated pricing and secure payment confirmation.",
    points: [{ title: "01 · Create an account", text: "Verify your email address with a one-time code and set up your family account." }, { title: "02 · Find nearby support", text: "Search by your location and select an available verified companion." }, { title: "03 · Plan your visit", text: "Share appointment details, select a supported duration and travel plan, then review the backend estimate." }, { title: "04 · Confirm and follow along", text: "Create the booking, complete Razorpay checkout, and view the booking status in your dashboard." }],
  },
  pricing: {
    title: "Pricing, without guesswork.",
    intro: "Your booking estimate is calculated by the StartoCare backend from active service durations and the configured travel rates. Final values are shown before booking creation.",
    points: [{ title: "Service amount", text: "Set by the service duration currently available in the booking service." }, { title: "Companion travel", text: "Calculated from route distance and administrator-configured per-leg and per-kilometer rates." }, { title: "Payment", text: "The payment service creates a Razorpay order for the backend-calculated total and verifies capture server-side." }],
  },
  faq: {
    title: "A few things you might be wondering.",
    intro: "Here are answers based on what StartoCare currently supports.",
    points: [
      { title: "How do I find a companion?", text: "Sign in as a family user and search using your current location or coordinates. Search results are limited to verified companions within 8 km." },
      { title: "How is my estimate calculated?", text: "The booking service uses an active service duration, the selected travel plan, route distances and its configured fare rates. If pricing or route configuration is unavailable, the service returns an error instead of a guessed amount." },
      { title: "Can I cancel a booking?", text: "Family users can cancel bookings while they are pending, confirmed or companion-assigned. The backend enforces the valid states." },
      { title: "Can I see notifications?", text: "The current notification service sends event-driven notifications but does not expose a user inbox or notification list endpoint." },
      { title: "How are payments confirmed?", text: "The frontend sends Razorpay checkout values to the payment service. Payment is marked paid only after backend signature and capture checks." },
    ],
  },
};

function InfoPage({ page }: { page: keyof typeof pages }) {
  const content = pages[page];
  return <section className="mx-auto max-w-5xl px-5 py-16 sm:py-24"><p className="text-xs font-bold uppercase tracking-[.2em] text-forest">StartoCare</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">{content.title}</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-muted">{content.intro}</p><div className="mt-12 grid gap-4 sm:grid-cols-2">{content.points.map((point) => <Card key={point.title} className="p-6"><span className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-mint text-forest"><ChevronRight size={20} /></span><h2 className="font-semibold">{point.title}</h2><p className="mt-2 text-sm leading-6 text-muted">{point.text}</p></Card>)}</div><div className="mt-10"><Link to="/register"><Button>Get started <ArrowRight size={16} /></Button></Link></div></section>;
}

export function AboutPage() { return <InfoPage page="about" />; }
export function ServicesPage() { return <InfoPage page="services" />; }
export function HowItWorksPage() { return <InfoPage page="how-it-works" />; }
export function PricingPage() { return <InfoPage page="pricing" />; }
export function FaqPage() { return <InfoPage page="faq" />; }

export function ContactPage() {
  return <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-24 md:grid-cols-[.9fr_1.1fr]"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-forest">We’re here to help</p><h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink">Let’s talk about care.</h1><p className="mt-5 leading-7 text-muted">For questions about an existing booking, sign in and use your booking reference when contacting your StartoCare support team.</p><div className="mt-8 flex items-center gap-3 text-sm text-muted"><Stethoscope size={19} className="text-forest" /> Support contact details have not been configured in the backend.</div></div><Card className="p-8"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><UsersRound size={23} /></span><h2 className="mt-5 text-xl font-semibold">Your care space</h2><p className="mt-2 text-sm leading-6 text-muted">Manage profile information, appointment bookings and companion support from one secure dashboard.</p><Link className="mt-6 inline-flex" to="/login"><Button>Sign in to your account <ArrowRight size={16} /></Button></Link></Card></section>;
}
