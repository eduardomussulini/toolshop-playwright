import { createBdd } from 'playwright-bdd';
import { test } from '../../src/fixtures';

/** Liga os steps às nossas fixtures: por isso eles recebem { loginPage, api, ... }. */
export const { Given, When, Then } = createBdd(test);
