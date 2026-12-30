import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { CONDITION_META, formatINR, generateId } from '@/lib/utils'
import { generateSmartSellerSuggestions } from '@/services/smartSellerAI'
import type { ConditionGrade, ProductCategory } from '@/types'
import { Button } from '@/components/ui/Button'
import { ConditionBadge } from '@/components/product/ConditionBadge'

const CATEGORIES: ProductCategory[] = [
  'Clothing',
  'Shoes',
  'Bags',
  'Accessories',
  'Watches',
  'Vintage',
]

const SAMPLE_DEMO_PHOTOS = [
  'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
]

const STEPS = [
  'Upload Photos',
  'Product Details',
  'Condition',
  'Pricing',
  'Review & Publish',
]

export function SellPage() {
  const navigate = useNavigate()
  const { currentUser, products, addProduct, showToast } = useStore()

  const [step, setStep] = useState(0)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [photos, setPhotos] = useState<{ id: string; url: string; isDefect?: boolean }[]>([])

  // Step 2: Details
  const [title, setTitle] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState<ProductCategory>('Clothing')
  const [subcategory, setSubcategory] = useState('')
  const [size, setSize] = useState('')
  const [colour, setColour] = useState('')
  const [description, setDescription] = useState('')

  // Step 3: Condition
  const [condition, setCondition] = useState<ConditionGrade>('LIKE_NEW')
  const [fabricCondition, setFabricCondition] = useState('Clean fabric, no pilling or tears')
  const [colourCondition, setColourCondition] = useState('Even colour, no visible fading')
  const [stitchingCondition, setStitchingCondition] = useState('All seams & hardware intact')
  const [soleCondition, setSoleCondition] = useState('')
  const [defects, setDefects] = useState('')

  // Step 4: Pricing
  const [price, setPrice] = useState('')
  const [originalPrice, setOriginalPrice] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const aiSuggestion = useMemo(
    () =>
      generateSmartSellerSuggestions(
        {
          title,
          brand,
          category,
          subcategory,
          size,
          colour,
          condition,
          defects,
          notes: subcategory,
          originalPrice: originalPrice ? Number(originalPrice) : undefined,
          photoCount: photos.length,
        },
        products
      ),
    [title, brand, category, subcategory, size, colour, condition, defects, originalPrice, photos.length, products]
  )

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#20231F]">Sign in to sell on ReWear</h1>
        <p className="mt-2 text-sm text-[#77776F]">
          Use one of our 1-click Demo Accounts or register to list your pre-loved pieces.
        </p>
        <Button className="mt-6" onClick={() => navigate('/auth')}>
          Continue to Sign In
        </Button>
      </div>
    )
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isDefect = false) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
    const invalid = files.find((f) => !validTypes.includes(f.type))
    if (invalid) {
      showToast('Only JPG, PNG, WebP, or AVIF images are supported.', 'error')
      return
    }

    if (photos.length + files.length > 8) {
      showToast('You can upload up to 8 photographs per listing.', 'error')
      return
    }

    setUploadProgress(25)
    files.forEach((file, idx) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [
            ...prev,
            { id: generateId('photo'), url: reader.result as string, isDefect },
          ])
        }
        if (idx === files.length - 1) {
          setUploadProgress(100)
          setTimeout(() => setUploadProgress(null), 500)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const addDemoPhoto = (url: string) => {
    if (photos.length >= 8) {
      showToast('Maximum 8 photos reached', 'info')
      return
    }
    setUploadProgress(60)
    setTimeout(() => {
      setPhotos((prev) => [...prev, { id: generateId('photo'), url }])
      setUploadProgress(null)
    }, 200)
  }

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= photos.length) return
    const copy = [...photos]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    setPhotos(copy)
  }

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
  }

  const validateStep = (targetStep: number): boolean => {
    setErrorMsg('')
    if (step === 0 && targetStep > 0) {
      if (photos.length < 1) {
        setErrorMsg('Please upload at least 1 photograph (or add a sample photo) to continue.')
        return false
      }
    }
    if (step === 1 && targetStep > 1) {
      if (!title.trim() || title.trim().length < 4) {
        setErrorMsg('Product name must be at least 4 characters.')
        return false
      }
      if (!brand.trim()) {
        setErrorMsg('Please enter the brand name.')
        return false
      }
      if (!size.trim() || !colour.trim()) {
        setErrorMsg('Please specify both size and colour.')
        return false
      }
      if (description.trim().length < 20) {
        setErrorMsg('Please write a description of at least 20 characters (or use Smart Seller AI).')
        return false
      }
    }
    if (step === 2 && targetStep > 2) {
      if (condition === 'USED' && !defects.trim()) {
        setErrorMsg('Items marked "Used" require a clear defect disclosure.')
        return false
      }
    }
    if (step === 3 && targetStep > 3) {
      const numericPrice = Number(price)
      if (!numericPrice || numericPrice < 100) {
        setErrorMsg('Please enter a valid selling price of at least ₹100.')
        return false
      }
      if (originalPrice && Number(originalPrice) < numericPrice) {
        setErrorMsg('Original price should be greater than or equal to your selling price.')
        return false
      }
    }
    return true
  }

  const goToStep = (next: number) => {
    if (validateStep(next)) setStep(next)
  }

  const handlePublish = (status: 'active' | 'draft') => {
    if (status === 'active' && !validateStep(4)) return

    const created = addProduct({
      seller_id: currentUser.id,
      title: title.trim() || 'Untitled Draft Piece',
      brand: brand.trim() || 'Unbranded',
      category,
      subcategory: subcategory.trim() || undefined,
      size: size.trim() || 'One Size',
      colour: colour.trim() || 'Multi',
      description:
        description.trim() || 'Draft listing created on ReWear.',
      price: Number(price) || 999,
      original_price: originalPrice ? Number(originalPrice) : null,
      condition,
      status,
      city: currentUser.city || 'Mumbai',
      images: photos.map((p, idx) => ({
        id: p.id,
        product_id: '',
        image_url: p.url,
        display_order: idx,
        is_defect_photo: p.isDefect,
      })),
      condition_report: {
        id: generateId('cr'),
        product_id: '',
        fabric_condition: fabricCondition,
        colour_condition: colourCondition,
        stitching_condition: stitchingCondition,
        sole_condition: category === 'Shoes' ? soleCondition || 'Good tread' : undefined,
        defects: defects.trim() || 'None disclosed',
      },
    })

    navigate(status === 'active' ? `/product/${created.id}` : '/profile')
  }

  const numericPrice = Number(price) || 0
  const platformFee = Math.round(numericPrice * 0.08)
  const estimatedPayout = Math.max(0, numericPrice - platformFee)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20231F]">
          Sell a Pre-Loved Item
        </h1>
        <p className="mt-1 text-sm text-[#77776F]">
          Complete the 5-step listing wizard. Your listing goes live immediately in demo mode.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((label, idx) => {
          const done = idx < step
          const active = idx === step
          return (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && setStep(idx)}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'border-[#25352B] bg-[#25352B] text-white'
                  : done
                    ? 'border-[#65765A] bg-[#E9E1D4]/60 text-[#25352B]'
                    : 'border-[#E8E6E0] bg-white text-[#77776F]'
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold">
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              {label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Wizard Card */}
        <div className="lg:col-span-8 rounded-[16px] border border-[#E8E6E0] bg-white p-6 sm:p-8">
          {errorMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-[12px] border border-[#E9D1C2] bg-[#F6EBE4] px-4 py-3 text-xs text-[#8E5330]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: PHOTOS */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#20231F]">
                  Step 1: Upload Photographs ({photos.length}/8)
                </h2>
                <p className="mt-1 text-xs text-[#77776F]">
                  Clear natural-light photos help buyers trust your item. Add front, back, label,
                  and detail shots.
                </p>
              </div>

              <label className="flex flex-col items-center justify-center rounded-[14px] border-2 border-dashed border-[#D8CEBE] bg-[#F8F7F3] px-6 py-10 text-center hover:border-[#25352B] transition-colors cursor-pointer">
                <Upload className="h-7 w-7 text-[#65765A]" />
                <span className="mt-2 text-sm font-medium text-[#20231F]">
                  Click to upload JPG, PNG, or WebP
                </span>
                <span className="mt-1 text-xs text-[#77776F]">Up to 8 images</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  onChange={(e) => handleFileUpload(e, false)}
                  className="hidden"
                />
              </label>

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#77776F]">
                    <span>Uploading images...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E9E1D4]">
                    <div
                      className="h-full bg-[#25352B] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Quick Demo Photos */}
              <div className="rounded-[12px] bg-[#F8F7F3] p-3.5">
                <p className="mb-2 text-xs font-medium text-[#77776F]">
                  Quick-add sample fashion photos (for demo testing):
                </p>
                <div className="flex gap-2.5">
                  {SAMPLE_DEMO_PHOTOS.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => addDemoPhoto(url)}
                      className="group relative h-16 w-16 overflow-hidden rounded-[10px] border border-[#E8E6E0] cursor-pointer"
                    >
                      <img src={url} alt={`Sample ${idx + 1}`} className="h-full w-full object-cover" />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 text-[10px] font-semibold text-white">
                        + Add
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="relative overflow-hidden rounded-[12px] border border-[#E8E6E0] bg-white"
                    >
                      <img
                        src={photo.url}
                        alt={`Upload ${idx + 1}`}
                        className="aspect-[4/5] w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute left-2 top-2 rounded-full bg-[#25352B] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Cover
                        </span>
                      )}
                      <div className="flex items-center justify-between border-t border-[#E8E6E0] bg-white px-2 py-1.5 text-xs">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => movePhoto(idx, -1)}
                            className="rounded px-1.5 py-0.5 hover:bg-[#F8F7F3] disabled:opacity-30 cursor-pointer"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={idx === photos.length - 1}
                            onClick={() => movePhoto(idx, 1)}
                            className="rounded px-1.5 py-0.5 hover:bg-[#F8F7F3] disabled:opacity-30 cursor-pointer"
                          >
                            →
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label="Remove photo"
                          className="text-[#9E3B33] hover:opacity-75 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: PRODUCT DETAILS */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold text-[#20231F]">
                Step 2: Product Details
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Linen Relaxed Blazer or Air Jordan 1 Low"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">Brand *</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Zara, Nike, Coach"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] bg-white px-3 text-sm focus:border-[#25352B] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    placeholder="e.g. Blazers, Sneakers, Tote Bags"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">Size *</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="e.g. M, UK 9, 32, One Size"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">Colour *</label>
                  <input
                    type="text"
                    value={colour}
                    onChange={(e) => setColour(e.target.value)}
                    placeholder="e.g. Oatmeal Beige, Forest Green"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Description * (min 20 characters)
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe fit, material, how many times worn, and styling notes..."
                    className="w-full rounded-[10px] border border-[#E8E6E0] p-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CONDITION */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#20231F]">
                  Step 3: Condition Transparency
                </h2>
                <p className="mt-1 text-xs text-[#77776F]">
                  Honest condition grading builds buyer confidence and prevents disputes.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {(['LIKE_NEW', 'GOOD', 'USED'] as ConditionGrade[]).map((grade) => {
                  const meta = CONDITION_META[grade]
                  const selected = condition === grade
                  return (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setCondition(grade)}
                      className={`rounded-[12px] border p-4 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#25352B] bg-[#E9E1D4]/40 ring-1 ring-[#25352B]'
                          : 'border-[#E8E6E0] bg-white hover:border-[#65765A]'
                      }`}
                    >
                      <p className="font-heading text-sm font-bold text-[#20231F]">{meta.label}</p>
                      <p className="mt-1 text-xs text-[#77776F]">{meta.shortDesc}</p>
                    </button>
                  )
                })}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Fabric / Material Condition
                  </label>
                  <input
                    type="text"
                    value={fabricCondition}
                    onChange={(e) => setFabricCondition(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Colour Fading
                  </label>
                  <input
                    type="text"
                    value={colourCondition}
                    onChange={(e) => setColourCondition(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Stitching &amp; Hardware
                  </label>
                  <input
                    type="text"
                    value={stitchingCondition}
                    onChange={(e) => setStitchingCondition(e.target.value)}
                    className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
                {category === 'Shoes' && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#20231F]">
                      Sole Condition
                    </label>
                    <input
                      type="text"
                      value={soleCondition}
                      onChange={(e) => setSoleCondition(e.target.value)}
                      placeholder="e.g. 90% tread remaining"
                      className="h-10 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm focus:border-[#25352B] focus:outline-none"
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Defect Disclosure {condition === 'USED' && '*'}
                  </label>
                  <textarea
                    rows={2}
                    value={defects}
                    onChange={(e) => setDefects(e.target.value)}
                    placeholder="Disclose any stains, scuffs, missing buttons, or alterations..."
                    className="w-full rounded-[10px] border border-[#E8E6E0] p-3 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 rounded-[10px] border border-[#E8E6E0] bg-[#F8F7F3] px-3.5 py-2 text-xs font-medium text-[#20231F] cursor-pointer hover:border-[#25352B]">
                <ImagePlus className="h-4 w-4 text-[#65765A]" />
                <span>Upload additional defect photo (optional)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileUpload(e, true)}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* STEP 4: PRICING */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-heading text-lg font-bold text-[#20231F]">
                Step 4: Pricing &amp; Earnings
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Selling Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 2499"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 font-heading text-base font-bold focus:border-[#25352B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#20231F]">
                    Original Retail Price (optional, ₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="e.g. 5999"
                    className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
                  />
                </div>
              </div>

              {aiSuggestion.priceRange && (
                <div className="rounded-[12px] border border-[#E8E6E0] bg-[#F8F7F3] p-4">
                  <p className="text-xs font-semibold text-[#25352B]">
                    Estimated Comparable Range ({aiSuggestion.sourceLabel})
                  </p>
                  <p className="mt-1 text-sm font-heading font-bold text-[#20231F]">
                    {formatINR(aiSuggestion.priceRange.min)} –{' '}
                    {formatINR(aiSuggestion.priceRange.max)}
                  </p>
                  <p className="mt-1 text-xs text-[#77776F]">
                    Based on {aiSuggestion.priceRange.comparableCount} comparable catalog listings.
                    Recommended: {formatINR(aiSuggestion.priceRange.recommended)}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => setPrice(String(aiSuggestion.priceRange!.recommended))}
                  >
                    Use Recommended ({formatINR(aiSuggestion.priceRange.recommended)})
                  </Button>
                </div>
              )}

              <div className="rounded-[12px] border border-[#E8E6E0] bg-white p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#77776F]">
                  <span>Your listing price</span>
                  <span>{formatINR(numericPrice)}</span>
                </div>
                <div className="flex justify-between text-[#77776F]">
                  <span>ReWear platform fee (8%)</span>
                  <span>− {formatINR(platformFee)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E8E6E0] pt-2 font-heading font-bold text-[#25352B]">
                  <span>Estimated Seller Earnings</span>
                  <span>{formatINR(estimatedPayout)}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & PUBLISH */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-[#20231F]">
                  Step 5: Review &amp; Publish
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-medium text-[#25352B] underline cursor-pointer"
                >
                  Edit Details
                </button>
              </div>

              <div className="grid sm:grid-cols-12 gap-5 rounded-[14px] border border-[#E8E6E0] bg-[#F8F7F3] p-4">
                <div className="sm:col-span-4">
                  <img
                    src={photos[0]?.url || SAMPLE_DEMO_PHOTOS[0]}
                    alt="Listing preview"
                    className="aspect-[4/5] w-full rounded-[10px] object-cover"
                  />
                </div>
                <div className="sm:col-span-8 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#65765A]">
                      {brand || 'Brand'}
                    </span>
                    <ConditionBadge condition={condition} />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#20231F]">{title}</h3>
                  <p className="font-heading text-xl font-bold text-[#25352B]">
                    {formatINR(numericPrice)}
                    {originalPrice && Number(originalPrice) > numericPrice && (
                      <span className="ml-2 text-sm font-normal text-[#77776F] line-through">
                        {formatINR(Number(originalPrice))}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#77776F]">
                    {category} · Size {size} · Colour {colour}
                  </p>
                  <p className="pt-2 text-sm text-[#20231F] leading-relaxed">{description}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => handlePublish('draft')}>
                  Save Draft
                </Button>
                <Button onClick={() => handlePublish('active')}>Publish Listing</Button>
              </div>
            </div>
          )}

          {/* Wizard Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-[#E8E6E0] pt-5">
            <Button
              variant="ghost"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>

            {step < 4 && (
              <Button onClick={() => goToStep(step + 1)}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Right: AI Smart Seller Assistant Panel */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="sticky top-28 rounded-[16px] border border-[#E8E6E0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25352B] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <h3 className="font-heading text-sm font-bold text-[#20231F]">
                  Smart Seller AI
                </h3>
              </div>
              <span className="rounded-full bg-[#E9E1D4] px-2 py-0.5 text-[10px] font-medium text-[#25352B]">
                {aiSuggestion.sourceLabel}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#77776F] leading-relaxed">
              {aiSuggestion.disclaimer}
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-[10px] bg-[#F8F7F3] p-3">
                <p className="font-semibold text-[#20231F]">Suggested Title</p>
                <p className="mt-1 text-[#77776F]">{aiSuggestion.suggestedTitle}</p>
                <button
                  type="button"
                  onClick={() => {
                    setTitle(aiSuggestion.suggestedTitle)
                    if (aiSuggestion.suggestedBrand && !brand) {
                      setBrand(aiSuggestion.suggestedBrand)
                    }
                    setCategory(aiSuggestion.suggestedCategory)
                    showToast('Applied suggested title & category')
                  }}
                  className="mt-2 font-semibold text-[#25352B] underline cursor-pointer"
                >
                  Apply title &amp; category ({aiSuggestion.suggestedCategory})
                </button>
              </div>

              <div className="rounded-[10px] bg-[#F8F7F3] p-3">
                <p className="font-semibold text-[#20231F]">Generated Description</p>
                <p className="mt-1 text-[#77776F] line-clamp-4">
                  {aiSuggestion.generatedDescription}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDescription(aiSuggestion.generatedDescription)
                    showToast('Applied generated description')
                  }}
                  className="mt-2 font-semibold text-[#25352B] underline cursor-pointer"
                >
                  Use this description
                </button>
              </div>

              {aiSuggestion.missingInfo.length > 0 && (
                <div className="rounded-[10px] border border-[#E9D1C2] bg-[#F6EBE4]/60 p-3">
                  <p className="font-semibold text-[#8E5330]">Missing-Info Checklist</p>
                  <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[#8E5330]">
                    {aiSuggestion.missingInfo.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
