'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CheckSquare, Dumbbell, BarChart3, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SoundManager } from "@/lib/sounds";

const navItems = [
    { href: '/', icon: Home, label: 'الرئيسية' },
    { href: '/tasks', icon: CheckSquare, label: 'المهام' },
    { href: '/workout', icon: Dumbbell, label: 'تمرين' },
    { href: '/stats', icon: BarChart3, label: 'إحصائيات' },
    { href: '/profile', icon: User, label: 'حسابي' },
];

export function BottomNav() {
    const pathname = usePathname();

    // Hide nav on auth pages
    if (pathname === '/login' || pathname === '/signup' || pathname.startsWith('/auth')) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center w-full pointer-events-none">
            <div className="w-full max-w-md bg-background/80 backdrop-blur-md border-t border-border/50 px-6 py-3 pb-safe pointer-events-auto shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)] rounded-t-[2.5rem]">
                <nav className="flex justify-between items-center relative gap-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        // Optional styling for active item
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => {
                                    if (!isActive) SoundManager.playTick();
                                }}
                                className={cn(
                                    'flex flex-col items-center justify-center w-full h-14 transition-all duration-300 relative group',
                                    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                                )}
                            >
                                <div
                                    className={cn(
                                        'flex items-center justify-center p-2 rounded-2xl transition-all duration-300',
                                        isActive ? 'bg-primary/10 scale-110' : 'group-hover:bg-muted/50'
                                    )}
                                >
                                    <Icon className={cn("w-6 h-6", isActive && "fill-primary/20")} strokeWidth={isActive ? 2.5 : 2} />
                                </div>
                                {isActive && (
                                    <span className="text-[10px] font-bold mt-1 absolute -bottom-1 opacity-100 transition-opacity">
                                        {item.label}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
