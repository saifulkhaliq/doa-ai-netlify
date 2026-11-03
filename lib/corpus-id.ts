import { createHash, randomUUID } from 'node:crypto';

const CANONICAL_ID = /^doa-[0-9a-f]{32}$/;

export function canonicalCorpusId(id: string): string {
  return CANONICAL_ID.test(id) ? id : 'doa-' + createHash('md5').update('doa-ai:' + id).digest('hex');
}

export function newCorpusId(): string {
  return 'doa-' + randomUUID().replaceAll('-', '');
}
