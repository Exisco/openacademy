import type { AiUse, LessonParts } from '../../lessons/format';
import type { Counts, Kind } from '../../usage/format';

export type TeacherStatus = 'active' | 'suspended';
export const teachingStatuses = ['public', 'private', 'retired'] as const;
export type TeachingStatus = (typeof teachingStatuses)[number];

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

export const roles = ['teacher', 'retired-teacher', 'reviewer', 'specialist', 'other'] as const;
export type Role = (typeof roles)[number];

/** Someone without a code asking for one. A person reads each request. */
export interface InviteRequest {
  name: string;
  email: string;
  role: Role;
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
  /** Has a login but is neither a teacher nor an approver, such as someone who used to approve. Joins with a code like anyone else. */
  | { state: 'needs-invite'; email: string }
  /** Someone who approves requests. Made by hand, never through the site: see docs/MAINTAINING.md. */
  | { state: 'approver'; email: string }
  | { state: 'signed-in'; teacher: Teacher };

/** What the server says. 'closed' until the owner opens the teacher area. */
export type SessionAnswer = Exclude<Session, { state: 'loading' }> | { state: 'closed' };

export interface ApprovalLists {
  requests: WaitingRequest[];
  invites: Invite[];
  teachers: Teacher[];
}

export interface Draft {
  planId: string;
  status: 'draft' | 'submitted';
  minutes: number;
  materials: string;
  aiUse: AiUse;
  parts: LessonParts;
  /** What to fix, from the person who returned it. The teacher can't change this. */
  note?: string | null;
}

/** `savedBy` is a random code for the open page that saved it last. */
export type SavedDraft = Draft & { savedBy: string };
/**
 * `savedBy` is the page that sends this, and `openedFrom` what `savedBy` was when that page opened the draft.
 * They stop a page left open from writing over newer work from another device.
 */
export type DraftToSave = SavedDraft & { openedFrom?: string };

export type SignUp = Profile & { code: string; email: string };

export interface Backend {
  requestInvite(request: InviteRequest): Promise<void>;
  watchSession(onChange: (session: Session) => void): () => void;
  /** Makes the account and logs in. The code went only to the approved email, so it proves whose address it is. */
  signUp(input: SignUp): Promise<void>;
  /** Emails a link that logs them in. Says nothing about whether the email has an account. */
  askForLink(email: string): Promise<void>;
  /** With the token from that link. */
  logIn(token: string): Promise<void>;
  logOut(): Promise<void>;
  listDrafts(): Promise<Draft[]>;
  /** Refuses if the draft was sent for review, or has changed on another device since listDrafts. */
  saveDraft(draft: Draft): Promise<void>;
  approvals: Approvals;
  /** Totals by lesson or exam id, zero where nothing is counted yet. Approvers only. */
  readCounts<K extends Kind>(kind: K, ids: string[]): Promise<Record<string, Counts<K>>>;
}

/** Only an approver can use these; the server refuses everyone else. */
export interface Approvals {
  list(): Promise<ApprovalLists>;
  /** Swaps the request for a code. */
  approve(requestId: string): Promise<void>;
  decline(requestId: string): Promise<void>;
  cancelInvite(code: string): Promise<void>;
  setStatus(uid: string, status: TeacherStatus): Promise<void>;
}

export const inviteDays = 30;
/** An unanswered request is deleted by then. */
export const requestDays = 90;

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
