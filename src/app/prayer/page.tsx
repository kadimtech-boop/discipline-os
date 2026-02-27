'use client';

import { useState, useEffect } from 'react';
import { usePrayerTimes } from '@/hooks/use-prayer-times';
import { CheckCircle2, Clock, MapPin, History, Moon, Sun, X, Compass, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchTodayPrayerLogs, togglePrayerLog } from '@/lib/supabase/db';

export default function PrayerPage() {
    const { prayers, nextPrayer, timeLeft } = usePrayerTimes();
    const [completedPrayers, setCompletedPrayers] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [showQibla, setShowQibla] = useState(false);
    const [showPrayerLog, setShowPrayerLog] = useState(false);

    useEffect(() => {
        loadPrayerLogs();
    }, []);

    const loadPrayerLogs = async () => {
        try {
            const logs = await fetchTodayPrayerLogs();
            setCompletedPrayers(logs.map((l: any) => l.prayer_name));
        } catch (err) {
            console.error('Failed to load prayer logs:', err);
        }
        setLoading(false);
    };

    const toggleComplete = async (prayerId: string) => {
        const isCompleted = completedPrayers.includes(prayerId);
        try {
            await togglePrayerLog(prayerId, isCompleted);
            setCompletedPrayers(prev => isCompleted ? prev.filter(p => p !== prayerId) : [...prev, prayerId]);
        } catch (err) {
            console.error('Failed to toggle prayer:', err);
        }
    };

    const today = format(new Date(), 'EEEE، d MMMM yyyy', { locale: ar });

    const prayerList = [
        { id: 'fajr', name: 'الفجر', icon: <Clock className="w-5 h-5" />, time: prayers?.fajr },
        { id: 'sunrise', name: 'الشروق', icon: <Sun className="w-5 h-5" />, time: prayers?.sunrise },
        { id: 'dhuhr', name: 'الظهر', icon: <Clock className="w-5 h-5" />, time: prayers?.dhuhr },
        { id: 'asr', name: 'العصر', icon: <Clock className="w-5 h-5" />, time: prayers?.asr },
        { id: 'maghrib', name: 'المغرب', icon: <Moon className="w-5 h-5" />, time: prayers?.maghrib },
        { id: 'isha', name: 'العشاء', icon: <Moon className="w-5 h-5" />, time: prayers?.isha },
    ];

    // Mock prayer log data for the modal
    const weekDays = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    const prayerNames = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
    const mockLog = weekDays.map(day => ({
        day,
        prayers: prayerNames.map(p => ({ name: p, done: Math.random() > 0.3 })),
    }));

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
            <header className="px-6 pt-10 pb-6 bg-primary text-primary-foreground rounded-b-3xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-10 p-4">
                    <Moon className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold">مواقيت الصلاة</h1>
                        <div className="flex items-center gap-1.5 text-sm font-medium bg-primary-foreground/20 px-3 py-1.5 rounded-full">
                            <MapPin className="w-4 h-4" />
                            <span>بغداد، العراق</span>
                        </div>
                    </div>
                    <p className="text-primary-foreground/80 text-sm mb-2">{today}</p>
                    <div className="mt-6 flex justify-between items-end">
                        <div>
                            <p className="text-primary-foreground/80 text-sm font-medium mb-1">الصلاة القادمة</p>
                            <h2 className="text-3xl font-bold">{nextPrayer ? `صلاة ${nextPrayer.name}` : 'جار الحساب...'}</h2>
                        </div>
                        <div className="text-left">
                            <p className="text-primary-foreground/80 text-sm font-medium mb-1">متبقي</p>
                            <div className="text-2xl font-bold font-mono" dir="ltr">{timeLeft || '- --:--:--'}</div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="px-6 mt-8 space-y-6">
                {/* Quick Options */}
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setShowQibla(true)} className="bg-card border border-border/50 py-3 rounded-xl shadow-sm font-semibold flex items-center justify-center gap-2 hover:border-primary transition-colors text-foreground">
                        <Compass className="w-5 h-5 text-primary" />
                        تحديد القبلة
                    </button>
                    <button onClick={() => setShowPrayerLog(true)} className="bg-card border border-border/50 py-3 rounded-xl shadow-sm font-semibold flex items-center justify-center gap-2 hover:border-primary transition-colors text-foreground">
                        <History className="w-5 h-5 text-primary" />
                        سجل الصلوات
                    </button>
                </div>

                {/* Prayer Times List */}
                <section>
                    <h3 className="font-bold text-lg mb-4 text-foreground">مواقيت اليوم</h3>
                    <div className="space-y-3">
                        {prayerList.map((prayer) => {
                            const isCompleted = completedPrayers.includes(prayer.id);
                            const isNext = nextPrayer?.name === prayer.name;
                            const formattedTime = prayer.time ? format(prayer.time, 'h:mm a') : '--:--';

                            return (
                                <div key={prayer.id}
                                    className={cn("flex items-center justify-between p-4 rounded-2xl border transition-all",
                                        isNext ? 'bg-primary/5 border-primary shadow-sm' : 'bg-card border-border/50 shadow-sm hover:border-primary/50')}>
                                    <div className="flex items-center gap-4">
                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
                                            isNext ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground')}>
                                            {prayer.icon}
                                        </div>
                                        <div>
                                            <h4 className={cn("font-bold", isNext ? 'text-primary' : 'text-foreground')}>{prayer.name}</h4>
                                            <p className="text-sm font-mono text-muted-foreground mt-0.5" dir="ltr">{formattedTime}</p>
                                        </div>
                                    </div>
                                    {prayer.id !== 'sunrise' && (
                                        <button onClick={() => toggleComplete(prayer.id)}
                                            className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors",
                                                isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-muted-foreground/30 text-transparent hover:border-green-500/50')}>
                                            <CheckCircle2 className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-4 text-center text-sm text-muted-foreground">
                        أديت <span className="text-primary font-bold">{completedPrayers.length}</span> من <span className="font-bold">5</span> صلوات اليوم
                    </div>
                </section>
            </div>

            {/* Qibla Modal */}
            <AnimatePresence>
                {showQibla && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setShowQibla(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-md bg-card rounded-3xl p-6 space-y-4 border border-border/50" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center">
                                <button onClick={() => setShowQibla(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">تحديد القبلة</h3>
                            </div>
                            <div className="flex flex-col items-center gap-4 py-6">
                                <div className="relative w-48 h-48">
                                    <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                                    <div className="absolute inset-2 rounded-full border-2 border-primary/10" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-center">
                                            <Compass className="w-16 h-16 text-primary mx-auto mb-2 animate-pulse" />
                                            <p className="text-2xl font-bold text-primary">136°</p>
                                            <p className="text-xs text-muted-foreground">جنوب شرق</p>
                                        </div>
                                    </div>
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1"><span className="text-xs font-bold text-foreground">ش</span></div>
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1"><span className="text-xs font-bold text-foreground">ج</span></div>
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1"><span className="text-xs font-bold text-foreground">غ</span></div>
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1"><span className="text-xs font-bold text-foreground">شر</span></div>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground">المسافة إلى الكعبة المشرفة</p>
                                    <p className="text-lg font-bold text-foreground mt-1">1,347 كم</p>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Prayer Log Modal */}
            <AnimatePresence>
                {showPrayerLog && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={() => setShowPrayerLog(false)}>
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }}
                            className="w-full max-w-lg bg-card rounded-t-3xl p-6 space-y-4 border-t border-border/50 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center sticky top-0 bg-card pb-2">
                                <button onClick={() => setShowPrayerLog(false)}><X className="w-6 h-6 text-muted-foreground" /></button>
                                <h3 className="text-lg font-bold text-foreground">سجل الصلوات — هذا الأسبوع</h3>
                            </div>
                            <div className="space-y-3">
                                {mockLog.map((dayLog, i) => (
                                    <div key={i} className="bg-muted/20 rounded-xl p-3 border border-border/30">
                                        <h4 className="font-bold text-sm text-foreground mb-2 text-right">{dayLog.day}</h4>
                                        <div className="flex gap-2 justify-center">
                                            {dayLog.prayers.map((p, j) => (
                                                <div key={j} className="flex flex-col items-center gap-1">
                                                    <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs",
                                                        p.done ? 'bg-green-500/20 text-green-500' : 'bg-muted text-muted-foreground/30')}>
                                                        {p.done ? '✓' : '✕'}
                                                    </div>
                                                    <span className="text-[10px] text-muted-foreground">{p.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
                                <p className="text-sm text-muted-foreground">نسبة المحافظة هذا الأسبوع</p>
                                <p className="text-3xl font-bold text-primary mt-1">{Math.round(mockLog.flatMap(d => d.prayers).filter(p => p.done).length / mockLog.flatMap(d => d.prayers).length * 100)}%</p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
