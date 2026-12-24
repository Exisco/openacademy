import type { AiUse, LessonParts } from '../../lessons/format';
import type { Counts, Kind } from '../../usage/format';

export type TeacherStatus = 'active' | 'suspended';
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

export interface WaitingRequest extends InviteRequest {
  id: string;
  askedAt: number;
}

/** An approved person's code. It works once, and only with this email. */
export interface Invite {
  code: string;
  name: string;
  email: string;
  expiresAt: number;
}

export type Session =
  | { state: 'loading' }
  | { state: 'signed-out' }
  /** Has a login but never used an invitation code, so has no access. */
  | { state: 'needs-invite'; email: string }
  /** Someone who approves requests. Made by hand, never through the site: see README.md. */
  | { state: 'approver'; email: string }
  | { state: 'signed-in'; teacher: Teacher };

/** What the server says. 'closed' until the owner opens the teacher area. */
export type SessionAnswer = Exclude<Session, { state: 'loading' }> | { state: 'closed' };

/** A teacher who forgot their password. The site can't send email yet, so an approver sends the link. */
export interface ResetRequest {
  uid: string;
  name: string;
  email: string;
  askedAt: number;
}

/** Works once. Whoever has the token can set the password. */
export interface ResetLink {
  token: string;
  expiresAt: number;
}

export interface ApprovalLists {
  requests: WaitingRequest[];
  invites: Invite[];
  teachers: Teacher[];
  resets: ResetRequest[];
}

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
  /** Asks an approver for a link. Says nothing about whether the email has an account. */
  askForReset(email: string): Promise<void>;
  /** With the token from the link. */
  setPassword(token: string, password: string): Promise<void>;
  listDrafts(): Promise<Draft[]>;
  saveDraft(draft: Draft): Promise<void>;
  approvals: Approvals;
  /** Totals by lesson or exam id, zero where nothing is counted yet. Approvers only. */
  readCounts<K extends Kind>(kind: K, ids: string[]): Promise<Record<string, Counts<K>>>;
}

/** Only an approver can use these; the server refuses everyone else. */
export interface Approvals {
  list(): Promise<ApprovalLists>;
  approve(request: WaitingRequest): Promise<void>;
  decline(requestId: string): Promise<void>;
  cancelInvite(code: string): Promise<void>;
  setStatus(uid: string, status: TeacherStatus): Promise<void>;
  makeResetLink(uid: string): Promise<ResetLink>;
}

export const inviteDays = 30;

// No 0/O, 1/I/L or U, so a code survives being read aloud or copied by hand.
const letters = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';

export function newCode(): string {
  let code = '';
  while (code.length < 10) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    // Bytes from 240 up would make some letters likelier.
    if (byte < 240) code += letters[byte % letters.length];
  }
  return code;
}

export const showCode = (code: string) => `${code.slice(0, 5)}-${code.slice(5)}`;

/** An error whose message is written for the teacher to read. */
export class FriendlyError extends Error {}

/** "abcde-23456" and "ABCDE 23456" are the same code. */
export const normaliseCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const badInvite = () =>
  new FriendlyError("That invitation code doesn't work. Check it for typing mistakes, and use the email address we approved. A code works once, for 30 days.");
