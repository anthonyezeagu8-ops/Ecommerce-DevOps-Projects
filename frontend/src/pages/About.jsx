import { Helmet } from 'react-helmet-async';

export default function About() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <Helmet><title>About — Marketside</title></Helmet>
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-gold-600">Our story</p>
      <h1 className="mb-6 font-display text-3xl text-ink-900">Priced like a market, delivered like a promise.</h1>
      <div className="space-y-4 text-sm leading-relaxed text-ink-700">
        <p>
          Marketside started with a simple frustration: online prices rarely match what a thing is actually worth.
          We built a storefront that prices honestly, ships reliably, and never buries fees at the last step.
        </p>
        <p>
          Every order is packed by hand, tracked from dispatch to doorstep, and backed by a straightforward
          cancellation policy — because trust is the only thing worth marking up.
        </p>
      </div>
    </div>
  );
}
