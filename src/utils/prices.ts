/** Turns text such as "$1,234.50" into a number. */
export function toNumber(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  if (text.trim() === '' || Number.isNaN(value)) {
    throw new Error(`Invalid price on the page: "${text}"`);
  }
  return value;
}

export interface PurchaseItem {
  price: number;
  quantity: number;
  ecoProduct: boolean;
}

/**
 * Toolshop business rule: 5% off when MORE than half of the units in the cart have a CO₂
 * rating of A or B. Exactly half does not qualify.
 */
export function calculateTotals(items: PurchaseItem[]) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const units = items.reduce((sum, i) => sum + i.quantity, 0);
  const ecoUnits = items.reduce((sum, i) => sum + (i.ecoProduct ? i.quantity : 0), 0);
  const discount = ecoUnits / units > 0.5 ? subtotal * 0.05 : 0;
  return { subtotal, discount, total: subtotal - discount };
}
