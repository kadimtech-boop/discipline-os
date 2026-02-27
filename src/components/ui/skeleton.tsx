'use client';

import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("animate-pulse rounded-xl bg-muted/50", className)}
            {...props}
        />
    );
}

export function CardSkeleton() {
    return (
        <div className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
        </div>
    );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-card rounded-2xl border border-border/50 p-4 shadow-sm flex items-center gap-4">
                    <Skeleton className="w-6 h-6 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="w-10 h-10 rounded-full" />
                </div>
            ))}
        </div>
    );
}

export function PageSkeleton() {
    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="px-6 pt-10 pb-6 bg-card border-b border-border/50">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="h-4 w-32" />
            </header>
            <div className="px-6 mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <CardSkeleton />
                    <CardSkeleton />
                </div>
                <ListSkeleton count={3} />
            </div>
        </div>
    );
}
