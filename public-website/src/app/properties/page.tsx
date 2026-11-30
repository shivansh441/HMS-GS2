'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AxiosError } from 'axios';
import {
  ArrowRight,
  BedDouble,
  Check,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Users,
  Wifi,
} from 'lucide-react';
import { customerApiClient } from '../../lib/api';

interface PublicPropertyImage {
  id: string;
  scope: 'PROPERTY' | 'ROOM_TYPE' | 'ROOM_CATEGORY';
  scopeValue: string | null;
  imageUrl: string;
  contentType: string;
  fileName: string;
  createdAt: string;
}

interface PublicProperty {
  id: string;
  code: string;
  name: string;
  description: string;
  type: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  currency: string;
  facilities: string[];
  images: PublicPropertyImage[];
}

interface PublicUnit {
  propertyCode: string;
  propertyName: string;
  unitNumber: string;
  floor: number;
  type: string;
  category: string;
  sharingType: string | null;
  capacity: number;
  currency: string;
  pricePerNight: number | string | null;
  recurringMonthlyRate: number | string | null;
  features: string[];
  status: 'AVAILABLE';
  images: PublicPropertyImage[];
}

interface PublicUnitGroup {
  key: string;
  type: string;
  category: string;
  sharingType: string | null;
  units: PublicUnit[];
  images: PublicPropertyImage[];
}

const mockProperties: PublicProperty[] = [
  {
    id: 'mock-haven-hotel',
    code: 'PROP-JAI-001',
    name: 'Haven Hotel Jaipur',
    description:
      'A calm, contemporary hotel stay in Jaipur with thoughtfully furnished rooms, warm service, and easy access to the city’s business and cultural districts.',
    type: 'HOTEL',
    address: 'Mahal Road, Vaishali Nagar',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302021',
    contactPhone: '+91 80000 55555',
    currency: 'INR',
    facilities: ['Free Wi-Fi', 'Air conditioning', 'Daily housekeeping', 'Secure parking', '24-hour reception', 'Breakfast'],
    images: [
      { id: 'm1', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=85', contentType: 'image/jpeg', fileName: 'hotel exterior', createdAt: '' },
      { id: 'm2', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'hotel room', createdAt: '' },
      { id: 'm3', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'hotel suite', createdAt: '' },
    ],
  },
  {
    id: 'mock-second-address',
    code: 'PROP-JAI-002',
    name: 'Haven Second Address',
    description:
      'A well-connected PG residence for students and working professionals, offering comfortable shared living, everyday essentials, and attentive local support.',
    type: 'HOSTEL_COED',
    address: 'Mahal Yojana, Behind RTech Mall',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302033',
    contactPhone: '+91 80000 55556',
    currency: 'INR',
    facilities: ['High-speed Wi-Fi', 'Meals', 'Laundry', 'Power backup', 'Secure entry', 'Housekeeping'],
    images: [
      { id: 'm4', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=85', contentType: 'image/jpeg', fileName: 'PG lounge', createdAt: '' },
      { id: 'm5', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'PG bedroom', createdAt: '' },
      { id: 'm6', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'shared room', createdAt: '' },
    ],
  },
  {
    id: 'mock-obc',
    code: 'PROP-JAI-003',
    name: 'Haven OBC Colony',
    description:
      'A practical and friendly PG in Jagatpura, designed for a convenient routine with flexible room sharing, vegetarian meals, and nearby city connections.',
    type: 'HOSTEL_COED',
    address: 'OBC Colony, Near RTech Capital Highstreet',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302017',
    contactPhone: '+91 80000 55557',
    currency: 'INR',
    facilities: ['Free Wi-Fi', 'Vegetarian meals', 'Tiffin options', 'Laundry', 'Common lounge', 'CCTV'],
    images: [
      { id: 'm7', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=85', contentType: 'image/jpeg', fileName: 'residence living area', createdAt: '' },
      { id: 'm8', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'residence bedroom', createdAt: '' },
      { id: 'm9', scope: 'PROPERTY', scopeValue: null, imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=85', contentType: 'image/jpeg', fileName: 'residence suite', createdAt: '' },
    ],
  },
];

function getMockUnitImages(propertyId: string, scope: 'ROOM_TYPE' | 'ROOM_CATEGORY', scopeValue: string): PublicPropertyImage[] {
  const property = mockProperties.find((item) => item.id === propertyId);
  return (property?.images.slice(1) || []).map((image) => ({
    ...image,
    id: `${image.id}-${scopeValue.toLowerCase()}`,
    scope,
    scopeValue,
  }));
}

const mockUnits: PublicUnit[] = [
  { propertyCode: 'PROP-JAI-001', propertyName: 'Haven Hotel Jaipur', unitNumber: '101', floor: 1, type: 'ROOM', category: 'CLASSIC', sharingType: 'SINGLE', capacity: 2, currency: 'INR', pricePerNight: 2499, recurringMonthlyRate: null, features: ['Queen bed', 'Work desk', 'Air conditioning'], status: 'AVAILABLE', images: getMockUnitImages('mock-haven-hotel', 'ROOM_CATEGORY', 'CLASSIC') },
  { propertyCode: 'PROP-JAI-001', propertyName: 'Haven Hotel Jaipur', unitNumber: '202', floor: 2, type: 'SUITE', category: 'DELUXE', sharingType: 'SINGLE', capacity: 2, currency: 'INR', pricePerNight: 3999, recurringMonthlyRate: null, features: ['King bed', 'Lounge seating', 'City view'], status: 'AVAILABLE', images: getMockUnitImages('mock-haven-hotel', 'ROOM_CATEGORY', 'DELUXE') },
  { propertyCode: 'PROP-JAI-002', propertyName: 'Haven Second Address', unitNumber: 'B-12', floor: 1, type: 'BED', category: 'CLASSIC', sharingType: 'DOUBLE', capacity: 2, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 9000, features: ['Personal storage', 'Study desk', 'Attached bathroom'], status: 'AVAILABLE', images: getMockUnitImages('mock-second-address', 'ROOM_TYPE', 'DOUBLE') },
  { propertyCode: 'PROP-JAI-002', propertyName: 'Haven Second Address', unitNumber: 'A-08', floor: 1, type: 'BED', category: 'CLASSIC', sharingType: 'SINGLE', capacity: 1, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 14000, features: ['Private room', 'Wardrobe', 'Study area'], status: 'AVAILABLE', images: getMockUnitImages('mock-second-address', 'ROOM_TYPE', 'SINGLE') },
  { propertyCode: 'PROP-JAI-002', propertyName: 'Haven Second Address', unitNumber: 'D-04', floor: 1, type: 'BED', category: 'CLASSIC', sharingType: 'QUAD', capacity: 4, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 8000, features: ['Four-bed room', 'Personal storage', 'Study desk'], status: 'AVAILABLE', images: getMockUnitImages('mock-second-address', 'ROOM_TYPE', 'QUAD') },
  { propertyCode: 'PROP-JAI-002', propertyName: 'Haven Second Address', unitNumber: 'D-08', floor: 1, type: 'BED', category: 'DORMITORY', sharingType: 'DORMITORY', capacity: 1, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 7500, features: ['Shared dormitory', 'Personal storage', 'Study desk'], status: 'AVAILABLE', images: getMockUnitImages('mock-second-address', 'ROOM_TYPE', 'DORMITORY') },
  { propertyCode: 'PROP-JAI-003', propertyName: 'Haven OBC Colony', unitNumber: 'C-05', floor: 1, type: 'BED', category: 'CLASSIC', sharingType: 'TRIPLE', capacity: 3, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 10000, features: ['Personal bed', 'Locker', 'Balcony access'], status: 'AVAILABLE', images: getMockUnitImages('mock-obc', 'ROOM_TYPE', 'TRIPLE') },
  { propertyCode: 'PROP-JAI-003', propertyName: 'Haven OBC Colony', unitNumber: 'B-03', floor: 1, type: 'BED', category: 'CLASSIC', sharingType: 'DOUBLE', capacity: 2, currency: 'INR', pricePerNight: null, recurringMonthlyRate: 12000, features: ['Twin beds', 'Attached bath', 'Study desk'], status: 'AVAILABLE', images: getMockUnitImages('mock-obc', 'ROOM_TYPE', 'DOUBLE') },
];

function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<{ error?: { message?: string } }>;
  return axiosError.response?.data?.error?.message || axiosError.message || 'Unable to load properties.';
}

function formatLabel(value: string) {
  return value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function PropertiesPage() {
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [units, setUnits] = useState<PublicUnit[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);
  const [isLoadingUnits, setIsLoadingUnits] = useState(false);
  const [usingMockData, setUsingMockData] = useState(false);
  const [propertySearch, setPropertySearch] = useState('');

  useEffect(() => {
    let active = true;
    customerApiClient
      .get<PublicProperty[]>('/public/properties')
      .then(({ data }) => {
        if (!active) return;
        if (data.length > 0) {
          setProperties(data);
          setSelectedPropertyId((current) => (data.some((property) => property.id === current) ? current : data[0].id));
        } else {
          setProperties(mockProperties);
          setSelectedPropertyId(mockProperties[0].id);
          setUsingMockData(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setProperties(mockProperties);
        setSelectedPropertyId(mockProperties[0].id);
        setUsingMockData(true);
      })
      .finally(() => {
        if (active) setIsLoadingProperties(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedPropertyId) return;
    if (usingMockData || selectedPropertyId.startsWith('mock-')) {
      setUnits(mockUnits.filter((unit) => unit.propertyCode === properties.find((property) => property.id === selectedPropertyId)?.code));
      return;
    }

    let active = true;
    setIsLoadingUnits(true);
    customerApiClient
      .get<PublicUnit[]>('/public/units/search', { params: { propertyId: selectedPropertyId } })
      .then(({ data }) => {
        if (active) setUnits(data);
      })
      .catch(() => {
        if (active) {
          const selected = properties.find((property) => property.id === selectedPropertyId);
          setUnits(mockUnits.filter((unit) => unit.propertyName === selected?.name));
          setUsingMockData(true);
        }
      })
      .finally(() => { if (active) setIsLoadingUnits(false); });
    return () => { active = false; };
  }, [selectedPropertyId, properties, usingMockData]);

  const selectedProperty = properties.find((property) => property.id === selectedPropertyId) || properties[0];
  const gallery = selectedProperty?.images || [];
  const filteredProperties = properties.filter((property) =>
    `${property.name} ${property.city} ${property.state} ${property.type}`
      .toLowerCase()
      .includes(propertySearch.trim().toLowerCase()),
  );
  const isBedProperty = ['HOSTEL_BOYS', 'HOSTEL_GIRLS', 'HOSTEL_COED', 'CO_LIVING'].includes(selectedProperty?.type || '');
  const unitGroups = Array.from(units.reduce((groups, unit) => {
    const key = `${unit.type}:${unit.category}:${unit.sharingType || ''}`;
    const group = groups.get(key);
    if (group) {
      group.units.push(unit);
      unit.images.forEach((image) => {
        if (!group.images.some((existing) => existing.id === image.id)) group.images.push(image);
      });
    } else {
      groups.set(key, {
        key,
        type: unit.type,
        category: unit.category,
        sharingType: unit.sharingType,
        units: [unit],
        images: [...unit.images],
      });
    }
    return groups;
  }, new Map<string, PublicUnitGroup>()).values());

  return (
    <main className="min-h-screen bg-[#f7f6f2] pb-20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link href="/" className="text-xs font-semibold text-stone-500 transition hover:text-slate-950">
          Back to Haven
        </Link>

        {isLoadingProperties ? (
          <div className="mt-10 space-y-6">
            <div className="h-40 animate-pulse rounded-[2rem] bg-stone-200" />
            <div className="h-32 animate-pulse rounded-[2rem] bg-stone-200" />
            <div className="h-[420px] animate-pulse rounded-[2rem] bg-stone-200" />
          </div>
        ) : (
          <>
            <header className="mt-8 flex flex-col gap-6 border-b border-stone-200 pb-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">The Jaipur collection</p>
                <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                  Find a stay that feels right.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Thoughtful hotel rooms and shared residences, with the details you need to choose confidently.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-slate-700">
                  {properties.length} places to stay
                </span>
                {usingMockData && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900">
                    Preview availability
                  </span>
                )}
              </div>
            </header>

            <section aria-labelledby="property-picker-heading" className="mt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">Start with a place</p>
                  <h2 id="property-picker-heading" className="mt-2 font-serif text-2xl font-semibold text-slate-950">
                    Our properties
                  </h2>
                </div>
                <label className="relative block w-full sm:max-w-xs">
                  <span className="sr-only">Search properties by name, location, or type</span>
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={propertySearch}
                    onChange={(event) => setPropertySearch(event.target.value)}
                    placeholder="Search properties"
                    className="h-12 w-full rounded-full border border-stone-300 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-stone-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                  />
                </label>
              </div>

              {filteredProperties.length > 0 ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProperties.map((property) => {
                    const active = property.id === selectedProperty?.id;
                    return (
                      <button
                        key={property.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedPropertyId(property.id)}
                        className={`group flex min-w-0 items-center gap-4 rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-900/10'
                            : 'border-stone-200 bg-white text-slate-900 hover:border-stone-400 hover:shadow-md'
                        }`}
                      >
                        {property.images[0] ? (
                          <img src={property.images[0].imageUrl} alt="" className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-xl object-cover" />
                        ) : (
                          <span className={`grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-xl ${active ? 'bg-white/10' : 'bg-stone-100'}`}>
                            <MapPin className="h-5 w-5" aria-hidden="true" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[10px] font-bold uppercase tracking-[0.16em] ${active ? 'text-stone-300' : 'text-stone-500'}`}>
                            {property.type.replaceAll('_', ' ')}
                          </span>
                          <span className="mt-1 block truncate font-serif text-lg font-semibold">{property.name}</span>
                          <span className={`mt-1 block truncate text-xs ${active ? 'text-stone-300' : 'text-slate-500'}`}>
                            {property.city}, {property.state}
                          </span>
                        </span>
                        <ArrowRight className={`mr-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 ${active ? 'text-white' : 'text-stone-400'}`} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-5 rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-500">
                  No properties match that search. Try another name or location.
                </p>
              )}
            </section>

            {selectedProperty && (
              <section id="property-details" aria-label={`${selectedProperty.name} details`} className="mt-8 grid items-stretch gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <article className="order-1 flex min-w-0 flex-col rounded-[2rem] border border-stone-200 bg-white p-6 shadow-[0_12px_40px_-32px_rgba(15,23,42,0.35)] sm:p-8 lg:min-h-[420px] lg:p-10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-900">
                      {selectedProperty.type.replaceAll('_', ' ')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1.5 text-[10px] font-semibold text-slate-700">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" /> 4.7 guest rating
                    </span>
                    <span className="text-[10px] font-medium text-stone-500">Verified property</span>
                  </div>

                  <h2 className="mt-5 break-words font-serif text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {selectedProperty.name}
                  </h2>
                  <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600">
                    <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
                    <span>{[selectedProperty.address, selectedProperty.city, selectedProperty.state, selectedProperty.pincode].filter(Boolean).join(', ')}</span>
                  </p>

                  <div className="mt-6 border-t border-stone-100 pt-5">
                    <p className="text-xs font-bold uppercase tracking-[0.17em] text-stone-500">A little about the stay</p>
                    <p className="mt-3 max-w-xl break-words text-sm leading-7 text-slate-600">
                      {selectedProperty.description || 'Comfortable accommodation with convenient local access, thoughtful amenities, and a welcoming stay experience.'}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                    <Link
                      href={`/book?propertyId=${encodeURIComponent(selectedProperty.id)}`}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                    >
                      Check availability <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {selectedProperty.contactPhone && (
                      <a
                        href={`tel:${selectedProperty.contactPhone}`}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-950"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" /> Call property
                      </a>
                    )}
                  </div>
                </article>

                <div
                  aria-label={`${selectedProperty.name} photos`}
                  className={`order-2 grid gap-3 lg:h-[420px] ${gallery.length > 1 ? 'lg:grid-cols-[1.55fr_0.9fr] lg:grid-rows-2' : ''}`}
                >
                  <div className={`relative min-h-[230px] overflow-hidden rounded-[2rem] bg-stone-200 sm:min-h-[320px] lg:min-h-0 ${gallery.length > 1 ? 'lg:row-span-2' : ''}`}>
                    {gallery[0] ? (
                      <img
                        src={gallery[0].imageUrl}
                        alt={gallery[0].fileName || `${selectedProperty.name} property`}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-[linear-gradient(135deg,#e7e2d8_0%,#cfc7b8_55%,#a79f90_100%)]" />
                    )}
                  </div>
                  {gallery.slice(1, 3).map((image, index) => (
                    <div
                      key={image.id}
                      className={`relative h-28 overflow-hidden rounded-[1.5rem] bg-stone-200 sm:h-36 lg:h-auto lg:min-h-0 ${
                        gallery.slice(1, 3).length === 1 ? 'lg:row-span-2' : ''
                      }`}
                    >
                      <img
                        src={image.imageUrl}
                        alt={image.fileName || `${selectedProperty.name} view ${index + 2}`}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <section aria-labelledby="property-amenities-heading" className="order-3 rounded-[2rem] border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-2">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.17em] text-stone-500">Comforts included</p>
                      <h3 id="property-amenities-heading" className="mt-2 font-serif text-2xl font-semibold text-slate-950">
                        Thoughtful amenities
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500">Everything you need for an easier stay.</p>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {(selectedProperty.facilities.length > 0 ? selectedProperty.facilities : ['Free Wi-Fi', 'Comfortable rooms', 'Housekeeping', 'Secure access']).map((facility) => (
                      <div key={facility} className="flex min-w-0 items-center gap-3 rounded-xl bg-stone-50 px-4 py-3 text-sm text-slate-700">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-amber-900 shadow-sm">
                          {facility.toLowerCase().includes('wifi') ? (
                            <Wifi className="h-4 w-4" aria-hidden="true" />
                          ) : facility.toLowerCase().includes('security') || facility.toLowerCase().includes('cctv') ? (
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <span className="break-words">{facility}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </section>
            )}

            {selectedProperty && (
              <section className="mt-12 border-t border-stone-200 pt-10">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-800">Make it yours</p>
                    <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-950">Choose a room or bed</h2>
                  </div>
                  <span className="text-xs text-stone-500">Rates shown in {selectedProperty.currency}</span>
                </div>

                {isLoadingUnits ? (
                  <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((item) => <div key={item} className="h-[360px] animate-pulse rounded-[1.75rem] bg-stone-200" />)}
                  </div>
                ) : units.length === 0 ? (
                  <div className="mt-6 rounded-[1.75rem] border border-stone-200 bg-white px-6 py-12 text-center">
                    <BedDouble className="mx-auto h-8 w-8 text-stone-400" aria-hidden="true" />
                    <h3 className="mt-4 font-serif text-xl font-semibold text-slate-950">No rooms listed right now</h3>
                    <p className="mt-2 text-sm text-slate-500">Contact the property to ask about upcoming availability.</p>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {unitGroups.map((group) => {
                      const monthly = group.units[0].recurringMonthlyRate != null;
                      const rates = group.units
                        .map((unit) => monthly ? unit.recurringMonthlyRate : unit.pricePerNight)
                        .filter((rate): rate is number | string => rate !== null)
                        .map(Number)
                        .filter(Number.isFinite);
                      const price = rates.length > 0 ? Math.min(...rates) : null;
                      const scopedImages = group.images.filter((image) => image.scope !== 'PROPERTY');
                      const displayImages = scopedImages.length > 0
                        ? scopedImages
                        : group.images.filter((image) => image.scope === 'PROPERTY').slice(0, 1);
                      const title = isBedProperty
                        ? group.sharingType && group.sharingType !== 'DORMITORY'
                          ? `${formatLabel(group.sharingType)} sharing`
                          : formatLabel(group.sharingType || group.category)
                        : `${formatLabel(group.type)} · ${formatLabel(group.category)}`;
                      const features = Array.from(new Set(group.units.flatMap((unit) => unit.features))).slice(0, 3);
                      const bookingQuery = new URLSearchParams({
                        propertyId: selectedProperty.id,
                        category: group.category,
                      });
                      if (isBedProperty && group.sharingType) {
                        bookingQuery.set('sharingType', group.sharingType);
                      }
                      return (
                        <article key={group.key} className="flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white shadow-[0_12px_40px_-32px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:shadow-lg">
                          {displayImages[0] ? (
                            <div className="relative h-52 bg-stone-200">
                              <img src={displayImages[0].imageUrl} alt={displayImages[0].fileName || `${title} photo`} className="absolute inset-0 h-full w-full object-cover" />
                              <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                                {displayImages[0].scope === 'ROOM_CATEGORY'
                                  ? `Room category · ${formatLabel(displayImages[0].scopeValue || group.category)}`
                                  : displayImages[0].scope === 'ROOM_TYPE'
                                    ? `Sharing type · ${formatLabel(displayImages[0].scopeValue || group.sharingType || group.category)}`
                                    : 'Property photo'}
                              </span>
                            </div>
                          ) : (
                            <div className="grid h-52 place-items-center bg-[linear-gradient(135deg,#f2eee5,#ddd5c7)] text-stone-500">
                              <div className="text-center">
                                <BedDouble className="mx-auto h-9 w-9" aria-hidden="true" />
                                <p className="mt-2 text-xs font-medium">Room photos coming soon</p>
                              </div>
                            </div>
                          )}
                          {displayImages.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto px-5 pt-3 [scrollbar-width:thin]" aria-label={`${title} additional photos`}>
                              {displayImages.slice(1).map((image) => (
                                <img
                                  key={image.id}
                                  src={image.imageUrl}
                                  alt={image.fileName || `${title} additional photo`}
                                  title={image.scopeValue ? formatLabel(image.scopeValue) : image.fileName}
                                  className="h-16 w-24 shrink-0 rounded-lg object-cover"
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex flex-1 flex-col p-6">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                                  {isBedProperty ? formatLabel(group.category) : 'Available accommodation'}
                                </span>
                                <h3 className="mt-1 break-words font-serif text-xl font-semibold text-slate-950">
                                  {title}
                                </h3>
                              </div>
                              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                                {group.units.length} available
                              </span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" aria-hidden="true" /> {group.units[0].capacity} {group.units[0].capacity === 1 ? 'person per unit' : 'people per unit'}</span>
                              {isBedProperty && group.sharingType && group.sharingType !== 'DORMITORY' && (
                                <span>{formatLabel(group.sharingType)} occupancy</span>
                              )}
                            </div>
                            {features.length > 0 && (
                              <p className="mt-4 text-xs leading-5 text-slate-500">{features.join(' · ')}</p>
                            )}
                            <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-stone-100 pt-5">
                              <p className="font-serif text-2xl font-semibold text-slate-950">
                                {price == null ? 'Contact us' : `${group.units[0].currency} ${price.toLocaleString()}`}
                                {price != null && <span className="ml-1 font-sans text-xs font-normal text-slate-500">/ {monthly ? 'month' : 'night'}</span>}
                              </p>
                              <Link href={`/book?${bookingQuery.toString()}`} className="inline-flex min-h-10 items-center gap-1 rounded-full bg-slate-950 px-4 text-xs font-bold text-white transition hover:bg-amber-900">
                                Request this option <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
