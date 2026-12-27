/** Converte textos como "$1,234.50" em número. */
export function paraNumero(texto: string): number {
  const valor = Number(texto.replace(/[^0-9.]/g, ''));
  if (texto.trim() === '' || Number.isNaN(valor)) {
    throw new Error(`Preço inválido na tela: "${texto}"`);
  }
  return valor;
}

export interface ItemDeCompra {
  preco: number;
  quantidade: number;
  ecologico: boolean;
}

/**
 * Regra de negócio do Toolshop: 5% de desconto quando MAIS da metade das
 * unidades do carrinho tem nota de CO₂ A ou B. Exatamente metade não ganha.
 */
export function calcularTotais(itens: ItemDeCompra[]) {
  const subtotal = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
  const unidades = itens.reduce((soma, i) => soma + i.quantidade, 0);
  const ecologicas = itens.reduce((soma, i) => soma + (i.ecologico ? i.quantidade : 0), 0);
  const desconto = ecologicas / unidades > 0.5 ? subtotal * 0.05 : 0;
  return { subtotal, desconto, total: subtotal - desconto };
}
