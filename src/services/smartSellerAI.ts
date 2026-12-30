import type { ConditionGrade, Product, ProductCategory } from '@/types'

export interface SmartSellerInput {
  title: string
  brand: string
  category: ProductCategory | ''
  subcategory?: string
  size: string
  colour: string
  condition: ConditionGrade
  defects?: string
  notes?: string
  originalPrice?: number
  photoCount: number
}

export interface SmartSellerSuggestion {
  suggestedTitle: string
  suggestedBrand: string | null
  suggestedCategory: ProductCategory
  generatedDescription: string
  priceRange: {
    min: number
    max: number
    recommended: number
    comparableCount: number
  } | null
  missingInfo: string[]
  sourceLabel: 'Rule-Based Estimate' | 'AI Suggested (Estimated)'
  disclaimer: string
}

const KNOWN_BRANDS = [
  'Zara',
  'H&M',
  'Mango',
  'Massimo Dutti',
  'Nike',
  'Adidas',
  'New Balance',
  'Converse',
  'Levi’s',
  "Levi's",
  'Uniqlo',
  'COS',
  'Fabindia',
  'Anokhi',
  'Raw Mango',
  'Sabyasachi',
  'Coach',
  'Michael Kors',
  'Fossil',
  'Seiko',
  'Casio',
  'Ray-Ban',
  'Charles & Keith',
  'Aldo',
  'Birkenstock',
  'Superdry',
  'Ralph Lauren',
  'Tommy Hilfiger',
]

const CATEGORY_KEYWORDS: Record<ProductCategory, string[]> = {
  Shoes: ['sneaker', 'shoe', 'boot', 'loafer', 'heel', 'sandal', 'trainer', 'mule', 'dunk', 'air'],
  Bags: ['bag', 'tote', 'crossbody', 'sling', 'satchel', 'clutch', 'backpack', 'duffel', 'purse'],
  Watches: ['watch', 'chronograph', 'automatic', 'quartz', 'timepiece', 'seiko', 'casio', 'titan'],
  Accessories: ['sunglasses', 'belt', 'scarf', 'cap', 'hat', 'wallet', 'eyewear', 'jewellery', 'earring'],
  Vintage: ['vintage', '90s', '80s', 'retro', 'archive', 'thrifted', 'heritage'],
  Clothing: ['shirt', 'jacket', 'denim', 'jeans', 'dress', 'blazer', 'coat', 'kurta', 'top', 'trouser', 'skirt', 'sweater', 'hoodie'],
}

const CONDITION_MULTIPLIER: Record<ConditionGrade, number> = {
  LIKE_NEW: 0.68,
  GOOD: 0.52,
  USED: 0.36,
}

/**
 * Modular Smart Seller Assistant.
 * Uses rule-based heuristics and comparable catalog listings when no external LLM API key is configured.
 * Never fabricates authenticity or real external market prices.
 */
export function generateSmartSellerSuggestions(
  input: SmartSellerInput,
  catalog: Product[]
): SmartSellerSuggestion {
  const combinedText = `${input.title} ${input.notes || ''} ${input.subcategory || ''}`.toLowerCase()

  // 1. Brand extraction
  let suggestedBrand: string | null = input.brand.trim() || null
  if (!suggestedBrand) {
    const foundBrand = KNOWN_BRANDS.find((b) => combinedText.includes(b.toLowerCase()))
    if (foundBrand) suggestedBrand = foundBrand
  }

  // 2. Category suggestion
  let suggestedCategory: ProductCategory = (input.category as ProductCategory) || 'Clothing'
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS) as [ProductCategory, string[]][]) {
    if (keywords.some((kw) => combinedText.includes(kw))) {
      suggestedCategory = cat
      break
    }
  }

  // 3. Listing title recommendation
  const cleanTitle = input.title.trim()
  const brandPrefix = suggestedBrand && !cleanTitle.toLowerCase().includes(suggestedBrand.toLowerCase())
    ? `${suggestedBrand} `
    : ''
  const colourPart = input.colour.trim() && !cleanTitle.toLowerCase().includes(input.colour.toLowerCase())
    ? `${input.colour.trim()} `
    : ''
  const suggestedTitle = cleanTitle
    ? `${brandPrefix}${colourPart}${cleanTitle}`.replace(/\s+/g, ' ').trim()
    : `${suggestedBrand || 'Curated'} ${input.colour || ''} ${suggestedCategory} Piece`.replace(/\s+/g, ' ').trim()

  // 4. Editorial description generation
  const conditionPhrase =
    input.condition === 'LIKE_NEW'
      ? 'in like-new condition with minimal to no visible signs of wear'
      : input.condition === 'GOOD'
        ? 'in good pre-loved condition with minor, natural signs of gentle wear'
        : 'in pre-loved condition with disclosed signs of use'

  const defectLine =
    input.defects && input.defects.trim()
      ? ` Disclosed notes: ${input.defects.trim()}.`
      : input.condition === 'USED'
        ? ' Please review the condition report and photos for wear details.'
        : ''

  const generatedDescription = [
    `${suggestedTitle} (${input.size ? `Size ${input.size}` : 'standard sizing'}), ${conditionPhrase}.`,
    input.notes?.trim() ? `${input.notes.trim()}.` : `A timeless wardrobe addition curated for effortless everyday styling.`,
    defectLine,
    `Stored in a clean, smoke-free home and ready to ship across India.`,
  ]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

  // 5. Comparable pricing recommendation
  const comparables = catalog.filter(
    (p) =>
      p.status === 'active' &&
      (p.category === suggestedCategory ||
        (suggestedBrand && p.brand.toLowerCase() === suggestedBrand.toLowerCase()))
  )

  let priceRange: SmartSellerSuggestion['priceRange'] = null
  if (input.originalPrice && input.originalPrice > 0) {
    const mult = CONDITION_MULTIPLIER[input.condition]
    const recommended = Math.round((input.originalPrice * mult) / 50) * 50
    priceRange = {
      min: Math.max(299, Math.round((recommended * 0.85) / 50) * 50),
      max: Math.round((recommended * 1.15) / 50) * 50,
      recommended: Math.max(299, recommended),
      comparableCount: comparables.length,
    }
  } else if (comparables.length > 0) {
    const prices = comparables.map((c) => c.price).sort((a, b) => a - b)
    const avg = prices.reduce((acc, v) => acc + v, 0) / prices.length
    const recommended = Math.round(avg / 50) * 50
    priceRange = {
      min: Math.max(299, Math.round((recommended * 0.8) / 50) * 50),
      max: Math.round((recommended * 1.2) / 50) * 50,
      recommended,
      comparableCount: comparables.length,
    }
  }

  // 6. Missing information detection
  const missingInfo: string[] = []
  if (input.photoCount < 3) {
    missingInfo.push('Add at least 3 photos (front, back, and brand/care label) to increase buyer trust.')
  }
  if (!input.size.trim()) {
    missingInfo.push('Specify exact size or garment measurements (chest/length/waist or UK shoe size).')
  }
  if (!input.colour.trim()) {
    missingInfo.push('Add the primary colour so buyers can filter accurately.')
  }
  if (input.condition === 'USED' && !input.defects?.trim()) {
    missingInfo.push('Items marked "Used" require clear defect disclosure notes.')
  }
  if (!input.originalPrice) {
    missingInfo.push('Adding an original retail reference price (if known) helps buyers gauge value.')
  }

  return {
    suggestedTitle,
    suggestedBrand,
    suggestedCategory,
    generatedDescription,
    priceRange,
    missingInfo,
    sourceLabel: 'Rule-Based Estimate',
    disclaimer:
      'Suggestions are generated using rule-based heuristics and comparable ReWear catalog listings. Verify brand authenticity and condition details before publishing.',
  }
}
