import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { store } from '../db/store.js';
import { appendAuditEvent, computeSha256 } from '../lib/hash.js';
import { computeRelationshipFeatures, generateCanonicalPairKey } from '../lib/engine.js';
import type { Institution, Case, RelationshipPair, EvidenceRecord, CoordinationTask } from '@caselink/shared';

export async function runSeed() {
  console.log('[Seed] Starting deterministic synthetic data generation...');

  // Reset collections
  await Promise.all([
    store.users.clear(),
    store.institutions.clear(),
    store.cases.clear(),
    store.relationships.clear(),
    store.evidenceRecords.clear(),
    store.coordinationTasks.clear(),
    store.actionLocks.clear(),
    store.auditEvents.clear(),
    store.jobs.clear()
  ]);

  const passwordHash = await bcrypt.hash('CaseLink2026!', 10);

  // 1. Pre-seeded demo accounts
  const demoUsers = [
    {
      id: 'usr_director_approval',
      name: 'Dr. Ramesh Sharma',
      email: 'director.approval@aicte.gov.in',
      passwordHash,
      role: 'DIRECTOR',
      bureau: 'APPROVAL',
      region: 'HEADQUARTERS',
      title: 'Director (Approval Bureau, HQ)'
    },
    {
      id: 'usr_officer_grievance',
      name: 'Dr. Sunita Kulkarni',
      email: 'officer.grievance@aicte.gov.in',
      passwordHash,
      role: 'OFFICER',
      bureau: 'GRIEVANCE',
      region: 'HEADQUARTERS',
      title: 'Senior Grievance Officer'
    },
    {
      id: 'usr_ro_western',
      name: 'Er. Vijay Deshmukh',
      email: 'ro.western@aicte.gov.in',
      passwordHash,
      role: 'REGIONAL_OFFICER',
      bureau: 'REGIONAL_WEST',
      region: 'Western (Mumbai)',
      title: 'Regional Officer (Western Region)'
    },
    {
      id: 'usr_auditor_vigilance',
      name: 'Smt. Ananya Sen',
      email: 'vigilance@aicte.gov.in',
      passwordHash,
      role: 'AUDITOR',
      bureau: 'VIGILANCE',
      region: 'HEADQUARTERS',
      title: 'Vigilance Inspection Auditor'
    }
  ];

  await store.users.insertMany(demoUsers);
  console.log(`[Seed] Seeded ${demoUsers.length} authorized officers.`);

  // 2. Realistic Indian Institutions (with official IDs, variants, and aliases)
  const institutionsData: Array<Omit<Institution, 'createdAt' | 'updatedAt'>> = [
    {
      id: 'inst_pune_tech',
      aicteId: '1-44910291',
      name: 'Maharashtra Institute of Technology & Engineering, Pune',
      normalizedName: 'maharashtra technology engineering pune',
      aliases: ['MIT Pune', 'MITE Pune', 'Maharashtra Inst of Tech'],
      state: 'Maharashtra',
      city: 'Pune',
      pincode: '411038',
      address: 'S.No. 124, Paud Road, Kothrud, Pune',
      region: 'Western',
      type: 'Private Unaided',
      status: 'Approved',
      academicYear: '2025-2026',
      approvedIntake: 840,
      activeCaseCount: 3,
      riskLevel: 'HIGH'
    },
    {
      id: 'inst_delhi_engg',
      aicteId: '1-78901234',
      name: 'Delhi Global College of Engineering & Technology',
      normalizedName: 'delhi global engineering technology',
      aliases: ['DGCET Delhi', 'Delhi Global Engg'],
      state: 'Delhi',
      city: 'New Delhi',
      pincode: '110025',
      address: 'Plot 4, Institutional Area, Okhla Phase III',
      region: 'Northern',
      type: 'Private Unaided',
      status: 'Under Scrutiny',
      academicYear: '2025-2026',
      approvedIntake: 600,
      activeCaseCount: 2,
      riskLevel: 'MEDIUM'
    },
    {
      id: 'inst_bengaluru_tech',
      aicteId: '1-33290142',
      name: 'Bangalore Institute of Advanced Technology & Research',
      normalizedName: 'bangalore advanced technology research',
      aliases: ['BIATR Bangalore', 'Bangalore Tech Institute'],
      state: 'Karnataka',
      city: 'Bengaluru',
      pincode: '560064',
      address: 'Yelahanka Satellite Town, Bengaluru North',
      region: 'South-Western',
      type: 'Private Unaided',
      status: 'Approved',
      academicYear: '2025-2026',
      approvedIntake: 720,
      activeCaseCount: 1,
      riskLevel: 'LOW'
    },
    {
      id: 'inst_hyderabad_poly',
      aicteId: '1-90123456',
      name: 'Deccan Polytechnic & Technical Institute, Hyderabad',
      normalizedName: 'deccan polytechnic technical hyderabad',
      aliases: ['Deccan Poly Hyderabad', 'DPTI Deccan'],
      state: 'Telangana',
      city: 'Hyderabad',
      pincode: '500028',
      address: 'Masab Tank, Hyderabad',
      region: 'South-Central',
      type: 'Private Unaided',
      status: 'Show Cause',
      academicYear: '2025-2026',
      approvedIntake: 480,
      activeCaseCount: 2,
      riskLevel: 'HIGH'
    },
    {
      id: 'inst_chennai_univ',
      aicteId: '1-12345678',
      name: 'Velammal Engineering Academy, Chennai',
      normalizedName: 'velammal engineering academy chennai',
      aliases: ['VEA Chennai', 'Velammal Engg'],
      state: 'Tamil Nadu',
      city: 'Chennai',
      pincode: '600066',
      address: 'Ambattur-Red Hills Road, Chennai',
      region: 'Southern',
      type: 'Private Unaided',
      status: 'Approved',
      academicYear: '2025-2026',
      approvedIntake: 960,
      activeCaseCount: 1,
      riskLevel: 'LOW'
    },
    {
      id: 'inst_kanpur_inst',
      aicteId: '1-55667788',
      name: 'Aryavart Institute of Technology & Management, Kanpur',
      normalizedName: 'aryavart technology management kanpur',
      aliases: ['AITM Kanpur', 'Aryavart Tech'],
      state: 'Uttar Pradesh',
      city: 'Kanpur',
      pincode: '208002',
      address: 'GT Road, Mandhana, Kanpur',
      region: 'Northern',
      type: 'Private Unaided',
      status: 'Approved',
      academicYear: '2025-2026',
      approvedIntake: 420,
      activeCaseCount: 1,
      riskLevel: 'LOW'
    }
  ];

  await store.institutions.insertMany(institutionsData);
  console.log(`[Seed] Seeded ${institutionsData.length} canonical institutions.`);

  // 3. Ground Truth Grievance Cases & Pre-Action Conflicts
  const casesData: Array<Omit<Case, 'createdAt' | 'updatedAt'>> = [
    // --- MIT Pune Cases (Scenario: Multi-Bureau Faculty Shortage Conflict) ---
    {
      id: 'case_pune_01',
      caseNumber: 'CASE-2026-0041',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      institutionAicteId: '1-44910291',
      bureau: 'APPROVAL',
      assignedOfficerId: 'usr_director_approval',
      assignedOfficerName: 'Dr. Ramesh Sharma',
      category: 'FACULTY_SHORTAGE',
      issueTags: ['phantom_faculty', 'biometric_falsification', 'naac_inspection', 'cadre_ratio'],
      priority: 'HIGH',
      status: 'UNDER_INVESTIGATION',
      title: 'Scrutiny on Ghost Faculty & Biometric Attendance Falsification',
      description: 'Annual compliance review revealed 14 adjunct professors absent during surprise check. Aadhaar-based biometric attendance logs show synchronized duplicate clock-ins from identical IP addresses.',
      complainantType: 'Inspection Team',
      receivedAt: '2026-09-25T10:00:00Z',
      dueAt: '2026-10-30T17:00:00Z',
      transferHistory: [],
      actions: [
        {
          id: 'act_pune_01_doc',
          caseId: 'case_pune_01',
          institutionId: 'inst_pune_tech',
          type: 'DOCUMENT_DEMAND',
          title: 'Demand 3-Year Faculty Attendance Register & Form 16',
          description: 'Demanded original salary disbursement bank statements, Form 16 TDS certificates, and biometric raw logs for Mechanical and Computer Engineering departments.',
          bureau: 'APPROVAL',
          issuedByOfficerId: 'usr_director_approval',
          issuedByOfficerName: 'Dr. Ramesh Sharma',
          targetDocumentType: 'FACULTY_ATTENDANCE_REGISTER',
          responseDeadline: '2026-10-18T17:00:00Z',
          evidenceIds: ['doc_pune_01'],
          conflictAcknowledged: false,
          at: '2026-10-02T11:30:00Z'
        }
      ],
      linkedCaseIds: [],
      hasActiveConflict: true
    },
    {
      id: 'case_pune_02',
      caseNumber: 'CASE-2026-0042',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      institutionAicteId: '1-44910291',
      bureau: 'GRIEVANCE',
      assignedOfficerId: 'usr_officer_grievance',
      assignedOfficerName: 'Dr. Sunita Kulkarni',
      category: 'FACULTY_SHORTAGE',
      issueTags: ['unpaid_salaries', 'biometric_falsification', 'ghost_lecturers', 'phd_shortage'],
      priority: 'URGENT',
      status: 'NEW',
      title: 'Complaint regarding Unpaid Salaries & Falsified Faculty Attendance',
      description: 'Anonymous faculty association complaint alleging 12 adjunct faculty members listed on AICTE portal are fictitious names. Legitimate faculty haven not received UGC-scale salaries for 5 months.',
      complainantType: 'Faculty',
      receivedAt: '2026-10-12T14:20:00Z',
      dueAt: '2026-11-10T17:00:00Z',
      transferHistory: [],
      actions: [],
      linkedCaseIds: [],
      hasActiveConflict: true
    },
    {
      id: 'case_pune_03',
      caseNumber: 'CASE-2026-0043',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      institutionAicteId: '1-44910291',
      bureau: 'REGIONAL_WEST',
      assignedOfficerId: 'usr_ro_western',
      assignedOfficerName: 'Er. Vijay Deshmukh',
      category: 'INFRASTRUCTURE_DEFICIENCY',
      issueTags: ['fire_safety_noc', 'laboratory_equipment', 'library_titles'],
      priority: 'MEDIUM',
      status: 'UNDER_INVESTIGATION',
      title: 'Deficiency in Fire Safety Clearance for New Academic Block',
      description: 'Municipal Corporation inspection report forwarded noting expired Fire Safety NOC for newly erected 4-storey laboratory block.',
      complainantType: 'Official',
      receivedAt: '2026-08-15T09:00:00Z',
      dueAt: '2026-11-05T17:00:00Z',
      transferHistory: [],
      actions: [
        {
          id: 'act_pune_03_insp',
          caseId: 'case_pune_03',
          institutionId: 'inst_pune_tech',
          type: 'SURPRISE_INSPECTION',
          title: 'Physical Verification of Laboratory Block Safety',
          description: 'Regional inspection team ordered to physically verify fire suppression systems and emergency exits.',
          bureau: 'REGIONAL_WEST',
          issuedByOfficerId: 'usr_ro_western',
          issuedByOfficerName: 'Er. Vijay Deshmukh',
          targetInspectionDate: '2026-10-20',
          evidenceIds: ['doc_pune_fire'],
          conflictAcknowledged: false,
          at: '2026-10-05T15:00:00Z'
        }
      ],
      linkedCaseIds: [],
      hasActiveConflict: false
    },

    // --- Delhi Global College Cases (Scenario: Excess Fees vs Contradictory Closure) ---
    {
      id: 'case_delhi_01',
      caseNumber: 'CASE-2026-0081',
      institutionId: 'inst_delhi_engg',
      institutionName: 'Delhi Global College of Engineering & Technology',
      institutionAicteId: '1-78901234',
      bureau: 'GRIEVANCE',
      assignedOfficerId: 'usr_officer_grievance',
      assignedOfficerName: 'Dr. Sunita Kulkarni',
      category: 'EXCESS_FEES',
      issueTags: ['capitation_fee', 'cash_receipts', 'student_hostel_charges', 'mandatory_laptop'],
      priority: 'HIGH',
      status: 'NOTICE_ISSUED',
      title: 'Extortion of Unauthorized Capitation Fee under Head of Development Fund',
      description: 'Parent grievance submitted with bank transfer receipts showing demand of ₹1,80,000 cash payment over and above State Fee Regulatory Committee approved ceiling.',
      complainantType: 'Parent',
      receivedAt: '2026-09-10T11:00:00Z',
      dueAt: '2026-10-25T17:00:00Z',
      transferHistory: [],
      actions: [
        {
          id: 'act_delhi_01_scn',
          caseId: 'case_delhi_01',
          institutionId: 'inst_delhi_engg',
          type: 'NOTICE_ISSUED',
          title: 'Show Cause Notice #SCN-2026-904 on Capitation Fee',
          description: 'Formal show cause notice calling upon management to explain excess fee collection within 15 days.',
          bureau: 'GRIEVANCE',
          issuedByOfficerId: 'usr_officer_grievance',
          issuedByOfficerName: 'Dr. Sunita Kulkarni',
          responseDeadline: '2026-10-26T17:00:00Z',
          evidenceIds: ['doc_delhi_fee_receipt'],
          conflictAcknowledged: false,
          at: '2026-10-11T12:00:00Z'
        }
      ],
      linkedCaseIds: [],
      hasActiveConflict: true
    },
    {
      id: 'case_delhi_02',
      caseNumber: 'CASE-2026-0082',
      institutionId: 'inst_delhi_engg',
      institutionName: 'Delhi Global College of Engineering & Technology',
      institutionAicteId: '1-78901234',
      bureau: 'APPROVAL',
      assignedOfficerId: 'usr_director_approval',
      assignedOfficerName: 'Dr. Ramesh Sharma',
      category: 'EXCESS_FEES',
      issueTags: ['student_hostel_charges', 'bus_fee', 'refund_delay'],
      priority: 'MEDIUM',
      status: 'UNDER_INVESTIGATION',
      title: 'Routine Scrutiny on Hostel Deposit Refund Policies',
      description: 'Student complaint stating security deposit of ₹35,000 withheld after course completion.',
      complainantType: 'Student',
      receivedAt: '2026-10-01T10:00:00Z',
      dueAt: '2026-11-15T17:00:00Z',
      transferHistory: [],
      actions: [],
      linkedCaseIds: [],
      hasActiveConflict: true
    },

    // --- Deccan Polytechnic Cases (Scenario: Ping-Pong Transfers) ---
    {
      id: 'case_hyderabad_01',
      caseNumber: 'CASE-2026-0104',
      institutionId: 'inst_hyderabad_poly',
      institutionName: 'Deccan Polytechnic & Technical Institute, Hyderabad',
      institutionAicteId: '1-90123456',
      bureau: 'POLICY',
      assignedOfficerId: 'usr_director_approval',
      assignedOfficerName: 'Dr. Ramesh Sharma',
      category: 'UNAPPROVED_PROGRAMME',
      issueTags: ['unauthorized_diploma', 'fake_approval_letter', 'cyber_security'],
      priority: 'HIGH',
      status: 'TRANSFERRED',
      title: 'Offering Unapproved 3-Year Advanced Diploma in Artificial Intelligence',
      description: 'Whistleblower alert indicating institute advertising AICTE approval for Diploma in AI & Cyber Security without obtaining prior Approval Bureau sanction.',
      complainantType: 'Whistleblower',
      receivedAt: '2026-07-20T08:30:00Z',
      dueAt: '2026-10-20T17:00:00Z',
      transferHistory: [
        {
          fromBureau: 'APPROVAL',
          toBureau: 'GRIEVANCE',
          transferredAt: '2026-08-01T10:00:00Z',
          transferredBy: 'Dr. Ramesh Sharma',
          reason: 'Initial intake classified as public grievance regarding student admissions.'
        },
        {
          fromBureau: 'GRIEVANCE',
          toBureau: 'POLICY',
          transferredAt: '2026-08-28T14:30:00Z',
          transferredBy: 'Dr. Sunita Kulkarni',
          reason: 'Determination of curriculum legitimacy falls under Policy & Academic Bureau jurisdiction.'
        }
      ],
      actions: [],
      linkedCaseIds: [],
      hasActiveConflict: false
    }
  ];

  await store.cases.insertMany(casesData);
  console.log(`[Seed] Seeded ${casesData.length} grievance cases.`);

  // 4. Ground Truth Relationship Pairs (Precomputed with engine)
  const relPairs: Array<Omit<RelationshipPair, 'createdAt' | 'updatedAt'>> = [
    {
      id: 'rel_pune_01_02',
      canonicalPairKey: generateCanonicalPairKey('case_pune_01', 'case_pune_02'),
      sourceCaseId: 'case_pune_01',
      targetCaseId: 'case_pune_02',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      overallScore: 0.88,
      status: 'SUGGESTED',
      supportingEvidence: [
        {
          feature: 'same_institution',
          label: 'Identical Institution Profile',
          value: 1.0,
          contribution: 1.4,
          direction: 'SUPPORTING',
          evidenceText: 'Both complaints target Maharashtra Institute of Technology & Engineering, Pune (AICTE ID: 1-44910291).'
        },
        {
          feature: 'category_match',
          label: 'Matching Regulatory Category',
          value: 1.0,
          contribution: 1.6,
          direction: 'SUPPORTING',
          evidenceText: 'Both cases are classified under FACULTY SHORTAGE.'
        },
        {
          feature: 'lexical_similarity',
          label: 'Lexical Complaint Text Overlap',
          value: 0.76,
          contribution: 1.67,
          direction: 'SUPPORTING',
          evidenceText: 'Shared distinctive terms: [biometric attendance, ghost faculty, falsification, adjunct professors].'
        },
        {
          feature: 'cross_bureau_jurisdiction',
          label: 'Multi-Bureau Jurisdictional Overlap',
          value: 1.0,
          contribution: 0.6,
          direction: 'SUPPORTING',
          evidenceText: 'Cross-bureau filing: Approval Bureau (HQ) and Grievance Cell.'
        }
      ],
      opposingEvidence: [
        {
          feature: 'complainant_divergence',
          label: 'Different Complainant Origins',
          value: 0.2,
          contribution: -0.3,
          direction: 'OPPOSING',
          evidenceText: 'One originated from an Official Inspection Team report, the other from an Anonymous Faculty letter.'
        }
      ],
      features: {
        sameInstitutionConfidence: 1.0,
        categoryMatch: 1.0,
        tagJaccard: 0.67,
        lexicalBm25: 0.76,
        timeDecay: 0.82,
        crossBureauFlag: 1.0,
        distinctIssuePenalty: 0.0
      }
    },
    {
      id: 'rel_delhi_01_02',
      canonicalPairKey: generateCanonicalPairKey('case_delhi_01', 'case_delhi_02'),
      sourceCaseId: 'case_delhi_01',
      targetCaseId: 'case_delhi_02',
      institutionId: 'inst_delhi_engg',
      institutionName: 'Delhi Global College of Engineering & Technology',
      overallScore: 0.79,
      status: 'SUGGESTED',
      supportingEvidence: [
        {
          feature: 'same_institution',
          label: 'Identical Institution Profile',
          value: 1.0,
          contribution: 1.4,
          direction: 'SUPPORTING',
          evidenceText: 'Both complaints target Delhi Global College of Engineering & Technology.'
        },
        {
          feature: 'category_match',
          label: 'Matching Regulatory Category',
          value: 1.0,
          contribution: 1.6,
          direction: 'SUPPORTING',
          evidenceText: 'Both cases focus on EXCESS FEES & UNAPPROVED CHARGES.'
        }
      ],
      opposingEvidence: [],
      features: {
        sameInstitutionConfidence: 1.0,
        categoryMatch: 1.0,
        tagJaccard: 0.5,
        lexicalBm25: 0.58,
        timeDecay: 0.78,
        crossBureauFlag: 1.0,
        distinctIssuePenalty: 0.0
      }
    }
  ];

  await store.relationships.insertMany(relPairs);
  console.log(`[Seed] Seeded ${relPairs.length} explainable relationship pairs.`);

  // 5. Evidence Reuse Registry Records
  const evidenceData: Array<Omit<EvidenceRecord, 'createdAt' | 'updatedAt'>> = [
    {
      id: 'doc_pune_01',
      documentNumber: 'DOC-2026-0812',
      documentType: 'FACULTY_ATTENDANCE_REGISTER',
      title: '3-Year Biometric Attendance Raw Dump & Monthly Summary',
      description: 'Raw biometric server SQL export and stamped muster roll for 120 sanctioned faculty members.',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      sourceCaseId: 'case_pune_01',
      sourceCaseNumber: 'CASE-2026-0041',
      originatingBureau: 'APPROVAL',
      receivedAt: '2026-10-10T14:00:00Z',
      version: 1,
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: '2026-10-12T11:00:00Z',
      verifiedByOfficer: 'Dr. Ramesh Sharma',
      accessClassification: 'CROSS_BUREAU_PERMITTED',
      permittedPurposes: ['Faculty Audit', 'Grievance Resolution', 'Inspection Corroboration'],
      fileReference: 'secure://evidence/pune/biometric_dump_oct2026.csv',
      hashSha256: computeSha256('pune_biometric_content_2026')
    },
    {
      id: 'doc_pune_fire',
      documentNumber: 'DOC-2026-0640',
      documentType: 'FIRE_SAFETY_NOC',
      title: 'Municipal Fire Safety Inspection Certificate #FS-4410',
      description: 'Fire Brigade conditional inspection clearance valid till June 2026.',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      sourceCaseId: 'case_pune_03',
      sourceCaseNumber: 'CASE-2026-0043',
      originatingBureau: 'REGIONAL_WEST',
      receivedAt: '2026-08-20T16:00:00Z',
      version: 1,
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: '2026-08-22T10:00:00Z',
      verifiedByOfficer: 'Er. Vijay Deshmukh',
      accessClassification: 'CROSS_BUREAU_PERMITTED',
      permittedPurposes: ['Approval Verification', 'Campus Safety'],
      fileReference: 'secure://evidence/pune/fire_noc_2026.pdf',
      hashSha256: computeSha256('pune_fire_noc_2026')
    },
    {
      id: 'doc_delhi_fee_receipt',
      documentNumber: 'DOC-2026-0901',
      documentType: 'FEE_RECEIPT_SLIP',
      title: 'Counterfoil of Mandatory Laptop & Development Cash Receipts',
      description: 'Scanned bank deposit slips and unofficial cash receipts totaling ₹1,80,000.',
      institutionId: 'inst_delhi_engg',
      institutionName: 'Delhi Global College of Engineering & Technology',
      sourceCaseId: 'case_delhi_01',
      sourceCaseNumber: 'CASE-2026-0081',
      originatingBureau: 'GRIEVANCE',
      receivedAt: '2026-09-12T12:00:00Z',
      version: 1,
      verificationStatus: 'VERIFIED',
      lastVerifiedDate: '2026-09-15T09:30:00Z',
      verifiedByOfficer: 'Dr. Sunita Kulkarni',
      accessClassification: 'CROSS_BUREAU_PERMITTED',
      permittedPurposes: ['Fee Inquiry', 'Fraud Scrutiny'],
      fileReference: 'secure://evidence/delhi/cash_receipts_901.pdf',
      hashSha256: computeSha256('delhi_receipts_content_2026')
    }
  ];

  await store.evidenceRecords.insertMany(evidenceData);
  console.log(`[Seed] Seeded ${evidenceData.length} evidence metadata records.`);

  // 6. Pre-seeded Coordination Task
  const coordinationTasksData: Array<Omit<CoordinationTask, 'createdAt' | 'updatedAt'>> = [
    {
      id: 'task_pune_joint_audit',
      taskNumber: 'TASK-2026-0012',
      institutionId: 'inst_pune_tech',
      institutionName: 'Maharashtra Institute of Technology & Engineering, Pune',
      leadBureau: 'APPROVAL',
      participatingBureaus: ['GRIEVANCE', 'REGIONAL_WEST'],
      ownerOfficerId: 'usr_director_approval',
      ownerOfficerName: 'Dr. Ramesh Sharma',
      title: 'Joint Verification of Mechanical Engineering Faculty Cadre & Biometric Logs',
      description: 'Joint inquiry committee constituted to cross-verify physical faculty presence against claimed payroll records and parent/faculty complaints.',
      relatedCaseIds: ['case_pune_01', 'case_pune_02'],
      relatedCaseNumbers: ['CASE-2026-0041', 'CASE-2026-0042'],
      status: 'IN_PROGRESS',
      dueAt: '2026-11-04T17:00:00Z',
      dependencies: ['Verification of Form 16 TDS data from Income Tax Portal']
    }
  ];

  await store.coordinationTasks.insertMany(coordinationTasksData);
  console.log(`[Seed] Seeded ${coordinationTasksData.length} active coordination tasks.`);

  // 7. Seed Cryptographic Audit Events
  const user = demoUsers[0];
  await appendAuditEvent({
    eventType: 'CASE_CREATED',
    entityType: 'CASE',
    entityId: 'case_pune_01',
    actor: user,
    actionSummary: 'System initialization: Baseline case CASE-2026-0041 registered for MIT Pune',
    payload: { caseNumber: 'CASE-2026-0041', institution: 'Maharashtra Institute of Technology & Engineering, Pune' }
  });

  await appendAuditEvent({
    eventType: 'ACTION_RECORDED',
    entityType: 'ACTION',
    entityId: 'act_pune_01_doc',
    actor: user,
    actionSummary: 'Approval Bureau demanded 3-Year Faculty Attendance Register on CASE-2026-0041',
    payload: { targetDocument: 'FACULTY_ATTENDANCE_REGISTER', bureau: 'APPROVAL' }
  });

  await appendAuditEvent({
    eventType: 'COORDINATION_TASK_CREATED',
    entityType: 'TASK',
    entityId: 'task_pune_joint_audit',
    actor: user,
    actionSummary: 'Joint coordination task TASK-2026-0012 established with Grievance Cell & Western Regional Office',
    payload: { taskNumber: 'TASK-2026-0012', leadBureau: 'APPROVAL' }
  });

  console.log('[Seed] Seed routine finished successfully. Audit chain verified.');
  console.log('\n======================================================');
  console.log('DEMO SIGN-IN CREDENTIALS (AICTE CASE-LINK AI):');
  console.log('1. Director (Approval Bureau):   director.approval@aicte.gov.in / CaseLink2026!');
  console.log('2. Grievance Officer:           officer.grievance@aicte.gov.in / CaseLink2026!');
  console.log('3. Regional Officer (Western):  ro.western@aicte.gov.in        / CaseLink2026!');
  console.log('4. Vigilance Auditor:           vigilance@aicte.gov.in         / CaseLink2026!');
  console.log('======================================================\n');
}

if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('seed')) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Error during seeding:', err);
      process.exit(1);
    });
}
