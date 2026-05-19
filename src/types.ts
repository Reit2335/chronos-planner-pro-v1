/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum TaskCategory {
  WORK = "WORK",
  PERSONAL = "PERSONAL",
  HEALTH = "HEALTH",
  URGENT = "URGENT",
  OTHER = "OTHER",
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  startTime: string; // ISO string or relative time? Let's use minutes from 00:00 for calculation, but store as strings.
  duration: number; // in minutes
  category: TaskCategory;
  completed: boolean;
  date: string; // ISO yyyy-MM-dd
}

export const CATEGORY_STYLES: Record<TaskCategory, { bg: string, border: string, text: string, dot: string }> = {
  [TaskCategory.WORK]: { 
    bg: "bg-indigo-50 dark:bg-indigo-950/30", 
    border: "border-indigo-500", 
    text: "text-indigo-900 dark:text-indigo-100",
    dot: "bg-indigo-500"
  },
  [TaskCategory.PERSONAL]: { 
    bg: "bg-emerald-50 dark:bg-emerald-950/30", 
    border: "border-emerald-500", 
    text: "text-emerald-900 dark:text-emerald-100",
    dot: "bg-emerald-500"
  },
  [TaskCategory.HEALTH]: { 
    bg: "bg-cyan-50 dark:bg-cyan-950/30", 
    border: "border-cyan-500", 
    text: "text-cyan-900 dark:text-cyan-100",
    dot: "bg-cyan-500"
  },
  [TaskCategory.URGENT]: { 
    bg: "bg-rose-50 dark:bg-rose-950/30", 
    border: "border-rose-500", 
    text: "text-rose-900 dark:text-rose-100",
    dot: "bg-rose-500"
  },
  [TaskCategory.OTHER]: { 
    bg: "bg-slate-50 dark:bg-slate-900/30", 
    border: "border-slate-300", 
    text: "text-slate-900 dark:text-slate-100",
    dot: "bg-slate-500"
  },
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  [TaskCategory.WORK]: "仕事",
  [TaskCategory.PERSONAL]: "個人",
  [TaskCategory.HEALTH]: "健康",
  [TaskCategory.URGENT]: "緊急",
  [TaskCategory.OTHER]: "その他",
};
