import { createBdd } from 'playwright-bdd';
import { test } from '../../src/fixtures';

/** Connects the steps to our fixtures: that is why they receive { loginPage, api, ... }. */
export const { Given, When, Then } = createBdd(test);
