/** Weights are in grams and prices in piasters per kilo, so the line is rounded to the nearest piaster. */
export const getLineTotal = (pricePerKg: number, grams: number) => Math.round((pricePerKg * grams) / 1000)

export const getOrderTotal = (lineTotals: number[], deliveryFee: number) =>
  lineTotals.reduce((sum, lineTotal) => sum + lineTotal, deliveryFee)
