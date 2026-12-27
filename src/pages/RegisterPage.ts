import { expect, type Page } from '@playwright/test';
import type { RegistrationData } from '../data/users';
import { fillAddressByPostcode, type PostcodeAddress } from './postcodeAddress';

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/auth/register');
    await expect(this.page.getByTestId('register-submit')).toBeVisible();
  }

  async fillForm(data: RegistrationData): Promise<PostcodeAddress> {
    await this.page.getByTestId('first-name').fill(data.first_name);
    await this.page.getByTestId('last-name').fill(data.last_name);
    await this.page.getByTestId('dob').fill(data.dob);
    await this.page.getByTestId('phone').fill(data.phone);
    await this.page.getByTestId('email').fill(data.email);
    await this.page.getByTestId('password').fill(data.password);
    return fillAddressByPostcode(this.page, {
      country: data.address.country,
      postcode: data.address.postal_code,
      houseNumber: data.address.house_number,
    });
  }

  async submit() {
    await this.page.getByTestId('register-submit').click();
  }

  async verifyAddressFilled(address: PostcodeAddress) {
    await expect(this.page.getByTestId('street')).toHaveValue(address.street);
    await expect(this.page.getByTestId('city')).toHaveValue(address.city);
    await expect(this.page.getByTestId('state')).toHaveValue(address.state);
  }

  async verifyFieldError(field: string, message: string) {
    await expect(this.page.getByTestId(`${field}-error`)).toContainText(message);
  }

  async verifySubmitError(message: string) {
    await expect(this.page.getByTestId('register-error')).toContainText(message);
  }
}
