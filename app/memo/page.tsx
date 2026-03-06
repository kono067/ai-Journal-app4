"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Send, Save, Trash2, Sparkles, BookOpen, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface Memo {
    id: string;
    content: string;
    created_at: string;
}

export default function MemoPage() {
    const [memos, setMemos] = useState<Memo[]>([]);
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const init = async () => {
            try {
                const { data: session } = await authClient.getSession();
                if (!session) {
                    await authClient.signIn.anonymous();
                }
                await fetchMemos();
            } catch (err) {
                console.error("Initialization error:", err);
                toast.error("初期化に失敗しました。");
            } finally {
                setIsLoading(false);
            }
        };
        init();
    }, []);

    const fetchMemos = async () => {
        try {
            const res = await fetch("/api/memos");
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setMemos(data);
        } catch (error) {
            toast.error("メモの取得に失敗しました");
        }
    };

    const handleSave = async () => {
        if (!content.trim()) return;
        setIsSaving(true);
        try {
            const res = await fetch("/api/memos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content }),
            });
            if (!res.ok) throw new Error("Save failed");
            const newMemo = await res.json();
            setMemos([newMemo, ...memos]);
            setContent("");
            toast.success("メモを保存しました");
        } catch (error) {
            toast.error("保存に失敗しました");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAnalyze = () => {
        if (!content.trim()) return;
        // Redirect to diary page with content as query param
        const encodedContent = encodeURIComponent(content);
        router.push(`/diary?content=${encodedContent}`);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("このメモを削除しますか？")) return;
        try {
            const res = await fetch(`/api/memos/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Delete failed");
            setMemos(memos.filter(m => m.id !== id));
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
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent">
                    クイックメモ
                </h1>
                <p className="text-muted-foreground text-sm">
                    咄嗟に思いついたことや、後で分析したいことをメモしておきましょう。
                </p>
            </div>

            {/* Input Area */}
            <Card className="bg-card border-border shadow-xl ring-1 ring-primary/10 overflow-hidden">
                <CardContent className="p-0">
                    <Textarea
                        placeholder="今、何を考えていますか？"
                        className="min-h-[120px] bg-transparent border-0 focus-visible:ring-0 text-md p-6 resize-none placeholder:text-muted-foreground/50"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                    <div className="px-6 py-4 bg-muted/30 flex flex-wrap gap-3 justify-end border-t border-border/50">
                        <Button
                            variant="outline"
                            onClick={handleSave}
                            disabled={isSaving || !content.trim()}
                            className="border-primary/20 hover:bg-primary/10 text-foreground font-bold rounded-xl flex items-center gap-2"
                        >
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                            保存する
                        </Button>
                        <Button
                            onClick={handleAnalyze}
                            disabled={isSaving || !content.trim()}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                        >
                            <Sparkles className="h-4 w-4" />
                            AI分析を開始
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Memo List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {memos.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-muted/10 border-2 border-dashed border-border rounded-3xl">
                        <BookOpen className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                        <p className="text-muted-foreground">まだメモがありません。</p>
                    </div>
                ) : (
                    memos.map((memo) => (
                        <Card key={memo.id} className="bg-card border-border/50 shadow-md hover:shadow-lg transition-all group rounded-2xl overflow-hidden flex flex-col">
                            <CardContent className="p-6 flex-1">
                                <p className="whitespace-pre-wrap leading-relaxed text-foreground text-sm">
                                    {memo.content}
                                </p>
                            </CardContent>
                            <div className="px-6 py-3 bg-muted/20 border-t border-border/30 flex justify-between items-center text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {new Date(memo.created_at).toLocaleString("ja-JP")}
                                </span>
                                <button
                                    onClick={() => handleDelete(memo.id)}
                                    className="text-muted-foreground hover:text-destructive transition-colors"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
