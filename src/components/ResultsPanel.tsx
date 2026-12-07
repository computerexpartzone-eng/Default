import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eraser,
  FileJson,
  RefreshCw,
} from 'lucide-react';
import type {
  BirthCertificateData,
  DocumentType,
  NidFrontData,
  RecognitionResult,
} from '../types/document.ts';
import { formatResultAsPlainText } from '../utils/documentValidation.ts';
import { DocumentGuideGraphic } from './DocumentGuideGraphic.tsx';

interface ResultsPanelProps {
  documentType: DocumentType;
  result: RecognitionResult | null;
  isProcessing: boolean;
  errorMessage: string | null;
  onUpdateNidField: (key: keyof NidFrontData, value: string) => void;
  onUpdateBirthField: (key: keyof BirthCertificateData, value: string) => void;
  onWipeSession: () => void;
  onRetry: () => void;
  hasImage: boolean;
}

interface FieldDescriptor {
  key: string;
  label: string;
  value: string | null;
  mono?: boolean;
}

export function ResultsPanel({
  documentType,
  result,
  isProcessing,
  errorMessage,
  onUpdateNidField,
  onUpdateBirthField,
  onWipeSession,
  onRetry,
  hasImage,
}: ResultsPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, text: string) => {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Loading state
  if (isProcessing) {
    return (
      <section
        aria-label="Extraction progress"
        aria-busy="true"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
              Analyzing with Gemini Vision AI
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Reading bilingual Bangla and English fields securely online
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 py-2.5 border-b border-slate-100 last:border-b-0"
            >
              <div className="h-3.5 w-28 rounded bg-slate-200 animate-pulse" />
              <div className="h-4 w-48 sm:w-64 rounded bg-slate-100 animate-pulse" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Error state
  if (errorMessage) {
    return (
      <section
        aria-label="Recognition error"
        role="alert"
        className="rounded-2xl border border-rose-200 bg-white p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recognition Could Not Be Completed
            </h2>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">{errorMessage}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {hasImage && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Try Again</span>
                </button>
              )}
              <button
                type="button"
                onClick={onWipeSession}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                <span>Clear Image</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Invalid / Wrong-side document state returned by Gemini Vision
  if (result && !result.isValidDocument) {
    return (
      <section
        aria-label="Invalid or unsupported document detected"
        role="alert"
        className="rounded-2xl border border-amber-200 bg-white p-5 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {result.sideDetected === 'back'
                ? 'NID Back Side Detected — Front Side Required'
                : 'Document Does Not Match Selected Type'}
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Detected: {result.detectedDocumentDescription}
            </p>
            {result.warnings.length > 0 && (
              <ul className="mt-2.5 space-y-1 text-xs text-amber-900 list-disc pl-4">
                {result.warnings.map((warning, idx) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={onWipeSession}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                <span>Upload Correct Document</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Empty state (no result yet)
  if (!result) {
    const expectedFields =
      documentType === 'nid_front'
        ? [
            'নাম (Name in Bangla)',
            'Name (English)',
            'Father / Husband Name (পিতা / স্বামী)',
            'Mother Name (মাতা)',
            'Date of Birth',
            '10, 13, or 17-Digit NID Number',
          ]
        : [
            '17-Digit Birth Registration Number',
            'Date of Registration & Issuance',
            'Person Name (Bangla & English)',
            'Date of Birth & In Words',
            'Sex, Order of Birth & Place of Birth',
            'Father & Mother Names and Nationality',
            'Permanent Address & Issuing Office',
          ];

    return (
      <section
        aria-label="Extraction preview and field checklist"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="mb-4">
          <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
            Extracted Fields Will Appear Here
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Upload or photograph a clear, well-lit image on the left, then run Gemini Vision
            recognition.
          </p>
        </div>

        <DocumentGuideGraphic documentType={documentType} />

        <div className="mt-5 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold text-slate-900 mb-2.5">
            Fields extracted for{' '}
            {documentType === 'nid_front'
              ? 'Bangladesh NID (Front Side)'
              : 'Birth Registration Certificate'}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600">
            {expectedFields.map((field) => (
              <li key={field} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                <span>{field}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  // Populated state
  const fields: FieldDescriptor[] =
    result.documentType === 'nid_front' && result.nidFront
      ? [
          { key: 'nameBangla', label: 'নাম (Bangla)', value: result.nidFront.nameBangla },
          { key: 'nameEnglish', label: 'Name (English)', value: result.nidFront.nameEnglish },
          { key: 'fatherName', label: 'পিতা / স্বামী (Father / Husband)', value: result.nidFront.fatherName },
          { key: 'motherName', label: 'মাতা (Mother)', value: result.nidFront.motherName },
          {
            key: 'dateOfBirth',
            label: 'Date of Birth',
            value: result.nidFront.dateOfBirth,
            mono: true,
          },
          {
            key: 'nidNumber',
            label: 'NID Number',
            value: result.nidFront.nidNumber,
            mono: true,
          },
        ]
      : result.birthCertificate
        ? [
            {
              key: 'registrationNumber',
              label: 'Birth Registration Number (17-digit)',
              value: result.birthCertificate.registrationNumber,
              mono: true,
            },
            {
              key: 'dateOfRegistration',
              label: 'Date of Registration',
              value: result.birthCertificate.dateOfRegistration,
              mono: true,
            },
            {
              key: 'dateOfIssuance',
              label: 'Date of Issuance',
              value: result.birthCertificate.dateOfIssuance,
              mono: true,
            },
            {
              key: 'personNameBangla',
              label: 'নাম (Bangla)',
              value: result.birthCertificate.personNameBangla,
            },
            {
              key: 'personNameEnglish',
              label: 'Name (English)',
              value: result.birthCertificate.personNameEnglish,
            },
            {
              key: 'dateOfBirth',
              label: 'Date of Birth',
              value: result.birthCertificate.dateOfBirth,
              mono: true,
            },
            {
              key: 'dateOfBirthInWords',
              label: 'Date of Birth (In Words)',
              value: result.birthCertificate.dateOfBirthInWords,
            },
            { key: 'sex', label: 'Sex', value: result.birthCertificate.sex },
            {
              key: 'birthOrder',
              label: 'Order of Birth',
              value: result.birthCertificate.birthOrder,
              mono: true,
            },
            {
              key: 'placeOfBirthBangla',
              label: 'জন্মস্থান (Place of Birth - Bangla)',
              value: result.birthCertificate.placeOfBirthBangla,
            },
            {
              key: 'placeOfBirthEnglish',
              label: 'Place of Birth (English)',
              value: result.birthCertificate.placeOfBirthEnglish,
            },
            {
              key: 'fatherNameBangla',
              label: 'পিতার নাম (Father - Bangla)',
              value: result.birthCertificate.fatherNameBangla,
            },
            {
              key: 'fatherNameEnglish',
              label: 'Father Name (English)',
              value: result.birthCertificate.fatherNameEnglish,
            },
            {
              key: 'fatherNationality',
              label: 'Father Nationality',
              value: result.birthCertificate.fatherNationality,
            },
            {
              key: 'motherNameBangla',
              label: 'মাতার নাম (Mother - Bangla)',
              value: result.birthCertificate.motherNameBangla,
            },
            {
              key: 'motherNameEnglish',
              label: 'Mother Name (English)',
              value: result.birthCertificate.motherNameEnglish,
            },
            {
              key: 'motherNationality',
              label: 'Mother Nationality',
              value: result.birthCertificate.motherNationality,
            },
            {
              key: 'permanentAddressBangla',
              label: 'স্থায়ী ঠিকানা (Address - Bangla)',
              value: result.birthCertificate.permanentAddressBangla,
            },
            {
              key: 'permanentAddressEnglish',
              label: 'Permanent Address (English)',
              value: result.birthCertificate.permanentAddressEnglish,
            },
            {
              key: 'issuingOffice',
              label: 'Issuing Office',
              value: result.birthCertificate.issuingOffice,
            },
          ]
        : [];

  const handleFieldChange = (key: string, nextValue: string) => {
    if (result.documentType === 'nid_front') {
      onUpdateNidField(key as keyof NidFrontData, nextValue);
    } else {
      onUpdateBirthField(key as keyof BirthCertificateData, nextValue);
    }
  };

  const jsonExportString = JSON.stringify(
    result.documentType === 'nid_front' ? result.nidFront : result.birthCertificate,
    null,
    2,
  );
  const plainTextExport = formatResultAsPlainText(result);

  return (
    <section
      aria-label="Extracted document details"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      {/* Result Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900">
            Extracted Document Fields
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
            <span>
              {result.documentType === 'nid_front'
                ? 'Bangladesh NID (Front Side)'
                : 'Bangladesh Birth Registration Certificate'}
            </span>
            {result.nidFront?.cardVariant && result.nidFront.cardVariant !== 'unknown' && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {result.nidFront.cardVariant === 'smart_card'
                    ? 'Smart NID Card'
                    : 'Laminated NID'}
                </span>
              </>
            )}
          </div>
          {result.confidenceNote && (
            <p className="mt-1 text-xs text-slate-500">{result.confidenceNote}</p>
          )}
        </div>

        <button
          type="button"
          onClick={onWipeSession}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
        >
          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wipe Data</span>
        </button>
      </div>

      {/* Optional Warnings */}
      {result.warnings.length > 0 && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <ul className="space-y-1">
              {result.warnings.map((warning, idx) => (
                <li key={idx}>{warning}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Structured Bilingual Field List */}
      <div className="mt-3 divide-y divide-slate-100">
        {fields.map((field) => (
          <div
            key={field.key}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3"
          >
            <label
              htmlFor={`field-${field.key}`}
              className="text-xs font-medium text-slate-500 sm:w-52 shrink-0"
            >
              {field.label}
            </label>

            <div className="flex flex-1 items-center gap-2 min-w-0">
              <input
                id={`field-${field.key}`}
                type="text"
                value={field.value ?? ''}
                placeholder="Not detected"
                onChange={(e) => handleFieldChange(field.key, e.target.value)}
                className={`w-full min-h-[40px] rounded-lg border border-transparent bg-slate-50/70 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-200 focus:border-emerald-600 focus:bg-white focus:outline-none ${
                  field.mono ? 'font-mono tabular-nums' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => copyText(field.key, field.value ?? '')}
                disabled={!field.value}
                aria-label={`Copy ${field.label}`}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {copiedKey === field.key ? (
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Ephemeral Export Actions */}
      <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => copyText('all-text', plainTextExport)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          {copiedKey === 'all-text' ? (
            <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{copiedKey === 'all-text' ? 'Copied Text' : 'Copy All Text'}</span>
        </button>

        <button
          type="button"
          onClick={() => copyText('all-json', jsonExportString)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          {copiedKey === 'all-json' ? (
            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          ) : (
            <FileJson className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{copiedKey === 'all-json' ? 'Copied JSON' : 'Copy JSON'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            downloadFile(
              jsonExportString,
              `${result.documentType}-extracted.json`,
              'application/json',
            )
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download JSON</span>
        </button>
      </div>
    </section>
  );
}
