'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BRAND } from '../lib/constants';
import { Reveal } from '../components/motion/Reveal';
import { Stagger } from '../components/motion/Stagger';
import { SplitHeading } from '../components/motion/SplitHeading';
import { CountUp } from '../components/motion/CountUp';
import { MagneticButton } from '../components/motion/MagneticButton';
import { Hotel, Bed, Building, Sparkles, ArrowRight, MapPin, Star, BriefcaseBusiness, Building2, BadgeCheck, Users } from 'lucide-react';

export default function HomePage() {
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const requestContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = contactEmail.trim();
    if (!email) return;

    setContactSubmitted(true);
    const subject = encodeURIComponent('Haven Stays - New booking inquiry');
    const body = encodeURIComponent(`Please contact me about a stay.\n\nMy email: ${email}`);
    window.location.href = `mailto:${BRAND.SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="home-hero relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-amber-50/50 via-stone-50 to-stone-50 px-4 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div aria-hidden="true" className="home-hero__ambient">
          <span className="home-hero__glow home-hero__glow--warm" />
          <span className="home-hero__glow home-hero__glow--cool" />
        </div>
        <div className="max-w-7xl mx-auto text-center space-y-8 z-10 w-full">
          <Reveal direction="down" duration={0.6}>
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-200/80 text-amber-950 text-xs font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Modern Stays for the Mindful Traveler</span>
            </div>
          </Reveal>

          <div className="space-y-4">
            <SplitHeading
              text="Sanctuaries Designed for Modern Rest and Community"
              as="h1"
              className="max-w-6xl mx-auto text-[2.5rem] sm:text-6xl md:text-7xl font-serif tracking-tight text-slate-900 leading-[1.02]"
            />
            <Reveal direction="up" delay={0.2} duration={0.8}>
              <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-600 font-normal leading-relaxed pt-2">
                Whether you seek a weekend boutique hotel suite, a vibrant social hostel loft, or a month-long co-living residence, Haven Stays blends architectural calm with effortless hospitality.
              </p>
            </Reveal>
          </div>

          <Reveal direction="up" delay={0.4} duration={0.8}>
            <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
              <MagneticButton>
                <Link
                  href="/signin"
                  className="px-7 py-3.5 rounded-full bg-slate-900 text-white text-sm font-semibold tracking-wide hover:bg-slate-800 transition-all inline-flex items-center space-x-2 shadow-lg shadow-slate-900/10"
                >
                  <span>Explore Stays & Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticButton>
              <Link
                href="/about"
                className="px-7 py-3.5 rounded-full bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Our Philosophy
              </Link>
            </div>
          </Reveal>

          {/* Stats Bar with CountUp */}
          <Reveal direction="up" delay={0.6}>
            <div className="mt-8 w-full max-w-7xl mx-auto border-t border-slate-200/80 pt-12 sm:pt-16">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-5xl mx-auto text-center">
                <div>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                    <CountUp end={3} suffix=" Properties" />
                  </div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider font-mono mt-1">Hotel & PG stays</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                    <CountUp end={24} suffix="/7" />
                  </div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider font-mono mt-1">Check-in</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                    <Star aria-hidden="true" className="inline-block w-5 h-5 sm:w-6 sm:h-6 mr-1 mb-1 fill-amber-500 text-amber-500" />
                    4.7/5
                  </div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider font-mono mt-1">Google rating</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                    100% Secure
                  </div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider font-mono mt-1">Spaces with premium amenities</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Triad Stays Section */}
      <section id="stays" className="max-w-screen-2xl mx-auto px-6 sm:px-8 lg:px-16 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-700">
            Three Stays, One Warm Welcome
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Find Your Stay in Jaipur
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Choose a private hotel stay or one of two Maharana Pratap PG locations, with details to help you find the right fit.
          </p>
        </div>

        <Stagger className="grid auto-rows-fr grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:gap-8">
          {/* Hotel */}
          <div className="stagger-item flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-[0_8px_30px_-20px_rgba(15,23,42,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-28px_rgba(15,23,42,0.4)]">
            <div className="relative h-36 overflow-hidden bg-gradient-to-br from-amber-50 via-[#f3e7d4] to-[#e8d2ae]">
              <div aria-hidden="true" className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/70" />
              <div aria-hidden="true" className="absolute right-8 top-8 h-24 w-24 rounded-full border border-white/60" />
              <span className="absolute left-6 top-6 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-950 backdrop-blur">
                Private hotel stay
              </span>
              <div className="absolute -bottom-4 right-6 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-[1.5rem] border border-white/80 bg-white/75 text-amber-900 shadow-sm backdrop-blur">
                <Hotel className="h-8 w-8" aria-hidden="true" />
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-amber-800">Hotel · Jaipur</span>
                <h3 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-slate-900">Haven Hotel Stay</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Private hotel rooms for overnight getaways, business visits, and short city stays.
                </p>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                  <span>Jaipur</span>
                </div>
              </div>
              <div className="mt-auto pt-7">
                <div className="h-px bg-stone-100" />
                <Link href="/book" className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition-colors hover:text-amber-800">
                  Request a stay
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Pratap Nagar PG */}
          <div id="hostel" className="stagger-item flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-[0_8px_30px_-20px_rgba(15,23,42,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-28px_rgba(15,23,42,0.4)]">
            <div className="relative h-36 overflow-hidden bg-gradient-to-br from-sky-50 via-[#e5eef7] to-[#cbdced]">
              <div aria-hidden="true" className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/70" />
              <div aria-hidden="true" className="absolute right-8 top-8 h-24 w-24 rounded-full border border-white/60" />
              <span className="absolute left-6 top-6 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-950 backdrop-blur">
                PG · Pratap Nagar
              </span>
              <div className="absolute -bottom-4 right-6 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-[1.5rem] border border-white/80 bg-white/75 text-blue-900 shadow-sm backdrop-blur">
                <Bed className="h-8 w-8" aria-hidden="true" />
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-blue-800">Maharana Pratap PG</span>
                <h3 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-slate-900">Second Address</h3>
                <p className="mt-1 text-xs font-medium text-slate-500">Mahal Yojana · Behind Rtech Mall</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  The listing also gives House Nos. 301–302 behind Pratap Nagar Police Station.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-medium text-blue-900">Open 24 hours</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-slate-600">Parking</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-slate-600">Laundry</span>
                </div>
              </div>
              <div className="mt-auto pt-7">
                <div className="h-px bg-stone-100" />
                <Link href="/properties" className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition-colors hover:text-blue-800">
                  Know more about this property
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* OBC Colony PG */}
          <div id="living" className="stagger-item flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-[0_8px_30px_-20px_rgba(15,23,42,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_-28px_rgba(15,23,42,0.4)]">
            <div className="relative h-36 overflow-hidden bg-gradient-to-br from-emerald-50 via-[#e3f0e9] to-[#c9e0d1]">
              <div aria-hidden="true" className="absolute -right-8 -top-16 h-48 w-48 rounded-full border border-white/70" />
              <div aria-hidden="true" className="absolute right-8 top-8 h-24 w-24 rounded-full border border-white/60" />
              <span className="absolute left-6 top-6 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-950 backdrop-blur">
                PG · OBC Colony
              </span>
              <div className="absolute -bottom-4 right-6 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-[1.5rem] border border-white/80 bg-white/75 text-emerald-900 shadow-sm backdrop-blur">
                <Building className="h-8 w-8" aria-hidden="true" />
              </div>
            </div>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-800">Maharana Pratap PG</span>
                <h3 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-slate-900">OBC Colony</h3>
                <p className="mt-1 text-xs font-medium text-slate-500">Jagatpura · Near Rtech Capital Highstreet</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Single, double, and triple occupancy is listed for students and working professionals.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-900">From ₹10,000 / bed</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-slate-600">Veg meals</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1.5 text-[11px] font-medium text-slate-600">Tiffin options</span>
                </div>
              </div>
              <div className="mt-auto pt-7">
                <div className="h-px bg-stone-100" />
                <Link href="/properties" className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition-colors hover:text-emerald-800">
                  Know more about this property
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Stagger>
      </section>

      {/* Testimonials Strip */}
      <section className="bg-stone-900 text-stone-100 py-20 px-6 sm:px-8 lg:px-16">
        <div className="max-w-screen-2xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-400">Guest Reflections</span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">Trusted by Global Travelers & Residents</h2>
          </div>

          <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="stagger-item p-6 rounded-xl bg-stone-850 border border-stone-800 space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed italic">
                "The contactless arrival worked flawlessly. Within 2 minutes of stepping into Haven Grand, I was inside my room with my digital keycard."
              </p>
              <div className="text-[11px] font-mono text-stone-400">
                — Elena M., Hotel Guest
              </div>
            </div>

            <div className="stagger-item p-6 rounded-xl bg-stone-850 border border-stone-800 space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed italic">
                "Stayed at Waterfront hostel lofts for two weeks while working remotely. Perfect WiFi, great quiet rooms, and incredible harbor views."
              </p>
              <div className="text-[11px] font-mono text-stone-400">
                — Marcus T., Remote Software Engineer
              </div>
            </div>

            <div className="stagger-item p-6 rounded-xl bg-stone-850 border border-stone-800 space-y-4">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-stone-300 leading-relaxed italic">
                "Moving across states is stressful, but Haven's residential onboarding was completely straightforward. Verified my ID online and had a move-in ready apartment."
              </p>
              <div className="text-[11px] font-mono text-stone-400">
                — Sarah L., 6-Month Resident
              </div>
            </div>
          </Stagger>
        </div>
      </section>

      {/* Corporate Booking */}
      <section className="max-w-screen-2xl mx-auto px-6 sm:px-8 lg:px-16">
        <Reveal direction="up">
          <div className="grid overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white lg:grid-cols-[1.35fr_0.65fr]">
            <div className="relative px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <div aria-hidden="true" className="absolute right-0 top-0 h-32 w-32 rounded-bl-[8rem] bg-stone-100" />
              <div className="relative">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-stone-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-stone-700">
                  <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
                  Haven for business
                </div>
                <h2 className="max-w-2xl font-serif text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
                  Simplify stays for your team
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                  From employee relocations and project teams to client visits, arrange comfortable stays in Jaipur with one clear point of contact.
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                    <Users className="h-5 w-5 text-stone-700" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-slate-900">Room blocks</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Flexible plans for teams and groups</p>
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                    <BadgeCheck className="h-5 w-5 text-stone-700" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-slate-900">Clear billing</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">One streamlined booking process</p>
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4">
                    <Building2 className="h-5 w-5 text-stone-700" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-slate-900">Local support</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Assistance throughout the stay</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center border-t border-stone-200/80 bg-stone-900 px-6 py-9 sm:px-10 lg:border-l lg:border-t-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-300">Stay planning</p>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-stone-50">We will contact you</h3>
              <p className="mt-3 text-sm leading-6 text-stone-300">
                Share your email and our team will get in touch about availability and the right stay option.
              </p>
              {contactSubmitted ? (
                <div className="mt-7 rounded-2xl border border-stone-600 bg-stone-800 p-4" role="status">
                  <p className="text-sm font-semibold text-stone-100">Thank you - your email is ready to send.</p>
                  <p className="mt-1 text-xs leading-5 text-stone-300">
                    If your email app did not open, email us directly at{' '}
                    <a href={`mailto:${BRAND.SUPPORT_EMAIL}`} className="font-semibold text-stone-100 underline underline-offset-4">
                      {BRAND.SUPPORT_EMAIL}
                    </a>
                    .
                  </p>
                </div>
              ) : (
                <form className="mt-7 space-y-3" onSubmit={requestContact}>
                  <label htmlFor="stayContactEmail" className="block text-xs font-semibold text-stone-200">
                    Email address
                  </label>
                  <input
                    id="stayContactEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={contactEmail}
                    onChange={(event) => setContactEmail(event.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-full border border-stone-600 bg-stone-800 px-5 py-3.5 text-sm text-stone-50 outline-none placeholder:text-stone-400 focus:border-stone-300 focus:ring-2 focus:ring-stone-300/20"
                  />
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-100 px-6 py-3.5 text-sm font-semibold text-stone-900 transition-colors hover:bg-white"
                  >
                    Request a callback
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <p className="text-center text-[11px] leading-5 text-stone-400">
                    Prefer email?{' '}
                    <a href={`mailto:${BRAND.SUPPORT_EMAIL}`} className="font-semibold text-stone-100 underline underline-offset-4 hover:text-white">
                      Message our team
                    </a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
