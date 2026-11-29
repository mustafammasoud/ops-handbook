/** Text direction from content, never from the first word.
 *  Arabic script anywhere in the text -> rtl (so a sentence that merely starts
 *  with an English term still keeps its punctuation on the correct side). */
const ARABIC = /[\u0600-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
export function textDir(text: unknown): 'rtl' | 'ltr' {
  return typeof text === 'string' && ARABIC.test(text) ? 'rtl' : 'ltr';
}
