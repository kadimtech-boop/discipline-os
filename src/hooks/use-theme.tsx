'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface ThemeConfig {
    id: string;
    name: string;
    emoji: string;
    primary: string;
    primaryForeground: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    muted: string;
    mutedForeground: string;
    secondary: string;
    accent: string;
    border: string;
    gradient: string;
}

export const themes: ThemeConfig[] = [
    {
        id: 'default',
        name: 'بنفسجي',
        emoji: '💜',
        primary: '#6a25f4',
        primaryForeground: '#ffffff',
        background: 'oklch(0.145 0 0)',
        foreground: 'oklch(0.985 0 0)',
        card: 'oklch(0.205 0 0)',
        cardForeground: 'oklch(0.985 0 0)',
        muted: 'oklch(0.269 0 0)',
        mutedForeground: 'oklch(0.708 0 0)',
        secondary: 'oklch(0.269 0 0)',
        accent: 'oklch(0.269 0 0)',
        border: 'oklch(1 0 0 / 10%)',
        gradient: 'from-purple-600 to-indigo-600',
    },
    {
        id: 'ocean',
        name: 'محيط',
        emoji: '🌊',
        primary: '#0891b2',
        primaryForeground: '#ffffff',
        background: 'oklch(0.14 0.01 240)',
        foreground: 'oklch(0.985 0 0)',
        card: 'oklch(0.20 0.015 240)',
        cardForeground: 'oklch(0.985 0 0)',
        muted: 'oklch(0.27 0.01 240)',
        mutedForeground: 'oklch(0.708 0 0)',
        secondary: 'oklch(0.27 0.01 240)',
        accent: 'oklch(0.27 0.015 240)',
        border: 'oklch(1 0 0 / 10%)',
        gradient: 'from-cyan-600 to-blue-600',
    },
    {
        id: 'sunset',
        name: 'غروب',
        emoji: '🌅',
        primary: '#f97316',
        primaryForeground: '#ffffff',
        background: 'oklch(0.14 0.01 30)',
        foreground: 'oklch(0.985 0 0)',
        card: 'oklch(0.20 0.015 30)',
        cardForeground: 'oklch(0.985 0 0)',
        muted: 'oklch(0.27 0.01 30)',
        mutedForeground: 'oklch(0.708 0 0)',
        secondary: 'oklch(0.27 0.01 30)',
        accent: 'oklch(0.27 0.015 30)',
        border: 'oklch(1 0 0 / 10%)',
        gradient: 'from-orange-500 to-red-600',
    },
    {
        id: 'forest',
        name: 'غابة',
        emoji: '🌲',
        primary: '#16a34a',
        primaryForeground: '#ffffff',
        background: 'oklch(0.14 0.01 150)',
        foreground: 'oklch(0.985 0 0)',
        card: 'oklch(0.20 0.015 150)',
        cardForeground: 'oklch(0.985 0 0)',
        muted: 'oklch(0.27 0.01 150)',
        mutedForeground: 'oklch(0.708 0 0)',
        secondary: 'oklch(0.27 0.01 150)',
        accent: 'oklch(0.27 0.015 150)',
        border: 'oklch(1 0 0 / 10%)',
        gradient: 'from-green-600 to-emerald-600',
    },
    {
        id: 'ramadan',
        name: 'رمضان',
        emoji: '🌙',
        primary: '#d4a017',
        primaryForeground: '#1a1a1a',
        background: 'oklch(0.13 0.02 280)',
        foreground: 'oklch(0.985 0.01 90)',
        card: 'oklch(0.19 0.025 280)',
        cardForeground: 'oklch(0.985 0.01 90)',
        muted: 'oklch(0.25 0.02 280)',
        mutedForeground: 'oklch(0.70 0.02 90)',
        secondary: 'oklch(0.25 0.02 280)',
        accent: 'oklch(0.25 0.025 280)',
        border: 'oklch(1 0.02 90 / 10%)',
        gradient: 'from-amber-500 to-yellow-600',
    },
    {
        id: 'rose',
        name: 'وردي',
        emoji: '🌸',
        primary: '#e11d48',
        primaryForeground: '#ffffff',
        background: 'oklch(0.14 0.01 350)',
        foreground: 'oklch(0.985 0 0)',
        card: 'oklch(0.20 0.015 350)',
        cardForeground: 'oklch(0.985 0 0)',
        muted: 'oklch(0.27 0.01 350)',
        mutedForeground: 'oklch(0.708 0 0)',
        secondary: 'oklch(0.27 0.01 350)',
        accent: 'oklch(0.27 0.015 350)',
        border: 'oklch(1 0 0 / 10%)',
        gradient: 'from-rose-500 to-pink-600',
    },
];

interface ThemeContextType {
    currentTheme: ThemeConfig;
    setTheme: (themeId: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
    currentTheme: themes[0],
    setTheme: () => { },
});

export function useTheme() {
    return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(themes[0]);

    useEffect(() => {
        const saved = localStorage.getItem('discipline-os-theme');
        if (saved) {
            const found = themes.find(t => t.id === saved);
            if (found) {
                setCurrentTheme(found);
                applyTheme(found);
            }
        }
    }, []);

    const applyTheme = (theme: ThemeConfig) => {
        const root = document.documentElement;
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--primary-foreground', theme.primaryForeground);
        root.style.setProperty('--background', theme.background);
        root.style.setProperty('--foreground', theme.foreground);
        root.style.setProperty('--card', theme.card);
        root.style.setProperty('--card-foreground', theme.cardForeground);
        root.style.setProperty('--muted', theme.muted);
        root.style.setProperty('--muted-foreground', theme.mutedForeground);
        root.style.setProperty('--secondary', theme.secondary);
        root.style.setProperty('--accent', theme.accent);
        root.style.setProperty('--border', theme.border);
        root.style.setProperty('--sidebar-primary', theme.primary);
        root.style.setProperty('--sidebar-primary-foreground', theme.primaryForeground);
    };

    const setTheme = (themeId: string) => {
        const theme = themes.find(t => t.id === themeId);
        if (theme) {
            setCurrentTheme(theme);
            applyTheme(theme);
            localStorage.setItem('discipline-os-theme', themeId);
        }
    };

    return (
        <ThemeContext.Provider value={{ currentTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
