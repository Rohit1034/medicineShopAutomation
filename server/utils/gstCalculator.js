// GST Calculator for Indian Medicine Sales
// Standard GST rates for medicines

export const GST_RATES = {
  EXEMPT: 0, // Specific medicines are exempted
  FIVE_PERCENT: 5, // Most basic medicines
  TWELVE_PERCENT: 12, // Some medicines
  EIGHTEEN_PERCENT: 18, // Premium medicines
}

export function determineGSTRate(medicine) {
  // In India, most basic medicines are 5% GST
  // This is a simplified logic - real implementation would check medicine type
  return GST_RATES.FIVE_PERCENT
}

export function calculateGST(subtotal, gstRate) {
  return (subtotal * gstRate) / 100
}

export function calculateTotal(subtotal, gstAmount, discount = 0) {
  return subtotal + gstAmount - discount
}
