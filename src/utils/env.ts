import { config } from 'dotenv';

config({ quiet: true });

const semBarraFinal = (url: string) => url.replace(/\/+$/, '');

/** Único lugar do projeto que lê variáveis de ambiente. */
export const env = {
  baseUrl: semBarraFinal(process.env.BASE_URL || 'https://practicesoftwaretesting.com'),
  apiUrl: semBarraFinal(process.env.API_URL || 'https://api.practicesoftwaretesting.com'),
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@practicesoftwaretesting.com',
    password: process.env.ADMIN_SENHA || 'welcome01',
  },
  ci: !!process.env.CI,
};
