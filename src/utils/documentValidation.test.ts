import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatResultAsPlainText,
  isValidBangladeshNidNumber,
  isValidBirthRegistrationNumber,
  normalizeDigitsToEnglish,
  normalizeRecognitionResult,
  stripDataUrlPrefix,
  validateRecognizePayload,
} from './documentValidation.ts';

test('normalizeDigitsToEnglish converts Bangla numerals accurately', () => {
  assert.equal(normalizeDigitsToEnglish('১৯৯৫১২০৪৫৬৭৮৯০১২৩'), '19951204567890123');
  assert.equal(normalizeDigitsToEnglish('১৫ জানুয়ারি ১৯৯৮'), '15 জানুয়ারি 1998');
  assert.equal(normalizeDigitsToEnglish('   '), null);
});

test('isValidBangladeshNidNumber accepts 10, 13, and 17 digit NIDs', () => {
  assert.equal(isValidBangladeshNidNumber('5512345678'), true);
  assert.equal(isValidBangladeshNidNumber('1234567890123'), true);
  assert.equal(isValidBangladeshNidNumber('19922612345678901'), true);
  assert.equal(isValidBangladeshNidNumber('৫৫১২৩৪৫৬৭৮'), true);
  assert.equal(isValidBangladeshNidNumber('12345'), false);
  assert.equal(isValidBangladeshNidNumber(null), false);
});

test('isValidBirthRegistrationNumber requires 17 digits', () => {
  assert.equal(isValidBirthRegistrationNumber('20042691045123456'), true);
  assert.equal(isValidBirthRegistrationNumber('২০০৪২৬৯১০৪৫১২৩৪৫৬'), true);
  assert.equal(isValidBirthRegistrationNumber('2004269104512345'), false);
});

test('stripDataUrlPrefix extracts raw base64 payload', () => {
  assert.equal(
    stripDataUrlPrefix('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),
    '/9j/4AAQSkZJRg==',
  );
  assert.equal(stripDataUrlPrefix('iVBORw0KGgoAAAANSUhEUg=='), 'iVBORw0KGgoAAAANSUhEUg==');
});

test('validateRecognizePayload rejects unsupported document types and invalid mime types', () => {
  const badType = validateRecognizePayload({
    documentType: 'nid_back',
    mimeType: 'image/jpeg',
    imageBase64: 'A'.repeat(64),
  });
  assert.equal(badType.ok, false);

  const badMime = validateRecognizePayload({
    documentType: 'nid_front',
    mimeType: 'application/pdf',
    imageBase64: 'A'.repeat(64),
  });
  assert.equal(badMime.ok, false);

  const valid = validateRecognizePayload({
    documentType: 'nid_front',
    mimeType: 'image/png',
    imageBase64: 'data:image/png;base64,' + 'A'.repeat(64),
  });
  assert.equal(valid.ok, true);
});

test('normalizeRecognitionResult rejects NID back side even if model flagged valid', () => {
  const normalized = normalizeRecognitionResult(
    {
      documentType: 'nid_front',
      isValidDocument: true,
      sideDetected: 'back',
      nidFront: {
        nameBangla: 'মোঃ করিম',
        nameEnglish: 'MD KARIM',
        fatherName: null,
        motherName: null,
        dateOfBirth: null,
        nidNumber: null,
        cardVariant: 'smart_card',
      },
    },
    'nid_front',
  );

  assert.equal(normalized.isValidDocument, false);
  assert.equal(normalized.nidFront, null);
  assert.ok(normalized.warnings[0]?.includes('Back side of NID detected'));
});

test('formatResultAsPlainText formats valid NID front output cleanly', () => {
  const normalized = normalizeRecognitionResult(
    {
      documentType: 'nid_front',
      isValidDocument: true,
      sideDetected: 'front',
      nidFront: {
        nameBangla: 'তানজিনা আক্তার',
        nameEnglish: 'TANJINA AKTER',
        fatherName: 'মোঃ রফিকুল ইসলাম',
        motherName: 'নাজমা বেগম',
        dateOfBirth: '14 Feb 1996',
        nidNumber: '৫৫১২৩৪৫৬৭৮',
        cardVariant: 'smart_card',
      },
    },
    'nid_front',
  );

  assert.equal(normalized.isValidDocument, true);
  assert.equal(normalized.nidFront?.nidNumber, '5512345678');
  const text = formatResultAsPlainText(normalized);
  assert.ok(text.includes('TANJINA AKTER'));
  assert.ok(text.includes('5512345678'));
});
