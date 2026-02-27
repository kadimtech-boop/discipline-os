'use client';

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { fetchTodayActivitySummary } from '@/lib/supabase/db';
import { createClient } from '@/lib/supabase/client';

// ─── XP Configuration ───
const XP_PER_HABIT = 15;
const XP_PER_PRAYER = 20;
const XP_PER_TASK = 25;
const XP_PER_WORKOUT = 30;
const XP_PER_STUDY_HOUR = 10;

const LEVELS = [
    { level: 1, title: 'مبتدئ', xpRequired: 0, emoji: '🌱' },
    { level: 2, title: 'مجتهد', xpRequired: 100, emoji: '📚' },
    { level: 3, title: 'ملتزم', xpRequired: 300, emoji: '⭐' },
    { level: 4, title: 'متمرس', xpRequired: 600, emoji: '🔥' },
    { level: 5, title: 'خبير', xpRequired: 1000, emoji: '💎' },
    { level: 6, title: 'متقدم', xpRequired: 1500, emoji: '🏆' },
    { level: 7, title: 'محترف', xpRequired: 2200, emoji: '👑' },
    { level: 8, title: 'أسطوري', xpRequired: 3000, emoji: '🌟' },
    { level: 9, title: 'ملهم', xpRequired: 4000, emoji: '🦅' },
    { level: 10, title: 'حكيم', xpRequired: 5500, emoji: '🧠' },
];

export interface Achievement {
    id: string;
    title: string;
    description: string;
    emoji: string;
    xpReward: number;
    condition: (stats: UserStats) => boolean;
    unlocked?: boolean;
}

export interface UserStats {
    totalHabitsCompleted: number;
    totalPrayersCompleted: number;
    totalTasksCompleted: number;
    totalWorkouts: number;
    longestStreak: number;
    totalXP: number;
    currentLevel: number;
}

export interface LevelInfo {
    level: number;
    title: string;
    emoji: string;
    xpRequired: number;
    xpForNext: number;
    xpProgress: number;
    progressPercent: number;
}

const ACHIEVEMENTS: Achievement[] = [
    { id: 'first_habit', title: 'البداية', description: 'أكمل أول عادة', emoji: '🎯', xpReward: 50, condition: (s) => s.totalHabitsCompleted >= 1 },
    { id: 'habits_10', title: 'بناء العادات', description: 'أكمل 10 عادات', emoji: '🔄', xpReward: 100, condition: (s) => s.totalHabitsCompleted >= 10 },
    { id: 'habits_50', title: 'آلة العادات', description: 'أكمل 50 عادة', emoji: '⚡', xpReward: 250, condition: (s) => s.totalHabitsCompleted >= 50 },
    { id: 'first_prayer', title: 'مصلّي', description: 'سجّل أول صلاة', emoji: '🕌', xpReward: 50, condition: (s) => s.totalPrayersCompleted >= 1 },
    { id: 'prayers_25', title: 'مواظب', description: 'سجّل 25 صلاة', emoji: '📿', xpReward: 150, condition: (s) => s.totalPrayersCompleted >= 25 },
    { id: 'prayers_100', title: 'حافظ على الصلاة', description: 'سجّل 100 صلاة', emoji: '🌙', xpReward: 300, condition: (s) => s.totalPrayersCompleted >= 100 },
    { id: 'first_task', title: 'منجز', description: 'أكمل أول مهمة', emoji: '✅', xpReward: 50, condition: (s) => s.totalTasksCompleted >= 1 },
    { id: 'tasks_20', title: 'منتج', description: 'أكمل 20 مهمة', emoji: '🚀', xpReward: 200, condition: (s) => s.totalTasksCompleted >= 20 },
    { id: 'first_workout', title: 'رياضي', description: 'أكمل أول تمرين', emoji: '💪', xpReward: 50, condition: (s) => s.totalWorkouts >= 1 },
    { id: 'workouts_10', title: 'لياقة عالية', description: 'أكمل 10 تمارين', emoji: '🏋️', xpReward: 200, condition: (s) => s.totalWorkouts >= 10 },
    { id: 'streak_3', title: 'ثلاثة أيام', description: 'حقق سلسلة 3 أيام', emoji: '🔥', xpReward: 75, condition: (s) => s.longestStreak >= 3 },
    { id: 'streak_7', title: 'أسبوع كامل', description: 'حقق سلسلة 7 أيام', emoji: '🌟', xpReward: 200, condition: (s) => s.longestStreak >= 7 },
    { id: 'streak_30', title: 'شهر من الانضباط', description: 'حقق سلسلة 30 يوم', emoji: '👑', xpReward: 500, condition: (s) => s.longestStreak >= 30 },
    { id: 'level_5', title: 'خبير الانضباط', description: 'وصل للمستوى 5', emoji: '💎', xpReward: 300, condition: (s) => s.currentLevel >= 5 },
];

export function useXP() {
    const [stats, setStats] = useState<UserStats>({
        totalHabitsCompleted: 0,
        totalPrayersCompleted: 0,
        totalTasksCompleted: 0,
        totalWorkouts: 0,
        longestStreak: 0,
        totalXP: 0,
        currentLevel: 1,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const supabase = createClient();

            // Fetch total counts
            const [habitsRes, prayersRes, tasksRes, workoutsRes] = await Promise.all([
                supabase.from('habit_logs').select('*', { count: 'exact', head: true }),
                supabase.from('prayer_logs').select('*', { count: 'exact', head: true }),
                supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
                supabase.from('fitness_logs').select('*', { count: 'exact', head: true }),
            ]);

            const totalHabits = habitsRes.count || 0;
            const totalPrayers = prayersRes.count || 0;
            const totalTasks = tasksRes.count || 0;
            const totalWorkouts = workoutsRes.count || 0;

            // Calculate XP
            const xp = (totalHabits * XP_PER_HABIT) +
                (totalPrayers * XP_PER_PRAYER) +
                (totalTasks * XP_PER_TASK) +
                (totalWorkouts * XP_PER_WORKOUT);

            // Calculate level
            let currentLevel = 1;
            for (const lvl of LEVELS) {
                if (xp >= lvl.xpRequired) {
                    currentLevel = lvl.level;
                }
            }

            setStats({
                totalHabitsCompleted: totalHabits,
                totalPrayersCompleted: totalPrayers,
                totalTasksCompleted: totalTasks,
                totalWorkouts: totalWorkouts,
                longestStreak: 0, // Calculated separately
                totalXP: xp,
                currentLevel,
            });
        } catch (err) {
            console.error('Failed to load XP stats:', err);
        }
        setLoading(false);
    };

    const getLevelInfo = (): LevelInfo => {
        const currentLvl = LEVELS.find(l => l.level === stats.currentLevel) || LEVELS[0];
        const nextLvl = LEVELS.find(l => l.level === stats.currentLevel + 1);

        const xpForNext = nextLvl ? nextLvl.xpRequired : currentLvl.xpRequired;
        const xpProgress = stats.totalXP - currentLvl.xpRequired;
        const xpRange = xpForNext - currentLvl.xpRequired;
        const progressPercent = xpRange > 0 ? Math.min(100, Math.round((xpProgress / xpRange) * 100)) : 100;

        return {
            level: currentLvl.level,
            title: currentLvl.title,
            emoji: currentLvl.emoji,
            xpRequired: currentLvl.xpRequired,
            xpForNext,
            xpProgress,
            progressPercent,
        };
    };

    const getAchievements = (): Achievement[] => {
        return ACHIEVEMENTS.map(a => ({
            ...a,
            unlocked: a.condition(stats),
        }));
    };

    const getUnlockedCount = (): number => {
        return ACHIEVEMENTS.filter(a => a.condition(stats)).length;
    };

    return { stats, loading, getLevelInfo, getAchievements, getUnlockedCount, totalAchievements: ACHIEVEMENTS.length };
}
