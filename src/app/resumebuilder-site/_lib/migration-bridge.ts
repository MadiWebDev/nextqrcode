import { buildBackup, importBackup, type BackupFile } from './backup';
import type { ResumeStore } from './db';
import { ResumeDocSchema, type Snapshot } from './schema';

export const OLD_ORIGIN = 'https://resumebuilder.freeqrcode.tools';
export const NEW_ORIGIN = 'https://freeqrcode.tools';
export const BRIDGE_PATH = '/migrate-bridge';
export const MAX_PAYLOAD_BYTES = 25 * 1024 * 1024;

export interface BridgePayload extends BackupFile {
  snapshots: Snapshot[];
  settings: Array<{ key: string; value: unknown }>;
}

export type BridgeMessage =
  | { type: 'rb-migrate-ready' }
  | { type: 'rb-migrate-request'; nonce: string }
  | { type: 'rb-migrate-payload'; nonce: string; payload: BridgePayload }
  | { type: 'rb-migrate-ack'; nonce: string; resumes: number }
  | { type: 'rb-migrate-error'; nonce: string; message: string };

export function isBridgeMessage(data: unknown): data is BridgeMessage {
  if (typeof data !== 'object' || data === null) return false;
  const t = (data as { type?: unknown }).type;
  return (
    t === 'rb-migrate-ready' ||
    t === 'rb-migrate-request' ||
    t === 'rb-migrate-payload' ||
    t === 'rb-migrate-ack' ||
    t === 'rb-migrate-error'
  );
}

export function acceptRequest(origin: string, data: unknown): string | null {
  if (origin !== NEW_ORIGIN || !isBridgeMessage(data)) return null;
  if (data.type !== 'rb-migrate-request') return null;
  return typeof data.nonce === 'string' && data.nonce.length >= 16 ? data.nonce : null;
}

export function acceptPayload(
  origin: string,
  data: unknown,
  expectedNonce: string
): BridgePayload | null {
  if (origin !== OLD_ORIGIN || !isBridgeMessage(data)) return null;
  if (data.type !== 'rb-migrate-payload' || data.nonce !== expectedNonce) return null;
  return validatePayload(data.payload);
}

export function validatePayload(payload: unknown): BridgePayload | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const p = payload as Partial<BridgePayload>;
  if (p.format !== 'resumebuilder-backup' || !Array.isArray(p.resumes)) return null;
  if (JSON.stringify(p).length > MAX_PAYLOAD_BYTES) return null;
  for (const resume of p.resumes) {
    if (!ResumeDocSchema.safeParse(resume).success) return null;
  }
  for (const key of ['coverLetters', 'trackerItems', 'photos', 'snapshots', 'settings'] as const) {
    if (p[key] !== undefined && !Array.isArray(p[key])) return null;
  }
  return {
    ...(p as BridgePayload),
    coverLetters: p.coverLetters ?? [],
    trackerItems: p.trackerItems ?? [],
    photos: p.photos ?? [],
    snapshots: p.snapshots ?? [],
    settings: p.settings ?? [],
  };
}

export async function buildBridgePayload(
  store: ResumeStore & {
    listAllSnapshots(): Promise<Snapshot[]>;
    listSettings(): Promise<Array<{ key: string; value: unknown }>>;
  }
): Promise<BridgePayload> {
  const backup = await buildBackup(store);
  return {
    ...backup,
    snapshots: await store.listAllSnapshots(),
    settings: await store.listSettings(),
  };
}

export async function importBridgePayload(
  store: ResumeStore,
  payload: BridgePayload
): Promise<{ resumes: number; copies: number }> {
  const existing = new Map((await store.listResumes()).map((r) => [r.id, r]));
  const remap = new Map<string, string>();
  let copies = 0;
  const resumes = payload.resumes.map((doc) => {
    const clash = existing.get(doc.id);
    if (clash && JSON.stringify(clash) !== JSON.stringify(doc)) {
      const id = `${doc.id}-migrated-${Date.now().toString(36)}`;
      remap.set(doc.id, id);
      copies += 1;
      return { ...doc, id };
    }
    return doc;
  });
  const result = await importBackup(store, { ...payload, resumes });
  for (const snap of payload.snapshots) {
    await store.putSnapshot({ ...snap, resumeId: remap.get(snap.resumeId) ?? snap.resumeId });
  }
  for (const row of payload.settings) {
    await store.putSetting(row.key, row.value);
  }
  return { resumes: result.resumes, copies };
}
