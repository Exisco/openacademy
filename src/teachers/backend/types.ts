import type { AiUse, LessonParts } from '../../lessons/format';

export type TeacherStatus = 'active' | 'pending' | 'suspended';
export type TeachingStatus = 'public' | 'private' | 'retired';

export interface Profile {
  name: string;
  region: string;
  teachingStatus: TeachingStatus;
}

export interface Teacher extends Profile {
  uid: string;
  email: string;
  status: TeacherStatus;
}

/** Someone without a code asking for one. A person reads each request. */
export interface InviteRequest {
  name: string;
  email: string;
  role: 'teacher' | 'retired-teacher' | 'reviewer' | 'specialist' | 'other';
  interests: string;
}

export type Session =
  | { state: 'loading' }
  | { state: 'signed-out' }
  /** Has a login but never used an invitation code, so has no access. */
  | { state: 'needs-invite'; email: string }
  | { state: 'signed-in'; teacher: Teacher };

export interface Draft {
  planId: string;
  status: 'draft' | 'submitted';
  minutes: number;
  materials: string;
  aiUse: AiUse;
  parts: LessonParts;
  updatedAt: number;
}

export interface Backend {
  requestInvite(request: InviteRequest): Promise<void>;
  watchSession(onChange: (session: Session) => void): () => void;
  signUp(input: Profile & { code: string; email: string; password: string }): Promise<void>;
  useInvite(input: Profile & { code: string }): Promise<void>;
  logIn(email: string, password: string): Promise<void>;
  logOut(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  listDrafts(): Promise<Draft[]>;
  saveDraft(draft: Draft): Promise<void>;
}

/** An error whose message is written for the teacher to read. */
export class FriendlyError extends Error {}

/** "abcde-23456" and "ABCDE 23456" are the same code. */
export const normaliseCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const badInvite = () =>
  new FriendlyError("That invitation code doesn't work. Check it for typing mistakes. A code can be used once and may have expired.");
