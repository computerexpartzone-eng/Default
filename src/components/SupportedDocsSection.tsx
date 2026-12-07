import { CheckCircle2, XCircle } from 'lucide-react';

export function SupportedDocsSection() {
  return (
    <section
      id="supported-docs"
      className="mt-12 border-t border-slate-200 pt-10"
      aria-labelledby="supported-docs-heading"
    >
      <div className="max-w-2xl">
        <h2
          id="supported-docs-heading"
          className="font-display text-xl sm:text-2xl font-semibold text-slate-900"
        >
          Supported Bangladesh Documents
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Extraction schemas are tuned specifically for official Bangladesh National ID front-side
          cards and Birth Registration Certificates via Gemini Vision AI.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Bangladesh NID (Front Side Only)
            </h3>
          </div>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Supports both newer Smart NID Cards and legacy laminated NID cards. Extracts Bangla
            and English names, parents or spouse name, date of birth, and 10, 13, or 17-digit NID
            numbers.
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-rose-700 font-medium">
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>NID back-side images (address, blood group, barcode) are not supported.</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-emerald-700">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Bangladesh Birth Registration Certificate
            </h3>
          </div>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Supports BDRIS bilingual certificates (জন্ম নিবন্ধন সনদ) with QR codes as well as
            standard printed certificates. Captures the 17-digit registration number, parents
            details, place of birth, and permanent address.
          </p>
          <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
            Format · JPEG, PNG, or WebP · Requires active internet connection
          </p>
        </div>
      </div>
    </section>
  );
}
