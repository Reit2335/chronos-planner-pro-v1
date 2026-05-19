/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Task, CATEGORY_STYLES } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { format, parseISO, differenceInMinutes } from "date-fns";
import { Trash2, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "./ui/button";
import { GoogleCalendarEvent } from "../services/googleCalendar";

const HOUR_HEIGHT = 100; // Increased for Sleek look

interface TimelineProps {
  tasks: Task[];
  calendarEvents?: GoogleCalendarEvent[];
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  selectedDate: string;
}

export function Timeline({ tasks, calendarEvents = [], onDelete, onToggle, onEdit, selectedDate }: TimelineProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const isToday = useMemo(() => {
    return selectedDate === format(new Date(), "yyyy-MM-dd");
  }, [selectedDate]);

  const taskPositions = useMemo(() => {
    return tasks.map((task) => {
      const [hours, minutes] = task.startTime.split(":").map(Number);
      const top = (hours + minutes / 60) * HOUR_HEIGHT;
      const height = (task.duration / 60) * HOUR_HEIGHT;
      return { ...task, top, height, type: 'task' as const };
    });
  }, [tasks]);

  const calendarPositions = useMemo(() => {
    return calendarEvents
      .filter(event => event.start.dateTime) // Only time-based events for timeline
      .map(event => {
        const start = parseISO(event.start.dateTime!);
        const end = parseISO(event.end.dateTime!);
        const top = (start.getHours() + start.getMinutes() / 60) * HOUR_HEIGHT;
        const duration = differenceInMinutes(end, start);
        const height = (duration / 60) * HOUR_HEIGHT;
        return {
          id: event.id,
          title: event.summary,
          startTime: format(start, "HH:mm"),
          duration,
          top,
          height,
          type: 'calendar' as const,
          description: event.description
        };
      });
  }, [calendarEvents]);

  const allItems = useMemo(() => {
    return [...taskPositions, ...calendarPositions].sort((a, b) => a.top - b.top);
  }, [taskPositions, calendarPositions]);

  const currentTimeTop = useMemo(() => {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    return (h + m / 60) * HOUR_HEIGHT;
  }, []);

  return (
    <div className="relative w-full bg-white dark:bg-zinc-950 rounded-[32px] shadow-sm border border-slate-200 dark:border-zinc-800 overflow-hidden">
      <div className="h-[700px] overflow-y-auto relative scroll-smooth timeline-scroll-container">
        {/* Hour Grid Labels */}
        {hours.map((hour) => (
          <div
            key={hour}
            style={{ height: HOUR_HEIGHT }}
            className="border-b border-slate-100 dark:border-zinc-900 flex px-2 sm:px-6"
          >
            <div className="w-12 sm:w-16 pt-6 text-[10px] sm:text-sm font-semibold text-slate-400 dark:text-zinc-600">
              {format(new Date().setHours(hour, 0), "HH:00")}
            </div>
          </div>
        ))}

        {/* Current Time Indicator */}
        {isToday && (
          <div 
            className="absolute left-[56px] sm:left-[88px] right-0 z-20 pointer-events-none flex items-center"
            style={{ top: currentTimeTop }}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-rose-100 dark:ring-rose-900/30 -ml-1.25" />
            <div className="h-[2px] flex-1 bg-rose-500" />
          </div>
        )}

        {/* Items Container */}
        <div className="absolute top-0 left-12 sm:left-20 right-2 sm:right-6 h-full pointer-events-none pb-20">
          <AnimatePresence>
            {allItems.map((item) => {
              if (item.type === 'task') {
                const style = CATEGORY_STYLES[item.category];
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`absolute left-1 sm:left-4 right-0 pointer-events-auto rounded-[24px] border-l-[6px] p-4 sm:p-5 flex flex-col group cursor-pointer transition-all hover:shadow-lg active:scale-[0.99] ${
                      style.bg
                    } ${style.border} ${item.completed ? 'opacity-60 saturate-50 shadow-none' : 'shadow-md shadow-slate-200/50 dark:shadow-none'}`}
                    style={{
                      top: item.top + 12,
                      height: Math.max(item.height - 24, 80),
                      zIndex: 10
                    }}
                    onClick={() => onEdit(item as Task)}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <h4 className={`font-bold text-sm sm:text-base leading-tight ${style.text} ${item.completed ? 'line-through' : ''}`}>
                        {item.title}
                      </h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/5 dark:hover:bg-white/5"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(item.id);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-slate-400" />
                      </Button>
                    </div>
                    
                    <div className="mt-auto flex items-center justify-between">
                      <p className={`text-xs font-semibold opacity-70 ${style.text}`}>
                        {item.startTime} • {item.duration}m
                      </p>
                      <div className="flex items-center gap-2">
                         <Button
                          variant="ghost"
                          size="sm"
                          className={`h-7 px-2 text-[10px] uppercase tracking-wider font-bold rounded-md ${item.completed ? 'bg-green-500/20 text-green-600' : 'bg-white/50 dark:bg-black/20'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggle(item.id);
                          }}
                        >
                          {item.completed ? '完了' : '完了にする'}
                        </Button>
                      </div>
                    </div>

                    {item.description && item.height > 100 && (
                      <p className={`text-xs mt-2 opacity-60 line-clamp-2 ${style.text}`}>
                        {item.description}
                      </p>
                    )}
                  </motion.div>
                );
              } else {
                // Calendar event
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="absolute left-1 sm:left-4 right-0 pointer-events-auto rounded-[20px] border border-indigo-200/50 dark:border-indigo-800/50 bg-indigo-50/40 dark:bg-indigo-900/5 p-3 sm:p-4 flex flex-col group transition-all"
                    style={{
                      top: item.top + 12,
                      height: Math.max(item.height - 24, 40),
                      zIndex: 5
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <CalendarIcon className="w-3 h-3 text-indigo-400/80" />
                      <h4 className="font-bold text-xs sm:text-sm leading-tight text-indigo-900/60 dark:text-indigo-100/60 truncate">
                        {item.title}
                      </h4>
                    </div>
                    {item.height > 60 && (
                      <p className="text-[10px] font-bold text-indigo-300 mt-auto">
                        {item.startTime} (Calendar)
                      </p>
                    )}
                  </motion.div>
                );
              }
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
