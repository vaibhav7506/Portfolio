const store = new Map<string, { count: number; resetAt: number }>()

export function checkRateLimit(ip: string, limit = 8, windowMs = 60_000) {
  const now = Date.now()
  const entry = store.get(ip)

  if (!entry || now > entry.resetAt) {
    if (store.size > 500) {
      for (const [key, val] of store) {
        if (now > val.resetAt) store.delete(key);
      }
      if (store.size > 500) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) store.delete(oldestKey);
      }
    }
    if (store.size > 500) {
      for (const [key, val] of store) {
        if (now > val.resetAt) store.delete(key)
      }
      if (store.size > 500) {
        const oldestKey = store.keys().next().value
        if (oldestKey) store.delete(oldestKey)
      }
    }
    store.set(ip, { count: 1, resetAt: now + windowMs })
    return { ok: true, resetIn: Math.ceil(windowMs / 1000) }
  }

  if (entry.count >= limit) {
    return { ok: false, resetIn: Math.ceil((entry.resetAt - now) / 1000) }
  }

  entry.count++
  return { ok: true, resetIn: Math.ceil((entry.resetAt - now) / 1000) }
}
