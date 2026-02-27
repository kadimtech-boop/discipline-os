'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Plus, Clock, Target, ChevronDown, X, Loader2, Trash2, CheckCircle2, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';

interface StudyTopic {
    id: string;
    title: string;
    subject: string;
    progress_percentage: number;
    total_hours_spent: number;
}

export default function StudyPage() {
    const [topics, setTopics] = useState<StudyTopic[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newSubject, setNewSubject] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadTopics();
    }, []);

    const loadTopics = async () => {
        try {
            const supabase = createClient();
            const { data, error } = await supabase.from('study_topics').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setTopics(data || []);
        } catch (err) {
            console.error('Failed to load study topics:', err);
        }
        setLoading(false);
    };

    const handleAdd = async () => {
        if (!newTitle.trim()) return;
        setSaving(true);
        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');
            const { data, error } = await supabase
                .from('study_topics')
                .insert({ title: newTitle.trim(), subject: newSubject.trim() || 'عام', user_id: user.id, progress_percentage: 0, total_hours_spent: 0 })
                .select()
                .single();
            if (error) throw error;
            setTopics(prev => [data, ...prev]);
            setNewTitle('');
            setNewSubject('');
            setShowAdd(false);
        } catch (err) {
            console.error('Failed to add topic:', err);
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        try {
            const supabase = createClient();
            await supabase.from('study_topics').delete().eq('id', id);
            setTopics(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            console.error('Failed to delete topic:', err);
        }
    };

    const handleProgress = async (id: string, increment: number) => {
        const topic = topics.find(t => t.id === id);
        if (!topic) return;
        const newProgress = Math.min(100, Math.max(0, topic.progress_percentage + increment));
        try {
            const supabase = createClient();
            await supabase.from('study_topics').update({ progress_percentage: newProgress }).eq('id', id);
            setTopics(prev => prev.map(t => t.id === id ? { ...t, progress_percentage: newProgress } : t));
        } catch (err) {
            console.error('Failed to update progress:', err);
        }
    };

    const handleLogTime = async (id: string, hours: number) => {
        const topic = topics.find(t => t.id === id);
        if (!topic) return;
        const newHours = topic.total_hours_spent + hours;
        try {
            const supabase = createClient();
            await supabase.from('study_topics').update({ total_hours_spent: newHours }).eq('id', id);
            setTopics(prev => prev.map(t => t.id === id ? { ...t, total_hours_spent: newHours } : t));
        } catch (err) {
            console.error('Failed to log time:', err);
        }
    };

    const totalHours = topics.reduce((sum, t) => sum + Number(t.total_hours_spent), 0);
    const avgProgress = topics.length > 0 ? Math.round(topics.reduce((sum, t) => sum + t.progress_percentage, 0) / topics.length) : 0;

    const subjects = ['برمجة', 'تصميم', 'قرآن', 'لغة', 'رياضيات', 'علوم', 'أعمال'];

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
                        <h1 className="text-2xl font-bold text-foreground">مركز التعلم</h1>
                        <p className="text-sm text-muted-foreground mt-1">تابع تقدمك في التعلم</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                        <BookOpen className="w-5 h-5" />
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-primary font-mono">{topics.length}</span>
                        <span className="text-xs font-semibold text-primary mt-1">مواضيع</span>
                    </div>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-emerald-500 font-mono">{totalHours.toFixed(1)}</span>
                        <span className="text-xs font-semibold text-emerald-500 mt-1">ساعة</span>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-3 flex flex-col items-center">
                        <span className="text-2xl font-bold text-orange-500 font-mono">{avgProgress}%</span>
                        <span className="text-xs font-semibold text-orange-500 mt-1">تقدم</span>
                    </div>
                </div>
            </header>

            <div className="px-6 mt-6 space-y-6">
                {/* Topics List */}
                {topics.length === 0 ? (
                    <div className="text-center py-12">
                        <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-muted-foreground text-sm">لا توجد مواضيع دراسية بعد</p>
                        <button onClick={() => setShowAdd(true)} className="mt-3 text-primary text-sm font-bold">+ أضف موضوع جديد</button>
                    </div>
                ) : (
                    <section className="space-y-4">
                        <h3 className="text-lg font-bold text-foreground">المواضيع الحالية</h3>
                        {topics.map((topic) => (
                            <div key={topic.id} className="bg-card rounded-2xl border border-border/50 shadow-sm p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h4 className="font-bold text-foreground">{topic.title}</h4>
                                        <div className="flex gap-2 mt-1">
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">{topic.subject}</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {Number(topic.total_hours_spent).toFixed(1)} ساعة
                                            </span>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDelete(topic.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Progress Bar */}
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-muted-foreground">التقدم</span>
                                        <span className={cn("font-bold", topic.progress_percentage >= 100 ? "text-emerald-500" : "text-primary")}>{topic.progress_percentage}%</span>
                                    </div>
                                    <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
                                        <div className={cn("h-full rounded-full transition-all", topic.progress_percentage >= 100 ? "bg-emerald-500" : "bg-primary")}
                                            style={{ width: `${Math.min(100, topic.progress_percentage)}%` }} />
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button onClick={() => handleProgress(topic.id, 10)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-colors">
                                        <TrendingUp className="w-3.5 h-3.5" />
                                        +10% تقدم
                                    </button>
                                    <button onClick={() => handleLogTime(topic.id, 0.5)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-secondary/80 transition-colors">
                                        <Clock className="w-3.5 h-3.5" />
                                        +30 دقيقة
                                    </button>
                                    {topic.progress_percentage >= 100 && (
                                        <div className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-bold">
                                            <CheckCircle2 className="w-3.5 h-3.5" /> مكتمل
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </section>
                )}
            </div>

            {/* FAB */}
            <div className="fixed bottom-24 right-6 z-40">
                <button onClick={() => setShowAdd(true)} className="w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
                    <Plus className="w-6 h-6" />
                </button>
            </div>

            {/* Add Topic Modal */}
            <AnimatePresence>
                {showAdd && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowAdd(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
                            className="w-full max-w-lg bg-card rounded-t-3xl p-6 space-y-4 border-t border-border/50" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center">
                                <button onClick={() => setShowAdd(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">إضافة موضوع دراسي</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">عنوان الموضوع</label>
                                <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="مثل: تعلم React"
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">التصنيف</label>
                                <div className="flex gap-2 flex-wrap">
                                    {subjects.map(subj => (
                                        <button key={subj} onClick={() => setNewSubject(subj)}
                                            className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                                                newSubject === subj ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 ring-2 ring-emerald-500/30' : 'bg-muted/30 text-muted-foreground border-border/30')}>
                                            {subj}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={handleAdd} disabled={!newTitle.trim() || saving}
                                className="w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                                {saving ? 'جاري الإضافة...' : 'إضافة الموضوع'}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
