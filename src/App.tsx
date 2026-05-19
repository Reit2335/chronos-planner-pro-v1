/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Timeline } from "./components/Timeline";
import { QuickAdd } from "./components/QuickAdd";
import { TaskDialog } from "./components/TaskDialog";
import { Analytics } from "./components/Analytics";
import { CalendarView } from "./components/CalendarView";
import { useTasks } from "./lib/store";
import { Task, CATEGORY_STYLES } from "./types";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { ja } from "date-fns/locale";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  LayoutGrid, 
  ListTodo, 
  Settings, 
  Moon, 
  Sun,
  Layout,
  PieChart,
  User as UserIcon,
  Zap,
  Activity,
  ArrowRight,
  Clock,
  LogOut,
  GripVertical,
  Eye,
  EyeOff
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { ThemeProvider, useTheme } from "next-themes";
import { Separator } from "./components/ui/separator";
import { initAuth, googleSignIn, logout, auth } from "./lib/firebase";
import { fetchGoogleTasks, GoogleTask, patchGoogleTask } from "./services/googleTasks";
import { fetchCalendarEvents, GoogleCalendarEvent } from "./services/googleCalendar";
import { User } from "firebase/auth";
import { startOfDay, endOfDay } from "date-fns";

interface WidgetConfig {
  id: string;
  title: string;
  visible: boolean;
}

function AppContent() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask } = useTasks();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState<User | null>(null);
  const [googleTasks, setGoogleTasks] = useState<GoogleTask[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [widgets, setWidgets] = useState<WidgetConfig[]>([
    { id: "focus", title: "現在の集中", visible: true },
    { id: "stats", title: "今日の概要", visible: true },
    { id: "google-tasks", title: "Google Tasks", visible: true },
    { id: "calendar-preview", title: "カレンダー", visible: true },
    { id: "cta", title: "ヒント", visible: true },
  ]);

  React.useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setUser(user);
        setNeedsAuth(false);
        loadExternalData();
      },
      () => setNeedsAuth(true)
    );
    return () => unsubscribe();
  }, [selectedDate]); // Reload data when date changes

  const loadExternalData = () => {
    loadGoogleTasks();
    loadCalendarEvents();
  };

  const loadGoogleTasks = async () => {
    try {
      const data = await fetchGoogleTasks();
      setGoogleTasks(data);
    } catch (err) {
      console.error("Failed to load Google Tasks:", err);
    }
  };

  const loadCalendarEvents = async () => {
    try {
      const timeMin = startOfDay(selectedDate).toISOString();
      const timeMax = endOfDay(selectedDate).toISOString();
      const data = await fetchCalendarEvents(timeMin, timeMax);
      setCalendarEvents(data);
    } catch (err) {
      console.error("Failed to load calendar events:", err);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        loadExternalData();
      }
    } catch (err) {
      toast.error("Googleサインインに失敗しました");
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setGoogleTasks([]);
    setCalendarEvents([]);
  };

  const toggleWidget = (id: string) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  };

  const selectedDateStr = format(selectedDate, "yyyy-MM-dd");
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => t.date === selectedDateStr);
  }, [tasks, selectedDateStr]);

  const completedCount = filteredTasks.filter((t) => t.completed).length;
  const progress = filteredTasks.length > 0 ? (completedCount / filteredTasks.length) * 100 : 0;

  const handleSave = (data: any) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask({ ...data, date: data.date || selectedDateStr });
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const scrollToNow = () => {
    const timelineContainer = document.querySelector('.timeline-scroll-container');
    if (timelineContainer) {
      const h = new Date().getHours();
      // Scroll to a bit before current hour to give context
      timelineContainer.scrollTo({ top: Math.max(0, (h - 1) * 100), behavior: 'smooth' });
    }
    setActiveTab("dashboard");
  };

  const currentFocus = useMemo(() => {
    const now = new Date();
    const currentTime = format(now, "HH:mm");
    return filteredTasks.find(t => !t.completed && t.startTime <= currentTime) || filteredTasks[0];
  }, [filteredTasks]);

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-zinc-950 font-sans text-slate-800 dark:text-zinc-200 overflow-hidden">
      <Toaster position="top-right" />
      
      {/* Navigation Rail - Desktop */}
      <aside className="hidden lg:flex w-20 bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800 flex-col items-center py-8 space-y-8 z-30 shadow-sm transition-colors">
        <div 
          onClick={scrollToNow}
          className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95 transition-transform cursor-pointer"
        >
          <Zap className="w-6 h-6 text-white" />
        </div>
        
        <nav className="flex-1 flex flex-col space-y-6">
          <button 
            onClick={scrollToNow}
            className={`p-3 rounded-xl transition-all ${activeTab === "dashboard" ? "bg-slate-100 dark:bg-zinc-800 text-indigo-600" : "text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}
          >
            <Layout className="w-6 h-6" />
          </button>
          <button 
            onClick={() => { setActiveTab("analytics"); }}
            className={`p-3 rounded-xl transition-all ${activeTab === "analytics" ? "bg-slate-100 dark:bg-zinc-800 text-indigo-600" : "text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}
          >
            <PieChart className="w-6 h-6" />
          </button>
          <button 
            onClick={() => { setActiveTab("calendar"); }}
            className={`p-3 rounded-xl transition-all ${activeTab === "calendar" ? "bg-slate-100 dark:bg-zinc-800 text-indigo-600" : "text-slate-400 hover:text-indigo-500 hover:bg-slate-50 dark:hover:bg-zinc-800"}`}
          >
             <CalendarIcon className="w-6 h-6" />
          </button>
        </nav>

        <div className="flex flex-col items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl text-slate-400"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
          
          {user ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-zinc-800 border-2 border-white dark:border-zinc-700 shadow-sm flex items-center justify-center overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-400 hover:text-rose-500">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="icon" onClick={handleGoogleSignIn} className="text-slate-400">
              <UserIcon className="w-5 h-5" />
            </Button>
          )}
        </div>
      </aside>

      {/* Main Schedule Dashboard */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 md:p-8 lg:p-12 overflow-y-auto pb-32 lg:pb-12 scroll-smooth">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 md:mb-10 gap-4">
          <div className="flex justify-between items-start w-full md:w-auto">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                {activeTab === 'dashboard' ? format(selectedDate, "yyyy年MM月dd日 (EEEE)", { locale: ja }) : activeTab === 'analytics' ? '分析レポート' : 'カレンダー'}
              </h1>
              <p className="text-slate-500 dark:text-zinc-400 text-sm md:text-base font-medium mt-1">
                {activeTab === 'dashboard' ? `のアクティブなタスク: ${filteredTasks.length - completedCount}件` : activeTab === 'analytics' ? 'これまでの生産性を確認' : '月間の予定を一目で見渡せます'}
              </p>
            </div>
            {/* Mobile Profile/Menu */}
            <div className="lg:hidden flex items-center gap-2">
               <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="rounded-xl text-slate-400"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              {user && (
                <div 
                  onClick={handleLogout}
                  className="w-10 h-10 rounded-full border-2 border-white dark:border-zinc-800 shadow-sm overflow-hidden"
                >
                  <img src={user.photoURL || ''} alt="User" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button 
              variant="outline"
              size="sm"
              onClick={() => setIsCustomizing(!isCustomizing)}
              className={`h-10 md:h-11 rounded-xl font-semibold transition-all ${isCustomizing ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white dark:bg-zinc-900 border-slate-200'}`}
            >
              <Settings className={`w-4 h-4 mr-2 ${isCustomizing ? 'animate-spin-slow' : ''}`} />
              {isCustomizing ? '適用' : 'カスタム'}
            </Button>
             <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab(activeTab === 'calendar' ? 'dashboard' : 'calendar')}
              className="px-4 md:px-5 h-10 md:h-11 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 rounded-xl font-semibold text-slate-600 dark:text-zinc-400 hover:bg-slate-50 transition-all shadow-sm"
            >
              {activeTab === 'calendar' ? 'ダッシュボード' : '月間'}
            </Button>
            <Button 
              size="sm"
              onClick={() => { setEditingTask(null); setIsDialogOpen(true); }}
              className="flex-1 sm:flex-none px-4 md:px-6 h-10 md:h-11 bg-indigo-600 text-white rounded-xl font-semibold shadow-md shadow-indigo-100 dark:shadow-indigo-900/20 hover:bg-indigo-700 transition-all gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">イベント</span>
            </Button>
          </div>
        </header>

        {activeTab === "dashboard" ? (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Timeline View */}
            <section className="lg:col-span-8 flex flex-col space-y-6 order-2 lg:order-1">
              {needsAuth && (
                 <Card className="p-6 bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800 rounded-3xl overflow-hidden relative">
                    <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-100">Google Tasksと連携</h3>
                        <p className="text-sm text-indigo-700/70 dark:text-indigo-300/70">Google To-Doリストを同期して一括管理しましょう</p>
                      </div>
                      <Button onClick={handleGoogleSignIn} className="bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 w-full sm:w-auto">
                        ログイン
                      </Button>
                    </div>
                </Card>
              )}
              <QuickAdd onAdd={handleSave} />
              <Timeline 
                tasks={filteredTasks} 
                calendarEvents={calendarEvents}
                onDelete={deleteTask} 
                onToggle={toggleTask} 
                onEdit={handleEdit}
                selectedDate={selectedDateStr}
              />
            </section>

            {/* Side Widget Panel */}
            <section className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 md:gap-8 order-1 lg:order-2 self-start">
              {isCustomizing && (
                <Card className="md:col-span-2 lg:col-span-1 p-6 bg-slate-100 dark:bg-zinc-800 border-none rounded-3xl animate-in fade-in zoom-in-95">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">ウィジェット設定</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {widgets.map(w => (
                      <button 
                        key={w.id}
                        onClick={() => toggleWidget(w.id)}
                        className="w-full flex items-center justify-between p-3 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-700 active:scale-95 transition-all text-sm font-medium"
                      >
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-slate-300" />
                          <span>{w.title}</span>
                        </div>
                        {w.visible ? <Eye className="w-4 h-4 text-indigo-600" /> : <EyeOff className="w-4 h-4 text-slate-300" />}
                      </button>
                    ))}
                  </div>
                </Card>
              )}

              {/* Widget: Focus Card */}
              {widgets.find(w => w.id === 'focus')?.visible && (
                <Card className="bg-slate-900 dark:bg-zinc-900 rounded-[28px] p-6 sm:p-8 text-white shadow-2xl shadow-slate-200 dark:shadow-none border-none relative overflow-hidden group transition-all hover:scale-[1.01]">
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6 md:mb-10">
                      <Badge variant="outline" className="bg-white/10 text-white border-none py-1 px-3 text-[10px] font-bold uppercase tracking-widest rounded-md">
                        現在の集中
                      </Badge>
                      <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_12px_#34d399]"></div>
                    </div>
                    
                    {currentFocus ? (
                      <>
                        <h3 className="text-xl md:text-2xl font-bold mb-2 group-hover:text-indigo-300 transition-colors line-clamp-2">{currentFocus.title}</h3>
                        <p className="text-slate-400 text-xs md:text-sm mb-6 md:mb-8 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {currentFocus.startTime} 開始
                        </p>
                      </>
                    ) : (
                      <h3 className="text-lg md:text-xl font-bold mb-6 md:mb-8 text-slate-400">アクティブなタスクなし</h3>
                    )}

                    <div className="space-y-3 md:space-y-4">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <span>今日の進捗</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-white/10 h-2.5 md:h-3 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_#6366f1]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                   <div className="absolute top-0 right-0 p-8 transform translate-x-1/4 -translate-y-1/4 rotate-12 opacity-10 group-hover:scale-110 transition-transform">
                    <Zap className="w-24 h-24 md:w-32 md:h-32" />
                  </div>
                </Card>
              )}

              {/* Widget: Summary Stats */}
              {widgets.find(w => w.id === 'stats')?.visible && (
                <Card className="bg-white dark:bg-zinc-900 rounded-[28px] p-6 md:p-8 border border-slate-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
                  <h3 className="font-bold text-base md:text-lg text-slate-800 dark:text-zinc-100 mb-4 md:mb-6 flex items-center gap-2">
                    <Activity className="w-4 h-4 md:w-5 md:h-5 text-indigo-600" />
                    今日の概要
                  </h3>
                  <div className="space-y-4 md:space-y-6">
                    <div className="flex items-center justify-between p-3 md:p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl">
                      <div className="flex items-center space-x-3 md:space-x-4">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                          <Clock className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">予定</p>
                        </div>
                      </div>
                      <span className="text-base md:text-lg font-bold text-slate-900 dark:text-zinc-50">
                        {(filteredTasks.reduce((acc, t) => acc + t.duration, 0) / 60).toFixed(1)}時間
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 md:p-4 bg-slate-50 dark:bg-zinc-800 rounded-2xl">
                      <div className="flex items-center space-x-3 md:space-x-4">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                          <Zap className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">イベント数</p>
                        </div>
                      </div>
                      <span className="text-base md:text-lg font-bold text-slate-900 dark:text-zinc-50">{filteredTasks.length}</span>
                    </div>
                  </div>
                </Card>
              )}

              {/* Widget: Google Calendar Preview */}
              {widgets.find(w => w.id === 'calendar-preview')?.visible && (
                <Card className="bg-white dark:bg-zinc-900 rounded-[28px] p-8 border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <CalendarIcon className="w-5 h-5 text-indigo-600" />
                       Calendar
                    </div>
                  </h3>
                  
                  {user ? (
                    <div className="space-y-3">
                      {calendarEvents.length > 0 ? (
                        calendarEvents.slice(0, 3).map(event => (
                          <div key={event.id} className="flex gap-3">
                            <div className="w-1 h-8 rounded-full bg-indigo-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-700 dark:text-zinc-300 truncate">{event.summary}</p>
                              <p className="text-[10px] font-medium text-slate-400">
                                {event.start.dateTime ? format(parseISO(event.start.dateTime), "HH:mm") : 'All Day'}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 text-center py-4 italic">予定はありません</p>
                      )}
                      {calendarEvents.length > 3 && (
                        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">+ {calendarEvents.length - 3} MORE</p>
                      )}
                    </div>
                   ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <p className="text-sm text-slate-400 mb-4 italic">連携して予定を表示</p>
                      <Button variant="outline" onClick={handleGoogleSignIn} className="rounded-xl h-9 text-xs">ログイン</Button>
                    </div>
                  )}
                </Card>
              )}

              {/* Widget: Google Tasks */}
              {widgets.find(w => w.id === 'google-tasks')?.visible && (
                <Card className="bg-white dark:bg-zinc-900 rounded-[28px] p-8 border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <ListTodo className="w-5 h-5 text-indigo-600" />
                       Google Tasks
                    </div>
                    {googleTasks.length > 0 && <span className="text-xs font-bold bg-slate-100 dark:bg-zinc-800 px-2 py-1 rounded-full">{googleTasks.filter(t => t.status === 'needsAction').length}</span>}
                  </h3>
                  
                  {user ? (
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {googleTasks.length > 0 ? (
                        googleTasks.map(task => (
                          <div 
                            key={task.id} 
                            onClick={async () => {
                              const newStatus = task.status === 'needsAction' ? 'completed' : 'needsAction';
                              await patchGoogleTask(task.id, { status: newStatus });
                              loadGoogleTasks();
                            }}
                            className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-zinc-800/50 rounded-2xl cursor-pointer group transition-colors"
                          >
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${task.status === 'completed' ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 dark:border-zinc-700 group-hover:border-indigo-400'}`}>
                              {task.status === 'completed' && <Plus className="w-3 h-3 text-white rotate-45" />}
                            </div>
                            <span className={`text-sm font-medium flex-1 truncate ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-zinc-300'}`}>
                              {task.title}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 text-center py-4 italic">タスクはありません</p>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <p className="text-sm text-slate-400 mb-4 italic">連携してタスクを表示</p>
                      <Button variant="outline" onClick={handleGoogleSignIn} className="rounded-xl h-9 text-xs">ログイン</Button>
                    </div>
                  )}
                </Card>
              )}

              {/* Widget: CTA Card (Pro Tip) */}
              {widgets.find(w => w.id === 'cta')?.visible && (
                <div 
                  onClick={() => {
                    toast.info("ヒント: '14時から1時間 ランチ' のように入力すると自動的に時間を設定できます。");
                  }}
                  className="group bg-indigo-600 md:col-span-2 lg:col-span-1 rounded-[28px] p-8 text-white flex flex-col justify-between min-h-[180px] shadow-xl shadow-indigo-100 dark:shadow-none cursor-pointer overflow-hidden relative active:scale-[0.99] transition-all"
                >
                  <div className="relative z-10">
                    <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2 font-mono">PRO TIP</p>
                    <h4 className="text-xl font-bold leading-tight">自然な言葉で予定を追加しましょう。</h4>
                    <p className="text-indigo-100/70 text-sm mt-3 leading-relaxed">
                      "14時から1時間 会議" と入力するだけで、AIが開始時間と所要時間をパースします。
                    </p>
                  </div>
                  <div className="relative z-10 flex items-center gap-2 font-bold text-sm mt-4 group-hover:gap-4 transition-all">
                    使い方を見る <ArrowRight className="w-4 h-4" />
                  </div>
                  
                  <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-white/10 rounded-full blur-2xl transform group-hover:scale-150 transition-transform"></div>
                </div>
              )}
            </section>
          </div>
        ) : activeTab === "analytics" ? (
          <Analytics tasks={tasks} />
        ) : (
          <CalendarView 
            tasks={tasks} 
            selectedDate={selectedDate} 
            onDateSelect={(date) => {
              setSelectedDate(date);
              setActiveTab("dashboard");
            }} 
          />
        )}
      </main>

      <TaskDialog 
        task={editingTask}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSave}
      />

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-around px-4 z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <button 
          onClick={scrollToNow}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === "dashboard" ? "text-indigo-600" : "text-slate-400"}`}
        >
          <Layout className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Dash</span>
        </button>
        <button 
          onClick={() => { setActiveTab("analytics"); }}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === "analytics" ? "text-indigo-600" : "text-slate-400"}`}
        >
          <PieChart className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Stats</span>
        </button>
        <div 
          onClick={() => { setEditingTask(null); setIsDialogOpen(true); }}
          className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 -translate-y-4 border-4 border-slate-50 dark:border-zinc-950 active:scale-90 transition-transform"
        >
          <Plus className="w-7 h-7 text-white" />
        </div>
        <button 
          onClick={() => { setActiveTab("calendar"); }}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === "calendar" ? "text-indigo-600" : "text-slate-400"}`}
        >
          <CalendarIcon className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Plan</span>
        </button>
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="flex flex-col items-center gap-1 text-slate-400"
        >
          {theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
          <span className="text-[10px] font-bold uppercase tracking-widest">Mode</span>
        </button>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    // @ts-ignore - ThemeProvider children type mismatch in React 19
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="w-full h-full">
        <AppContent />
      </div>
    </ThemeProvider>
  );
}

