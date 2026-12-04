/**
 * Normalizes PostgreSQL connection URLs for Supabase PgBouncer Transaction Pooler (:6543).
 * Ensures `?pgbouncer=true&connection_limit=1` are set without parsing credentials through `new URL()`,
 * which would break when passwords contain unencoded special characters such as `@`.
 */
export function normalizeDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl || !rawUrl.trim()) {
    return undefined;
  }

  const trimmed = rawUrl.trim();
  const lastAt = trimmed.lastIndexOf('@');
  const prefix = lastAt >= 0 ? trimmed.slice(0, lastAt + 1) : '';
  const hostAndRest = lastAt >= 0 ? trimmed.slice(lastAt + 1) : trimmed;

  if (!/:6543(\/|\?|#|$)/.test(hostAndRest)) {
    return trimmed;
  }

  const hashIndex = hostAndRest.indexOf('#');
  const withoutHash = hashIndex >= 0 ? hostAndRest.slice(0, hashIndex) : hostAndRest;
  const hashPart = hashIndex >= 0 ? hostAndRest.slice(hashIndex) : '';

  const queryIndex = withoutHash.indexOf('?');
  const basePart = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const queryPart = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : '';

  const params = new URLSearchParams(queryPart);
  if (!params.has('pgbouncer')) {
    params.set('pgbouncer', 'true');
  }
  if (!params.has('connection_limit')) {
    params.set('connection_limit', '1');
  }

  return `${prefix}${basePart}?${params.toString()}${hashPart}`;
}
