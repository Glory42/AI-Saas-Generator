const normalizeOrigin = (origin: string): string => origin.trim().replace(/\/+$/, "").toLowerCase();

export const parseTrustedOrigins = (corsOrigin: string): ReadonlySet<string> =>
  new Set(corsOrigin.split(",").map(normalizeOrigin).filter((origin) => origin.length > 0));

export const isTrustedOrigin = (origin: string, trustedOrigins: ReadonlySet<string>): boolean =>
  trustedOrigins.has(normalizeOrigin(origin));
