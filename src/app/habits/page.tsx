'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plus, Check, Trash2, Trophy, Flame, Target, Sun, Moon, CheckCircle2, X, Loader2 } from 'lucide-react';
import { SoundManager } from "@/lib/sounds";
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchHabits, createHabit, deleteHabit, fetchTodayHabitLogs, toggleHabitLog } from '@/lib/supabase/db';

const categories = ['روحاني', 'صحة', 'إنتاجية', 'تعلم'];
const iconOptions = [
    { key: 'sun', label: '☀️', color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { key: 'moon', label: '🌙', color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    { key: 'target', label: '🎯', color: 'text-primary', bg: 'bg-primary/10' },
    { key: 'fire', label: '🔥', color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { key: 'muscle', label: '💪', color: 'text-green-500', bg: 'bg-green-500/10' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = { sun: Sun, moon: Moon, target: Target, fire: Flame, muscle: Flame };

interface Habit {
    id: string;
    title: string;
    category: string;
    icon: string;
    color: string;
}

export default function HabitsPage() {
    const [habits, setHabits] = useState<Habit[]>([]);
    const [completedIds, setCompletedIds] = useState<string[]>([]);
    const [streaks, setStreaks] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [showAddHabit, setShowAddHabit] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newCategory, setNewCategory] = useState('روحاني');
    const [newIcon, setNewIcon] = useState('sun');
    const [saving, setSaving] = useState(false);
    const today = format(new Date(), 'EEEE، d MMMM', { locale: ar });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [habitsData, logsData] = await Promise.all([fetchHabits(), fetchTodayHabitLogs()]);
            setHabits(habitsData.map((h: any) => ({ id: h.id, title: h.title, category: h.category || '', icon: h.icon || 'sun', color: h.color || '' })));
            setCompletedIds(logsData.map((l: any) => l.habit_id));

            // Calculate streaks for each habit
            await calculateStreaks(habitsData);
        } catch (err) {
            console.error('Failed to load habits:', err);
        }
        setLoading(false);
    };

    const calculateStreaks = async (habitsData: any[]) => {
        try {
            const supabase = createClient();
            const streakMap: Record<string, number> = {};

            for (const habit of habitsData) {
                let streak = 0;
                for (let i = 0; i < 30; i++) {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    const dateStr = date.toISOString().split('T')[0];
                    const { count } = await supabase
                        .from('habit_logs')
                        .select('*', { count: 'exact', head: true })
                        .eq('habit_id', habit.id)
                        .eq('completed_date', dateStr);
                    if ((count || 0) > 0) {
                        streak++;
                    } else {
                        break;
                    }
                }
                streakMap[habit.id] = streak;
            }
            setStreaks(streakMap);
        } catch (err) {
            console.error('Failed to calculate streaks:', err);
        }
    };

    const handleToggle = async (habitId: string) => {
        const isCompleted = completedIds.includes(habitId);
        try {
            await toggleHabitLog(habitId, isCompleted);
            setCompletedIds(prev => isCompleted ? prev.filter(id => id !== habitId) : [...prev, habitId]);
        } catch (err) {
            console.error('Failed to toggle habit:', err);
        }
    };

    const handleAdd = async () => {
        if (!newTitle.trim()) return;
        setSaving(true);
        try {
            const iconInfo = iconOptions.find(o => o.key === newIcon) || iconOptions[0];
            const newHabit = await createHabit({ title: newTitle.trim(), category: newCategory, icon: newIcon, color: iconInfo.color });
            setHabits(prev => [...prev, { id: newHabit.id, title: newHabit.title, category: newHabit.category || '', icon: newHabit.icon || 'sun', color: newHabit.color || '' }]);
            setNewTitle(''); setNewCategory('روحاني'); setNewIcon('sun'); setShowAddHabit(false);
        } catch (err) {
            console.error('Failed to add habit:', err);
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        await deleteHabit(id);
        setHabits(prev => prev.filter(h => h.id !== id));
        setCompletedIds(prev => prev.filter(completedId => completedId !== id));
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <header className="px-6 pt-10 pb-6 bg-card border-b border-border/50 sticky top-0 z-40 backdrop-blur-md bg-card/80">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">تتبع العادات</h1>
                        <p className="text-sm text-muted-foreground mt-1">{today}</p>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl p-3 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-primary font-mono">{completedIds.length}</span>
                        <span className="text-xs font-semibold text-primary mt-1">مكتمل</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-3 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-orange-500 font-mono">{habits.length - completedIds.length}</span>
                        <span className="text-xs font-semibold text-orange-500 mt-1">متبقي</span>
                    </div>
                    <div className="bg-secondary border border-border/50 rounded-2xl p-3 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-foreground font-mono">{habits.length}</span>
                        <span className="text-xs font-medium text-muted-foreground mt-1">إجمالي</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="px-6 mt-6 space-y-4">
                <h2 className="text-lg font-bold text-foreground">عادات اليوم</h2>

                {habits.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground text-sm">لا توجد عادات بعد</p>
                        <button onClick={() => setShowAddHabit(true)} className="mt-3 text-primary text-sm font-bold">+ أضف عادة جديدة</button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {habits.map((habit) => {
                            const isDone = completedIds.includes(habit.id);
                            const iconInfo = iconOptions.find(o => o.key === habit.icon) || iconOptions[0];
                            const Icon = iconMap[habit.icon] || Sun;

                            return (
                                <div key={habit.id}
                                    className={cn("p-4 rounded-2xl border transition-all flex items-center gap-4", isDone ? "bg-card/50 border-muted opacity-60" : "bg-card border-border/50 shadow-sm")}>
                                    <button onClick={() => handleToggle(habit.id)}
                                        className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", iconInfo.bg, iconInfo.color)}>
                                        <Icon className="w-6 h-6" />
                                    </button>
                                    <div className="flex-1 cursor-pointer" onClick={() => handleToggle(habit.id)}>
                                        <h3 className={cn("font-bold text-base transition-colors", isDone ? "text-muted-foreground line-through" : "text-foreground")}>{habit.title}</h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs text-muted-foreground">{habit.category}</span>
                                            {(streaks[habit.id] || 0) > 0 && (
                                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-orange-500/10 text-orange-500 flex items-center gap-0.5">
                                                    🔥 {streaks[habit.id]} يوم
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all",
                                            isDone ? "bg-primary border-primary text-primary-foreground" : "border-border text-transparent")}>
                                            <CheckCircle2 className="w-5 h-5" />
                                        </div>
                                        <button onClick={() => handleDelete(habit.id)} className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* FAB */}
            <div className="fixed bottom-24 right-6 z-40">
                <button onClick={() => setShowAddHabit(true)} className="w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                    <Plus className="w-6 h-6" />
                </button>
            </div>

            {/* Add Habit Modal */}
            <AnimatePresence>
                {showAddHabit && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowAddHabit(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
                            className="w-full max-w-lg bg-card rounded-t-3xl p-6 space-y-4 border-t border-border/50" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center">
                                <button onClick={() => setShowAddHabit(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">إضافة عادة جديدة</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">اسم العادة</label>
                                <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="مثل: المشي 30 دقيقة"
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">التصنيف</label>
                                <div className="flex gap-2 flex-wrap">
                                    {categories.map(cat => (
                                        <button key={cat} onClick={() => setNewCategory(cat)}
                                            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                                                newCategory === cat ? 'bg-primary/10 text-primary border-primary/20 ring-2 ring-primary/30' : 'bg-muted/30 text-muted-foreground border-border/30')}>
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">الأيقونة</label>
                                <div className="flex gap-3 justify-center">
                                    {iconOptions.map(opt => (
                                        <button key={opt.key} onClick={() => setNewIcon(opt.key)}
                                            className={cn("w-12 h-12 rounded-xl text-xl flex items-center justify-center border-2 transition-all",
                                                newIcon === opt.key ? 'border-primary bg-primary/10' : 'border-border/30 bg-muted/30')}>
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={handleAdd} disabled={!newTitle.trim() || saving}
                                className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                                {saving ? 'جاري الإضافة...' : 'إضافة العادة'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
