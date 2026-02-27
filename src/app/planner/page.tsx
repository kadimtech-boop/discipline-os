'use client';

import { useState, useEffect } from 'react';
import { Calendar, ChevronRight, ChevronLeft, Plus, CheckCircle2, Circle, Clock, Trash2, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { ar } from 'date-fns/locale';
import { fetchTasks, createTask, updateTask, deleteTask } from '@/lib/supabase/db';

const dayNames = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

interface PlannerTask {
    id: string;
    title: string;
    priority: string;
    status: string;
    planned_date?: string;
    estimated_pomodoros: number;
    completed_pomodoros: number;
}

export default function PlannerPage() {
    const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 6 }));
    const [tasks, setTasks] = useState<PlannerTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState<Date>(new Date());
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
    const [saving, setSaving] = useState(false);

    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = async () => {
        try {
            const data = await fetchTasks();
            setTasks(data);
        } catch (err) {
            console.error('Failed to load tasks:', err);
        }
        setLoading(false);
    };

    const getTasksForDay = (day: Date): PlannerTask[] => {
        const dayStr = format(day, 'yyyy-MM-dd');
        return tasks.filter(t => {
            if (t.planned_date) return t.planned_date === dayStr;
            // Tasks without planned_date show on today if created today
            return isSameDay(day, new Date()) && !t.planned_date;
        });
    };

    const handleAddTask = async () => {
        if (!newTitle.trim()) return;
        setSaving(true);
        try {
            const planned = format(selectedDay, 'yyyy-MM-dd');
            const newTask = await createTask({
                title: newTitle.trim(),
                priority: newPriority,
                estimated_pomodoros: 1,
                planned_date: planned,
            });
            setTasks(prev => [...prev, newTask]);
            setNewTitle('');
            setShowAddTask(false);
        } catch (err) {
            console.error('Failed to add task:', err);
        }
        setSaving(false);
    };

    const toggleTask = async (taskId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        setTasks(ts => ts.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        try {
            await updateTask(taskId, { status: newStatus });
        } catch (err) {
            console.error('Failed to toggle task:', err);
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        setTasks(ts => ts.filter(t => t.id !== taskId));
        try {
            await deleteTask(taskId);
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
    };

    const prevWeek = () => setWeekStart(prev => addDays(prev, -7));
    const nextWeek = () => setWeekStart(prev => addDays(prev, 7));

    const priorityColors: Record<string, string> = {
        high: 'bg-red-500',
        medium: 'bg-amber-500',
        low: 'bg-green-500',
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    const selectedDayTasks = getTasksForDay(selectedDay);
    const completedToday = selectedDayTasks.filter(t => t.status === 'completed').length;

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50 sticky top-0 z-40 backdrop-blur-md bg-card/80">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">تخطيط الأسبوع</h1>
                        <p className="text-sm text-muted-foreground mt-1">{format(weekStart, 'd MMMM', { locale: ar })} - {format(addDays(weekStart, 6), 'd MMMM yyyy', { locale: ar })}</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={prevWeek} className="w-9 h-9 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                        <button onClick={nextWeek} className="w-9 h-9 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Week Day Selector */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {weekDays.map((day, i) => {
                        const isSelected = isSameDay(day, selectedDay);
                        const isToday = isSameDay(day, new Date());
                        const dayTasks = getTasksForDay(day);
                        const dayCompleted = dayTasks.filter(t => t.status === 'completed').length;

                        return (
                            <button key={i} onClick={() => setSelectedDay(day)}
                                className={cn("flex flex-col items-center min-w-[48px] py-2 px-2 rounded-2xl transition-all border",
                                    isSelected ? "bg-primary/10 border-primary/30 text-primary" :
                                        isToday ? "bg-card border-primary/10" : "bg-card border-border/30 text-muted-foreground")}>
                                <span className="text-[10px] font-bold">{dayNames[i]}</span>
                                <span className={cn("text-lg font-bold font-mono mt-0.5", isSelected ? "text-primary" : "text-foreground")}>{format(day, 'd')}</span>
                                {dayTasks.length > 0 && (
                                    <div className="flex gap-0.5 mt-1">
                                        {dayTasks.length <= 3 ? dayTasks.map((_, j) => (
                                            <div key={j} className={cn("w-1.5 h-1.5 rounded-full", dayCompleted > j ? "bg-green-500" : "bg-muted-foreground/30")} />
                                        )) : (
                                            <span className="text-[8px] font-bold text-muted-foreground">{dayCompleted}/{dayTasks.length}</span>
                                        )}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </header>

            <div className="px-6 mt-6 space-y-4">
                {/* Day Summary */}
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-foreground">{format(selectedDay, 'EEEE', { locale: ar })}</h2>
                    <span className="text-sm text-muted-foreground">{completedToday}/{selectedDayTasks.length} مهام</span>
                </div>

                {/* Task List */}
                {selectedDayTasks.length === 0 ? (
                    <div className="text-center py-12 bg-card rounded-2xl border border-border/50">
                        <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-muted-foreground text-sm">لا توجد مهام لهذا اليوم</p>
                        <button onClick={() => setShowAddTask(true)} className="mt-3 text-primary text-sm font-bold">+ أضف مهمة</button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {selectedDayTasks.map(task => (
                            <motion.div key={task.id} layout
                                className={cn("p-4 rounded-2xl border flex items-center gap-3 transition-all",
                                    task.status === 'completed' ? "bg-card/50 border-muted opacity-60" : "bg-card border-border/50 shadow-sm")}>
                                <button onClick={() => toggleTask(task.id)}
                                    className={cn("w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                                        task.status === 'completed' ? "bg-green-500 border-green-500 text-white" : "border-border text-transparent")}>
                                    <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <div className="flex-1">
                                    <h3 className={cn("font-bold text-sm", task.status === 'completed' && "line-through text-muted-foreground")}>{task.title}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={cn("w-2 h-2 rounded-full", priorityColors[task.priority] || 'bg-gray-400')} />
                                        <span className="text-[10px] text-muted-foreground">{task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض'}</span>
                                        <span className="text-[10px] text-muted-foreground">• {task.estimated_pomodoros} 🍅</span>
                                    </div>
                                </div>
                                <button onClick={() => handleDeleteTask(task.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* FAB */}
            <div className="fixed bottom-24 right-6 z-40">
                <button onClick={() => setShowAddTask(true)} className="w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                    <Plus className="w-6 h-6" />
                </button>
            </div>

            {/* Add Task Modal */}
            <AnimatePresence>
                {showAddTask && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end justify-center" onClick={() => setShowAddTask(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
                            className="w-full max-w-lg bg-card rounded-t-3xl p-6 space-y-4 border-t border-border/50" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center">
                                <button onClick={() => setShowAddTask(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">إضافة مهمة - {format(selectedDay, 'EEEE', { locale: ar })}</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">عنوان المهمة</label>
                                <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="مثل: مراجعة الفصل الثالث"
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">الأولوية</label>
                                <div className="flex gap-2">
                                    {(['high', 'medium', 'low'] as const).map(p => (
                                        <button key={p} onClick={() => setNewPriority(p)}
                                            className={cn("flex-1 py-2.5 rounded-xl border text-sm font-bold transition-all",
                                                newPriority === p ? (p === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/20' : p === 'medium' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20') : 'bg-muted/30 text-muted-foreground border-border/30')}>
                                            {p === 'high' ? 'عالي' : p === 'medium' ? 'متوسط' : 'منخفض'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={handleAddTask} disabled={!newTitle.trim() || saving}
                                className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                                {saving ? 'جاري الإضافة...' : 'إضافة المهمة'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
