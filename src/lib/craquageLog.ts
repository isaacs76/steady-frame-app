const KEY = "kairos_craquage_log";

export function logCraquage() {
  try {
    const raw = localStorage.getItem(KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    list.push(new Date().toISOString());
    localStorage.setItem(KEY, JSON.stringify(list.slice(-50)));
  } catch {
    /* noop */
  }
}

export function craquageCountLast30Days(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return 0;
    const list: string[] = JSON.parse(raw);
    const limit = Date.now() - 30 * 86400000;
    return list.filter((d) => new Date(d).getTime() >= limit).length;
  } catch {
    return 0;
  }
}
