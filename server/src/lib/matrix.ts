import crypto from 'crypto';
import type {
  Case,
  CaseAction,
  ConflictItem,
  ConflictSeverity
} from '@caselink/shared';

export interface ActionProposal {
  actionType: CaseAction['type'];
  title: string;
  description: string;
  targetDocumentType?: string;
  targetInspectionDate?: string;
}

export function evaluateActionConflicts(
  targetCase: Case,
  proposal: ActionProposal,
  relatedCases: Case[],
  recentActions: CaseAction[]
): {
  hasConflict: boolean;
  highestSeverity: ConflictSeverity;
  conflicts: ConflictItem[];
} {
  const conflicts: ConflictItem[] = [];
  const now = new Date();

  // Map of related cases for fast lookup
  const relatedCaseMap = new Map<string, Case>();
  for (const rc of relatedCases) {
    relatedCaseMap.set(rc.id, rc);
  }

  for (const existingAction of recentActions) {
    // Only inspect actions from OTHER cases or other bureaus
    if (existingAction.caseId === targetCase.id) continue;

    const sourceCase = relatedCaseMap.get(existingAction.caseId);
    if (!sourceCase) continue;

    const actionDate = new Date(existingAction.at);
    const daysSince = Math.floor((now.getTime() - actionDate.getTime()) / (1000 * 60 * 60 * 24));

    // RULE 1: DUPLICATE DOCUMENT REQUEST (Amber Alert)
    // Same institution + same document type + requested in last 60 days
    if (
      proposal.actionType === 'DOCUMENT_DEMAND' &&
      existingAction.type === 'DOCUMENT_DEMAND' &&
      proposal.targetDocumentType &&
      existingAction.targetDocumentType &&
      proposal.targetDocumentType.toLowerCase().trim() === existingAction.targetDocumentType.toLowerCase().trim() &&
      daysSince <= 60
    ) {
      conflicts.push({
        id: crypto.randomUUID(),
        severity: 'DUPLICATE',
        ruleCode: 'RULE_DUPLICATE_DOC_REQUEST',
        ruleTitle: 'Possible Duplicate Document Demand',
        ruleDescription: `You are requesting "${proposal.targetDocumentType}". However, ${existingAction.bureau} issued a demand for the identical document on ${actionDate.toISOString().split('T')[0]} (${daysSince} days ago).`,
        proposedActionType: proposal.actionType,
        conflictingCaseId: existingAction.caseId,
        conflictingCaseNumber: sourceCase.caseNumber,
        conflictingBureau: existingAction.bureau,
        conflictingActionTitle: existingAction.title,
        conflictingActionDate: existingAction.at,
        daysSinceConflictingAction: daysSince,
        recommendation: `Inspect permitted documents already submitted in ${sourceCase.caseNumber} or create a joint coordination task with ${existingAction.bureau}.`
      });
    }

    // RULE 2: CONTRADICTORY CLOSURE VS ACTIVE PROCEEDING (Brick Alert)
    // Attempting to close/dispose case while an active show-cause notice or hearing is pending on the same issue
    if (
      (proposal.actionType === 'CLOSURE_RECOMMENDED' || proposal.title.toLowerCase().includes('close')) &&
      (existingAction.type === 'NOTICE_ISSUED' || existingAction.type === 'HEARING_SUMMONS' || existingAction.type === 'PENALTY_PROPOSED') &&
      sourceCase.category === targetCase.category &&
      daysSince <= 90
    ) {
      conflicts.push({
        id: crypto.randomUUID(),
        severity: 'CONTRADICTION',
        ruleCode: 'RULE_CONTRADICTORY_CLOSURE_PROCEEDING',
        ruleTitle: 'Possible Contradictory Closure During Active Proceedings',
        ruleDescription: `You are proposing to close this case. However, ${existingAction.bureau} has an active regulatory action ("${existingAction.title}") regarding ${sourceCase.category} initiated on ${actionDate.toISOString().split('T')[0]}.`,
        proposedActionType: proposal.actionType,
        conflictingCaseId: existingAction.caseId,
        conflictingCaseNumber: sourceCase.caseNumber,
        conflictingBureau: existingAction.bureau,
        conflictingActionTitle: existingAction.title,
        conflictingActionDate: existingAction.at,
        daysSinceConflictingAction: daysSince,
        recommendation: `Review the ongoing proceedings in ${sourceCase.caseNumber} before closing, or coordinate a joint disposal with ${existingAction.bureau}.`
      });
    }

    // RULE 3: OVERLAPPING SURPRISE INSPECTION (Amber Alert)
    // Ordering an inspection while another Bureau ordered or conducted one within 45 days
    if (
      proposal.actionType === 'SURPRISE_INSPECTION' &&
      existingAction.type === 'SURPRISE_INSPECTION' &&
      daysSince <= 45
    ) {
      conflicts.push({
        id: crypto.randomUUID(),
        severity: 'OVERLAP',
        ruleCode: 'RULE_OVERLAPPING_INSPECTION',
        ruleTitle: 'Possible Overlapping Inspection Request',
        ruleDescription: `You are scheduling a physical inspection. ${existingAction.bureau} ordered an inspection on ${actionDate.toISOString().split('T')[0]} (${daysSince} days ago).`,
        proposedActionType: proposal.actionType,
        conflictingCaseId: existingAction.caseId,
        conflictingCaseNumber: sourceCase.caseNumber,
        conflictingBureau: existingAction.bureau,
        conflictingActionTitle: existingAction.title,
        conflictingActionDate: existingAction.at,
        daysSinceConflictingAction: daysSince,
        recommendation: `Review the inspection report from ${existingAction.bureau} in ${sourceCase.caseNumber} to determine if a separate inspection is warranted.`
      });
    }
  }

  // Determine highest severity
  let highestSeverity: ConflictSeverity = 'NONE';
  if (conflicts.some((c) => c.severity === 'CONTRADICTION')) {
    highestSeverity = 'CONTRADICTION';
  } else if (conflicts.some((c) => c.severity === 'DUPLICATE' || c.severity === 'OVERLAP')) {
    highestSeverity = 'DUPLICATE';
  }

  return {
    hasConflict: conflicts.length > 0,
    highestSeverity,
    conflicts
  };
}
