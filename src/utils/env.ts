import { config } from 'dotenv';

config({ quiet: true });

const withoutTrailingSlash = (url: string) => url.replace(/\/+$/, '');

/** The only place in the project that reads environment variables. */
export const env = {
  baseUrl: withoutTrailingSlash(process.env.BASE_URL || 'https://practicesoftwaretesting.com'),
  apiUrl: withoutTrailingSlash(process.env.API_URL || 'https://api.practicesoftwaretesting.com'),
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@practicesoftwaretesting.com',
    password: process.env.ADMIN_PASSWORD || 'welcome01',
  },
  /** The public site has rules of its own, such as the hourly database reset. */
  isPublicSite: (process.env.API_URL || 'practicesoftwaretesting.com').includes(
    'practicesoftwaretesting.com',
  ),
  ci: !!process.env.CI,
};
