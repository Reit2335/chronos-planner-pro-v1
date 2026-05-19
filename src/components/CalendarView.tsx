/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ja } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Task, CATEGORY_STYLES } from "../types";

interface CalendarViewProps {
  tasks: Task[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export function CalendarView({ tasks, selectedDate, onDateSelect }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getTasksForDay = (day: Date) => {
    const dayStr = format(day, "yyyy-MM-dd");
    return tasks.filter(t => t.date === dayStr);
  };

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const weekDays = ["日", "月", "火", "水", "木", "金", "土"];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden rounded-3xl">
        <header className="p-6 md:p-8 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl text-indigo-600">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-50">
                {format(currentMonth, "yyyy年 MMMM", { locale: ja })}
              </h2>
              <p className="text-sm text-slate-500 font-medium">表示月を切り替えて予定を確認</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <div className="p-4 md:p-8">
          <div className="grid grid-cols-7 gap-1 mb-4">
            {weekDays.map(day => (
              <div key={day} className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {days.map((day, idx) => {
              const dayTasks = getTasksForDay(day);
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              const isCurrentMonth = isSameMonth(day, monthStart);

              return (
                <button
                  key={idx}
                  onClick={() => onDateSelect(day)}
                  className={`
                    min-h-[80px] sm:min-h-[120px] p-2 sm:p-4 rounded-2xl flex flex-col items-start transition-all relative overflow-hidden group
                    ${!isCurrentMonth ? 'opacity-20 pointer-events-none' : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50'}
                    ${isSelected ? 'bg-indigo-50 dark:bg-indigo-950/40 border-2 border-indigo-200 dark:border-indigo-800/50' : 'bg-white dark:bg-transparent border border-slate-100 dark:border-zinc-800/50'}
                  `}
                >
                  <span className={`text-sm sm:text-base font-bold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-400'}`}>
                    {format(day, "d")}
                  </span>
                  
                  <div className="mt-2 w-full space-y-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div 
                        key={task.id} 
                        className={`text-[8px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded truncate ${CATEGORY_STYLES[task.category].bg} ${CATEGORY_STYLES[task.category].text}`}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-[8px] sm:text-[10px] text-slate-400 font-bold ml-1">
                        + {dayTasks.length - 3} つ
                      </div>
                    )}
                  </div>

                  {isToday && (
                    <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
