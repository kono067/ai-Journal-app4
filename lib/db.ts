import { createClient } from "@libsql/client";

const url = process.env.TURSO_CONNECTION_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

// We allow null url during build time to avoid throwing.
// The app will fail gracefully or when DB is actually used.
export const db = url
    ? createClient({
        url: url,
        authToken: authToken,
    })
    : (null as any);

if (!url && process.env.NODE_ENV === "production") {
    console.warn("TURSO_CONNECTION_URL is not defined. Database features will fail.");
}
