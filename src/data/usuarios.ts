import { faker } from '@faker-js/faker';

export interface DadosDeCadastro {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: {
    street: string;
    house_number: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
}

/** E-mail único: dois testes em paralelo nunca disputam a mesma conta. */
export const gerarEmail = () =>
  `qa.${Date.now()}.${faker.string.alphanumeric(8).toLowerCase()}@example.com`;

/** Atende à regra da API: 8+ caracteres, maiúscula, minúscula, número, símbolo e fora de vazamentos. */
export const gerarSenha = () => `Qa#${faker.string.alphanumeric(12)}9z`;

/** Data de nascimento (AAAA-MM-DD) de quem completou a idade informada há uma semana. */
export function nascimentoComIdade(anos: number): string {
  const data = new Date();
  data.setDate(data.getDate() - 7);
  data.setFullYear(data.getFullYear() - anos);
  return data.toISOString().slice(0, 10);
}

/** Fábrica de massa de dados: devolve um cadastro válido e deixa sobrescrever só o que interessa. */
export function gerarCadastro(alteracoes: Partial<DadosDeCadastro> = {}): DadosDeCadastro {
  return {
    first_name: faker.helpers.arrayElement(['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fabio']),
    last_name: `Teste${faker.string.alpha(6)}`,
    dob: nascimentoComIdade(faker.number.int({ min: 20, max: 60 })),
    phone: faker.string.numeric({ length: 11, allowLeadingZeros: false }),
    email: gerarEmail(),
    password: gerarSenha(),
    address: {
      street: 'Rua dos Testes',
      house_number: '100',
      city: 'Valinhos',
      state: 'Sao Paulo',
      country: 'BR',
      postal_code: '13270-000',
    },
    ...alteracoes,
  };
}
