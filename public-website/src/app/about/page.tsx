import React from 'react';
import { BRAND } from '../../lib/constants';
import { AboutProperties } from '../../components/AboutProperties';
import { Reveal } from '../../components/motion/Reveal';

export const metadata = {
  title: `About ${BRAND.NAME} | Hotels & Hostels in Jaipur`,
  description: `${BRAND.NAME} provides hotel stays for visitors and hostel accommodation for students and working professionals in Jaipur.`,
};

export default function AboutPage() {
  return (
    <div className="bg-[#faf9f6] text-slate-900">
      <header className="border-b border-stone-200">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:px-14 lg:pb-20">
          <Reveal direction="up" duration={0.75}>
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
                  About {BRAND.NAME}
                </p>
                <h1 className="mt-6 max-w-3xl font-serif text-5xl font-medium leading-[1.03] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                  Hotels &amp; hostels.
                  <span className="mt-2 block text-3xl font-normal leading-tight text-slate-500 sm:text-4xl lg:text-5xl">
                    Hospitality for everyday life.
                  </span>
                </h1>
              </div>
              <div className="max-w-xl border-l-2 border-amber-700 pl-5 sm:pl-6">
                <p className="text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
                  We provide hotel stays for visitors and hostel accommodation
                  for students and working professionals in Jaipur. Each
                  property profile below shows the details and amenities
                  currently recorded in our system.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-200 pt-5 text-xs font-medium uppercase tracking-[0.14em] text-slate-500 sm:mt-14 sm:gap-x-9">
            <span>Hotel stays</span>
            <span aria-hidden="true" className="text-amber-800">/</span>
            <span>Hostel for students and working professionals</span>
          </div>
        </div>
      </header>

      <section className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
          <Reveal direction="right">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
                Who we are
              </p>
              <h2 className="mt-5 max-w-md font-serif text-4xl leading-tight tracking-tight text-slate-950 sm:text-5xl">
                One hospitality team. Different reasons to stay.
              </h2>
            </div>
          </Reveal>
          <Reveal direction="up">
            <div className="space-y-5 self-end text-base leading-8 text-slate-600 sm:text-lg">
              <p>
                A hotel stay serves visitors to the city. Hostel living is for
                students and working professionals who need a place to return
                to between classes, shifts, and the rest of the day.
              </p>
              <p>
                Haven Stays brings both kinds of accommodation together. The
                profiles below are loaded from the backend, so property
                descriptions and facilities stay connected to the information
                managed for each location.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <AboutProperties />
    </div>
  );
}
