export interface ClubSummary {
  id: string;
  name: string;
  genre: string;
  description: string | null;
  visibility: "PUBLIC" | "PRIVATE";
  memberCount: number;
  isMember: boolean;
  readingPeriod: "WEEKLY" | "MONTHLY";
  avatarUrl: string | null;
  coverUrl: string | null;
}
export interface ClubMember {
  id: string;
  userId: number;
  role: "LEADER" | "MEMBER";
  user?: { id: number; name: string; avatarUrl?:string|null };
}
export interface ClubBook {
  id: string;
  title: string;
  author: string | null;
  totalPages: number;
  coverUrl: string | null;
  status: "lendo_atualmente" | "concluido";
}
export interface ClubGoal {
  id: string;
  description: string;
  deadline: string;
  goalType?: 'pages'|'chapters'|'minutes'|null;
  amount?: number|null;
  startDate?: string|null;
  completedUserIds: number[];
}
export interface ClubMeeting {
  id: string;
  title: string;
  scheduledDate: string;
  scheduledTime: string;
  meetingUrl: string;
  timeZone?: string;
}
export interface ClubMessage {
  id: string;
  userId: number;
  content: string;
  createdAt: string;
  user?: { id: number; name: string; avatarUrl?:string|null };
}
export interface ClubRank {
  userId: number;
  name: string;
  avatarUrl?:string|null;
  currentPage: number;
  percentage: number;
}
export interface ClubDetail extends ClubSummary {
  members: ClubMember[];
  goals: ClubGoal[];
  meetings: ClubMeeting[];
  currentReading: ClubBook | null;
  history: ClubBook[];
  ranking: ClubRank[];
  readingAuthorized: boolean;
  inviteCode?: string | null;
  inviteExpiresAt?: string | null;
}
export interface ClubDraft {
  name: string;
  genre: string;
  description: string;
  visibility: "PUBLIC" | "PRIVATE";
  readingPeriod: "WEEKLY" | "MONTHLY";
}
export function validateClubDraft(d: ClubDraft) {
  return (
    d.name.trim().length >= 3 &&
    d.name.trim().length <= 150 &&
    d.genre.trim().length >= 2 &&
    d.genre.trim().length <= 80 &&
    d.description.trim().length >= 10 &&
    d.description.trim().length <= 5000
  );
}
export function wholeNumber(
  value: string,
  min: number,
  max: number,
): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : null;
}
export function validCivilDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
export function validInvite(value: string) {
  return /^[A-F0-9]{12}$/.test(value.trim().toUpperCase());
}

export const goalUnits={pages:'páginas',chapters:'capítulos',minutes:'minutos'} as const;
export function goalDeadline(start:string,period:ClubSummary['readingPeriod']):string{
  if(!validCivilDate(start))return '';
  const date=new Date(start+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+(period==='WEEKLY'?6:29));
  return date.toISOString().slice(0,10);
}
export function clubCoverPath(url:string){return /^\/clubs\/[a-f0-9-]{36}\/cover\?v=[a-f0-9]{16}$/i.test(url);}
export function safeWebLink(raw:string):string|null{
  const url=raw.trim();
  return /^https?:\/\/[a-z0-9.-]+(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(url)&&!/[\\\u0000-\u001f]/.test(url)?url:null;
}
