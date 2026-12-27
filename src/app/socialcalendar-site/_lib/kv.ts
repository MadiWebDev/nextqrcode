import type { Repository } from './repository';
import type { KvEntry } from './db';

export async function getKv<T>(
  repo: Repository,
  workspaceId: string,
  name: string
): Promise<T | undefined> {
  const row = await repo.get<KvEntry>('kv', `${workspaceId}:${name}`);
  return row?.value as T | undefined;
}

export async function setKv(
  repo: Repository,
  workspaceId: string,
  name: string,
  value: unknown
): Promise<void> {
  await repo.put<KvEntry>('kv', {
    key: `${workspaceId}:${name}`,
    workspaceId,
    value,
  });
}
