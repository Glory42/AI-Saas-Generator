const DOCS_BASE_URL = (import.meta.env.VITE_DOCS_URL || "http://localhost:4321").replace(/\/+$/, "");

export const docsUrl = (path = "/"): string => `${DOCS_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
