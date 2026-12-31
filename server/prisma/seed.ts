// Sample catalog and customer for development. The admin comes from ADMIN_EMAIL and ADMIN_PASSWORD instead.
// Safe to run again: rows that already exist are left as they are.
import { prisma } from '../src/data/client.ts'
import { hashPassword } from '../src/services/passwords.ts'

const customer = { name: 'عميل تجريبي', email: 'customer@example.com', phone: '01000000000' }
const customerPassword = 'local-customer-password'

const categories = [
  { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' },
  { slug: 'wagyu', nameAr: 'واجيو', nameEn: 'Wagyu' },
]

const variants = [
  { slug: 'mince', nameAr: 'مفروم', nameEn: 'Mince' },
  { slug: 'cubes', nameAr: 'مكعبات', nameEn: 'Cubes' },
  { slug: 'steak', nameAr: 'ستيك', nameEn: 'Steak' },
  { slug: 'slices', nameAr: 'شرايح', nameEn: 'Slices' },
  { slug: 'kebab-halla', nameAr: 'كباب حلة', nameEn: 'Kebab Halla' },
]

// Prices are in piasters: 40000 is 400 EGP. Combinations missing here are not for sale.
const products = [
  { category: 'angus', variant: 'mince', pricePerKg: 40000, stockGrams: 20000 },
  { category: 'angus', variant: 'cubes', pricePerKg: 45000, stockGrams: 15000 },
  { category: 'angus', variant: 'steak', pricePerKg: 70000, stockGrams: 8000 },
  { category: 'angus', variant: 'slices', pricePerKg: 55000, stockGrams: 0 }, // sold out
  { category: 'angus', variant: 'kebab-halla', pricePerKg: 48000, stockGrams: 12000 },
  { category: 'wagyu', variant: 'mince', pricePerKg: 90000, stockGrams: 5000 },
  { category: 'wagyu', variant: 'steak', pricePerKg: 250000, stockGrams: 3000 },
  { category: 'wagyu', variant: 'slices', pricePerKg: 180000, stockGrams: 4000, isActive: false }, // hidden
]

try {
  await prisma.$transaction(async (tx) => {
    for (const [sortOrder, category] of categories.entries()) {
      await tx.category.upsert({ where: { slug: category.slug }, update: {}, create: { ...category, sortOrder } })
    }
    for (const [sortOrder, variant] of variants.entries()) {
      await tx.variant.upsert({ where: { slug: variant.slug }, update: {}, create: { ...variant, sortOrder } })
    }
    for (const { category, variant, ...details } of products) {
      const { id: categoryId } = await tx.category.findUniqueOrThrow({ where: { slug: category } })
      const { id: variantId } = await tx.variant.findUniqueOrThrow({ where: { slug: variant } })
      await tx.product.upsert({
        where: { categoryId_variantId: { categoryId, variantId } },
        update: {},
        create: {
          categoryId,
          variantId,
          ...details,
          // A movement of zero is not allowed, so a sold out product starts without one
          ...(details.stockGrams > 0 && {
            stockMovements: { create: { changeGrams: details.stockGrams, reason: 'purchase' } },
          }),
        },
      })
    }
  })
  await prisma.user.upsert({
    where: { email: customer.email },
    update: {},
    create: { ...customer, passwordHash: await hashPassword(customerPassword) },
  })
  console.log(`Catalog ready: ${await prisma.product.count()} products`)
} finally {
  await prisma.$disconnect()
}
