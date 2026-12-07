export type DocumentType = 'nid_front' | 'birth_certificate';

export interface NidFrontData {
  nameBangla: string | null;
  nameEnglish: string | null;
  fatherName: string | null;
  motherName: string | null;
  dateOfBirth: string | null;
  nidNumber: string | null;
  cardVariant: 'smart_card' | 'laminated_nid' | 'unknown';
}

export interface BirthCertificateData {
  registrationNumber: string | null;
  dateOfRegistration: string | null;
  dateOfIssuance: string | null;
  personNameBangla: string | null;
  personNameEnglish: string | null;
  dateOfBirth: string | null;
  dateOfBirthInWords: string | null;
  sex: string | null;
  birthOrder: string | null;
  placeOfBirthBangla: string | null;
  placeOfBirthEnglish: string | null;
  fatherNameBangla: string | null;
  fatherNameEnglish: string | null;
  fatherNationality: string | null;
  motherNameBangla: string | null;
  motherNameEnglish: string | null;
  motherNationality: string | null;
  permanentAddressBangla: string | null;
  permanentAddressEnglish: string | null;
  issuingOffice: string | null;
}

export interface RecognitionResult {
  documentType: DocumentType;
  isValidDocument: boolean;
  detectedDocumentDescription: string;
  sideDetected: 'front' | 'back' | 'certificate' | 'unknown';
  confidenceNote: string;
  warnings: string[];
  nidFront: NidFrontData | null;
  birthCertificate: BirthCertificateData | null;
}

export interface RecognizeRequestPayload {
  documentType: DocumentType;
  imageBase64: string;
  mimeType: string;
}

export interface RecognizeApiError {
  error: string;
  code?: string;
}
