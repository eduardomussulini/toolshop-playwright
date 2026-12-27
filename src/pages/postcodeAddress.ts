import { expect, type Page, type Response } from '@playwright/test';

export interface PostcodeAddress {
  street: string;
  city: string;
  state: string;
}

export interface PostcodeQuery {
  country: string;
  postcode: string;
  houseNumber: string;
}

/**
 * Fills in country, postcode and house number, then waits for the site to complete
 * street, city and state. Registration and checkout share this block.
 *
 * At checkout the site also pre-fills this form with the customer's saved address. If that
 * answer arrives late, it overwrites what the test has just typed. So the whole block is
 * retried until the form holds our values: no fixed waits, and no dependency on timing.
 */
export async function fillAddressByPostcode(
  page: Page,
  query: PostcodeQuery,
): Promise<PostcodeAddress> {
  const postcode = page.getByTestId('postal_code');
  const houseNumber = page.getByTestId('house_number');
  let address: PostcodeAddress | undefined;

  const keepMatchingLookup = async (response: Response) => {
    const url = new URL(response.url());
    if (
      url.pathname.endsWith('/postcode-lookup') &&
      url.searchParams.get('postcode') === query.postcode &&
      url.searchParams.get('house_number') === query.houseNumber &&
      response.ok()
    ) {
      address = (await response.json()) as PostcodeAddress;
    }
  };
  page.on('response', keepMatchingLookup);

  try {
    await expect(async () => {
      await page.getByTestId('country').selectOption(query.country);
      await postcode.fill(query.postcode);
      await houseNumber.fill(query.houseNumber);

      await expect.poll(() => address, { message: 'postcode lookup', timeout: 5_000 }).toBeTruthy();
      await expect(page.getByTestId('street')).toHaveValue(address!.street, { timeout: 2_000 });
      await expect(page.getByTestId('city')).toHaveValue(address!.city, { timeout: 2_000 });
      await expect(postcode).toHaveValue(query.postcode, { timeout: 1_000 });
      await expect(houseNumber).toHaveValue(query.houseNumber, { timeout: 1_000 });
    }).toPass({ timeout: 25_000 });
  } finally {
    page.off('response', keepMatchingLookup);
  }

  return address!;
}
