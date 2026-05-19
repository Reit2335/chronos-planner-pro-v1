/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Sparkles, Loader2, Send } from "lucide-react";
import { parseQuickEntry } from "../lib/gemini";
import { toast } from "sonner";
import { TaskCategory } from "../types";

interface QuickAddProps {
  onAdd: (task: { title: string; startTime: string; duration: number; category: TaskCategory; description?: string; date?: string }) => void;
}

export function QuickAdd({ onAdd }: QuickAddProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      const parsed = await parseQuickEntry(input);
      if (parsed && parsed.title && parsed.startTime) {
        onAdd({
          title: parsed.title,
          startTime: parsed.startTime,
          duration: parsed.duration || 30,
          category: parsed.category || TaskCategory.OTHER,
          description: parsed.description,
          date: parsed.date,
        });
        setInput("");
        toast.success("AIでタスクを追加しました");
      } else {
        toast.error("理解できませんでした。'17時にジムで1時間'のように入力してください。");
      }
    } catch (error) {
      toast.error("AIサービスエラー");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleQuickAdd} className="relative w-full">
      <div className="relative flex items-center gap-2 group">
        <div className="absolute left-3 text-zinc-400 dark:text-zinc-500 group-focus-within:text-indigo-500 transition-colors">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
        </div>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例: '14時に45分の面接' や '19時にディナー'"
          className="pl-10 pr-12 h-14 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 rounded-2xl focus-visible:ring-indigo-500/50 shadow-sm text-base md:text-lg"
          disabled={loading}
        />
        <Button 
          type="submit" 
          size="icon" 
          className="absolute right-2 w-10 h-10 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-all opacity-0 group-focus-within:opacity-100"
          disabled={!input.trim() || loading}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
      <p className="mt-2 text-[11px] text-center text-zinc-400 dark:text-zinc-500">
        AIが時間、所要時間、カテゴリを自動的に検出します
      </p>
    </form>
  );
}
