/**
 * Pure TypeScript ICAO 9303 TD3 (2-line × 44-char) Machine Readable Zone (MRZ) generator
 * with authentic modulo-10 weighted check digits (weights 7, 3, 1).
 */

export interface MrzInput {
  documentCode?: string; // 2 chars, default "P<"
  issuingState?: string; // 3 chars, default "THA"
  surname: string;
  givenNames: string;
  passportNumber: string; // up to 9 chars, e.g. "TP2026BKK"
  nationality: string; // 3 chars, e.g. "THA"
  birthDate?: string; // YYMMDD or "<<<<<<" when unspecified
  sex?: 'M' | 'F' | '<';
  issueDate?: string; // metadata (YYYY-MM-DD), not encoded in TD3 MRZ
  expiryDate: string; // YYMMDD, e.g. "311231"
  optionalData?: string; // up to 14 chars
}

export interface MrzCheckDigits {
  passportNumber: number;
  birthDate: number;
  expiryDate: number;
  optionalData: number;
  composite: number;
}

export interface MrzResult {
  line1: string;
  line2: string;
  lines: [string, string];
  passportNumber: string;
  nationality: string;
  issueDate: string;
  expiryDate: string;
  checkDigits: MrzCheckDigits;
}

const MRZ_WEIGHTS = [7, 3, 1] as const;

/**
 * Sanitize a string to valid ICAO 9303 MRZ characters (A-Z, 0-9, '<').
 */
export function sanitizeMrzText(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9<]/g, '<');
}

/**
 * Pad or truncate a sanitized MRZ field to an exact character length using '<'.
 */
export function formatMrzField(input: string, length: number): string {
  return sanitizeMrzText(input).slice(0, length).padEnd(length, '<');
}

/**
 * Map a single MRZ character to its ICAO 9303 numeric value:
 * '0'-'9' => 0-9, 'A'-'Z' => 10-35, '<' => 0.
 */
export function mrzCharValue(char: string): number {
  const code = char.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48; // '0'-'9'
  if (code >= 65 && code <= 90) return code - 55; // 'A'-'Z' -> 10-35
  return 0; // '<' and any non-alphanumeric filler
}

/**
 * Compute ICAO 9303 modulo-10 check digit with repeating weights 7, 3, 1.
 */
export function computeMrzCheckDigit(field: string): number {
  let sum = 0;
  for (let i = 0; i < field.length; i++) {
    sum += mrzCharValue(field[i]) * MRZ_WEIGHTS[i % 3];
  }
  return sum % 10;
}

export const DEFAULT_PASSPORT_MRZ_INPUT: MrzInput = {
  documentCode: 'P<',
  issuingState: 'THA',
  surname: 'MUNGKALAKUL',
  givenNames: 'TUTPHONG',
  passportNumber: 'TP2026BKK',
  nationality: 'THA',
  birthDate: '<<<<<<',
  sex: '<',
  issueDate: '2026-01-01',
  expiryDate: '311231',
  optionalData: 'DESIGNER2026',
};

/**
 * Generate a 2-line × 44-character TD3 MRZ from arbitrary input.
 */
export function generateTd3Mrz(input: MrzInput): MrzResult {
  const docCode = formatMrzField(input.documentCode ?? 'P<', 2);
  const state = formatMrzField(input.issuingState ?? 'THA', 3);
  const surname = sanitizeMrzText(input.surname);
  const givenNames = sanitizeMrzText(input.givenNames);

  // Line 1 (44 chars): P<THA<<MUNGKALAKUL<<TUTPHONG<<<<<<<<<<<<<<<<
  const line1Raw = `${docCode}${state}<<${surname}<<${givenNames}`;
  const line1 = formatMrzField(line1Raw, 44);

  // Line 2 (44 chars): ICAO 9303 TD3 layout with modulo-10 (7,3,1) check digits
  const passportNo = formatMrzField(input.passportNumber, 9);
  const passportNoCd = computeMrzCheckDigit(passportNo);

  const nationality = formatMrzField(input.nationality, 3);

  const birthDate = formatMrzField(input.birthDate ?? '<<<<<<', 6);
  const birthDateCd = computeMrzCheckDigit(birthDate);

  const sex = formatMrzField(input.sex ?? '<', 1);

  const expiryDate = formatMrzField(input.expiryDate, 6);
  const expiryDateCd = computeMrzCheckDigit(expiryDate);

  const optionalData = formatMrzField(input.optionalData ?? '', 14);
  const optionalDataCd = computeMrzCheckDigit(optionalData);

  // Composite check digit covers positions 1-10, 14-20, and 22-43
  const compositeInput =
    `${passportNo}${passportNoCd}` +
    `${birthDate}${birthDateCd}` +
    `${expiryDate}${expiryDateCd}${optionalData}${optionalDataCd}`;
  const compositeCd = computeMrzCheckDigit(compositeInput);

  const line2 =
    `${passportNo}${passportNoCd}` +
    `${nationality}` +
    `${birthDate}${birthDateCd}` +
    `${sex}` +
    `${expiryDate}${expiryDateCd}` +
    `${optionalData}${optionalDataCd}` +
    `${compositeCd}`;

  return {
    line1,
    line2,
    lines: [line1, line2],
    passportNumber: passportNo,
    nationality,
    issueDate: input.issueDate ?? '2026-01-01',
    expiryDate: `20${expiryDate.slice(0, 2)}-${expiryDate.slice(2, 4)}-${expiryDate.slice(4, 6)}`,
    checkDigits: {
      passportNumber: passportNoCd,
      birthDate: birthDateCd,
      expiryDate: expiryDateCd,
      optionalData: optionalDataCd,
      composite: compositeCd,
    },
  };
}

/**
 * Generate Tutphong Mungkalakul's Designer Passport TD3 MRZ (2 lines × 44 chars).
 */
export function generatePassportMrz(overrides?: Partial<MrzInput>): MrzResult {
  return generateTd3Mrz({
    ...DEFAULT_PASSPORT_MRZ_INPUT,
    ...overrides,
  });
}
