import crypto from 'crypto';
import { computeLexicalOverlap } from './bm25.js';
import type { Case, FeatureContribution, RelationshipPair } from '@caselink/shared';

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function computeRelationshipFeatures(caseA: Case, caseB: Case): {
  overallScore: number;
  features: RelationshipPair['features'];
  supportingEvidence: FeatureContribution[];
  opposingEvidence: FeatureContribution[];
} {
  // 1. Same institution confidence
  const isSameInst = caseA.institutionId === caseB.institutionId;
  const sameInstConf = isSameInst ? 1.0 : 0.0;

  // 2. Category match
  const isCategoryMatch = caseA.category === caseB.category;
  const categoryMatchScore = isCategoryMatch ? 1.0 : 0.0;

  // 3. Issue tags Jaccard
  const tagsA = new Set(caseA.issueTags.map((t) => t.toLowerCase()));
  const tagsB = new Set(caseB.issueTags.map((t) => t.toLowerCase()));
  const tagIntersect = new Set([...tagsA].filter((t) => tagsB.has(t)));
  const tagUnion = new Set([...tagsA, ...tagsB]);
  const tagJaccard = tagUnion.size > 0 ? tagIntersect.size / tagUnion.size : 0.0;

  // 4. Lexical overlap via BM25
  const textA = `${caseA.title} ${caseA.description}`;
  const textB = `${caseB.title} ${caseB.description}`;
  const { score: lexicalBm25, matchingTokens } = computeLexicalOverlap(textA, textB);

  // 5. Time decay: exp(-deltaDays / 90)
  const dateA = new Date(caseA.receivedAt).getTime();
  const dateB = new Date(caseB.receivedAt).getTime();
  const deltaDays = Math.abs(dateA - dateB) / (1000 * 60 * 60 * 24);
  const timeDecay = Math.exp(-deltaDays / 90);

  // 6. Cross-bureau flag (key cross-regulatory coordination signal)
  const crossBureau = caseA.bureau !== caseB.bureau ? 1.0 : 0.0;

  // 7. Distinct issue penalty
  const distinctIssuePenalty = !isCategoryMatch && tagJaccard < 0.2 ? 1.0 : 0.0;

  // Feature weights
  const weights = {
    sameInst: 1.4,
    category: 1.6,
    tagJaccard: 1.3,
    lexical: 2.2,
    time: 0.7,
    crossBureau: 0.6,
    distinctPenalty: -2.4,
    bias: -2.0
  };

  const contributions = {
    sameInst: weights.sameInst * sameInstConf,
    category: weights.category * categoryMatchScore,
    tagJaccard: weights.tagJaccard * tagJaccard,
    lexical: weights.lexical * lexicalBm25,
    time: weights.time * timeDecay,
    crossBureau: weights.crossBureau * crossBureau,
    distinctPenalty: weights.distinctPenalty * distinctIssuePenalty
  };

  const logit =
    weights.bias +
    contributions.sameInst +
    contributions.category +
    contributions.tagJaccard +
    contributions.lexical +
    contributions.time +
    contributions.crossBureau +
    contributions.distinctPenalty;

  // If different institutions, clamp score down
  const overallScore = isSameInst ? Math.min(0.99, Math.max(0.01, sigmoid(logit))) : 0.05;

  const supporting: FeatureContribution[] = [];
  const opposing: FeatureContribution[] = [];

  if (isSameInst) {
    supporting.push({
      feature: 'same_institution',
      label: 'Identical Institution Profile',
      value: sameInstConf,
      contribution: contributions.sameInst,
      direction: 'SUPPORTING',
      evidenceText: `Both cases target "${caseA.institutionName}" (${caseA.institutionAicteId || 'ID Verified'}).`
    });
  }

  if (isCategoryMatch) {
    supporting.push({
      feature: 'category_match',
      label: 'Matching Regulatory Category',
      value: categoryMatchScore,
      contribution: contributions.category,
      direction: 'SUPPORTING',
      evidenceText: `Both cases classified under category: ${caseA.category.replace(/_/g, ' ')}.`
    });
  } else {
    opposing.push({
      feature: 'category_mismatch',
      label: 'Different Regulatory Categories',
      value: 0.0,
      contribution: contributions.distinctPenalty,
      direction: 'OPPOSING',
      evidenceText: `Case A is "${caseA.category.replace(/_/g, ' ')}" while Case B is "${caseB.category.replace(/_/g, ' ')}".`
    });
  }

  if (lexicalBm25 > 0.15) {
    supporting.push({
      feature: 'lexical_similarity',
      label: 'Lexical Complaint Text Overlap',
      value: lexicalBm25,
      contribution: contributions.lexical,
      direction: 'SUPPORTING',
      evidenceText: `Shared distinctive phrases: [${matchingTokens.slice(0, 5).join(', ')}].`
    });
  } else {
    opposing.push({
      feature: 'low_lexical_overlap',
      label: 'Distinct Narrative Phrasing',
      value: lexicalBm25,
      contribution: -0.5,
      direction: 'OPPOSING',
      evidenceText: 'Little narrative overlap found in the grievance descriptions.'
    });
  }

  if (crossBureau === 1.0) {
    supporting.push({
      feature: 'cross_bureau_jurisdiction',
      label: 'Multi-Bureau Jurisdictional Overlap',
      value: crossBureau,
      contribution: contributions.crossBureau,
      direction: 'SUPPORTING',
      evidenceText: `Filed across different units: ${caseA.bureau} and ${caseB.bureau}.`
    });
  }

  if (deltaDays <= 30) {
    supporting.push({
      feature: 'time_proximity',
      label: 'Short Time Interval',
      value: timeDecay,
      contribution: contributions.time,
      direction: 'SUPPORTING',
      evidenceText: `Filed within ${Math.round(deltaDays)} days of each other.`
    });
  } else if (deltaDays > 120) {
    opposing.push({
      feature: 'time_distance',
      label: 'Substantial Time Gap',
      value: timeDecay,
      contribution: -0.4,
      direction: 'OPPOSING',
      evidenceText: `Separated by ${Math.round(deltaDays)} days.`
    });
  }

  return {
    overallScore: Math.round(overallScore * 100) / 100,
    features: {
      sameInstitutionConfidence: sameInstConf,
      categoryMatch: categoryMatchScore,
      tagJaccard: Math.round(tagJaccard * 100) / 100,
      lexicalBm25: Math.round(lexicalBm25 * 100) / 100,
      timeDecay: Math.round(timeDecay * 100) / 100,
      crossBureauFlag: crossBureau,
      distinctIssuePenalty
    },
    supportingEvidence: supporting,
    opposingEvidence: opposing
  };
}

export function generateCanonicalPairKey(idA: string, idB: string): string {
  return [idA, idB].sort().join('___');
}
