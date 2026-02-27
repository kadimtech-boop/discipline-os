'use client';

import { useState, useEffect } from 'react';
import { Bot, Sparkles, TrendingUp, AlertTriangle, Lightbulb, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';

interface Tip {
    icon: string;
    title: string;
    message: string;
    type: 'success' | 'warning' | 'tip';
}

export function AIAssistant() {
    const [tips, setTips] = useState<Tip[]>([]);
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        analyzePatternsAndGenerateTips();
    }, []);

    const analyzePatternsAndGenerateTips = async () => {
        try {
            const supabase = createClient();
            const now = new Date();
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            const weekAgoStr = weekAgo.toISOString().split('T')[0];
            const todayStr = now.toISOString().split('T')[0];

            // Fetch last 7 days data
            const [habitsRes, prayersRes, tasksRes, workoutsRes, habitsCountRes] = await Promise.all([
                supabase.from('habit_logs').select('completed_date').gte('completed_date', weekAgoStr),
                supabase.from('prayer_logs').select('prayer_date').gte('prayer_date', weekAgoStr),
                supabase.from('tasks').select('status, created_at').gte('created_at', weekAgo.toISOString()),
                supabase.from('fitness_logs').select('created_at').gte('created_at', weekAgo.toISOString()),
                supabase.from('habits').select('*', { count: 'exact', head: true }),
            ]);

            const habitLogs = habitsRes.data || [];
            const prayerLogs = prayersRes.data || [];
            const recentTasks = tasksRes.data || [];
            const workouts = workoutsRes.data || [];
            const totalHabits = habitsCountRes.count || 0;

            const generatedTips: Tip[] = [];

            // Analyze habit completion rate
            const expectedHabits = totalHabits * 7;
            const habitCompletionRate = expectedHabits > 0 ? Math.round((habitLogs.length / expectedHabits) * 100) : 0;

            if (habitCompletionRate >= 80) {
                generatedTips.push({ icon: '🏆', title: 'أداء ممتاز!', message: `أكملت ${habitCompletionRate}% من عاداتك هذا الأسبوع. استمر!`, type: 'success' });
            } else if (habitCompletionRate >= 50) {
                generatedTips.push({ icon: '💪', title: 'أداء جيد', message: `أكملت ${habitCompletionRate}% من عاداتك. حاول الوصول لـ 80%!`, type: 'tip' });
            } else if (totalHabits > 0) {
                generatedTips.push({ icon: '⚠️', title: 'تحتاج تركيز أكثر', message: `نسبة إكمال العادات ${habitCompletionRate}% فقط. ابدأ بعادة أو اثنتين يومياً.`, type: 'warning' });
            }

            // Prayer analysis
            const prayersPerDay = prayerLogs.length / 7;
            if (prayersPerDay >= 4) {
                generatedTips.push({ icon: '🕌', title: 'محافظ على الصلاة', message: 'أنت تسجل أكثر من 4 صلوات يومياً. بارك الله فيك!', type: 'success' });
            } else if (prayerLogs.length > 0) {
                generatedTips.push({ icon: '📿', title: 'زد من تسجيل الصلوات', message: `سجلت ${prayerLogs.length} صلاة هذا الأسبوع. حاول تسجيل كل الصلوات الخمس.`, type: 'tip' });
            }

            // Task productivity
            const completedTasks = recentTasks.filter((t: any) => t.status === 'completed').length;
            const pendingTasks = recentTasks.filter((t: any) => t.status !== 'completed').length;
            if (pendingTasks > 5) {
                generatedTips.push({ icon: '📋', title: 'مهام متراكمة', message: `لديك ${pendingTasks} مهام معلقة. ركز على المهام ذات الأولوية العالية.`, type: 'warning' });
            } else if (completedTasks > 0) {
                generatedTips.push({ icon: '✅', title: 'منتج!', message: `أكملت ${completedTasks} مهام هذا الأسبوع. ممتاز!`, type: 'success' });
            }

            // Workout consistency
            if (workouts.length === 0) {
                generatedTips.push({ icon: '🏃', title: 'لا تنسَ التمرين', message: 'لم تسجل أي تمرين هذا الأسبوع. 30 دقيقة من المشي كبداية!', type: 'warning' });
            } else if (workouts.length >= 3) {
                generatedTips.push({ icon: '💪', title: 'لياقة عالية', message: `تمرنت ${workouts.length} مرات هذا الأسبوع. أداء رياضي ممتاز!`, type: 'success' });
            }

            // Find best day
            const dayCounts: Record<string, number> = {};
            habitLogs.forEach((h: any) => {
                const dayName = new Date(h.completed_date).toLocaleDateString('ar', { weekday: 'long' });
                dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
            });
            const bestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
            if (bestDay) {
                generatedTips.push({ icon: '📅', title: 'أفضل يوم', message: `يوم ${bestDay[0]} هو أكثر يوم إنتاجية لك (${bestDay[1]} عادات).`, type: 'tip' });
            }

            // Always add a motivational tip
            const motivations = [
                { icon: '🌟', title: 'نصيحة اليوم', message: 'الانضباط هو الجسر بين الأهداف والإنجازات.' },
                { icon: '🎯', title: 'نصيحة اليوم', message: 'ابدأ بأصعب مهمة أولاً، سيكون باقي اليوم سهلاً.' },
                { icon: '⏰', title: 'نصيحة اليوم', message: 'خصص 25 دقيقة فقط للتركيز الآن. ستندهش من إنجازك!' },
                { icon: '🧠', title: 'نصيحة اليوم', message: 'العادات الصغيرة المتكررة تصنع نتائج كبيرة بمرور الوقت.' },
            ];
            generatedTips.push({ ...motivations[Math.floor(Math.random() * motivations.length)], type: 'tip' });

            setTips(generatedTips);
        } catch (err) {
            console.error('AI analysis failed:', err);
            setTips([{ icon: '🤖', title: 'المساعد الذكي', message: 'تعذر تحليل بياناتك. حاول مرة أخرى لاحقاً.', type: 'tip' }]);
        }
        setLoading(false);
    };

    if (loading || tips.length === 0) return null;

    const typeColors = {
        success: 'border-green-500/20 bg-green-500/5',
        warning: 'border-amber-500/20 bg-amber-500/5',
        tip: 'border-primary/20 bg-primary/5',
    };

    return (
        <section className="space-y-3">
            <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 w-full group">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-purple-400 flex items-center justify-center shadow-md">
                    <Bot className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-bold text-foreground flex-1 text-right">المساعد الذكي</h2>
                <span className="text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">{tips.length} نصائح</span>
            </button>

            <AnimatePresence>
                {expanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden space-y-2">
                        {tips.map((tip, i) => (
                            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                                className={cn("p-3 rounded-xl border flex items-start gap-3", typeColors[tip.type])}>
                                <span className="text-xl flex-shrink-0 mt-0.5">{tip.icon}</span>
                                <div>
                                    <h4 className="text-sm font-bold text-foreground">{tip.title}</h4>
                                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{tip.message}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
