import type {
  BirthCertificateData,
  DocumentType,
  NidFrontData,
  RecognitionResult,
  RecognizeRequestPayload,
} from '../types/document.ts';

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

// Base64 length limit (~8MB binary image ceiling, safe for Netlify Function 6MB/request limits after compression)
export const MAX_BASE64_LENGTH = 8_000_000;

const BANGLA_TO_ENGLISH_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function normalizeDigitsToEnglish(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const converted = value
    .replace(/[০-৯]/g, (digit) => BANGLA_TO_ENGLISH_DIGITS[digit] ?? digit)
    .trim();
  return converted.length > 0 ? converted : null;
}

export function cleanTextField(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'n/a') {
    return null;
  }
  return trimmed;
}

export function normalizeIdNumber(value: string | null | undefined): string | null {
  const english = normalizeDigitsToEnglish(value);
  if (!english) {
    return null;
  }
  const digitsOnly = english.replace(/\D/g, '');
  return digitsOnly.length > 0 ? digitsOnly : cleanTextField(english);
}

export function isValidBangladeshNidNumber(nidNumber: string | null | undefined): boolean {
  if (!nidNumber) {
    return false;
  }
  const normalized = normalizeIdNumber(nidNumber);
  if (!normalized) {
    return false;
  }
  // Bangladesh NIDs are 10 digits (Smart Card), 13 digits (legacy), or 17 digits (year + 13 digits)
  return /^(\d{10}|\d{13}|\d{17})$/.test(normalized);
}

export function isValidBirthRegistrationNumber(brn: string | null | undefined): boolean {
  if (!brn) {
    return false;
  }
  const normalized = normalizeIdNumber(brn);
  if (!normalized) {
    return false;
  }
  // BDRIS Bangladesh Birth Registration Numbers are 17 digits
  return /^\d{17}$/.test(normalized);
}

export function stripDataUrlPrefix(base64OrDataUrl: string): string {
  const trimmed = base64OrDataUrl.trim();
  const commaIndex = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && commaIndex !== -1) {
    return trimmed.slice(commaIndex + 1).trim();
  }
  return trimmed;
}

export interface PayloadValidationResult {
  ok: true;
  payload: RecognizeRequestPayload;
}

export interface PayloadValidationError {
  ok: false;
  error: string;
  status: number;
}

export function validateRecognizePayload(
  rawBody: unknown,
): PayloadValidationResult | PayloadValidationError {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.', status: 400 };
  }

  const record = rawBody as Record<string, unknown>;
  const documentType = record.documentType;
  if (documentType !== 'nid_front' && documentType !== 'birth_certificate') {
    return {
      ok: false,
      error: 'Unsupported documentType. Choose "nid_front" or "birth_certificate".',
      status: 400,
    };
  }

  const mimeType = typeof record.mimeType === 'string' ? record.mimeType.trim().toLowerCase() : '';
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    return {
      ok: false,
      error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP image.',
      status: 400,
    };
  }

  const rawImage = typeof record.imageBase64 === 'string' ? record.imageBase64 : '';
  const imageBase64 = stripDataUrlPrefix(rawImage);
  if (imageBase64.length < 32) {
    return {
      ok: false,
      error: 'Image data is missing or invalid.',
      status: 400,
    };
  }

  if (imageBase64.length > MAX_BASE64_LENGTH) {
    return {
      ok: false,
      error: 'Image file is too large for online processing. Please use a smaller image (under 6 MB).',
      status: 413,
    };
  }

  // Basic base64 sanity check
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(imageBase64)) {
    return {
      ok: false,
      error: 'Image encoding is invalid base64.',
      status: 400,
    };
  }

  return {
    ok: true,
    payload: {
      documentType,
      imageBase64: imageBase64.replace(/\s+/g, ''),
      mimeType,
    },
  };
}

export function normalizeRecognitionResult(
  raw: Partial<RecognitionResult> | null | undefined,
  requestedType: DocumentType,
): RecognitionResult {
  const warnings: string[] = Array.isArray(raw?.warnings)
    ? raw.warnings.map((w) => cleanTextField(w)).filter((w): w is string => w !== null)
    : [];

  const sideDetected =
    raw?.sideDetected === 'front' ||
    raw?.sideDetected === 'back' ||
    raw?.sideDetected === 'certificate'
      ? raw.sideDetected
      : 'unknown';

  let isValidDocument = Boolean(raw?.isValidDocument);

  if (requestedType === 'nid_front') {
    const rawNid = raw?.nidFront;
    const normalizedNidNumber = normalizeIdNumber(rawNid?.nidNumber ?? null);

    if (sideDetected === 'back') {
      isValidDocument = false;
      const backMsg =
        'Back side of NID detected. Only Bangladesh NID front-side images are supported.';
      if (!warnings.includes(backMsg)) {
        warnings.unshift(backMsg);
      }
    }

    if (isValidDocument && normalizedNidNumber && !isValidBangladeshNidNumber(normalizedNidNumber)) {
      warnings.push(
        `Extracted NID number (${normalizedNidNumber}) does not match standard 10, 13, or 17 digit length. Please verify against the card.`,
      );
    }

    const nidFront: NidFrontData | null =
      isValidDocument && rawNid
        ? {
            nameBangla: cleanTextField(rawNid.nameBangla),
            nameEnglish: cleanTextField(rawNid.nameEnglish),
            fatherName: cleanTextField(rawNid.fatherName),
            motherName: cleanTextField(rawNid.motherName),
            dateOfBirth: cleanTextField(normalizeDigitsToEnglish(rawNid.dateOfBirth)),
            nidNumber: normalizedNidNumber,
            cardVariant:
              rawNid.cardVariant === 'smart_card' || rawNid.cardVariant === 'laminated_nid'
                ? rawNid.cardVariant
                : 'unknown',
          }
        : null;

    return {
      documentType: 'nid_front',
      isValidDocument: isValidDocument && nidFront !== null,
      detectedDocumentDescription:
        cleanTextField(raw?.detectedDocumentDescription) ?? 'Bangladesh National ID (Front Side)',
      sideDetected,
      confidenceNote: cleanTextField(raw?.confidenceNote) ?? '',
      warnings,
      nidFront,
      birthCertificate: null,
    };
  }

  // Birth Certificate
  const rawBirth = raw?.birthCertificate;
  const normalizedBrn = normalizeIdNumber(rawBirth?.registrationNumber ?? null);

  if (isValidDocument && normalizedBrn && !isValidBirthRegistrationNumber(normalizedBrn)) {
    warnings.push(
      `Extracted Birth Registration Number (${normalizedBrn}) does not match the standard 17-digit format. Please verify carefully.`,
    );
  }

  const birthCertificate: BirthCertificateData | null =
    isValidDocument && rawBirth
      ? {
          registrationNumber: normalizedBrn,
          dateOfRegistration: cleanTextField(
            normalizeDigitsToEnglish(rawBirth.dateOfRegistration),
          ),
          dateOfIssuance: cleanTextField(normalizeDigitsToEnglish(rawBirth.dateOfIssuance)),
          personNameBangla: cleanTextField(rawBirth.personNameBangla),
          personNameEnglish: cleanTextField(rawBirth.personNameEnglish),
          dateOfBirth: cleanTextField(normalizeDigitsToEnglish(rawBirth.dateOfBirth)),
          dateOfBirthInWords: cleanTextField(rawBirth.dateOfBirthInWords),
          sex: cleanTextField(rawBirth.sex),
          birthOrder: cleanTextField(normalizeDigitsToEnglish(rawBirth.birthOrder)),
          placeOfBirthBangla: cleanTextField(rawBirth.placeOfBirthBangla),
          placeOfBirthEnglish: cleanTextField(rawBirth.placeOfBirthEnglish),
          fatherNameBangla: cleanTextField(rawBirth.fatherNameBangla),
          fatherNameEnglish: cleanTextField(rawBirth.fatherNameEnglish),
          fatherNationality: cleanTextField(rawBirth.fatherNationality),
          motherNameBangla: cleanTextField(rawBirth.motherNameBangla),
          motherNameEnglish: cleanTextField(rawBirth.motherNameEnglish),
          motherNationality: cleanTextField(rawBirth.motherNationality),
          permanentAddressBangla: cleanTextField(rawBirth.permanentAddressBangla),
          permanentAddressEnglish: cleanTextField(rawBirth.permanentAddressEnglish),
          issuingOffice: cleanTextField(rawBirth.issuingOffice),
        }
      : null;

  return {
    documentType: 'birth_certificate',
    isValidDocument: isValidDocument && birthCertificate !== null,
    detectedDocumentDescription:
      cleanTextField(raw?.detectedDocumentDescription) ??
      'Bangladesh Birth Registration Certificate',
    sideDetected,
    confidenceNote: cleanTextField(raw?.confidenceNote) ?? '',
    warnings,
    nidFront: null,
    birthCertificate,
  };
}

export function formatResultAsPlainText(result: RecognitionResult): string {
  if (result.documentType === 'nid_front' && result.nidFront) {
    const d = result.nidFront;
    return [
      'Document Type: Bangladesh NID (Front Side)',
      `Name (Bangla): ${d.nameBangla ?? 'Not detected'}`,
      `Name (English): ${d.nameEnglish ?? 'Not detected'}`,
      `Father / Husband: ${d.fatherName ?? 'Not detected'}`,
      `Mother: ${d.motherName ?? 'Not detected'}`,
      `Date of Birth: ${d.dateOfBirth ?? 'Not detected'}`,
      `NID Number: ${d.nidNumber ?? 'Not detected'}`,
      `Card Variant: ${d.cardVariant}`,
    ].join('\n');
  }

  if (result.documentType === 'birth_certificate' && result.birthCertificate) {
    const b = result.birthCertificate;
    return [
      'Document Type: Bangladesh Birth Registration Certificate',
      `Birth Registration Number: ${b.registrationNumber ?? 'Not detected'}`,
      `Date of Registration: ${b.dateOfRegistration ?? 'Not detected'}`,
      `Date of Issuance: ${b.dateOfIssuance ?? 'Not detected'}`,
      `Name (Bangla): ${b.personNameBangla ?? 'Not detected'}`,
      `Name (English): ${b.personNameEnglish ?? 'Not detected'}`,
      `Date of Birth: ${b.dateOfBirth ?? 'Not detected'}`,
      `Date of Birth (In Words): ${b.dateOfBirthInWords ?? 'Not detected'}`,
      `Sex: ${b.sex ?? 'Not detected'}`,
      `Order of Birth: ${b.birthOrder ?? 'Not detected'}`,
      `Place of Birth (Bangla): ${b.placeOfBirthBangla ?? 'Not detected'}`,
      `Place of Birth (English): ${b.placeOfBirthEnglish ?? 'Not detected'}`,
      `Father Name (Bangla): ${b.fatherNameBangla ?? 'Not detected'}`,
      `Father Name (English): ${b.fatherNameEnglish ?? 'Not detected'}`,
      `Father Nationality: ${b.fatherNationality ?? 'Not detected'}`,
      `Mother Name (Bangla): ${b.motherNameBangla ?? 'Not detected'}`,
      `Mother Name (English): ${b.motherNameEnglish ?? 'Not detected'}`,
      `Mother Nationality: ${b.motherNationality ?? 'Not detected'}`,
      `Permanent Address (Bangla): ${b.permanentAddressBangla ?? 'Not detected'}`,
      `Permanent Address (English): ${b.permanentAddressEnglish ?? 'Not detected'}`,
      `Issuing Office: ${b.issuingOffice ?? 'Not detected'}`,
    ].join('\n');
  }

  return 'No extracted document data available.';
}
