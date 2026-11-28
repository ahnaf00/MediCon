/* eslint-env jest, node */
const { releaseConfigProblems } = require('../check-release-config');

describe('releaseConfigProblems', () => {
  it('does not check development or local builds', () => {
    expect(
      releaseConfigProblems({
        EAS_BUILD_PROFILE: 'development',
        EXPO_PUBLIC_API_URL: 'http://10.0.2.2:8000/api/v1',
      }),
    ).toEqual([]);
    expect(releaseConfigProblems({})).toEqual([]);
  });

  it('accepts a real https server for a release build', () => {
    expect(
      releaseConfigProblems({
        EAS_BUILD_PROFILE: 'preview',
        EXPO_PUBLIC_API_URL: 'https://api.13-234-5-6.sslip.io/api/v1',
      }),
    ).toEqual([]);
  });

  it('refuses the placeholder, a local address, plain http or no address', () => {
    const cases = [
      'https://api.medicon.example.com/api/v1',
      'https://localhost:8000/api/v1',
      'http://api.13-234-5-6.sslip.io/api/v1',
      '',
    ];
    cases.forEach((url) => {
      expect(
        releaseConfigProblems({ EAS_BUILD_PROFILE: 'production', EXPO_PUBLIC_API_URL: url }),
      ).toHaveLength(1);
    });
  });
});
