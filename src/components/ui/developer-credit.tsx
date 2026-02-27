'use client';

import { motion } from 'framer-motion';
import { Instagram, CodeXml } from 'lucide-react';
import { cn } from '@/lib/utils';

export function DeveloperCredit({ className }: { className?: string }) {
    return (
        <motion.a
            href="https://www.instagram.com/_.vrr"
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className={cn(
                "group relative inline-flex items-center justify-center gap-2",
                "px-5 py-2.5 rounded-full overflow-hidden",
                "bg-card/30 hover:bg-card/60 border border-border/30 hover:border-primary/40",
                "backdrop-blur-md shadow-lg hover:shadow-primary/20",
                "transition-all duration-500 ease-out",
                "cursor-pointer z-50",
                className
            )}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative flex items-center flex-row-reverse gap-2 text-[11px] sm:text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors" dir="ltr">
                <span className="flex items-center gap-1.5">
                    © 2026 |
                </span>
                <span className="flex items-center gap-1.5">
                    <CodeXml className="w-3.5 h-3.5 text-primary group-hover:animate-pulse" />
                    Developed by
                </span>
                <span className="font-bold text-foreground group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-purple-500 transition-colors shrink-0">
                    Coder Kadhim Zeyad
                </span>
                <Instagram className="w-4 h-4 text-pink-500 group-hover:scale-110 transition-transform shrink-0" />
            </div>
        </motion.a>
    );
}
