import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

import { headers } from "next/headers";

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const userId = session.user.id;

        // 1. Delete all diary entries
        await db.execute({
            sql: "DELETE FROM diary_entries WHERE user_id = ?",
            args: [userId],
        });

        // 2. Delete user settings (API key)
        await db.execute({
            sql: "DELETE FROM user_settings WHERE user_id = ?",
            args: [userId],
        });

        // 3. Delete the session/user from Better Auth tables
        // In Better Auth, deleting a user usually deletes their sessions too if cascade is set,
        // but let's just delete the user record to be sure.
        await db.execute({
            sql: "DELETE FROM user WHERE id = ?",
            args: [userId],
        });

        return NextResponse.json({ success: true, message: "All data deleted successfully." });
    } catch (error) {
        console.error("Data Deletion Error:", error);
        return NextResponse.json({ error: "Failed to delete data" }, { status: 500 });
    }
}
