// EAN-13 Code Generator for Medicines
// Generates unique barcode in EAN-13 format

export function generateEAN13(medicineId, batchNumber) {
  // Use hash of medicineId + timestamp to create unique code
  const timestamp = Date.now().toString()
  const combined = medicineId + batchNumber + timestamp

  // Simple hash function
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    hash = (hash << 5) - hash + combined.charCodeAt(i)
    hash = hash & hash // Convert to 32bit integer
  }

  // Create 12-digit code from hash
  const code = Math.abs(hash).toString().slice(0, 12).padEnd(12, "0")

  // Calculate EAN-13 check digit
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += Number.parseInt(code[i]) * (i % 2 === 0 ? 1 : 3)
  }
  const checkDigit = (10 - (sum % 10)) % 10

  return code + checkDigit
}

export function validateEAN13(code) {
  if (code.length !== 13) return false

  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += Number.parseInt(code[i]) * (i % 2 === 0 ? 1 : 3)
  }
  const checkDigit = (10 - (sum % 10)) % 10
  return Number.parseInt(code[12]) === checkDigit
}
