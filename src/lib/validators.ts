import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  finishName: z.string().min(1),
  colorHex: z.string().min(4),
  size: z.enum(["40cm", "60cm", "80cm"]),
  priceDelta: z.coerce.number().default(0),
  stock: z.coerce.number().int().min(0).default(10),
  sku: z.string().min(1),
});

export const productCreateSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  sku: z.string().min(2),
  shortDescription: z.string().min(5),
  description: z.string().min(10),
  price: z.coerce.number().positive(),
  salePrice: z.coerce.number().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  featured: z.boolean().default(false),
  clockStylePreset: z.string().default("minimalist_ring"),
  categoryId: z.string().min(1),
  specs: z
    .object({
      movement: z.string().default("Japanese Silent Sweep (<12dB)"),
      depth: z.string().default("38mm Floating Projection"),
      material: z.string().default("Anodized Aluminum & Brass"),
      warranty: z.string().default("5-Year International Horology Warranty"),
    })
    .optional(),
  variants: z.array(variantInputSchema).optional(),
});

export const quickEditProductSchema = z.object({
  price: z.coerce.number().positive().optional(),
  salePrice: z.coerce.number().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  sku: z.string().min(2).optional(),
  status: z.enum(["PUBLISHED", "DRAFT"]).optional(),
});

export const bulkProductSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
  action: z.enum(["PUBLISH", "DRAFT", "DELETE"]),
});

export const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().default(""),
  tagline: z.string().default(""),
  featured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

export const orderCreateSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(5),
  shippingAddress: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(2),
  paymentMethod: z.enum(["CARD", "COD"]),
  couponCode: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        variantLabel: z.string().min(1),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .min(1),
});

export const couponSchema = z.object({
  code: z.string().min(2).transform((v) => v.trim().toUpperCase()),
  discountType: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().positive(),
  minOrderAmount: z.coerce.number().min(0).default(0),
  usageLimit: z.coerce.number().int().min(1).default(100),
  active: z.boolean().default(true),
  expiresAt: z.string().nullable().optional(),
});

export const reviewCreateSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5),
  roomStyle: z.string().min(2).default("Contemporary Living"),
});
