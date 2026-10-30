export const ABBREVIATIONS: Record<string, string> = {
  govt: 'government',
  inst: 'institute',
  tech: 'technology',
  engg: 'engineering',
  mgmt: 'management',
  univ: 'university',
  poly: 'polytechnic',
  coll: 'college',
  sci: 'science',
  nat: 'national'
};

export const STOP_WORDS = new Set([
  'college',
  'institute',
  'institution',
  'of',
  'and',
  'for',
  'the',
  'in',
  'at',
  'centre',
  'campus'
]);

export function normaliseInstitutionName(name: string): string {
  if (!name) return '';

  let cleaned = name
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tokens = cleaned.split(' ').map((t) => ABBREVIATIONS[t] || t);
  const meaningful = tokens.filter((t) => !STOP_WORDS.has(t) && t.length > 1);

  return meaningful.join(' ');
}

export function computeSoundex(word: string): string {
  if (!word) return '0000';
  const a = word.toUpperCase().split('');
  const firstLetter = a[0];

  const codes: Record<string, string> = {
    B: '1', F: '1', P: '1', V: '1',
    C: '2', G: '2', J: '2', K: '2', Q: '2', S: '2', X: '2', Z: '2',
    D: '3', T: '3',
    L: '4',
    M: '5', N: '5',
    R: '6'
  };

  const soundex = [firstLetter];
  let prevCode = codes[firstLetter] || '0';

  for (let i = 1; i < a.length; i++) {
    const code = codes[a[i]];
    if (code && code !== prevCode) {
      soundex.push(code);
      prevCode = code;
    } else if (!code) {
      prevCode = '0';
    }
    if (soundex.length === 4) break;
  }

  while (soundex.length < 4) soundex.push('0');
  return soundex.join('');
}

export function getBlockingKey(name: string, state: string, pincode?: string): string {
  const norm = normaliseInstitutionName(name);
  const firstToken = norm.split(' ')[0] || 'inst';
  const phonetic = computeSoundex(firstToken);
  const stateCode = (state || 'IN').substring(0, 2).toUpperCase();
  const pinPrefix = (pincode || '00').substring(0, 2);

  return `${stateCode}_${pinPrefix}_${phonetic}`;
}
