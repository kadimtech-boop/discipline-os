'use client';

import { useState } from 'react';
import { Trophy, Lock, Sparkles, Star, Flame, Target, CheckCircle2, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useXP, type Achievement } from '@/hooks/use-xp';
import { PageSkeleton } from '@/components/ui/skeleton';
import { ShareAchievementModal } from '@/components/share-achievement';

export default function StatsPage() {
    const { stats, loading, getLevelInfo, getAchievements, getUnlockedCount, totalAchievements } = useXP();
    const [shareAchievement, setShareAchievement] = useState<Achievement | null>(null);

    if (loading) return <PageSkeleton />;

    const levelInfo = getLevelInfo();
    const achievements = getAchievements();
    const unlockedAchievements = achievements.filter(a => a.unlocked);
    const lockedAchievements = achievements.filter(a => !a.unlocked);

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <header className="px-6 pt-10 pb-6 bg-card border-b border-border/50 sticky top-0 z-40 backdrop-blur-md bg-card/80">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">الإحصائيات</h1>
                        <p className="text-sm text-muted-foreground mt-1">تقدمك وإنجازاتك</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center">
                        <Trophy className="w-5 h-5" />
                    </div>
                </div>
            </header>

            <div className="px-6 mt-6 space-y-6">
                {/* Level Card */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-purple-600 via-primary to-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 opacity-10">
                        <Sparkles className="w-32 h-32" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="text-4xl">{levelInfo.emoji}</div>
                            <div>
                                <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">المستوى {levelInfo.level}</span>
                                <h2 className="text-2xl font-bold">{levelInfo.title}</h2>
                            </div>
                        </div>
                        <div className="mb-2 flex justify-between text-sm">
                            <span className="text-white/80">{stats.totalXP} XP</span>
                            <span className="text-white/60">{levelInfo.xpForNext} XP</span>
                        </div>
                        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${levelInfo.progressPercent}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="h-full bg-white rounded-full"
                            />
                        </div>
                        <p className="text-xs text-white/60 mt-2">{levelInfo.progressPercent}% للمستوى التالي</p>
                    </div>
                </motion.section>

                {/* Stats Summary */}
                <section className="grid grid-cols-2 gap-3">
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-muted-foreground">عادات مكتملة</span>
                        </div>
                        <span className="text-3xl font-bold text-foreground font-mono">{stats.totalHabitsCompleted}</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                        className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                <Star className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-muted-foreground">صلوات مسجلة</span>
                        </div>
                        <span className="text-3xl font-bold text-foreground font-mono">{stats.totalPrayersCompleted}</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                <Target className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-muted-foreground">مهام منجزة</span>
                        </div>
                        <span className="text-3xl font-bold text-foreground font-mono">{stats.totalTasksCompleted}</span>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                        className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
                                <Flame className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-semibold text-muted-foreground">تمارين مسجلة</span>
                        </div>
                        <span className="text-3xl font-bold text-foreground font-mono">{stats.totalWorkouts}</span>
                    </motion.div>
                </section>

                {/* Achievements Section */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-foreground">الإنجازات</h2>
                        <span className="text-sm text-primary font-bold">{getUnlockedCount()}/{totalAchievements}</span>
                    </div>

                    {/* Unlocked */}
                    {unlockedAchievements.length > 0 && (
                        <div className="space-y-3 mb-4">
                            {unlockedAchievements.map((a, i) => (
                                <motion.div
                                    key={a.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="p-4 rounded-2xl bg-card border border-primary/20 shadow-sm flex items-center gap-4"
                                >
                                    <div className="text-3xl">{a.emoji}</div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-foreground">{a.title}</h4>
                                        <p className="text-xs text-muted-foreground">{a.description}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">+{a.xpReward} XP</span>
                                        <button onClick={() => setShareAchievement(a)}
                                            className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                                            <Share2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* Locked */}
                    {lockedAchievements.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-muted-foreground">إنجازات مقفلة</h3>
                            {lockedAchievements.map((a) => (
                                <div key={a.id} className="p-4 rounded-2xl bg-card/50 border border-border/30 flex items-center gap-4 opacity-50">
                                    <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center">
                                        <Lock className="w-5 h-5 text-muted-foreground" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-muted-foreground">{a.title}</h4>
                                        <p className="text-xs text-muted-foreground">{a.description}</p>
                                    </div>
                                    <span className="text-xs font-bold text-muted-foreground bg-muted/30 px-2 py-1 rounded-full">+{a.xpReward} XP</span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Share Modal */}
            <AnimatePresence>
                {shareAchievement && (
                    <ShareAchievementModal
                        achievement={shareAchievement}
                        levelInfo={levelInfo}
                        stats={stats}
                        onClose={() => setShareAchievement(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
