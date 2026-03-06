"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Send, Trash2, AlertCircle, Sparkles, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

interface DiaryEntry {
    id: string;
    content: string;
    ai_response: string;
    created_at: string;
}

export default function DiaryPage() {
    const [entries, setEntries] = useState<DiaryEntry[]>([]);
    const [newContent, setNewContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const init = async () => {
            try {
                // Ensure anonymous session exists
                const { data: session } = await authClient.getSession();
                if (!session) {
                    const res = await authClient.signIn.anonymous();
                    if (!res.data) {
                        throw new Error("Failed to initialize anonymous session");
                    }
                }
                // Fetch data after session is confirmed
                await fetchEntries();
                await checkConfig();

                // Check for redirected content from memo page
                const params = new URLSearchParams(window.location.search);
                const redirectedContent = params.get("content");
                if (redirectedContent) {
                    setNewContent(redirectedContent);
                    // Clear the query parameter
                    window.history.replaceState({}, "", window.location.pathname);
                    // Trigger analysis
                    await handleSubmit(redirectedContent);
                }
            } catch (error) {
                console.error("Initialization error:", error);
                toast.error("セッションの初期化に失敗しました。");
            } finally {
                setIsLoading(false);
            }
        };
        init();
    }, []);

    // Auto-scroll to bottom
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [entries]);

    const checkConfig = async () => {
        try {
            const res = await fetch("/api/settings");
            const data = await res.json();
            setIsConfigured(data.isConfigured);
        } catch (error) {
            console.error("Config check failed");
        }
    };

    const fetchEntries = async () => {
        try {
            const res = await fetch("/api/diary");
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            // Show newest at bottom (assuming API returns newest first)
            setEntries(data.reverse());
        } catch (error) {
            toast.error("履歴の取得に失敗しました");
        }
    };

    const handleSubmit = async (overrideContent?: string) => {
        const contentToSubmit = overrideContent || newContent;
        if (!contentToSubmit.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/diary", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: contentToSubmit }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to submit");
            }

            const newItem = await res.json();
            setEntries([...entries, newItem]);
            setNewContent("");
            toast.success("分析が完了しました");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("この記録を削除してもよろしいですか？")) return;

        try {
            const res = await fetch(`/api/diary/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Delete failed");
            setEntries(entries.filter(e => e.id !== id));
            toast.success("削除しました");
        } catch (error) {
            toast.error("削除に失敗しました");
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto flex flex-col min-h-[calc(100vh-14rem)] relative">
            {/* Header Area */}
            <div className="mb-4 space-y-2 px-4 sm:px-0">
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent">
                    AIチャット分析
                </h1>
                <p className="text-muted-foreground text-sm">
                    あなたの事実・行動・選択を分析し、より深い気づきを提供します。
                </p>
                {isConfigured === false && (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-center gap-3 text-amber-500 text-sm animate-pulse mt-4">
                        <AlertCircle className="h-4 w-4" />
                        <p>
                            Gemini APIキーが設定されていません。
                            <Link href="/settings" className="underline font-bold ml-1 hover:text-amber-400">
                                設定ページ
                            </Link>
                            から設定してください。
                        </p>
                    </div>
                )}
            </div>

            {/* Chat History Area */}
            <div className="flex-1 space-y-8 pb-48 pt-4 px-4 sm:px-0">
                {entries.length === 0 ? (
                    <div className="text-center py-20 bg-muted/20 border-2 border-dashed border-border rounded-3xl">
                        <p className="text-muted-foreground">
                            まだ分析履歴がありません。<br />
                            今日のできごとを聞かせてください。
                        </p>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {entries.map((entry) => (
                            <div key={entry.id} className="space-y-4 group">
                                {/* User Message */}
                                <div className="flex justify-end pr-4 sm:pr-8">
                                    <div className="max-w-[85%] bg-primary text-primary-foreground p-4 rounded-3xl rounded-tr-none shadow-md">
                                        <p className="whitespace-pre-wrap leading-relaxed">{entry.content}</p>
                                        <p className="text-[10px] opacity-70 mt-2 text-right">
                                            {new Date(entry.created_at).toLocaleTimeString("ja-JP", { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>

                                {/* AI Message */}
                                <div className="flex justify-start">
                                    <div className="max-w-[95%] bg-card border border-border/50 backdrop-blur-sm p-6 rounded-3xl rounded-tl-none shadow-xl relative group">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center">
                                                <Sparkles className="h-4 w-4 text-primary-foreground" />
                                            </div>
                                            <span className="text-xs font-bold text-primary tracking-wider uppercase">ANALYTICAL ADVISOR</span>
                                        </div>
                                        <p className="text-foreground leading-relaxed font-medium">
                                            {entry.ai_response}
                                        </p>
                                        <button
                                            onClick={() => handleDelete(entry.id)}
                                            className="absolute top-4 right-4 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div ref={bottomRef} />
                    </div>
                )}
            </div>

            {/* Sticky Bottom Input Area */}
            <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border p-4 z-40">
                <div className="max-w-4xl mx-auto relative">
                    <Card className="bg-card border-border shadow-2xl overflow-hidden ring-1 ring-primary/20">
                        <CardContent className="p-0">
                            <div className="relative">
                                <Textarea
                                    placeholder="今日起きたことや、感じていることを聞かせてください..."
                                    className="min-h-[80px] max-h-[200px] bg-transparent border-0 focus-visible:ring-0 text-md p-4 pr-16 resize-none placeholder:text-muted-foreground/50"
                                    value={newContent}
                                    onChange={(e) => {
                                        setNewContent(e.target.value);
                                        // Auto-expand textarea
                                        e.target.style.height = 'auto';
                                        e.target.style.height = `${e.target.scrollHeight}px`;
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                            handleSubmit();
                                        }
                                    }}
                                />
                                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                                    <Button
                                        size="icon"
                                        onClick={() => handleSubmit()}
                                        disabled={isSubmitting || !newContent.trim() || isConfigured === false}
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 w-10 rounded-full transition-all shadow-lg active:scale-95"
                                    >
                                        {isSubmitting ? (
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        ) : (
                                            <Send className="h-5 w-5" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                            <div className="px-4 py-2 bg-muted/30 flex justify-between items-center border-t border-border/50">
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold flex items-center gap-1">
                                    <Sparkles className="h-3 w-3" />
                                    AI-Powered Analysis Active
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                    Cmd + Enter で送信
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
