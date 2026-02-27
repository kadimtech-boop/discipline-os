'use client';

import { useState, useRef } from 'react';
import { Share2, Download, X, Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import type { Achievement, LevelInfo, UserStats } from '@/hooks/use-xp';

interface ShareAchievementProps {
    achievement: Achievement;
    levelInfo: LevelInfo;
    stats: UserStats;
    onClose: () => void;
}

export function ShareAchievementModal({ achievement, levelInfo, stats, onClose }: ShareAchievementProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [copied, setCopied] = useState(false);
    const [shared, setShared] = useState(false);

    const generateImage = (): Promise<Blob | null> => {
        return new Promise((resolve) => {
            const canvas = canvasRef.current;
            if (!canvas) { resolve(null); return; }

            const ctx = canvas.getContext('2d');
            if (!ctx) { resolve(null); return; }

            const w = 600, h = 400;
            canvas.width = w;
            canvas.height = h;

            // Background gradient
            const gradient = ctx.createLinearGradient(0, 0, w, h);
            gradient.addColorStop(0, '#1a0533');
            gradient.addColorStop(0.5, '#2d1b69');
            gradient.addColorStop(1, '#0d0d0d');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);

            // Decorative circles
            ctx.globalAlpha = 0.05;
            ctx.fillStyle = '#6a25f4';
            ctx.beginPath();
            ctx.arc(50, 50, 150, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(w - 50, h - 50, 120, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;

            // Emoji
            ctx.font = '64px serif';
            ctx.textAlign = 'center';
            ctx.fillText(achievement.emoji, w / 2, 110);

            // Achievement title
            ctx.font = 'bold 28px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(achievement.title, w / 2, 165);

            // Description
            ctx.font = '16px sans-serif';
            ctx.fillStyle = '#a0a0b0';
            ctx.fillText(achievement.description, w / 2, 200);

            // XP Badge
            ctx.fillStyle = 'rgba(106, 37, 244, 0.2)';
            const badgeW = 120, badgeH = 36, badgeX = (w - badgeW) / 2, badgeY = 220;
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 18);
            ctx.fill();
            ctx.font = 'bold 14px sans-serif';
            ctx.fillStyle = '#a78bfa';
            ctx.fillText(`+${achievement.xpReward} XP`, w / 2, badgeY + 24);

            // Level info
            ctx.font = '14px sans-serif';
            ctx.fillStyle = '#6a25f4';
            ctx.fillText(`${levelInfo.emoji} ${'\u0627\u0644\u0645\u0633\u062a\u0648\u0649'} ${levelInfo.level} - ${levelInfo.title}`, w / 2, 300);

            // Stats
            ctx.font = '12px sans-serif';
            ctx.fillStyle = '#666680';
            ctx.fillText(`${stats.totalXP} XP \u0625\u062c\u0645\u0627\u0644\u064a`, w / 2, 330);

            // Footer
            ctx.font = 'bold 14px sans-serif';
            ctx.fillStyle = '#6a25f4';
            ctx.fillText('Discipline OS', w / 2, h - 30);

            ctx.font = '10px sans-serif';
            ctx.fillStyle = '#444460';
            ctx.fillText('\u0646\u0638\u0627\u0645 \u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0627\u0646\u0636\u0628\u0627\u0637 \u0648\u0627\u0644\u0625\u0646\u062a\u0627\u062c\u064a\u0629', w / 2, h - 14);

            canvas.toBlob((blob) => resolve(blob), 'image/png');
        });
    };

    const handleShare = async () => {
        const blob = await generateImage();
        if (!blob) return;

        if (navigator.share) {
            try {
                const file = new File([blob], 'achievement.png', { type: 'image/png' });
                await navigator.share({
                    title: `${achievement.emoji} ${achievement.title}`,
                    text: `حققت إنجاز "${achievement.title}" في Discipline OS! 🏆`,
                    files: [file],
                });
                setShared(true);
            } catch (err) {
                // Fallback to download
                handleDownload();
            }
        } else {
            handleDownload();
        }
    };

    const handleDownload = async () => {
        const blob = await generateImage();
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `achievement-${achievement.id}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setShared(true);
    };

    const handleCopyText = () => {
        const text = `${achievement.emoji} حققت إنجاز "${achievement.title}" في Discipline OS!\n${achievement.description}\n+${achievement.xpReward} XP 🏆`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4" onClick={onClose}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-sm bg-card rounded-3xl p-6 space-y-5 border border-border/50 shadow-2xl" onClick={e => e.stopPropagation()}>

                {/* Preview Card */}
                <div className="bg-gradient-to-br from-purple-900/50 via-primary/20 to-indigo-900/50 rounded-2xl p-6 text-center border border-primary/10">
                    <div className="text-5xl mb-3">{achievement.emoji}</div>
                    <h3 className="text-xl font-bold text-foreground">{achievement.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                    <span className="inline-block mt-3 text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">+{achievement.xpReward} XP</span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                    <button onClick={handleShare}
                        className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                        <Share2 className="w-4 h-4" />
                        {shared ? 'تمت المشاركة! ✓' : 'مشاركة الإنجاز'}
                    </button>
                    <div className="flex gap-2">
                        <button onClick={handleDownload}
                            className="flex-1 py-3 rounded-2xl bg-muted/50 text-foreground font-bold text-sm flex items-center justify-center gap-2 border border-border/50 hover:bg-muted transition-colors">
                            <Download className="w-4 h-4" />
                            تحميل
                        </button>
                        <button onClick={handleCopyText}
                            className="flex-1 py-3 rounded-2xl bg-muted/50 text-foreground font-bold text-sm flex items-center justify-center gap-2 border border-border/50 hover:bg-muted transition-colors">
                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            {copied ? 'تم النسخ!' : 'نسخ النص'}
                        </button>
                    </div>
                </div>

                {/* Close */}
                <button onClick={onClose} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">إغلاق</button>

                {/* Hidden Canvas */}
                <canvas ref={canvasRef} className="hidden" />
            </motion.div>
        </motion.div>
    );
}
