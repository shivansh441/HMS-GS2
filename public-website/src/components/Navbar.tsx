'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCustomerAuth } from '../lib/auth-context';
import { BRAND } from '../lib/constants';
import { MagneticButton } from './motion/MagneticButton';
import { Menu, X, User, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useCustomerAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0" onClick={() => setMenuOpen(false)}>
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-slate-900 text-white flex items-center justify-center font-serif text-lg font-bold group-hover:scale-105 transition-transform duration-300">
            H
          </div>
          <div className="min-w-0">
            <span className="font-serif text-lg sm:text-xl tracking-tight font-semibold text-slate-900 block leading-tight truncate">
              {BRAND.NAME}
            </span>
            <span className="hidden sm:block text-[10px] tracking-widest uppercase text-slate-400 font-sans">
              Hospitality Collection
            </span>
          </div>
        </Link>

        {/* Center Nav */}
        <nav className="hidden lg:flex items-center space-x-6 xl:space-x-8 text-sm font-medium text-slate-600">
          <Link href="/#stays" className="hover:text-slate-900 transition-colors">
            Our Stays
          </Link>
          <Link href="/properties" className="hover:text-slate-900 transition-colors">
            Properties
          </Link>
          <Link href="/about" className="hover:text-slate-900 transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-slate-900 transition-colors">
            Contact
          </Link>
        </nav>

        {/* Auth / Account Buttons */}
        <div className="hidden lg:flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-3">
              <Link
                href="/account"
                className="flex items-center space-x-2 px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>My Haven ({user.full_name?.split(' ')[0] || 'Account'})</span>
              </Link>
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-slate-700 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/signin"
                className="text-xs font-semibold text-slate-700 hover:text-slate-950 px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <MagneticButton>
                <Link
                  href="/book"
                  className="px-5 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold tracking-wide hover:bg-slate-800 transition-all inline-block shadow-sm"
                >
                  Book a Stay
                </Link>
              </MagneticButton>
            </div>
          )}
        </div>

        <button
          type="button"
          className="lg:hidden p-2.5 rounded-full border border-slate-200 text-slate-700"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="lg:hidden border-t border-slate-100 bg-white px-4 py-5 shadow-xl shadow-slate-900/5">
          <div className="max-w-7xl mx-auto flex flex-col">
            {[
              ['Our Stays', '/#stays'],
              ['Properties', '/properties'],
              ['About', '/about'],
              ['Contact', '/contact'],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="border-b border-slate-100 py-3.5 text-sm font-semibold text-slate-700"
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-5">
              {user ? (
                <>
                  <Link
                    href="/account"
                    className="rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Account
                  </Link>
                  <button
                    type="button"
                    className="rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/signin"
                    className="rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/book"
                    className="rounded-full bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white"
                    onClick={() => setMenuOpen(false)}
                  >
                    Book a Stay
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
