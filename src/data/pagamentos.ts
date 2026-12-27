export type MetodoDePagamento =
  'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

/** Validade no formato MM/AAAA, relativa a hoje. Data fixa faria o teste "vencer" um dia. */
export function validadeEmAnos(anos: number): string {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  return `${mes}/${hoje.getFullYear() + anos}`;
}

/** Dados fictícios para cada meio de pagamento. As chaves são os nomes dos campos na tela e na API. */
export function dadosDePagamento(metodo: MetodoDePagamento): Record<string, string> {
  switch (metodo) {
    case 'bank-transfer':
      return { bank_name: 'Banco Ficticio', account_name: 'Ana Teste', account_number: '1234567' };
    case 'credit-card':
      return {
        credit_card_number: '0000-0000-0000-0000',
        expiration_date: validadeEmAnos(2),
        cvv: '123',
        card_holder_name: 'Ana Teste',
      };
    case 'buy-now-pay-later':
      return { monthly_installments: '6' };
    case 'gift-card':
      return { gift_card_number: 'ABCD1234EFGH5678', validation_code: 'AB12' };
    case 'cash-on-delivery':
      return {};
  }
}
