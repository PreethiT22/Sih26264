export function jaroWinkler(s1: string, s2: string): number {
  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0.0;

  const m1 = s1.length;
  const m2 = s2.length;
  const matchDistance = Math.floor(Math.max(m1, m2) / 2) - 1;

  const s1Matches = new Array(m1).fill(false);
  const s2Matches = new Array(m2).fill(false);

  let matches = 0;
  for (let i = 0; i < m1; i++) {
    const start = Math.max(0, i - matchDistance);
    const end = Math.min(i + matchDistance + 1, m2);

    for (let j = start; j < end; j++) {
      if (!s2Matches[j] && s1[i] === s2[j]) {
        s1Matches[i] = true;
        s2Matches[j] = true;
        matches++;
        break;
      }
    }
  }

  if (matches === 0) return 0.0;

  let transpositions = 0;
  let k = 0;
  for (let i = 0; i < m1; i++) {
    if (s1Matches[i]) {
      while (!s2Matches[k]) k++;
      if (s1[i] !== s2[k]) transpositions++;
      k++;
    }
  }

  const jaro = (matches / m1 + matches / m2 + (matches - transpositions / 2) / matches) / 3;

  // Winkler prefix scaling (up to 4 chars)
  let prefix = 0;
  for (let i = 0; i < Math.min(4, Math.min(m1, m2)); i++) {
    if (s1[i] === s2[i]) prefix++;
    else break;
  }

  return Math.min(1.0, jaro + prefix * 0.1 * (1 - jaro));
}

export function trigramJaccard(s1: string, s2: string): number {
  const getTrigrams = (str: string) => {
    const padded = `  ${str} `;
    const set = new Set<string>();
    for (let i = 0; i < padded.length - 2; i++) {
      set.add(padded.substring(i, i + 3));
    }
    return set;
  };

  const t1 = getTrigrams(s1);
  const t2 = getTrigrams(s2);

  if (t1.size === 0 && t2.size === 0) return 1.0;
  if (t1.size === 0 || t2.size === 0) return 0.0;

  let intersection = 0;
  for (const tri of t1) {
    if (t2.has(tri)) intersection++;
  }

  const union = t1.size + t2.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function tokenSetRatio(s1: string, s2: string): number {
  const set1 = new Set(s1.split(/\s+/).filter(Boolean));
  const set2 = new Set(s2.split(/\s+/).filter(Boolean));

  if (set1.size === 0 && set2.size === 0) return 1.0;
  if (set1.size === 0 || set2.size === 0) return 0.0;

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const diff1 = new Set([...set1].filter((x) => !set2.has(x)));
  const diff2 = new Set([...set2].filter((x) => !set1.has(x)));

  const sortedIntersect = [...intersection].sort().join(' ');
  const sorted1 = [...sortedIntersect, ...diff1].sort().join(' ');
  const sorted2 = [...sortedIntersect, ...diff2].sort().join(' ');

  const score1 = jaroWinkler(sortedIntersect, sorted1);
  const score2 = jaroWinkler(sortedIntersect, sorted2);
  const score3 = jaroWinkler(sorted1, sorted2);

  return Math.max(score1, score2, score3);
}

export function compositeNameScore(nameA: string, nameB: string): number {
  const jw = jaroWinkler(nameA, nameB);
  const tsr = tokenSetRatio(nameA, nameB);
  const tri = trigramJaccard(nameA, nameB);

  // Exact formula specified in Appendix A7.1:
  // 0.5 * JaroWinkler + 0.3 * tokenSetRatio + 0.2 * trigramJaccard
  return 0.5 * jw + 0.3 * tsr + 0.2 * tri;
}
