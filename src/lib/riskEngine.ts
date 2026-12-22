import type { OrderRecord, RiskFactor, RiskLevel } from '../types/order';

export const PAKISTANI_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Gujranwala',
  'Sialkot',
  'Hyderabad',
  'Bahawalpur',
  'Sargodha',
  'Abbottabad',
  'Mardan',
] as const;

export const SAMPLE_PRODUCTS = [
  'Khaadi Unstitched 3-Piece Lawn',
  'Leather Peshawar Chappal (Black)',
  'Wireless ANC Earbuds Pro',
  'Men Embroidered Kurta Pajama',
  'Vitamin C Glow Skincare Bundle',
  'Smart Fitness Watch Series 9',
  'Crossbody Leather Tote Bag',
  'Beard Grooming Trimmer Kit',
  'Orthopedic Running Sneakers',
  'Oud Wood Eau De Parfum 100ml',
] as const;

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs ${safe.toLocaleString('en-PK')}`;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function formatTimeNow(): string {
  return new Date().toLocaleTimeString('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 70) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

const KNOWN_FAKE_PATTERNS = [
  '03001234567',
  '03000000000',
  '03111111111',
  '03211234567',
  '03331234567',
  '03451234567',
  '03001112223',
  '03009999999',
];

const ADDRESS_STRUCTURE_HINTS = [
  'house',
  'h#',
  'h-',
  'h ',
  'flat',
  'apt',
  'apartment',
  'plot',
  'street',
  'st ',
  'st#',
  'lane',
  'block',
  'sector',
  'phase',
  'gulshan',
  'defence',
  'dha',
  'bahria',
  'model town',
  'johar',
  'clifton',
  'floor',
  'road',
  'rd ',
  'avenue',
  'colony',
  'town',
  'gali',
  'mohalla',
  'makan',
  'chawk',
];

const VAGUE_ADDRESS_WORDS = [
  'near masjid',
  'near mosque',
  'main bazar',
  'main bazaar',
  'near school',
  'bus stop',
  'chowk',
  'call me',
  'ask anyone',
  'near shop',
  'near park',
  'city center',
];

const SUSPICIOUS_NAMES = [
  'test',
  'asdf',
  'qwerty',
  'fake',
  'demo',
  'abc',
  'xyz',
  'unknown',
  'none',
  'na',
  'n/a',
  'prank',
  'user',
  'admin',
  'check',
  'order',
  '123',
];

export interface RiskEvaluation {
  score: number;
  level: RiskLevel;
  factors: RiskFactor[];
  matchingReturns: number;
  matchingOrders: number;
}

export function evaluateOrderRisk(
  input: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    amount: number;
  },
  existingOrders: OrderRecord[],
  excludeOrderId?: string
): RiskEvaluation {
  const factors: RiskFactor[] = [];
  let score = 0;

  // 1. Phone check
  const normalized = normalizePhone(input.phone);
  const validPkMobile = /^03\d{9}$/.test(normalized);
  const hasRepeatingDigits = /(\d)\1{5,}/.test(normalized);
  const isSequential =
    normalized.includes('1234567') ||
    normalized.includes('2345678') ||
    normalized.includes('3456789') ||
    normalized.includes('9876543') ||
    normalized.includes('0123456');
  const isKnownFake = KNOWN_FAKE_PATTERNS.includes(normalized);

  if (!normalized || normalized.length < 10 || !validPkMobile) {
    factors.push({
      id: 'phone-invalid',
      label: 'Invalid or incomplete phone',
      points: 28,
      detail: `Expected an 11-digit Pakistani mobile number (03XX-XXXXXXX), received "${input.phone || 'empty'}".`,
      severity: 'critical',
    });
    score += 28;
  } else if (isKnownFake || hasRepeatingDigits || isSequential) {
    factors.push({
      id: 'phone-pattern',
      label: 'Fake / repeated phone pattern',
      points: 30,
      detail: `Number ${input.phone} matches a known test, sequential, or repeated digit pattern.`,
      severity: 'critical',
    });
    score += 30;
  }

  // 2. Address completeness check
  const trimmedAddress = input.address.trim();
  const lowerAddress = trimmedAddress.toLowerCase();
  const hasStructureHint = ADDRESS_STRUCTURE_HINTS.some((hint) => lowerAddress.includes(hint));
  const hasDigit = /\d/.test(trimmedAddress);
  const isVaguePhrase = VAGUE_ADDRESS_WORDS.some((phrase) => lowerAddress.includes(phrase));

  if (trimmedAddress.length < 12) {
    factors.push({
      id: 'address-short',
      label: 'Incomplete address (too short)',
      points: 25,
      detail: 'Delivery address is under 12 characters. Riders typically fail to locate such drops.',
      severity: 'critical',
    });
    score += 25;
  } else if (!hasStructureHint || (!hasDigit && isVaguePhrase)) {
    factors.push({
      id: 'address-vague',
      label: 'Incomplete address (missing house / street)',
      points: 20,
      detail: 'No house, flat, plot, street, or block number detected in the delivery address.',
      severity: 'warning',
    });
    score += 20;
  } else if (trimmedAddress.length < 22 && !hasDigit) {
    factors.push({
      id: 'address-nodigit',
      label: 'Address lacks house or flat number',
      points: 12,
      detail: 'Adding a house, street, or apartment number improves first-attempt delivery rate.',
      severity: 'warning',
    });
    score += 12;
  }

  // 3. Repeat returner check against order history
  const history = normalized
    ? existingOrders.filter(
        (o) => o.normalizedPhone === normalized && (!excludeOrderId || o.id !== excludeOrderId)
      )
    : [];
  const returnedCount = history.filter((o) => o.status === 'Returned').length;
  const cancelledCount = history.filter((o) => o.status === 'Cancelled').length;

  if (returnedCount > 0) {
    const pts = Math.min(35, 25 + (returnedCount - 1) * 10);
    factors.push({
      id: 'repeat-returner',
      label: 'Repeat returner phone match',
      points: pts,
      detail: `Phone matches ${returnedCount} previous RTO/returned parcel${returnedCount > 1 ? 's' : ''} in order history.`,
      severity: 'critical',
    });
    score += pts;
  } else if (cancelledCount > 0) {
    factors.push({
      id: 'past-cancelled',
      label: 'Prior cancelled order',
      points: 12,
      detail: `Phone has ${cancelledCount} cancelled order${cancelledCount > 1 ? 's' : ''} on record.`,
      severity: 'warning',
    });
    score += 12;
  }

  // 4. High COD amount check
  if (input.amount > 15000) {
    factors.push({
      id: 'high-amount',
      label: 'High COD amount (> Rs 15,000)',
      points: 20,
      detail: `Order value ${formatPKR(input.amount)} carries elevated cash refusal exposure.`,
      severity: 'warning',
    });
    score += 20;
  } else if (input.amount > 10000) {
    factors.push({
      id: 'elevated-amount',
      label: 'High COD amount (> Rs 10,000)',
      points: 14,
      detail: `Order value ${formatPKR(input.amount)} exceeds the Rs 10,000 automated verification threshold.`,
      severity: 'warning',
    });
    score += 14;
  }

  // 5. Suspicious customer name check
  const nameTrimmed = input.customerName.trim();
  const nameLower = nameTrimmed.toLowerCase();
  const nameParts = nameLower.split(/\s+/).filter(Boolean);
  const hasDuplicateWords = nameParts.length >= 2 && new Set(nameParts).size === 1;
  const hasSuspiciousToken = nameParts.some((p) => SUSPICIOUS_NAMES.includes(p));
  const hasDigitsInName = /\d/.test(nameTrimmed);

  if (!nameTrimmed || nameTrimmed.length < 3 || hasDuplicateWords || hasSuspiciousToken || hasDigitsInName) {
    factors.push({
      id: 'suspicious-name',
      label: 'Suspicious or test name',
      points: 22,
      detail: `Name "${nameTrimmed || 'empty'}" looks repeated, synthetic, or incomplete.`,
      severity: 'critical',
    });
    score += 22;
  } else if (nameParts.length === 1) {
    factors.push({
      id: 'single-word-name',
      label: 'Single-word customer name',
      points: 8,
      detail: 'Full first and last name helps couriers verify the recipient at the doorstep.',
      severity: 'info',
    });
    score += 8;
  }

  // 6. City check
  if (!input.city.trim()) {
    factors.push({
      id: 'missing-city',
      label: 'Missing delivery city',
      points: 18,
      detail: 'No destination city selected for courier routing.',
      severity: 'critical',
    });
    score += 18;
  }

  const clampedScore = Math.max(0, Math.min(100, score));

  if (factors.length === 0) {
    factors.push({
      id: 'clean-profile',
      label: 'Clean order signals',
      points: 0,
      detail: 'Valid Pakistani mobile number, structured street address, realistic name, and no return history.',
      severity: 'info',
    });
  }

  return {
    score: clampedScore,
    level: getRiskLevel(clampedScore),
    factors,
    matchingReturns: returnedCount,
    matchingOrders: history.length,
  };
}
