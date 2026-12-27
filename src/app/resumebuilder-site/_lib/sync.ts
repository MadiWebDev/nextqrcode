import type { ResumeDoc } from './schema';

export interface SyncAdapter {
  readonly id: string;
  isAvailable(): Promise<boolean>;
  push(doc: ResumeDoc): Promise<void>;
  pull(id: string): Promise<ResumeDoc | undefined>;
  remove(id: string): Promise<void>;
  list(): Promise<Array<{ id: string; updatedAt: number }>>;
}

export class UnavailableSyncAdapter implements SyncAdapter {
  readonly id = 'none';
  async isAvailable(): Promise<boolean> {
    return false;
  }
  async push(): Promise<void> {
    throw new Error('Sync is not available in this version. Your resumes stay on this device.');
  }
  async pull(): Promise<undefined> {
    return undefined;
  }
  async remove(): Promise<void> {}
  async list(): Promise<Array<{ id: string; updatedAt: number }>> {
    return [];
  }
}
