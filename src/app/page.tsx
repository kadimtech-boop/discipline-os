'use client';

import { useState, useEffect } from 'react';
import {
  Bell,
  TrendingUp,
  CheckCircle2,
  Flame,
  Moon,
  Sun,
  Play,
  Dumbbell,
  X,
  Check,
  Search,
  Calendar,
  Target,
  Circle
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';
import { usePrayerTimes } from '@/hooks/use-prayer-times';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import useSWR from 'swr';
import { createClient } from '@/lib/supabase/client';
import { fetchHabits, fetchTodayHabitLogs, toggleHabitLog, fetchTasks, updateTask, fetchWeeklyDisciplineData, fetchTodayActivitySummary } from '@/lib/supabase/db';
import { PageSkeleton } from '@/components/ui/skeleton';
import { useXP } from '@/hooks/use-xp';
import { AIAssistant } from '@/components/ai-assistant';

const fallbackChartData = [
  { day: 'السبت', score: 0 },
  { day: 'الأحد', score: 0 },
  { day: 'الإثنين', score: 0 },
  { day: 'الثلاثاء', score: 0 },
  { day: 'الأربعاء', score: 0 },
  { day: 'الخميس', score: 0 },
  { day: 'الجمعة', score: 0 },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  sun: Sun, moon: Moon, target: Target, fire: Flame, muscle: Dumbbell, dumbbell: Dumbbell
};

interface Habit {
  id: string;
  title: string;
  category: string;
  icon: string;
}

interface Task {
  id: string;
  title: string;
  priority: string;
  estimated_pomodoros: number;
  completed_pomodoros: number;
  status: string;
}

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const { nextPrayer, timeLeft } = usePrayerTimes();
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch User
  const { data: user } = useSWR('user', async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  });

  // Fetch Data in parallel
  const { data: habits, mutate: mutateHabits } = useSWR('habits', fetchHabits);
  const { data: logsData, mutate: mutateLogs } = useSWR('habit_logs', fetchTodayHabitLogs);
  const { data: tasks, mutate: mutateTasks } = useSWR('tasks', fetchTasks);
  const { data: weeklyData } = useSWR('weekly_discipline', fetchWeeklyDisciplineData);
  const { data: activitySummary } = useSWR('activity_summary', fetchTodayActivitySummary);

  const chartData = weeklyData || fallbackChartData;
  const todayScore = chartData.length > 0 ? chartData[chartData.length - 1]?.score || 0 : 0;
  const yesterdayScore = chartData.length > 1 ? chartData[chartData.length - 2]?.score || 0 : 0;
  const scoreChange = todayScore - yesterdayScore;

  const isLoading = !habits || !logsData || !tasks;
  const completedHabitIds = logsData?.map((l: any) => l.habit_id) || [];
  const pendingTasks = tasks?.filter((t: any) => t.status !== 'completed').slice(0, 4) || [];

  const handleToggleHabit = async (habitId: string) => {
    const isCompleted = completedHabitIds.includes(habitId);
    // Optimistic update
    const newLogs = isCompleted
      ? logsData?.filter((l: any) => l.habit_id !== habitId)
      : [...(logsData || []), { habit_id: habitId }];

    mutateLogs(newLogs, false);
    try {
      await toggleHabitLog(habitId, isCompleted);
      mutateLogs(); // revalidate
    } catch (err) {
      console.error('Failed to toggle habit:', err);
      mutateLogs(); // rollback on error
    }
  };

  const handleToggleTask = async (taskId: string) => {
    const task = tasks?.find(t => t.id === taskId);
    if (!task) return;
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';

    // Optimistic update
    const newTasks = tasks?.map(t => t.id === taskId ? { ...t, status: newStatus } : t);
    mutateTasks(newTasks, false);

    try {
      await updateTask(taskId, { status: newStatus });
      mutateTasks(); // revalidate
    } catch (err) {
      console.error('Failed to toggle task:', err);
      mutateTasks(); // rollback on error
    }
  };

  if (!mounted) return null;

  if (isLoading) {
    return <PageSkeleton />;
  }

  const userName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'مستخدم';
  const userAvatar = user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id || 'default'}`;

  return (
    <div className="flex flex-col min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-8 pb-4 sticky top-0 bg-background/80 backdrop-blur-md z-40">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20">
              <img
                src={userAvatar}
                alt="Avatar"
                className="w-full h-full object-cover bg-muted"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-background rounded-full"></div>
          </div>
          <div>
            <h1 className="text-xl font-bold font-sans text-foreground">مرحباً، {userName}</h1>
            <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE، d MMMM yyyy', { locale: ar })} • يوم رائع للإنجاز</p>
          </div>
        </div>
        <div className="flex gap-2 relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center text-foreground hover:bg-secondary transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {(activitySummary && (activitySummary.habitsCompleted > 0 || activitySummary.prayersCompleted > 0)) && (
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-destructive rounded-full"></span>
            )}
          </button>

          {/* Notification Dropdown — DYNAMIC */}
          <AnimatePresence>
            {showNotif && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute top-12 left-0 w-72 bg-card border border-border/50 rounded-2xl shadow-xl z-50 p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-sm">ملخص اليوم</h3>
                  <button onClick={() => setShowNotif(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
                </div>
                <div className="space-y-3">
                  {nextPrayer && (
                    <div className="flex gap-3 p-2 rounded-xl bg-primary/5 border border-primary/10">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0"><Moon className="w-4 h-4" /></div>
                      <div><p className="text-xs font-bold text-foreground">صلاة {nextPrayer.name} قادمة</p><p className="text-[10px] text-muted-foreground">{timeLeft || 'قريباً'}</p></div>
                    </div>
                  )}
                  {activitySummary && (
                    <>
                      <div className="flex gap-3 p-2 rounded-xl hover:bg-muted/30">
                        <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0"><Check className="w-4 h-4" /></div>
                        <div><p className="text-xs font-bold text-foreground">أنجزت {activitySummary.habitsCompleted} عادات اليوم</p><p className="text-[10px] text-muted-foreground">{activitySummary.prayersCompleted}/5 صلوات</p></div>
                      </div>
                      {activitySummary.tasksCompleted > 0 && (
                        <div className="flex gap-3 p-2 rounded-xl hover:bg-muted/30">
                          <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center flex-shrink-0"><Target className="w-4 h-4" /></div>
                          <div><p className="text-xs font-bold text-foreground">أكملت {activitySummary.tasksCompleted} مهام</p><p className="text-[10px] text-muted-foreground">أداء رائع!</p></div>
                        </div>
                      )}
                      {activitySummary.workoutsCompleted > 0 && (
                        <div className="flex gap-3 p-2 rounded-xl hover:bg-muted/30">
                          <div className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center flex-shrink-0"><Flame className="w-4 h-4" /></div>
                          <div><p className="text-xs font-bold text-foreground">تمرنت اليوم! 💪</p><p className="text-[10px] text-muted-foreground">{activitySummary.workoutsCompleted} تمارين مسجلة</p></div>
                        </div>
                      )}
                    </>
                  )}
                  {!activitySummary && (
                    <p className="text-xs text-muted-foreground text-center py-2">جاري تحميل البيانات...</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="px-6 space-y-8 mt-2">
        {/* XP Level Bar */}
        <XPBar />
        {/* Weekly Progress Chart */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">مؤشر الانضباط</h2>
            <div className={`flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-md ${scoreChange >= 0 ? 'text-primary bg-primary/10' : 'text-destructive bg-destructive/10'}`}>
              <TrendingUp className="w-4 h-4" />
              <span>{scoreChange >= 0 ? '+' : ''}{scoreChange}%</span>
            </div>
          </div>
          <div className="h-40 w-full bg-card rounded-2xl border border-border/50 p-4 shadow-sm overflow-hidden relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6a25f4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6a25f4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  dy={10}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
                  itemStyle={{ color: 'var(--foreground)' }}
                  labelStyle={{ color: 'var(--muted-foreground)', marginBottom: '4px' }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#6a25f4"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* AI Assistant */}
        <AIAssistant />

        {/* Weekly Planner Link */}
        <Link href="/planner">
          <section className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-2xl">📅</div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-foreground">تخطيط الأسبوع</h3>
              <p className="text-xs text-muted-foreground">وزّع مهامك على أيام الأسبوع</p>
            </div>
            <TrendingUp className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </section>
        </Link>

        {/* Next Prayer — CLICKABLE */}
        <Link href="/prayer">
          <section className="block">
            <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-5 text-primary-foreground shadow-lg shadow-primary/20 relative overflow-hidden hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Moon className="w-24 h-24" />
              </div>
              <div className="relative z-10 flex justify-between items-center">
                <div>
                  <p className="text-primary-foreground/80 text-sm font-medium mb-1">الصلاة القادمة</p>
                  <h3 className="text-2xl font-bold">{nextPrayer ? `صلاة ${nextPrayer.name}` : 'جار الحساب...'}</h3>
                </div>
                <div className="text-left">
                  <p className="text-primary-foreground/80 text-sm font-medium mb-1">متبقي</p>
                  <h3 className="text-2xl font-bold font-mono" dir="ltr">{timeLeft || '- --:--:--'}</h3>
                </div>
              </div>
            </div>
          </section>
        </Link>

        {/* Habits Grid — FROM SUPABASE */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">عادات اليوم</h2>
            <Link href="/habits" className="text-sm font-semibold text-primary">عرض الكل</Link>
          </div>

          {habits?.length === 0 ? (
            <div className="bg-card border border-border/50 rounded-2xl p-6 text-center shadow-sm">
              <Flame className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-foreground font-semibold mb-1">لا توجد عادات لليوم</p>
              <p className="text-xs text-muted-foreground mb-4">أضف بعض العادات للبدء بتكوين روتينك</p>
              <Link href="/habits" className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold hover:bg-primary/20 transition-colors">
                إدارة العادات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {habits?.map((habit) => {
                const isCompleted = completedHabitIds.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    onClick={() => handleToggleHabit(habit.id)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-right ${isCompleted
                      ? 'bg-primary border-primary text-primary-foreground shadow-md'
                      : 'bg-card border-border/50 hover:border-primary/50 shadow-sm'
                      }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${isCompleted ? 'bg-white/20' : 'bg-primary/10'
                      }`}>
                      {habit.icon || '🔥'}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm leading-tight">{habit.title}</h3>
                      <p className={`text-[10px] mt-0.5 ${isCompleted ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        {habit.category || 'عام'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Deep Work Tasks — FROM SUPABASE */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">المهام المستحقة</h2>
            <Link href="/tasks" className="text-sm font-semibold text-primary">المزيد</Link>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="bg-card border border-border/50 rounded-2xl p-6 text-center shadow-sm">
              <Check className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-foreground font-semibold mb-1">كل شيء منجز!</p>
              <p className="text-xs text-muted-foreground mb-4">أنت في الطريق الصحيح اليوم</p>
              <Link href="/tasks" className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors">
                إضافة مهمة جديدة
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-4 bg-card p-4 rounded-2xl shadow-sm border border-border/50">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    className="flex-shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                      </div>
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground/30 hover:text-primary transition-colors" />
                    )}
                  </button>
                  <div className="flex-1">
                    <h4 className={cn("font-bold text-sm transition-colors", task.status === 'completed' ? "text-muted-foreground line-through" : "text-foreground group-hover:text-primary")}>{task.title}</h4>
                    <div className="flex gap-2 mt-1">
                      {task.priority === 'high' && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">عالي الأهمية</span>
                      )}
                      {task.priority === 'medium' && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500">متوسط</span>
                      )}
                      <span className="text-[10px] font-medium text-muted-foreground">{task.completed_pomodoros}/{task.estimated_pomodoros} بومودورو</span>
                    </div>
                  </div>
                  <Link href="/tasks" className="text-muted-foreground hover:text-primary transition-colors">
                    <Play className="w-5 h-5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ─── XP Level Bar Component ───
function XPBar() {
  const { loading, getLevelInfo, stats } = useXP();
  if (loading) return null;
  const info = getLevelInfo();
  return (
    <Link href="/stats">
      <section className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group">
        <div className="flex items-center gap-3">
          <div className="text-2xl">{info.emoji}</div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">المستوى {info.level}</span>
                <span className="text-xs text-muted-foreground">• {info.title}</span>
              </div>
              <span className="text-xs font-mono text-primary font-bold">{stats.totalXP} XP</span>
            </div>
            <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-purple-400 rounded-full transition-all duration-500"
                style={{ width: `${info.progressPercent}%` }} />
            </div>
          </div>
          <TrendingUp className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
      </section>
    </Link>
  );
}
