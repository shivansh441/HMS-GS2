import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="min-h-[65vh] px-6 py-24 flex items-center justify-center">
      <div className="max-w-lg text-center space-y-5">
        <p className="text-xs font-mono uppercase tracking-widest text-amber-700">404</p>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-slate-900">
          We couldn't find that page
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-slate-600">
          The address may have changed, or the page may no longer be available.
        </p>
        <Link
          href="/"
          className="inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
