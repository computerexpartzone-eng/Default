import type { DocumentType } from '../types/document.ts';

interface DocumentGuideGraphicProps {
  documentType: DocumentType;
}

export function DocumentGuideGraphic({ documentType }: DocumentGuideGraphicProps) {
  if (documentType === 'nid_front') {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4 mb-3">
          <p className="text-xs font-medium text-slate-600">
            Expected layout: Bangladesh NID Front Side
          </p>
          <span className="text-xs font-mono text-emerald-700">Front Only</span>
        </div>

        <svg
          viewBox="0 0 360 220"
          className="w-full max-w-[340px] mx-auto h-auto rounded-lg border border-slate-200 bg-white shadow-xs"
          role="img"
          aria-label="Schematic diagram of Bangladesh National ID front side layout"
        >
          {/* Card Header */}
          <rect x="0" y="0" width="360" height="44" fill="#ECFDF5" />
          <circle cx="28" cy="22" r="11" fill="#047857" opacity="0.18" />
          <circle cx="28" cy="22" r="6" fill="#047857" />
          <rect x="52" y="12" width="210" height="8" rx="3" fill="#065F46" opacity="0.75" />
          <rect x="52" y="25" width="160" height="6" rx="2" fill="#047857" opacity="0.45" />
          <line x1="0" y1="44" x2="360" y2="44" stroke="#A7F3D0" strokeWidth="1.5" />

          {/* Portrait Box */}
          <rect
            x="18"
            y="60"
            width="82"
            height="102"
            rx="6"
            fill="#F1F5F9"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <circle cx="59" cy="96" r="16" fill="#CBD5E1" />
          <path d="M35 148c0-14 11-22 24-22s24 8 24 22" fill="#CBD5E1" />
          <rect x="24" y="172" width="70" height="12" rx="3" fill="#E2E8F0" />

          {/* Text Fields */}
          <text x="116" y="72" fontSize="10" fill="#64748B" fontFamily="sans-serif">
            নাম (Bangla Name)
          </text>
          <rect x="116" y="78" width="190" height="10" rx="3" fill="#CBD5E1" />

          <text x="116" y="102" fontSize="10" fill="#64748B" fontFamily="sans-serif">
            Name (English)
          </text>
          <rect x="116" y="108" width="210" height="10" rx="3" fill="#94A3B8" />

          <text x="116" y="132" fontSize="10" fill="#64748B" fontFamily="sans-serif">
            পিতা / মাতা (Parents)
          </text>
          <rect x="116" y="138" width="175" height="8" rx="3" fill="#CBD5E1" />
          <rect x="116" y="151" width="165" height="8" rx="3" fill="#CBD5E1" />

          <text x="116" y="176" fontSize="10" fill="#64748B" fontFamily="sans-serif">
            Date of Birth &amp; NID No
          </text>
          <rect x="116" y="182" width="95" height="10" rx="3" fill="#CBD5E1" />
          <rect x="220" y="182" width="115" height="10" rx="3" fill="#047857" opacity="0.25" />
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-3">
        <p className="text-xs font-medium text-slate-600">
          Expected layout: Bangladesh Birth Registration Certificate
        </p>
        <span className="text-xs font-mono text-emerald-700">17-Digit BRN</span>
      </div>

      <svg
        viewBox="0 0 360 240"
        className="w-full max-w-[340px] mx-auto h-auto rounded-lg border border-slate-200 bg-white shadow-xs"
        role="img"
        aria-label="Schematic diagram of Bangladesh Birth Registration Certificate layout"
      >
        {/* Certificate Border */}
        <rect
          x="10"
          y="10"
          width="340"
          height="220"
          rx="4"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        {/* Crest & Title */}
        <circle cx="180" cy="30" r="10" fill="#047857" opacity="0.18" />
        <circle cx="180" cy="30" r="5" fill="#047857" />
        <rect x="95" y="46" width="170" height="8" rx="3" fill="#065F46" opacity="0.75" />
        <rect x="115" y="59" width="130" height="6" rx="2" fill="#64748B" opacity="0.45" />

        {/* QR & Registration Dates */}
        <rect x="26" y="76" width="38" height="38" rx="3" fill="#E2E8F0" />
        <rect x="76" y="78" width="110" height="7" rx="2" fill="#CBD5E1" />
        <rect x="76" y="92" width="140" height="10" rx="3" fill="#047857" opacity="0.25" />
        <rect x="240" y="78" width="90" height="7" rx="2" fill="#CBD5E1" />
        <rect x="240" y="92" width="90" height="7" rx="2" fill="#CBD5E1" />

        <line x1="26" y1="126" x2="334" y2="126" stroke="#E2E8F0" strokeWidth="1" />

        {/* Bilingual Rows */}
        <text x="26" y="143" fontSize="9.5" fill="#64748B" fontFamily="sans-serif">
          Name (নাম / Name) · Date of Birth · Sex
        </text>
        <rect x="26" y="149" width="145" height="8" rx="2" fill="#94A3B8" />
        <rect x="185" y="149" width="145" height="8" rx="2" fill="#CBD5E1" />

        <text x="26" y="174" fontSize="9.5" fill="#64748B" fontFamily="sans-serif">
          Father &amp; Mother (পিতা ও মাতা)
        </text>
        <rect x="26" y="180" width="145" height="8" rx="2" fill="#CBD5E1" />
        <rect x="185" y="180" width="145" height="8" rx="2" fill="#CBD5E1" />

        <text x="26" y="205" fontSize="9.5" fill="#64748B" fontFamily="sans-serif">
          Place of Birth &amp; Permanent Address
        </text>
        <rect x="26" y="211" width="304" height="8" rx="2" fill="#E2E8F0" />
      </svg>
    </div>
  );
}
