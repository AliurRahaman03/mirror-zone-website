import type { PublicProduct } from '@/types/product';

/**
 * Structured, database-aligned M0–M3 public catalogue (docs/MASTER_PROMPT.md Section 9).
 * - Zero pricing, zero invented specs/materials/thickness/warranties.
 * - availableSizesUnit stays null until the business confirms units.
 * - supplier_reference is intentionally omitted from public projection.
 */
export const CATALOGUE_PRODUCTS: readonly PublicProduct[] = [
  {
    id: '00000000-0000-4000-8000-000000000000',
    name: 'LED Mirror',
    nameAr: 'مرآة LED',
    slug: 'led-mirror',
    category: 'LED',
    categoryAr: 'مرايا LED',
    shape: 'Rectangular',
    mirrorType: 'LED',
    frameType: null,
    description:
      'LED mirror available in the listed standard size or by custom quotation request.',
    descriptionAr:
      'مرآة LED متوفرة بالمقاس القياسي المذكور أو عبر طلب عرض مخصص.',
    imageUrl: '/images/categories/cat-backlit.jpg',
    availableSizes: ['90 × 180'],
    availableSizesUnit: null,
    availableColours: [],
    customSizeAvailable: true,
    sortOrder: 1,
  },
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Square Mirror Collection',
    nameAr: 'مجموعة المرايا المربعة',
    slug: 'square-mirror-collection',
    category: 'Square',
    categoryAr: 'مرايا مربعة',
    shape: 'Square',
    mirrorType: null,
    frameType: null,
    description:
      'Square mirror collection offered in listed standard sizes and Black, White, or Gold finishes. Custom sizes can be requested.',
    descriptionAr:
      'مجموعة مرايا مربعة متوفرة بالمقاسات القياسية المذكورة وبألوان الأسود والأبيض والذهبي. يمكن طلب مقاسات مخصصة.',
    imageUrl: '/images/categories/cat-framed.jpg',
    availableSizes: [
      '40 × 40',
      '50 × 50',
      '60 × 60',
      '70 × 70',
      '80 × 80',
      '90 × 90',
      '100 × 100',
      '120 × 120',
    ],
    availableSizesUnit: null,
    availableColours: ['Black', 'White', 'Gold'],
    customSizeAvailable: true,
    sortOrder: 2,
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Round & Oval Mirror Collection',
    nameAr: 'مجموعة المرايا الدائرية والبيضاوية',
    slug: 'round-and-oval-mirror-collection',
    category: 'Round & Oval',
    categoryAr: 'مرايا دائرية وبيضاوية',
    shape: 'Round / Oval',
    mirrorType: null,
    frameType: null,
    description:
      'Round and oval mirror collection offered in listed standard sizes and Black, White, or Gold finishes. Custom sizes can be requested.',
    descriptionAr:
      'مجموعة مرايا دائرية وبيضاوية متوفرة بالمقاسات القياسية المذكورة وبألوان الأسود والأبيض والذهبي. يمكن طلب مقاسات مخصصة.',
    imageUrl: '/images/categories/cat-round.jpg',
    availableSizes: [
      '40 × 40',
      '50 × 50',
      '60 × 60',
      '70 × 70',
      '80 × 80',
      '90 × 90',
      '100 × 100',
      '120 × 120',
    ],
    availableSizesUnit: null,
    availableColours: ['Black', 'White', 'Gold'],
    customSizeAvailable: true,
    sortOrder: 3,
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Rectangular & Arched Mirror Collection',
    nameAr: 'مجموعة المرايا المستطيلة والمقوسة',
    slug: 'rectangular-and-arched-mirror-collection',
    category: 'Rectangular & Arched',
    categoryAr: 'مرايا مستطيلة ومقوسة',
    shape: 'Rectangular / Arched',
    mirrorType: null,
    frameType: null,
    description:
      'Rectangular and arched mirror collection offered in listed standard sizes and Black, White, or Gold finishes. Custom sizes can be requested.',
    descriptionAr:
      'مجموعة مرايا مستطيلة ومقوسة متوفرة بالمقاسات القياسية المذكورة وبألوان الأسود والأبيض والذهبي. يمكن طلب مقاسات مخصصة.',
    imageUrl: '/images/categories/cat-decorative.jpg',
    availableSizes: ['50 × 70', '60 × 80', '70 × 90'],
    availableSizesUnit: null,
    availableColours: ['Black', 'White', 'Gold'],
    customSizeAvailable: true,
    sortOrder: 4,
  },
];
