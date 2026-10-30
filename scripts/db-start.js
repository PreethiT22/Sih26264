#!/usr/bin/env node

/**
 * CaseLink AI - Local Prototype Database Initializer
 * Cross-platform script to initialize and verify local prototype storage
 * Safe to run multiple times (idempotent).
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));

function initDb() {
  console.log('[CaseLink AI] Initializing local database directory at:', DATA_DIR);

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    console.log('[CaseLink AI] Created directory:', DATA_DIR);
  }

  const collections = [
    'institutions',
    'cases',
    'actions',
    'relationships',
    'evidenceRecords',
    'coordinationTasks',
    'actionLocks',
    'auditEvents',
    'dailyStats',
    'jobs',
    'users'
  ];

  collections.forEach((col) => {
    const filePath = path.join(DATA_DIR, `${col}.json`);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf-8');
    }
  });

  const testFile = path.join(DATA_DIR, '.write_test');
  fs.writeFileSync(testFile, 'ok', 'utf-8');
  fs.unlinkSync(testFile);

  console.log('[CaseLink AI] Local embedded database is ready.');
  console.log(`[CaseLink AI] Collections verified: ${collections.join(', ')}`);
}

try {
  initDb();
  process.exit(0);
} catch (err) {
  console.error('[CaseLink AI] Failed to initialize local database:', err);
  process.exit(1);
}
