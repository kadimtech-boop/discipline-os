'use client';

import { ChevronLeft } from 'lucide-react';

interface SubPageHeaderProps {
    title: string;
    onBack: () => void;
}

export function SubPageHeader({ title, onBack }: SubPageHeaderProps) {
    return (
        <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                    <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                </button>
                <h1 className="text-xl font-bold text-foreground">{title}</h1>
            </div>
        </header>
    );
}
