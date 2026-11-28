/**
 * The AI draft summary writes "Not discussed." for anything the call did not
 * cover. Those fields start blank in the doctor's form, so the doctor fills them
 * in instead of saving the placeholder. Matches with or without the full stop,
 * in any letter case.
 */
const NOT_DISCUSSED = /^not discussed\.?$/i;

export const fromDraft = (value: string | null | undefined): string => {
  const text = value?.trim() ?? '';
  return NOT_DISCUSSED.test(text) ? '' : text;
};
