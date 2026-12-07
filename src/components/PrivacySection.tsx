import { Globe, Lock, ShieldOff } from 'lucide-react';

export function PrivacySection() {
  return (
    <section
      id="privacy"
      className="mt-10 border-t border-slate-200 pt-10"
      aria-labelledby="privacy-heading"
    >
      <div className="max-w-2xl">
        <h2
          id="privacy-heading"
          className="font-display text-xl sm:text-2xl font-semibold text-slate-900"
        >
          Online-Only Processing &amp; Zero Storage
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Built without databases or offline OCR engines so sensitive citizen information never
          lingers on disk or in browser storage.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Globe className="h-5 w-5 text-emerald-700 mb-3" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900">
            100% Online Gemini Vision
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every recognition request runs online through Gemini Vision AI. No offline OCR engine
            or local fallback is bundled.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ShieldOff className="h-5 w-5 text-emerald-700 mb-3" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900">
            No Database or Disk Retention
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Images and extracted personal fields live strictly in temporary RAM for your active
            tab and vanish on refresh or wipe.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Lock className="h-5 w-5 text-emerald-700 mb-3" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Serverless API Key Protection
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
            Your Gemini API key stays inside Netlify Environment Variables and is called exclusively
            by the backend Netlify Function.
          </p>
        </div>
      </div>
    </section>
  );
}
