import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";

import { headers } from "next/headers";

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized. Please enable cookies." }, { status: 401 });
    }

    const { apiKey } = await req.json();

    if (!apiKey || typeof apiKey !== "string") {
        return NextResponse.json({ error: "Invalid API Key" }, { status: 400 });
    }

    const encryptionSecret = process.env.ENCRYPTION_KEY;
    if (!encryptionSecret) {
        return NextResponse.json({ error: "Server encryption error" }, { status: 500 });
    }

    try {
        const encryptedKey = encrypt(apiKey, encryptionSecret);

        // Using UPSERT style or simple check and insert/update
        // Table user_settings: user_id (primary), gemini_api_key
        await db.execute({
            sql: `INSERT INTO user_settings (user_id, gemini_api_key) 
            VALUES (?, ?)
            ON CONFLICT (user_id) DO UPDATE SET gemini_api_key = EXCLUDED.gemini_api_key`,
            args: [session.user.id, encryptedKey],
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("API Key Save Error:", error);
        return NextResponse.json({ error: "Failed to save API key" }, { status: 500 });
    }
}
