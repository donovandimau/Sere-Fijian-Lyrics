// Workers AI is paid per new question, so each caller gets 30 meaning searches a minute
// (red team, 20 Dec 2026). Repeats come from the edge cache and are not counted.
// MEANING_LIMIT is a rough first check; STRICT_LIMIT keeps the exact count (strict-limit.mjs).
// If either is missing (local runs) or fails, the search still works, as FijiLearn's does.
import { callerKey, strictTake } from './strict-limit.mjs';

export async function meaningAllowed(request, env) {
  const who = callerKey(request);
  try {
    if (env?.MEANING_LIMIT && (await env.MEANING_LIMIT.limit({ key: who })).success === false) return false;
  } catch { /* the strict count below still applies */ }
  try {
    if (env?.STRICT_LIMIT) return await strictTake(env.STRICT_LIMIT, 'meaning:' + who, 30);
  } catch { /* search stays up without the counter */ }
  return true;
}
