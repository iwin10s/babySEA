// Vitest runs outside Next.js's server/client module-graph split, so the real
// `server-only` package (which throws when imported from a client bundle) would
// otherwise break unit tests for modules that import it as a safety guard.
export {};
