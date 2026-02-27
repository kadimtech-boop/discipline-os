'use client';

import { useState, useEffect } from 'react';
import { Dumbbell, Flame, Timer, Plus, CheckCircle2, Play, Heart, RotateCcw, X, Loader2, Trash2, Zap, Footprints, StretchHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { logWorkout, fetchTodayFitnessLogs } from '@/lib/supabase/db';

const workoutTypes = [
    { id: 'upper', name: 'الجزء العلوي', icon: '💪', color: 'bg-red-500/10 text-red-500 border-red-500/20' },
    { id: 'lower', name: 'الجزء السفلي', icon: '🦵', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    { id: 'cardio', name: 'كارديو', icon: '🏃', color: 'bg-green-500/10 text-green-500 border-green-500/20' },
    { id: 'full', name: 'كامل الجسم', icon: '🏋️', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
    { id: 'flexibility', name: 'مرونة', icon: '🧘', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
];

const exercisesByType: Record<string, { id: number; name: string; sets: number; reps: number; muscle: string; done: boolean }[]> = {
    upper: [
        { id: 1, name: 'ضغط صدر بالبار', sets: 4, reps: 12, muscle: 'صدر', done: false },
        { id: 2, name: 'سحب عالي', sets: 3, reps: 10, muscle: 'ظهر', done: false },
        { id: 3, name: 'تبادل دمبل', sets: 3, reps: 12, muscle: 'باي', done: false },
        { id: 4, name: 'ضغط كتف', sets: 3, reps: 10, muscle: 'كتف', done: false },
    ],
    lower: [
        { id: 1, name: 'سكوات', sets: 4, reps: 10, muscle: 'أرجل', done: false },
        { id: 2, name: 'ديد ليفت', sets: 3, reps: 8, muscle: 'أرجل', done: false },
        { id: 3, name: 'لنج', sets: 3, reps: 12, muscle: 'أرجل', done: false },
        { id: 4, name: 'كالف ريز', sets: 4, reps: 15, muscle: 'سمانة', done: false },
    ],
    cardio: [
        { id: 1, name: 'جري 20 دقيقة', sets: 1, reps: 1, muscle: 'قلب', done: false },
        { id: 2, name: 'نط حبل', sets: 3, reps: 100, muscle: 'قلب', done: false },
        { id: 3, name: 'بيربي', sets: 3, reps: 15, muscle: 'كامل', done: false },
    ],
    full: [
        { id: 1, name: 'ضغط صدر', sets: 3, reps: 12, muscle: 'صدر', done: false },
        { id: 2, name: 'سكوات', sets: 3, reps: 10, muscle: 'أرجل', done: false },
        { id: 3, name: 'سحب أرضي', sets: 3, reps: 10, muscle: 'ظهر', done: false },
        { id: 4, name: 'ضغط كتف', sets: 3, reps: 10, muscle: 'كتف', done: false },
    ],
    flexibility: [
        { id: 1, name: 'تمدد ظهر', sets: 3, reps: 30, muscle: 'ظهر', done: false },
        { id: 2, name: 'تمدد أرجل', sets: 3, reps: 30, muscle: 'أرجل', done: false },
        { id: 3, name: 'يوغا أساسية', sets: 1, reps: 1, muscle: 'كامل', done: false },
    ],
};

export default function WorkoutPage() {
    const [selectedType, setSelectedType] = useState('upper');
    const [exercises, setExercises] = useState(exercisesByType['upper']);
    const [showAddExercise, setShowAddExercise] = useState(false);
    const [todayLogs, setTodayLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // New exercise form
    const [newName, setNewName] = useState('');
    const [newSets, setNewSets] = useState(3);
    const [newReps, setNewReps] = useState(10);
    const [newMuscle, setNewMuscle] = useState('');

    useEffect(() => {
        loadLogs();
    }, []);

    const handleTypeChange = (typeId: string) => {
        setSelectedType(typeId);
        setExercises(exercisesByType[typeId].map(ex => ({ ...ex, done: false })));
    };

    const loadLogs = async () => {
        try {
            const logs = await fetchTodayFitnessLogs();
            setTodayLogs(logs);
        } catch (err) {
            console.error('Failed to load fitness logs:', err);
        }
        setLoading(false);
    };

    const toggleExercise = (id: number) => {
        setExercises(prev => prev.map(ex => ex.id === id ? { ...ex, done: !ex.done } : ex));
    };

    const addExercise = () => {
        if (!newName.trim()) return;
        setExercises(prev => [...prev, {
            id: Date.now(), name: newName.trim(), sets: newSets, reps: newReps, muscle: newMuscle || 'عام', done: false
        }]);
        setNewName(''); setNewSets(3); setNewReps(10); setNewMuscle(''); setShowAddExercise(false);
    };

    const deleteExercise = (id: number) => {
        setExercises(prev => prev.filter(ex => ex.id !== id));
    };

    const finishWorkout = async () => {
        setSaving(true);
        const completedCount = exercises.filter(e => e.done).length;
        const totalDuration = completedCount * 12;
        const calories = completedCount * 80;
        const typeName = workoutTypes.find(t => t.id === selectedType)?.name || 'تمرين';
        try {
            await logWorkout({
                workout_type: typeName,
                duration_minutes: totalDuration,
                calories_burned: calories,
            });
            await loadLogs();
            setExercises(prev => prev.map(ex => ({ ...ex, done: false })));
        } catch (err) {
            console.error('Failed to log workout:', err);
        }
        setSaving(false);
    };

    const completedCount = exercises.filter(e => e.done).length;
    const totalDuration = completedCount * 12;
    const totalCalories = completedCount * 80;
    const totalLoggedCalories = todayLogs.reduce((sum: number, l: any) => sum + (l.calories_burned || 0), 0);
    const totalLoggedDuration = todayLogs.reduce((sum: number, l: any) => sum + (l.duration_minutes || 0), 0);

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
                        <h1 className="text-2xl font-bold text-foreground">التمرين والصحة</h1>
                        <p className="text-sm text-muted-foreground mt-1">حافظ على لياقتك البدنية</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
                        <Heart className="w-5 h-5" />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary font-mono">{todayLogs.length}</span>
                        <span className="text-xs font-semibold text-primary mt-1">تمارين اليوم</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-orange-500 font-mono">{totalLoggedDuration}</span>
                        <span className="text-xs font-semibold text-orange-500 mt-1">دقيقة</span>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-red-500 font-mono">{totalLoggedCalories}</span>
                        <span className="text-xs font-semibold text-red-500 mt-1">سعرة</span>
                    </div>
                </div>
            </header>

            <div className="px-6 mt-6 space-y-6">
                {/* Workout Type Selector */}
                <section>
                    <h3 className="text-sm font-bold text-muted-foreground mb-3">نوع التمرين</h3>
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {workoutTypes.map(type => (
                            <button key={type.id} onClick={() => handleTypeChange(type.id)}
                                className={cn("flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-bold whitespace-nowrap transition-all",
                                    selectedType === type.id ? type.color + ' ring-2 ring-offset-1' : 'bg-card border-border/50 text-muted-foreground')}>
                                <span className="text-lg">{type.icon}</span>
                                {type.name}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Active Workout Card */}
                <section className="bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-10">
                        <Dumbbell className="w-20 h-20" />
                    </div>
                    <div className="relative z-10">
                        <span className="text-white/80 text-xs font-semibold uppercase tracking-wider">تمرين اليوم</span>
                        <h2 className="text-xl font-bold mt-1">{workoutTypes.find(t => t.id === selectedType)?.name}</h2>
                        <div className="flex gap-4 mt-3 text-sm">
                            <div className="flex items-center gap-1.5">
                                <Timer className="w-4 h-4" />
                                <span>{totalDuration} دقيقة</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Flame className="w-4 h-4" />
                                <span>{totalCalories} سعرة</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <RotateCcw className="w-4 h-4" />
                                <span>{exercises.length} تمارين</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Exercises List */}
                <section>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-foreground">التمارين</h3>
                        <span className="text-sm text-muted-foreground">{completedCount}/{exercises.length}</span>
                    </div>
                    <div className="space-y-3">
                        {exercises.map((ex) => (
                            <div key={ex.id} onClick={() => toggleExercise(ex.id)}
                                className={cn("p-4 rounded-2xl border flex items-center gap-4 cursor-pointer transition-all",
                                    ex.done ? "bg-card/50 border-muted opacity-60" : "bg-card border-border/50 shadow-sm")}>
                                <div className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0",
                                    ex.done ? "bg-green-500 border-green-500 text-white" : "border-border text-transparent")}>
                                    <CheckCircle2 className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <h4 className={cn("font-bold text-sm", ex.done ? "line-through text-muted-foreground" : "text-foreground")}>{ex.name}</h4>
                                    <div className="flex gap-2 mt-1">
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{ex.sets} مجموعات × {ex.reps} تكرار</span>
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">{ex.muscle}</span>
                                    </div>
                                </div>
                                <button onClick={(e) => { e.stopPropagation(); deleteExercise(ex.id); }}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Finish Workout Button */}
                {completedCount > 0 && (
                    <button onClick={finishWorkout} disabled={saving}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                        {saving ? 'جاري الحفظ...' : `إنهاء التمرين (${completedCount} تمارين)`}
                    </button>
                )}

                {/* Today's logged workouts */}
                {todayLogs.length > 0 && (
                    <section>
                        <h3 className="text-sm font-bold text-muted-foreground mb-3">سجل تمارين اليوم</h3>
                        <div className="space-y-2">
                            {todayLogs.map((log: any) => (
                                <div key={log.id} className="p-3 rounded-xl bg-green-500/5 border border-green-500/10 flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        <span className="text-foreground font-bold">{log.workout_type}</span>
                                    </div>
                                    <span className="text-muted-foreground text-xs">{log.duration_minutes} دقيقة • {log.calories_burned} سعرة</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* FAB */}
            <div className="fixed bottom-24 right-6 z-40">
                <button onClick={() => setShowAddExercise(true)} className="w-14 h-14 bg-red-500 text-white rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                    <Plus className="w-6 h-6" />
                </button>
            </div>

            {/* Add Exercise Modal */}
            <AnimatePresence>
                {showAddExercise && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowAddExercise(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
                            className="w-full max-w-lg bg-card rounded-t-3xl p-6 space-y-4 border-t border-border/50" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center">
                                <button onClick={() => setShowAddExercise(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">إضافة تمرين</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">اسم التمرين</label>
                                <input type="text" value={newName} onChange={e => setNewName(e.target.value)} placeholder="مثل: تمرين بنش"
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">المجموعات</label>
                                    <div className="flex items-center gap-2 justify-center">
                                        <button onClick={() => setNewSets(Math.max(1, newSets - 1))} className="w-8 h-8 rounded-full bg-muted/50 text-foreground font-bold">-</button>
                                        <span className="text-xl font-bold font-mono w-6 text-center text-foreground">{newSets}</span>
                                        <button onClick={() => setNewSets(Math.min(10, newSets + 1))} className="w-8 h-8 rounded-full bg-muted/50 text-foreground font-bold">+</button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-foreground">التكرارات</label>
                                    <div className="flex items-center gap-2 justify-center">
                                        <button onClick={() => setNewReps(Math.max(1, newReps - 1))} className="w-8 h-8 rounded-full bg-muted/50 text-foreground font-bold">-</button>
                                        <span className="text-xl font-bold font-mono w-6 text-center text-foreground">{newReps}</span>
                                        <button onClick={() => setNewReps(Math.min(50, newReps + 1))} className="w-8 h-8 rounded-full bg-muted/50 text-foreground font-bold">+</button>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">العضلة المستهدفة</label>
                                <div className="flex gap-2 flex-wrap">
                                    {['صدر', 'ظهر', 'أرجل', 'كتف', 'باي', 'تراي', 'قلب', 'كامل'].map(m => (
                                        <button key={m} onClick={() => setNewMuscle(m)}
                                            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                                                newMuscle === m ? 'bg-red-500/10 text-red-500 border-red-500/20 ring-2 ring-red-500/30' : 'bg-muted/30 text-muted-foreground border-border/30')}>
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={addExercise} disabled={!newName.trim()}
                                className="w-full py-3.5 rounded-2xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-50">
                                إضافة التمرين
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
