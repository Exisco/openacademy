import { isDemo } from '../../config/site';
import type { Backend } from './types';

const env = import.meta.env;

/** Null when the site was built without Firebase settings: sign-up is then closed. */
export async function connectBackend(): Promise<Backend | null> {
  if (isDemo) return (await import('./demo')).createDemoBackend();
  const config = {
    apiKey: env.PUBLIC_FIREBASE_API_KEY,
    authDomain: env.PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: env.PUBLIC_FIREBASE_PROJECT_ID,
    appId: env.PUBLIC_FIREBASE_APP_ID,
  };
  if (!config.apiKey) return null;
  return (await import('./firebase')).createFirebaseBackend(config, env.PUBLIC_FIREBASE_EMULATORS === '1');
}
