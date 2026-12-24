export type RecoveryEvent = { event: 'react_render_failure'; count: number; lastHour: number };
export const RECOVERY_EVENT_KEY = 'lethe:diagnostics:render:v1';
// Only a coarse timestamp and aggregate count. No exception, stack, user, route or token.
export function nextRecoveryEvent(raw: string | null, now = Date.now()): RecoveryEvent {
  let count = 0;
  try {
    const value = JSON.parse(raw ?? 'null');
    if (value?.event === 'react_render_failure' && Number.isSafeInteger(value.count) && value.count >= 0) count = value.count;
  } catch { /* discard invalid diagnostics, not user data */ }
  return { event: 'react_render_failure', count: Math.min(1000000, count + 1), lastHour: Math.floor(now / 3600000) };
}
