import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { decrypt } from "@/lib/crypto";
import { getModel } from "@/lib/gemini";
import { v4 as uuidv4 } from "uuid";
import { updateUserProfile } from "@/lib/profiler";

import { headers } from "next/headers";

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized. Please enable cookies." }, { status: 401 });
    }

    const { content } = await req.json();

    if (!content || typeof content !== "string") {
        return NextResponse.json({ error: "Invalid content" }, { status: 400 });
    }

    // 1. Get user's encrypted API key
    const userSettings = await db.execute({
        sql: "SELECT gemini_api_key FROM user_settings WHERE user_id = ?",
        args: [session.user.id],
    });

    if (userSettings.rows.length === 0 || !userSettings.rows[0].gemini_api_key) {
        return NextResponse.json({ error: "Gemini API key not configured" }, { status: 400 });
    }

    const encryptedKey = userSettings.rows[0].gemini_api_key as string;
    const encryptionSecret = process.env.ENCRYPTION_KEY;

    if (!encryptionSecret) {
        return NextResponse.json({ error: "Server encryption error" }, { status: 500 });
    }

    try {
        // 2. Decrypt API key
        const userApiKey = decrypt(encryptedKey, encryptionSecret);

        // 2b. Fetch user insights from profile
        const userProfile = await db.execute({
            sql: "SELECT insights FROM user_profiles WHERE user_id = ?",
            args: [session.user.id],
        });
        const insights = userProfile.rows.length > 0 ? (userProfile.rows[0].insights as string) : undefined;

        // 2c. Initialize model with insights
        const userModel = getModel(userApiKey, insights);

        if (!userModel) {
            return NextResponse.json({ error: "Failed to initialize AI model. Check your API key." }, { status: 500 });
        }

        // 3. Generate AI Response
        const result = await userModel.generateContent(content);
        const aiResponse = result.response.text();

        // 4. Save to DB
        const id = uuidv4();
        const now = new Date().toISOString();

        await db.execute({
            sql: "INSERT INTO diary_entries (id, user_id, content, ai_response, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
            args: [id, session.user.id, content, aiResponse, now, now],
        });

        // 5. Trigger profile update (async - don't await for faster response)
        updateUserProfile(session.user.id, userApiKey).catch(err => console.error("Async Profiler Error:", err));

        return NextResponse.json({
            id,
            content,
            ai_response: aiResponse,
            created_at: now,
        });
    } catch (error: any) {
        console.error("AI Generation Error:", error);

        // Handle specific Gemini API errors
        if (error.status === 429) {
            return NextResponse.json({
                error: "Gemini APIの利用制限（クォータ）を超えました。しばらく時間を置いてから再度お試しください。"
            }, { status: 429 });
        }

        return NextResponse.json({ error: "AIレスポンスの生成に失敗しました。" }, { status: 500 });
    }
}
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized. Please enable cookies." }, { status: 401 });
    }

    try {
        const entries = await db.execute({
            sql: "SELECT * FROM diary_entries WHERE user_id = ? ORDER BY created_at DESC",
            args: [session.user.id],
        });

        return NextResponse.json(entries.rows);
    } catch (error) {
        console.error("DB Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
    }
}
