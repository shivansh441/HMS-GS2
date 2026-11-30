'use client';

import React, { useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import { ArrowRight, Mail, MapPin, Phone, RefreshCw } from 'lucide-react';
import { customerApiClient } from '../../lib/api';
import { BRAND } from '../../lib/constants';

interface PublicProperty {
  id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  contactEmail: string | null;
}

interface InquiryForm {
  name: string;
  email: string;
  phone: string;
  company: string;
  inquiryType: string;
  groupSize: string;
  startDate: string;
  endDate: string;
  propertyId: string;
  message: string;
}

const initialForm: InquiryForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  inquiryType: 'Corporate / team stay',
  groupSize: '',
  startDate: '',
  endDate: '',
  propertyId: '',
  message: '',
};

const inputClass =
  'mt-2 w-full rounded-md border border-stone-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-stone-400 focus:border-amber-800 focus:ring-2 focus:ring-amber-800/15';

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message || 'Unable to load locations.';
  }
  return 'Unable to load locations. Please try again.';
}

function formatPropertyType(type: string) {
  return type.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ContactExperience() {
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [form, setForm] = useState<InquiryForm>(initialForm);
  const [draftReady, setDraftReady] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');

    customerApiClient
      .get<PublicProperty[]>('/public/properties')
      .then(({ data }) => {
        if (active) setProperties(data);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const selectedProperty = properties.find((property) => property.id === form.propertyId);
  const recipient = selectedProperty?.contactEmail || BRAND.SUPPORT_EMAIL;

  const updateForm = (field: keyof InquiryForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setDraftReady(false);
  };

  const prepareEmail = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const details = [
      `Name: ${form.name.trim()}`,
      `Work email: ${form.email.trim()}`,
      `Phone: ${form.phone.trim() || 'Not provided'}`,
      `Company: ${form.company.trim() || 'Not provided'}`,
      `Request: ${form.inquiryType}`,
      `Group size: ${form.groupSize || 'Not provided'}`,
      `Arrival: ${form.startDate || 'Flexible / not provided'}`,
      `Departure: ${form.endDate || 'Flexible / not provided'}`,
      `Preferred property: ${selectedProperty?.name || 'No preference'}`,
      '',
      'Details:',
      form.message.trim(),
    ].join('\n');
    const subject = encodeURIComponent(`${form.inquiryType} — ${form.company.trim() || form.name.trim()}`);
    const body = encodeURIComponent(details);

    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    setDraftReady(true);
  };

  return (
    <div className="bg-white text-slate-900">
      <section className="border-b border-stone-200 bg-[#faf9f6] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-amber-900">Contact</p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-slate-950 sm:text-5xl">
              Contact Haven Stays
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-stone-600">
              Questions about a reservation, a team stay, or a longer visit? Get in touch with our team or contact a property directly.
            </p>
          </div>
          <div className="border-l-2 border-amber-800 pl-5 md:justify-self-end md:pl-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">General enquiries</p>
            <a href={`mailto:${BRAND.SUPPORT_EMAIL}`} className="mt-2 inline-flex items-center gap-2 text-base font-semibold text-slate-900 underline decoration-stone-300 underline-offset-4 hover:decoration-amber-800">
              <Mail className="h-4 w-4 text-amber-900" aria-hidden="true" />
              {BRAND.SUPPORT_EMAIL}
            </a>
            <p className="mt-3 text-sm text-stone-600">
              For corporate and group requests, <a href="#inquiry" className="font-semibold text-amber-900 underline underline-offset-2">send us the details</a>.
            </p>
          </div>
        </div>
      </section>

      <section id="locations" aria-labelledby="locations-heading" className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-3 border-b border-stone-300 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-amber-900">Property contacts</p>
              <h2 id="locations-heading" className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-950">
                Find the right location
              </h2>
            </div>
            {!isLoading && !loadError && (
              <p className="text-sm text-stone-500">
                {properties.length} {properties.length === 1 ? 'property' : 'properties'}
              </p>
            )}
          </div>

          {isLoading ? (
            <div className="divide-y divide-stone-200" aria-label="Loading locations">
              {[0, 1, 2].map((item) => <div key={item} className="h-28 animate-pulse bg-stone-50" />)}
            </div>
          ) : loadError ? (
            <div className="flex flex-col gap-3 border-b border-stone-200 py-6 sm:flex-row sm:items-center sm:justify-between" role="alert">
              <div>
                <p className="font-semibold text-slate-900">Property contacts are unavailable right now.</p>
                <p className="mt-1 text-sm text-stone-600">{loadError}</p>
                <p className="mt-1 text-sm text-stone-600">
                  For help, email <a href={`mailto:${BRAND.SUPPORT_EMAIL}`} className="font-medium text-amber-900 underline underline-offset-2">{BRAND.SUPPORT_EMAIL}</a>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-amber-900 underline underline-offset-4 hover:text-amber-700"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
              </button>
            </div>
          ) : properties.length ? (
            <div className="divide-y divide-stone-200">
              {properties.map((property) => {
                const address = [property.address, property.city, property.state, property.pincode].filter(Boolean).join(', ');
                const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
                return (
                  <article key={property.id} className="grid gap-4 py-6 md:grid-cols-[1fr_1.2fr_1fr_auto] md:items-center md:gap-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{formatPropertyType(property.type)}</p>
                      <h3 className="mt-1 font-serif text-xl font-semibold text-slate-950">{property.name}</h3>
                    </div>
                    <p className="flex items-start gap-2 text-sm leading-6 text-stone-600">
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-900" aria-hidden="true" />
                      {address || 'Address details available on request'}
                    </p>
                    <div className="space-y-2 text-sm">
                      {property.contactPhone && (
                        <a href={`tel:${property.contactPhone}`} className="flex items-center gap-2 text-slate-700 hover:text-amber-900">
                          <Phone className="h-4 w-4 shrink-0 text-amber-900" aria-hidden="true" />
                          {property.contactPhone}
                        </a>
                      )}
                      {property.contactEmail && (
                        <a href={`mailto:${property.contactEmail}`} className="flex items-center gap-2 break-all text-slate-700 hover:text-amber-900">
                          <Mail className="h-4 w-4 shrink-0 text-amber-900" aria-hidden="true" />
                          {property.contactEmail}
                        </a>
                      )}
                      {!property.contactPhone && !property.contactEmail && (
                        <span className="text-stone-500">Contact via concierge</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <a href={mapUrl} target="_blank" rel="noreferrer" className="font-semibold text-amber-900 underline underline-offset-4 hover:text-amber-700">
                        Directions
                      </a>
                      <a
                        href="#inquiry"
                        onClick={() => updateForm('propertyId', property.id)}
                        className="inline-flex items-center gap-1 font-semibold text-slate-800 underline decoration-stone-300 underline-offset-4 hover:decoration-slate-800"
                      >
                        Enquire <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="border-b border-stone-200 py-6 text-sm text-stone-600">
              Property details aren&apos;t available right now. Contact our concierge and we&apos;ll help you find the right place.
            </p>
          )}
        </div>
      </section>

      <section id="inquiry" aria-labelledby="inquiry-heading" className="scroll-mt-24 border-t border-stone-200 bg-[#faf9f6] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-amber-900">Corporate and group stays</p>
            <h2 id="inquiry-heading" className="mt-2 font-serif text-3xl font-medium tracking-tight text-slate-950">
              Tell us what you need
            </h2>
            <p className="mt-4 text-sm leading-6 text-stone-600">
              Share your dates, group size, and preferred location. We&apos;ll prepare an email with your details so you can review it before sending.
            </p>
            <p className="mt-6 text-sm text-stone-600">
              Prefer to write directly?{' '}
              <a href={`mailto:${BRAND.SUPPORT_EMAIL}`} className="font-semibold text-amber-900 underline underline-offset-4">
                {BRAND.SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <form className="space-y-5 border-t border-stone-300 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0" onSubmit={prepareEmail}>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-800">
                Your name <span className="text-amber-900">*</span>
                <input className={inputClass} name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Name" />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Work email <span className="text-amber-900">*</span>
                <input className={inputClass} name="email" type="email" autoComplete="email" required maxLength={255} value={form.email} onChange={(event) => updateForm('email', event.target.value)} placeholder="you@company.com" />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Company or organization
                <input className={inputClass} name="company" autoComplete="organization" maxLength={160} value={form.company} onChange={(event) => updateForm('company', event.target.value)} placeholder="Company name" />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Phone number
                <input className={inputClass} name="phone" type="tel" autoComplete="tel" maxLength={32} value={form.phone} onChange={(event) => updateForm('phone', event.target.value)} placeholder="+91 98765 43210" />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Type of request
                <select className={inputClass} value={form.inquiryType} onChange={(event) => updateForm('inquiryType', event.target.value)}>
                  <option>Corporate / team stay</option>
                  <option>Group booking</option>
                  <option>Long-term accommodation</option>
                  <option>Property partnership</option>
                  <option>Something else</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Group size
                <select className={inputClass} value={form.groupSize} onChange={(event) => updateForm('groupSize', event.target.value)}>
                  <option value="">Select a size</option>
                  <option>1–5 people</option>
                  <option>6–20 people</option>
                  <option>21–50 people</option>
                  <option>51–100 people</option>
                  <option>More than 100 people</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Arrival date
                <input className={inputClass} name="startDate" type="date" value={form.startDate} onChange={(event) => updateForm('startDate', event.target.value)} />
              </label>
              <label className="block text-sm font-medium text-slate-800">
                Departure date
                <input className={inputClass} name="endDate" type="date" min={form.startDate || undefined} value={form.endDate} onChange={(event) => updateForm('endDate', event.target.value)} />
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-800">
              Preferred property
              <select className={inputClass} value={form.propertyId} onChange={(event) => updateForm('propertyId', event.target.value)}>
                <option value="">I&apos;m open to recommendations</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>{property.name} · {property.city}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-800">
              How can we help? <span className="text-amber-900">*</span>
              <textarea className={`${inputClass} min-h-32 resize-y`} name="message" required maxLength={3000} value={form.message} onChange={(event) => updateForm('message', event.target.value)} placeholder="Include any details that will help us plan your stay." />
            </label>

            {draftReady && (
              <p className="border-l-2 border-emerald-700 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950" role="status">
                Your email app should open with the inquiry addressed to <strong className="break-all">{recipient}</strong>. Please send the draft to complete your request. If it didn&apos;t open, <a className="font-semibold underline underline-offset-2" href={`mailto:${recipient}`}>email us directly</a>.
              </p>
            )}

            <div className="flex flex-col gap-4 border-t border-stone-300 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-stone-500">Your message isn&apos;t sent until you send the email draft.</p>
              <button type="submit" className="inline-flex w-fit items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-800 focus:ring-offset-2">
                Prepare email <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
