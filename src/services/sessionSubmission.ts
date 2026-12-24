import { civilToday } from './readingRules';

export interface SessionPayload {
  bookId: number;
  startPage: number;
  endPage: number;
  durationMinutes: number;
  readAt: string;
}

// One logical submission retains its payload and key until the user changes the inputs.
export class SessionSubmission {
  private pending: { input: string; payload: SessionPayload; key: string } | undefined;
  private busy = false;

  async submit(bookId: number, startPage: number, endPage: number,
    send: (payload: SessionPayload, key: string) => Promise<unknown>, details?:{readAt:string;durationMinutes:number}): Promise<boolean> {
    if (this.busy) return false;
    const input = JSON.stringify([bookId, startPage, endPage,details]);
    if (!this.pending || this.pending.input !== input) {
      this.pending = {
        input,
        payload: { bookId, startPage, endPage, durationMinutes: details?.durationMinutes??0, readAt: details?.readAt??civilToday() },
        key: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + '-' + Math.random().toString(36).slice(2),
      };
    }
    this.busy = true;
    try {
      await send(this.pending.payload, this.pending.key);
      return true;
    } finally {
      this.busy = false;
    }
  }
}
