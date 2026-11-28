import { fromDraft } from '../consultationDraft';

// "Use AI draft": fields the call did not cover start blank, not as placeholder text.
describe('fromDraft', () => {
  it('blanks the "not discussed" placeholder with or without a full stop', () => {
    expect(fromDraft('Not discussed.')).toBe('');
    expect(fromDraft('Not discussed')).toBe('');
    expect(fromDraft('  not discussed.  ')).toBe('');
  });

  it('keeps real text, trimmed', () => {
    expect(fromDraft(' Headache for 2 days ')).toBe('Headache for 2 days');
    expect(fromDraft('Not discussed in detail; mild fever.')).toBe(
      'Not discussed in detail; mild fever.',
    );
  });

  it('returns an empty string for a missing value', () => {
    expect(fromDraft(null)).toBe('');
    expect(fromDraft(undefined)).toBe('');
  });
});
