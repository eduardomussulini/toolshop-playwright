import { env } from './env';

const MINUTE = 60_000;
/** Enough time for one full suite to finish before the reset. */
const SAFETY_MARGIN_MINUTES = env.ci ? 12 : 7;

/** The site's own clock: the local one may be a few seconds (or minutes) off. */
async function siteTime(): Promise<Date> {
  try {
    const response = await fetch(env.baseUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(10_000),
    });
    const date = response.headers.get('date');
    return date ? new Date(date) : new Date();
  } catch {
    return new Date();
  }
}

/**
 * Global setup. The public Toolshop wipes its database every hour, on the hour. Customers and
 * carts created by a test vanish, and the API answers 500 for a few seconds.
 * In the pipeline we wait for the reset to pass; on a developer's machine we only warn.
 */
export default async function avoidDatabaseReset() {
  if (!env.isPublicSite) return;

  const now = await siteTime();
  const minutesLeft = 60 - now.getUTCMinutes();
  const justReset = now.getUTCMinutes() === 0;
  if (minutesLeft > SAFETY_MARGIN_MINUTES && !justReset) return;

  if (env.ci) {
    const wait = justReset ? 1 : minutesLeft + 1;
    console.log(`Hourly database reset is close: waiting ${wait} minute(s) before starting.`);
    await new Promise((resolve) => setTimeout(resolve, wait * MINUTE));
  } else {
    console.warn(
      '\n⚠️  O site zera o banco de hora em hora, na hora cheia. Falhas nesse momento não são bug do teste.' +
        '\n⚠️  The site wipes its database every hour, on the hour. Failures at that moment are not test bugs.\n',
    );
  }
}
