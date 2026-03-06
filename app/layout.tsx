import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Link from "next/link";
import { LogOut, User, Settings, Book, FileText } from "lucide-react";

import { db } from "@/lib/db";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Diary - Reflect & Analyze",
  description: "An analytical AI diary to help you understand yourself better.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  let theme = "midnight";
  if (session) {
    const userSettings = await db.execute({
      sql: "SELECT theme FROM user_settings WHERE user_id = ?",
      args: [session.user.id],
    });
    if (userSettings.rows.length > 0) {
      theme = (userSettings.rows[0].theme as string) || "midnight";
    }
  }

  return (
    <html lang="ja" className={theme}>
      <body className={`${inter.className} bg-background text-foreground antialiased`}>
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
              <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
                <span className="bg-primary text-primary-foreground p-1 px-2 rounded">AI</span>
                <span className="text-foreground">Diary</span>
              </Link>

              <nav className="flex items-center gap-6">
                <Link href="/diary" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <Book className="h-4 w-4" />
                  <span>日記</span>
                </Link>
                <Link href="/memo" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <FileText className="h-4 w-4" />
                  <span>メモ</span>
                </Link>
                <Link href="/settings" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  <Settings className="h-4 w-4" />
                  <span>設定</span>
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex-1 container mx-auto px-4 py-8">
            {children}
          </main>

          <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
            © 2026 AI Diary App. Built for self-reflection.
          </footer>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
