'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Clock, MoreVertical, Play, Pause, RotateCcw, Circle, CheckCircle2, ChevronDown, X, Trash2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchTasks, createTask, updateTask, deleteTask } from '@/lib/supabase/db';
import { SoundManager } from "@/lib/sounds";

const POMODORO_DURATION = 25 * 60;

interface Task {
    id: string;
    title: string;
    priority: string;
    estimated_pomodoros: number;
    completed_pomodoros: number;
    status: string;
}

export default function TasksPage() {
    const [activeTab, setActiveTab] = useState<'today' | 'upcoming'>('today');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
    const [newTaskPomodoros, setNewTaskPomodoros] = useState(1);
    const [saving, setSaving] = useState(false);

    // Pomodoro Timer State
    const [timerSeconds, setTimerSeconds] = useState(POMODORO_DURATION);
    const [isRunning, setIsRunning] = useState(false);
    const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    // Load tasks from Supabase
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

    // Real setInterval timer
    useEffect(() => {
        if (isRunning && timerSeconds > 0) {
            intervalRef.current = setInterval(() => {
                setTimerSeconds(prev => {
                    if (prev <= 1) {
                        setIsRunning(false);
                        if (activeTaskId) {
                            handleCompletePomodoro(activeTaskId);
                        }
                        SoundManager.playAlarm(); // Play alarm when timer finishes
                        return POMODORO_DURATION;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [isRunning, activeTaskId]);

    const handleCompletePomodoro = async (taskId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        const newCompleted = task.completed_pomodoros + 1;
        const newStatus = newCompleted >= task.estimated_pomodoros ? 'completed' : task.status;
        await updateTask(taskId, { completed_pomodoros: newCompleted, status: newStatus });
        setTasks(ts => ts.map(t => t.id === taskId ? { ...t, completed_pomodoros: newCompleted, status: newStatus } : t));
        SoundManager.playSuccess(); // Play success sound when a pomodoro is completed
    };

    const toggleTimer = () => setIsRunning(prev => !prev);

    const resetTimer = () => {
        setIsRunning(false);
        setTimerSeconds(POMODORO_DURATION);
        SoundManager.playPop(); // Play pop sound on reset
    };

    const startTaskTimer = (taskId: string) => {
        setActiveTaskId(taskId);
        setTimerSeconds(POMODORO_DURATION);
        setIsRunning(true);
    };

    const completeSession = async () => {
        setIsRunning(false);
        if (activeTaskId) {
            await handleCompletePomodoro(activeTaskId);
        }
        setTimerSeconds(POMODORO_DURATION);
    };

    const toggleTaskComplete = async (taskId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        await updateTask(taskId, { status: newStatus });
        setTasks(ts => ts.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        if (newStatus === 'completed') {
            SoundManager.playSuccess(); // Play success sound only when marking AS done
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        await deleteTask(taskId);
        setTasks(ts => ts.filter(t => t.id !== taskId));
        if (activeTaskId === taskId) {
            setActiveTaskId(null);
            setIsRunning(false);
            setTimerSeconds(POMODORO_DURATION);
        }
        SoundManager.playPop(); // Play pop sound on delete
    };

    const handleAddTask = async () => {
        if (!newTaskTitle.trim()) return;
        setSaving(true);
        try {
            const newTask = await createTask({ title: newTaskTitle.trim(), priority: newTaskPriority, estimated_pomodoros: newTaskPomodoros });
            setTasks(prev => [newTask, ...prev]);
            setNewTaskTitle(''); setNewTaskPriority('medium'); setNewTaskPomodoros(1); setShowAddTask(false);
            SoundManager.playPop(); // Play pop sound on add
        } catch (err) {
            console.error('Failed to add task:', err);
        }
        setSaving(false);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')} `;
    };

    const activeTask = tasks.find(t => t.id === activeTaskId);
    const progress = ((POMODORO_DURATION - timerSeconds) / POMODORO_DURATION) * 100;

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
            <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50 sticky top-0 z-40 backdrop-blur-md bg-card/80">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-foreground">المهام (العمل العميق)</h1>
                    <button className="text-sm font-semibold text-primary flex items-center gap-1">
                        اليوم <ChevronDown className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex gap-2 p-1 bg-secondary/50 rounded-xl">
                    <button className={cn("flex-1 py-2 text-sm font-semibold rounded-lg transition-colors", activeTab === 'today' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")} onClick={() => setActiveTab('today')}>مهام اليوم</button>
                    <button className={cn("flex-1 py-2 text-sm font-semibold rounded-lg transition-colors", activeTab === 'upcoming' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground")} onClick={() => setActiveTab('upcoming')}>القادمة</button>
                </div>
            </header>

            <div className="px-6 mt-6 space-y-6">
                {/* Active Pomodoro Session */}
                {activeTaskId && (
                    <motion.section layout className="bg-primary text-primary-foreground rounded-2xl p-5 shadow-lg shadow-primary/20 flex flex-col items-center text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-full h-1 bg-white/20">
                            <motion.div className="h-full bg-white opacity-60" style={{ width: `${progress}% ` }} transition={{ duration: 0.3 }} />
                        </div>
                        <span className="text-primary-foreground/80 text-xs font-semibold uppercase tracking-wider mb-2">
                            {isRunning ? 'جلسة عمل عميق نشطة' : 'جلسة متوقفة'}
                        </span>
                        <h2 className="text-5xl font-mono font-bold tracking-wider" dir="ltr">{formatTime(timerSeconds)}</h2>
                        <p className="mt-2 text-sm font-medium">{activeTask?.title || 'اختر مهمة'}</p>
                        <div className="mt-4 flex gap-3 w-full">
                            <button onClick={toggleTimer} className="flex-1 bg-white/20 hover:bg-white/30 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                                {isRunning ? <><Pause className="w-4 h-4" /> إيقاف مؤقت</> : <><Play className="w-4 h-4" /> استمرار</>}
                            </button>
                            <button onClick={completeSession} className="flex-1 bg-white text-primary hover:bg-white/90 py-2.5 rounded-xl text-sm font-semibold transition-colors">إكمال الجلسة</button>
                        </div>
                        <button onClick={resetTimer} className="mt-2 text-xs text-primary-foreground/50 hover:text-primary-foreground/80 transition-colors flex items-center gap-1">
                            <RotateCcw className="w-3 h-3" /> إعادة تعيين
                        </button>
                    </motion.section>
                )}

                {/* Tasks List */}
                {tasks.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground text-sm">لا توجد مهام بعد</p>
                        <button onClick={() => setShowAddTask(true)} className="mt-3 text-primary text-sm font-bold">+ أضف مهمة جديدة</button>
                    </div>
                ) : (
                    <section className="space-y-3">
                        {tasks.map((task) => (
                            <motion.div key={task.id} layout className={cn("p-4 rounded-2xl border transition-all bg-card shadow-sm", task.status === 'completed' ? "opacity-60 border-muted" : "border-border/50")}>
                                <div className="flex gap-3">
                                    <button className="mt-0.5" onClick={() => toggleTaskComplete(task.id)}>
                                        {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6 text-primary" /> : <Circle className="w-6 h-6 text-muted-foreground/30 hover:text-primary transition-colors" />}
                                    </button>
                                    <div className="flex-1">
                                        <h3 className={cn("font-bold text-sm", task.status === 'completed' ? "line-through text-muted-foreground" : "text-foreground")}>{task.title}</h3>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {task.priority === 'high' && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">عالي الأهمية</span>}
                                            {task.priority === 'medium' && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500">متوسط الأهمية</span>}
                                            <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                                                <Clock className="w-3 h-3" />
                                                <span>{task.completed_pomodoros} / {task.estimated_pomodoros} بومودورو</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-1">
                                        {task.status !== 'completed' && (
                                            <button onClick={() => startTaskTimer(task.id)} className={cn("w-10 h-10 rounded-full flex items-center justify-center transition-colors", activeTaskId === task.id && isRunning ? "bg-green-500/20 text-green-500" : "bg-primary/10 text-primary hover:bg-primary/20")}>
                                                {activeTaskId === task.id && isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                                            </button>
                                        )}
                                        <button onClick={() => handleDeleteTask(task.id)} className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </section>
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
                                <h3 className="text-lg font-bold text-foreground">إضافة مهمة جديدة</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">عنوان المهمة</label>
                                <input type="text" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} placeholder="مثل: تصميم واجهة المستخدم"
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">الأولوية</label>
                                <div className="flex gap-2">
                                    {([['high', 'عالية', 'bg-destructive/10 text-destructive border-destructive/20'], ['medium', 'متوسطة', 'bg-orange-500/10 text-orange-500 border-orange-500/20'], ['low', 'منخفضة', 'bg-secondary text-muted-foreground border-border/50']] as const).map(([val, label, style]) => (
                                        <button key={val} onClick={() => setNewTaskPriority(val)}
                                            className={cn("flex-1 py-2 rounded-xl text-xs font-bold border transition-all", newTaskPriority === val ? style + ' ring-2 ring-primary/30' : 'bg-muted/30 text-muted-foreground border-border/30')}>
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">عدد البومودورو</label>
                                <div className="flex items-center gap-3 justify-center">
                                    <button onClick={() => setNewTaskPomodoros(Math.max(1, newTaskPomodoros - 1))} className="w-10 h-10 rounded-full bg-muted/50 text-foreground font-bold text-xl hover:bg-muted transition-colors">-</button>
                                    <span className="text-2xl font-bold text-foreground font-mono w-8 text-center">{newTaskPomodoros}</span>
                                    <button onClick={() => setNewTaskPomodoros(Math.min(10, newTaskPomodoros + 1))} className="w-10 h-10 rounded-full bg-muted/50 text-foreground font-bold text-xl hover:bg-muted transition-colors">+</button>
                                </div>
                            </div>
                            <button onClick={handleAddTask} disabled={!newTaskTitle.trim() || saving}
                                className="w-full py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                                {saving ? 'جاري الإضافة...' : 'إضافة المهمة'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
