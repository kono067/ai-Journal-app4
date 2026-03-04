import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

import { headers } from "next/headers";

export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized. Please enable cookies." }, { status: 401 });
    }

    try {
        const userSettings = await db.execute({
            sql: "SELECT gemini_api_key, theme FROM user_settings WHERE user_id = ?",
            args: [session.user.id],
        });

        const isConfigured = userSettings.rows.length > 0 && !!userSettings.rows[0].gemini_api_key;
        const theme = userSettings.rows.length > 0 ? (userSettings.rows[0].theme as string) : "midnight";

        return NextResponse.json({
            isConfigured,
            theme: theme || "midnight",
        });
    } catch (error) {
        console.error("Settings Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { theme } = await req.json();
    const validThemes = ["midnight", "nature", "rose", "milk", "sakura"];

    if (!theme || !validThemes.includes(theme)) {
        return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
    }

    try {
        await db.execute({
            sql: `INSERT INTO user_settings (user_id, theme) 
            VALUES (?, ?)
            ON CONFLICT (user_id) DO UPDATE SET theme = EXCLUDED.theme`,
            args: [session.user.id, theme],
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Theme Update Error:", error);
        return NextResponse.json({ error: "Failed to update theme" }, { status: 500 });
    }
}
