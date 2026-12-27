import { faker } from '@faker-js/faker';

export interface RegistrationData {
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

/** Unique e-mail: two tests running in parallel never compete for the same account. */
export const buildEmail = () =>
  `qa.${Date.now()}.${faker.string.alphanumeric(8).toLowerCase()}@example.com`;

/** Meets the API rule: 8+ characters, upper and lower case, number, symbol and not in known leaks. */
export const buildPassword = () => `Qa#${faker.string.alphanumeric(12)}9z`;

/** Birth date (YYYY-MM-DD) of someone who reached the given age a week ago. */
export function birthDateForAge(years: number): string {
  const data = new Date();
  data.setDate(data.getDate() - 7);
  data.setFullYear(data.getFullYear() - years);
  return data.toISOString().slice(0, 10);
}

/** Test data factory: returns a valid registration and lets the test override only what matters. */
export function buildRegistration(overrides: Partial<RegistrationData> = {}): RegistrationData {
  return {
    first_name: faker.helpers.arrayElement(['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fabio']),
    last_name: `Test${faker.string.alpha(6)}`,
    dob: birthDateForAge(faker.number.int({ min: 20, max: 60 })),
    phone: faker.string.numeric({ length: 11, allowLeadingZeros: false }),
    email: buildEmail(),
    password: buildPassword(),
    address: {
      street: 'Test Street',
      house_number: '100',
      city: 'Valinhos',
      state: 'Sao Paulo',
      country: 'BR',
      postal_code: '13270-000',
    },
    ...overrides,
  };
}
