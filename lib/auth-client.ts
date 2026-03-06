import { createAuthClient } from "better-auth/react";
import { anonymousClient } from "better-auth/client/plugins";

const getBaseURL = () => {
    if (process.env.NEXT_PUBLIC_BETTER_AUTH_URL) {
        return process.env.NEXT_PUBLIC_BETTER_AUTH_URL;
    }
    if (typeof window !== "undefined") {
        return window.location.origin;
    }
    return "http://localhost:3000";
};

export const authClient = createAuthClient({
    baseURL: getBaseURL(),
    plugins: [
        anonymousClient()
    ]
});
