// Workers AI is paid per new question, so each caller gets 30 meaning searches a minute
// (red team, 20 Dec 2026). Repeats come from the edge cache and are not counted.
// Keyed on CF-Connecting-IP, which Cloudflare sets and a caller can't fake. If the binding is
// missing (local runs) or fails, the search still works, as FijiLearn's does.
export async function meaningAllowed(request, env) {
  const limit = env && env.MEANING_LIMIT;
  if (!limit || typeof limit.limit !== 'function') return true;
  try {
    const { success } = await limit.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
    return success !== false;
  } catch { return true; }
}
