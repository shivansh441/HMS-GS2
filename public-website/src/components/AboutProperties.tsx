'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Phone, Sparkles } from 'lucide-react';
import { customerApiClient } from '../lib/api';
import { Reveal } from './motion/Reveal';
import { Stagger } from './motion/Stagger';

interface PublicProperty {
  id: string;
  name: string;
  description: string;
  type: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  facilities: string[];
}

function getPropertyTypeLabel(type: string) {
  const normalizedType = type.trim().toUpperCase();
  if (normalizedType === 'HOTEL') return 'Hotel';
  if (normalizedType.startsWith('HOSTEL')) return 'Hostel';

  return normalizedType
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getPropertyLocation(property: PublicProperty) {
  return [
    property.address,
    property.city,
    property.state,
    property.pincode,
  ].filter(Boolean).join(', ');
}

function getLoadErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ error?: { message?: string } }>(error)) {
    return error.response?.data?.error?.message || error.message || 'Property details could not be loaded.';
  }

  if (error instanceof Error) return error.message;
  return 'Property details could not be loaded.';
}

export function AboutProperties() {
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage('');

    customerApiClient
      .get<PublicProperty[]>('/public/properties')
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error('The property service returned an unexpected response.');
        }
        if (active) setProperties(data);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(getLoadErrorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <Reveal direction="up">
          <div className="mb-9 max-w-2xl sm:mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800">
              Hotel &amp; hostel properties
            </p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight text-slate-950 sm:text-5xl">
              Details from each property.
            </h2>
          </div>
        </Reveal>

        {isLoading ? (
          <p role="status" className="border-y border-stone-300 py-6 text-sm text-slate-600">
            Loading property details…
          </p>
        ) : errorMessage ? (
          <div role="alert" className="border-y border-red-200 py-6">
            <p className="text-sm text-red-800">
              We couldn’t load the property details: {errorMessage}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-3 text-sm font-semibold text-slate-900 underline decoration-amber-700 underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : properties.length === 0 ? (
          <p className="border-y border-stone-300 py-6 text-sm text-slate-600">
            No active hotel or hostel properties are available yet.
          </p>
        ) : (
          <Stagger
            className="grid gap-5 lg:grid-cols-2 lg:gap-7"
            stagger={0.14}
          >
            {properties.map((property) => (
              <article
                key={property.id}
                className="stagger-item border border-stone-300 bg-white p-6 sm:p-8 lg:p-9"
              >
                <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.17em] text-amber-800">
                    {getPropertyTypeLabel(property.type)}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                    {property.city}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-2xl text-slate-950 sm:text-3xl">
                  {property.name}
                </h3>

                {getPropertyLocation(property) && (
                  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-amber-800"
                      aria-hidden="true"
                    />
                    <span>{getPropertyLocation(property)}</span>
                  </p>
                )}

                {property.description && (
                  <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                    {property.description}
                  </p>
                )}

                <div className="mt-7 border-t border-stone-200 pt-5">
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                    <Sparkles
                      className="h-4 w-4 text-amber-800"
                      aria-hidden="true"
                    />
                    Amenities &amp; facilities
                  </h4>
                  {property.facilities.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {property.facilities.map((facility) => (
                        <span
                          key={facility}
                          className="rounded-full border border-stone-200 px-3 py-1.5 text-xs leading-5 text-slate-700"
                        >
                          {facility}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      No amenities have been added to this property yet.
                    </p>
                  )}
                </div>

                {property.contactPhone && (
                  <a
                    href={`tel:${property.contactPhone}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 underline decoration-stone-300 underline-offset-4 hover:decoration-amber-700"
                  >
                    <Phone className="h-4 w-4 text-amber-800" aria-hidden="true" />
                    {property.contactPhone}
                  </a>
                )}
              </article>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
