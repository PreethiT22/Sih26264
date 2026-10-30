import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { config } from '../config/index.js';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
}

export class JsonCollection<T extends BaseEntity> {
  private filePath: string;
  private cache: T[] | null = null;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private name: string, private dataDir: string) {
    this.filePath = path.resolve(this.dataDir, `${name}.json`);
    this.ensureFile();
  }

  private ensureFile() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2), 'utf-8');
    }
  }

  private async load(): Promise<T[]> {
    if (this.cache !== null) {
      return this.cache;
    }
    try {
      const data = await fs.promises.readFile(this.filePath, 'utf-8');
      this.cache = JSON.parse(data) as T[];
      return this.cache;
    } catch (err) {
      this.cache = [];
      return this.cache;
    }
  }

  private async save(records: T[]): Promise<void> {
    this.cache = records;
    this.writeLock = this.writeLock.then(async () => {
      await fs.promises.writeFile(this.filePath, JSON.stringify(records, null, 2), 'utf-8');
    });
    return this.writeLock;
  }

  async find(filter?: Partial<T> | ((item: T) => boolean)): Promise<T[]> {
    const records = await this.load();
    if (!filter) return [...records];
    if (typeof filter === 'function') {
      return records.filter(filter);
    }
    return records.filter((item) => {
      return Object.entries(filter).every(([key, val]) => (item as any)[key] === val);
    });
  }

  async findOne(filter: Partial<T> | ((item: T) => boolean)): Promise<T | null> {
    const results = await this.find(filter);
    return results[0] || null;
  }

  async findById(id: string): Promise<T | null> {
    return this.findOne({ id } as any);
  }

  async insert(doc: Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<T> {
    const records = await this.load();
    const now = new Date().toISOString();
    const newRecord: T = {
      ...doc,
      id: doc.id || crypto.randomUUID(),
      createdAt: (doc as any).createdAt || now,
      updatedAt: (doc as any).updatedAt || now
    } as T;

    records.push(newRecord);
    await this.save(records);
    return newRecord;
  }

  async insertMany(docs: Array<Omit<T, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }>): Promise<T[]> {
    const records = await this.load();
    const now = new Date().toISOString();
    const created: T[] = docs.map((doc) => ({
      ...doc,
      id: doc.id || crypto.randomUUID(),
      createdAt: (doc as any).createdAt || now,
      updatedAt: (doc as any).updatedAt || now
    })) as T[];

    records.push(...created);
    await this.save(records);
    return created;
  }

  async update(id: string, updates: Partial<T>): Promise<T | null> {
    const records = await this.load();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const existing = records[index];
    const updated: T = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    };

    records[index] = updated;
    await this.save(records);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const records = await this.load();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return false;

    records.splice(index, 1);
    await this.save(records);
    return true;
  }

  async count(filter?: Partial<T> | ((item: T) => boolean)): Promise<number> {
    const res = await this.find(filter);
    return res.length;
  }

  async clear(): Promise<void> {
    await this.save([]);
  }
}

class Store {
  private dataDir: string;
  public institutions: JsonCollection<any>;
  public cases: JsonCollection<any>;
  public actions: JsonCollection<any>;
  public relationships: JsonCollection<any>;
  public evidenceRecords: JsonCollection<any>;
  public coordinationTasks: JsonCollection<any>;
  public actionLocks: JsonCollection<any>;
  public auditEvents: JsonCollection<any>;
  public dailyStats: JsonCollection<any>;
  public jobs: JsonCollection<any>;
  public users: JsonCollection<any>;

  constructor(dataDir?: string) {
    this.dataDir = path.resolve(dataDir || config.DATA_DIR);
    this.institutions = new JsonCollection('institutions', this.dataDir);
    this.cases = new JsonCollection('cases', this.dataDir);
    this.actions = new JsonCollection('actions', this.dataDir);
    this.relationships = new JsonCollection('relationships', this.dataDir);
    this.evidenceRecords = new JsonCollection('evidenceRecords', this.dataDir);
    this.coordinationTasks = new JsonCollection('coordinationTasks', this.dataDir);
    this.actionLocks = new JsonCollection('actionLocks', this.dataDir);
    this.auditEvents = new JsonCollection('auditEvents', this.dataDir);
    this.dailyStats = new JsonCollection('dailyStats', this.dataDir);
    this.jobs = new JsonCollection('jobs', this.dataDir);
    this.users = new JsonCollection('users', this.dataDir);
  }

  async getCounts(): Promise<Record<string, number>> {
    const [
      institutions,
      cases,
      actions,
      relationships,
      evidenceRecords,
      coordinationTasks,
      auditEvents,
      jobs,
      users
    ] = await Promise.all([
      this.institutions.count(),
      this.cases.count(),
      this.actions.count(),
      this.relationships.count(),
      this.evidenceRecords.count(),
      this.coordinationTasks.count(),
      this.auditEvents.count(),
      this.jobs.count(),
      this.users.count()
    ]);

    return {
      institutions,
      cases,
      actions,
      relationships,
      evidenceRecords,
      coordinationTasks,
      auditEvents,
      jobs,
      users
    };
  }

  async getJobStats() {
    const [pending, running, completed, failed] = await Promise.all([
      this.jobs.count({ status: 'pending' }),
      this.jobs.count({ status: 'running' }),
      this.jobs.count({ status: 'completed' }),
      this.jobs.count({ status: 'failed' })
    ]);

    return { pending, running, completed, failed };
  }

  getDataDir(): string {
    return this.dataDir;
  }
}

export const store = new Store();
