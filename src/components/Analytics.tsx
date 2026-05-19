/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Task, CATEGORY_STYLES, CATEGORY_LABELS } from "../types";
import { Card } from "./ui/card";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from "recharts";
import { CheckCircle2, Circle, Clock, Flame } from "lucide-react";

interface AnalyticsProps {
  tasks: Task[];
}

export function Analytics({ tasks }: AnalyticsProps) {
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(task => {
      const label = CATEGORY_LABELS[task.category];
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const completionData = useMemo(() => {
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;
    return [
      { name: "完了", value: completed, color: "#10b981" },
      { name: "未完了", value: pending, color: "#94a3b8" }
    ];
  }, [tasks]);

  const COLORS = ["#6366f1", "#10b981", "#06b6d4", "#f43f5e", "#64748b"];

  const stats = useMemo(() => {
    const totalHours = tasks.reduce((acc, t) => acc + t.duration, 0) / 60;
    const completedHours = tasks.filter(t => t.completed).reduce((acc, t) => acc + t.duration, 0) / 60;
    const completionRate = tasks.length > 0 ? (tasks.filter(t => t.completed).length / tasks.length) * 100 : 0;
    
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      totalHours: totalHours.toFixed(1),
      completedHours: completedHours.toFixed(1),
      rate: Math.round(completionRate)
    };
  }, [tasks]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl text-indigo-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">完了率</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">{stats.rate}%</h3>
            </div>
          </div>
        </Card>
        
        <Card className="p-6 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl text-emerald-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">累積時間</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">{stats.totalHours}h</h3>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-100 dark:bg-rose-900/30 rounded-2xl text-rose-600">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">総タスク数</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">{stats.total}</h3>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl text-cyan-600">
               <Circle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">完了数</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-zinc-50">{stats.completed}</h3>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm">
          <h3 className="text-lg font-bold mb-8 text-slate-800 dark:text-zinc-50">カテゴリ別分布</h3>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                  }} 
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-8 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm">
          <h3 className="text-lg font-bold mb-8 text-slate-800 dark:text-zinc-50">完了ステータス</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                   contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                  }} 
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {completionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
