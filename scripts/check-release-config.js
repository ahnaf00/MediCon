/* eslint-env node */
/* eslint-disable no-console -- build-time messages for the EAS log */
/**
 * Stops an EAS release build (preview/production) that would talk to a
 * placeholder, local or plain-http API (audit CFG-A11, plan v2 C3).
 * EAS runs it before installing dependencies ("eas-build-pre-install").
 */

const PLACEHOLDER_OR_LOCAL = /example\.(com|org|net)|localhost|127\.0\.0\.1|10\.0\.2\.2/i;

/** @returns {string[]} what is wrong with this build's settings (empty = fine) */
function releaseConfigProblems(env) {
  const profile = env.EAS_BUILD_PROFILE;
  if (!profile || profile === 'development') {
    return [];
  }

  const url = env.EXPO_PUBLIC_API_URL || '';
  if (!url) {
    return ['EXPO_PUBLIC_API_URL is not set for this build profile.'];
  }
  if (!url.startsWith('https://')) {
    return [`EXPO_PUBLIC_API_URL must use https:// outside development (got ${url}).`];
  }
  if (PLACEHOLDER_OR_LOCAL.test(url)) {
    return [
      `EXPO_PUBLIC_API_URL is a placeholder or local address (${url}). Set the real server in eas.json.`,
    ];
  }
  return [];
}

if (require.main === module) {
  const problems = releaseConfigProblems(process.env);
  if (
    process.env.EAS_BUILD_PROFILE &&
    process.env.EAS_BUILD_PROFILE !== 'development' &&
    !process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
  ) {
    console.warn(
      'Warning: EXPO_PUBLIC_GOOGLE_MAPS_API_KEY is not set; the hospital map will be blank.',
    );
  }
  if (problems.length > 0) {
    problems.forEach((problem) => console.error(`Release config error: ${problem}`));
    process.exit(1);
  }
}

module.exports = { releaseConfigProblems };
