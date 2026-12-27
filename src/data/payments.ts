export type PaymentMethod =
  'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

/** Expiry date as MM/YYYY, relative to today. A fixed date would make the test "expire" one day. */
export function expiryInYears(years: number): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${month}/${today.getFullYear() + years}`;
}

/** Fake data for each payment method. Keys match the field names in both the UI and the API. */
export function paymentData(method: PaymentMethod): Record<string, string> {
  switch (method) {
    case 'bank-transfer':
      return { bank_name: 'Fictional Bank', account_name: 'Ana Test', account_number: '1234567' };
    case 'credit-card':
      return {
        credit_card_number: '0000-0000-0000-0000',
        expiration_date: expiryInYears(2),
        cvv: '123',
        card_holder_name: 'Ana Test',
      };
    case 'buy-now-pay-later':
      return { monthly_installments: '6' };
    case 'gift-card':
      return { gift_card_number: 'ABCD1234EFGH5678', validation_code: 'AB12' };
    case 'cash-on-delivery':
      return {};
  }
}
