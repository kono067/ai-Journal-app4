import { betterAuth } from "better-auth";
import { anonymous } from "better-auth/plugins";
import { LibsqlDialect } from "@libsql/kysely-libsql";
import { db } from "./db";

export const auth = betterAuth({
    database: {
        dialect: new LibsqlDialect({
            client: db,
        }),
        type: "sqlite",
    },
    plugins: [
        anonymous()
    ],
});
