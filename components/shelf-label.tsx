"use client"

interface ShelfLabelProps {
  medicine: {
    tradeName: string
    genericName: string
    strength: string
    unitSellingPrice: number
    medicineCode: string
    expiryDate: string
  }
}

export function ShelfLabel({ medicine }: ShelfLabelProps) {
  return (
    <div
      className="bg-color-bg border-2 border-color-primary p-4 rounded-lg print:p-2 print:border print:border-black"
      style={{ maxWidth: "200px" }}
    >
      <div className="text-center space-y-2">
        <div className="font-bold text-lg text-color-primary line-clamp-2">{medicine.tradeName}</div>
        <div className="text-xs text-color-text-muted">{medicine.genericName}</div>
        <div className="text-sm font-bold text-color-accent">{medicine.strength}</div>

        <div className="border-t border-color-border pt-2 mt-2">
          <div className="text-sm font-bold">₹{Number(medicine.unitSellingPrice || 0).toFixed(2)}</div>
        </div>

        <div className="bg-white p-2 border border-color-border rounded text-center font-mono text-xs font-bold tracking-wider">
          {medicine.medicineCode}
        </div>

        <div className="text-xs text-color-text-muted">
          Exp: {new Date(medicine.expiryDate).toLocaleDateString("en-IN")}
        </div>
      </div>
    </div>
  )
}
