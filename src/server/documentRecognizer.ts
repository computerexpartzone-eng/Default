import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import type { DocumentType, RecognitionResult } from '../types/document.ts';
import { normalizeRecognitionResult } from '../utils/documentValidation.ts';

const GEMINI_VISION_MODEL = 'gemini-4-hydrogen';

const NID_FRONT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isValidDocument: {
      type: Type.BOOLEAN,
      description:
        'True ONLY if the image clearly shows the FRONT SIDE of a Bangladesh National ID (NID / Smart Card or laminated NID). False if it is the back side, a Birth Certificate, or an unrelated image.',
    },
    detectedDocumentDescription: {
      type: Type.STRING,
      description: 'Short plain description of what document or side is visible in the image.',
    },
    sideDetected: {
      type: Type.STRING,
      description: 'Must be one of: "front", "back", "certificate", "unknown".',
    },
    confidenceNote: {
      type: Type.STRING,
      description: 'Brief note on image clarity, lighting, or legibility.',
    },
    warnings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Any readability warnings or reason why the document is invalid.',
    },
    nidFront: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        nameBangla: { type: Type.STRING, nullable: true },
        nameEnglish: { type: Type.STRING, nullable: true },
        fatherName: { type: Type.STRING, nullable: true },
        motherName: { type: Type.STRING, nullable: true },
        dateOfBirth: { type: Type.STRING, nullable: true },
        nidNumber: { type: Type.STRING, nullable: true },
        cardVariant: {
          type: Type.STRING,
          description: 'One of: "smart_card", "laminated_nid", "unknown".',
        },
      },
    },
  },
  required: [
    'isValidDocument',
    'detectedDocumentDescription',
    'sideDetected',
    'confidenceNote',
    'warnings',
  ],
};

const BIRTH_CERTIFICATE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isValidDocument: {
      type: Type.BOOLEAN,
      description:
        'True ONLY if the image clearly shows a Bangladesh Birth Registration Certificate (জন্ম নিবন্ধন সনদ / BDRIS). False if it is an NID or unrelated image.',
    },
    detectedDocumentDescription: {
      type: Type.STRING,
      description: 'Short plain description of what document is visible in the image.',
    },
    sideDetected: {
      type: Type.STRING,
      description: 'Must be one of: "certificate", "front", "back", "unknown".',
    },
    confidenceNote: {
      type: Type.STRING,
      description: 'Brief note on image clarity, glare, or legibility.',
    },
    warnings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Any readability warnings or reason why the document is invalid.',
    },
    birthCertificate: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        registrationNumber: { type: Type.STRING, nullable: true },
        dateOfRegistration: { type: Type.STRING, nullable: true },
        dateOfIssuance: { type: Type.STRING, nullable: true },
        personNameBangla: { type: Type.STRING, nullable: true },
        personNameEnglish: { type: Type.STRING, nullable: true },
        dateOfBirth: { type: Type.STRING, nullable: true },
        dateOfBirthInWords: { type: Type.STRING, nullable: true },
        sex: { type: Type.STRING, nullable: true },
        birthOrder: { type: Type.STRING, nullable: true },
        placeOfBirthBangla: { type: Type.STRING, nullable: true },
        placeOfBirthEnglish: { type: Type.STRING, nullable: true },
        fatherNameBangla: { type: Type.STRING, nullable: true },
        fatherNameEnglish: { type: Type.STRING, nullable: true },
        fatherNationality: { type: Type.STRING, nullable: true },
        motherNameBangla: { type: Type.STRING, nullable: true },
        motherNameEnglish: { type: Type.STRING, nullable: true },
        motherNationality: { type: Type.STRING, nullable: true },
        permanentAddressBangla: { type: Type.STRING, nullable: true },
        permanentAddressEnglish: { type: Type.STRING, nullable: true },
        issuingOffice: { type: Type.STRING, nullable: true },
      },
    },
  },
  required: [
    'isValidDocument',
    'detectedDocumentDescription',
    'sideDetected',
    'confidenceNote',
    'warnings',
  ],
};

function buildPromptForDocumentType(documentType: DocumentType): {
  systemInstruction: string;
  userPrompt: string;
  schema: Record<string, unknown>;
} {
  if (documentType === 'nid_front') {
    return {
      systemInstruction: [
        'You are a precision document vision extractor specialized strictly in Bangladesh National ID (NID) FRONT-SIDE cards.',
        'Rules:',
        '1. Accept ONLY the FRONT side of a Bangladesh National ID card (either Smart NID card or laminated green/white NID card).',
        '2. If the image shows the BACK side of an NID (address/ঠিকানা, blood group/রক্তের গ্রুপ, barcode/MRZ, issue date/প্রদানের তারিখ without the front portrait and front fields), set isValidDocument=false, sideDetected="back", nidFront=null, and explain in warnings that only the front side is supported.',
        '3. If the image is a Birth Certificate or anything other than a Bangladesh NID front side, set isValidDocument=false and nidFront=null.',
        '4. Transcribe Bangla text faithfully in Unicode Bengali script (নাম, পিতা/স্বামী, মাতা). Never transliterate Bangla into English or vice versa.',
        '5. Return null for any field that is obscured, cropped, or illegible. Never guess or fabricate numbers.',
        '6. Convert NID digits and Date of Birth digits to standard Western/English numerals (0-9) if clearly readable.',
      ].join('\n'),
      userPrompt:
        'Analyze this uploaded image as a Bangladesh NID Front-Side document and extract all visible front-side fields into the requested JSON schema.',
      schema: NID_FRONT_SCHEMA,
    };
  }

  return {
    systemInstruction: [
      'You are a precision document vision extractor specialized in Bangladesh Birth Registration Certificates (জন্ম নিবন্ধন সনদ / Office of the Registrar General, Birth and Death Registration - BDRIS).',
      'Rules:',
      '1. Accept ONLY Bangladesh Birth Registration Certificates (bilingual modern QR format or older printed/handwritten BDRIS certificate).',
      '2. If the image is a Bangladesh NID card or an unrelated photo/document, set isValidDocument=false, birthCertificate=null, and explain why in warnings.',
      '3. Transcribe Bangla fields faithfully in Unicode Bengali script and English fields in English.',
      '4. Extract the 17-digit Birth Registration Number (জন্ম নিবন্ধন নম্বর) using standard Western/English digits (0-9).',
      '5. Return null for any field that is missing, blank, or illegible. Never invent values.',
    ].join('\n'),
    userPrompt:
      'Analyze this uploaded image as a Bangladesh Birth Registration Certificate and extract all visible Bangla and English fields into the requested JSON schema.',
    schema: BIRTH_CERTIFICATE_SCHEMA,
  };
}

export async function recognizeDocumentWithGemini(params: {
  documentType: DocumentType;
  imageBase64: string;
  mimeType: string;
}): Promise<RecognitionResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const { systemInstruction, userPrompt, schema } = buildPromptForDocumentType(
    params.documentType,
  );

  const response = await ai.models.generateContent({
    model: GEMINI_VISION_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: params.mimeType,
            data: params.imageBase64,
          },
        },
        {
          text: userPrompt,
        },
      ],
    },
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: schema,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Gemini Vision returned an empty response. Please try a clearer image.');
  }

  let parsed: Partial<RecognitionResult>;
  try {
    parsed = JSON.parse(rawText) as Partial<RecognitionResult>;
  } catch {
    throw new Error('Unable to parse structured document fields from Gemini Vision output.');
  }

  return normalizeRecognitionResult(parsed, params.documentType);
}
