import { isDemo } from '../../config/site';
import type { Backend } from './types';

/** Null while the teacher area is closed. */
export async function connectBackend(): Promise<Backend | null> {
  if (isDemo) return (await import('./demo')).createDemoBackend();
  return (await import('./cloudflare')).connectToCloudflare();
}
