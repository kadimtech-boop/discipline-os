'use client';

import { useState, useEffect } from 'react';
import { User, Shield, Bell, Moon, Languages, ChevronLeft, LogOut, Settings, Award, BarChart3, Palette, Camera, Save, X, Eye, EyeOff, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { useTheme as useAppTheme, themes as appThemes } from '@/hooks/use-theme';
import { SoundManager } from '@/lib/sounds';
import { subscribeToPushNotifications, unsubscribeFromPushNotifications } from '@/lib/push';
import { DeveloperCredit } from '@/components/ui/developer-credit';

// Sub-page types
type SubPage = null | 'personal-info' | 'security' | 'notifications' | 'appearance' | 'language' | 'theme' | 'achievements' | 'reports';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<SupabaseUser | null>(null);
    const [subPage, setSubPage] = useState<SubPage>(null);
    const [loading, setLoading] = useState(true);

    // Personal info editing
    const [editName, setEditName] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Security
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showOldPass, setShowOldPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);

    // Preferences
    const [notifications, setNotifications] = useState({ prayer: true, habits: true, tasks: true, weekly: false });
    const [darkMode, setDarkMode] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(SoundManager.getEnabled());
    const [language, setLanguage] = useState('ar');
    const { currentTheme, setTheme: changeTheme } = useAppTheme();

    useEffect(() => {
        const fetchUser = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                setEditName(user.user_metadata?.full_name || user.user_metadata?.name || '');
            }
            setLoading(false);
        };
        fetchUser();
    }, []);

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    const handleSaveName = async () => {
        setSaving(true);
        setSaveMessage(null);
        try {
            const supabase = createClient();
            const { error } = await supabase.auth.updateUser({
                data: { full_name: editName, name: editName }
            });
            if (error) {
                setSaveMessage({ type: 'error', text: 'فشل الحفظ: ' + error.message });
            } else {
                setUser(prev => prev ? { ...prev, user_metadata: { ...prev.user_metadata, full_name: editName, name: editName } } : null);
                setSaveMessage({ type: 'success', text: 'تم حفظ الاسم بنجاح ✓' });
            }
        } catch {
            setSaveMessage({ type: 'error', text: 'حدث خطأ غير متوقع' });
        }
        setSaving(false);
    };

    const handleChangePassword = async () => {
        setSaving(true);
        setSaveMessage(null);
        if (newPassword.length < 6) {
            setSaveMessage({ type: 'error', text: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
            setSaving(false);
            return;
        }
        if (newPassword !== confirmPassword) {
            setSaveMessage({ type: 'error', text: 'كلمتا المرور غير متطابقتين' });
            setSaving(false);
            return;
        }
        try {
            const supabase = createClient();
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) {
                setSaveMessage({ type: 'error', text: 'فشل التحديث: ' + error.message });
            } else {
                setSaveMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح ✓' });
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
            }
        } catch {
            setSaveMessage({ type: 'error', text: 'حدث خطأ غير متوقع' });
        }
        setSaving(false);
    };

    const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'مستخدم';
    const displayEmail = user?.email || 'غير محدد';
    const avatarUrl = user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id || 'default'}`;
    const provider = user?.app_metadata?.provider || 'email';

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    // ========== SUB-PAGES ==========

    // Personal Info Sub-page
    if (subPage === 'personal-info') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => { setSubPage(null); setSaveMessage(null); }} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">المعلومات الشخصية</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-6">
                    {/* Avatar */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-primary/30">
                                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover bg-muted" />
                            </div>
                        </div>
                    </div>
                    {/* Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-foreground">الاسم الكامل</label>
                        <input type="text" value={editName} onChange={e => setEditName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                    </div>
                    {/* Email (read-only) */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-foreground">البريد الإلكتروني</label>
                        <input type="email" value={displayEmail} readOnly
                            className="w-full px-4 py-3 rounded-xl bg-muted/30 border border-border/30 text-muted-foreground text-right cursor-not-allowed" />
                        <p className="text-xs text-muted-foreground">لا يمكن تغيير البريد الإلكتروني</p>
                    </div>
                    {/* Provider */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-foreground">طريقة التسجيل</label>
                        <div className="px-4 py-3 rounded-xl bg-muted/30 border border-border/30 text-muted-foreground text-right">
                            {provider === 'google' ? 'Google حساب' : provider === 'github' ? 'GitHub حساب' : 'البريد الإلكتروني'}
                        </div>
                    </div>
                    {/* Save messages */}
                    {saveMessage && (
                        <div className={cn("px-4 py-3 rounded-xl text-sm font-bold text-center", saveMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20')}>
                            {saveMessage.text}
                        </div>
                    )}
                    {/* Save Button */}
                    <button onClick={handleSaveName} disabled={saving || editName === displayName}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                        <span>{saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}</span>
                    </button>
                </div>
            </div>
        );
    }

    // Security Sub-page
    if (subPage === 'security') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => { setSubPage(null); setSaveMessage(null); }} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">الأمان والخصوصية</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-6">
                    {provider === 'google' ? (
                        <div className="px-4 py-6 rounded-xl bg-muted/30 border border-border/30 text-center">
                            <Shield className="w-12 h-12 text-primary mx-auto mb-3" />
                            <h3 className="text-lg font-bold text-foreground mb-1">حساب Google</h3>
                            <p className="text-sm text-muted-foreground">تتم إدارة أمان حسابك من خلال Google. قم بتغيير كلمة المرور من إعدادات حسابك في Google.</p>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-lg font-bold text-foreground">تغيير كلمة المرور</h3>
                            {/* New Password */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">كلمة المرور الجديدة</label>
                                <div className="relative">
                                    <input type={showNewPass ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30 pr-12" />
                                    <button onClick={() => setShowNewPass(!showNewPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                        {showNewPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            {/* Confirm Password */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-foreground">تأكيد كلمة المرور</label>
                                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/30" />
                            </div>
                        </>
                    )}
                    {saveMessage && (
                        <div className={cn("px-4 py-3 rounded-xl text-sm font-bold text-center", saveMessage.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20')}>
                            {saveMessage.text}
                        </div>
                    )}
                    {provider !== 'google' && (
                        <button onClick={handleChangePassword} disabled={saving || !newPassword || !confirmPassword}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield className="w-5 h-5" />}
                            <span>{saving ? 'جاري التحديث...' : 'تحديث كلمة المرور'}</span>
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // Notifications Sub-page
    if (subPage === 'notifications') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSubPage(null)} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">الإشعارات</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-4">
                    {[
                        { key: 'prayer' as const, label: 'تنبيهات الصلاة', desc: 'إشعار قبل كل صلاة' },
                        { key: 'habits' as const, label: 'تذكير العادات', desc: 'تذكير يومي بالعادات' },
                        { key: 'tasks' as const, label: 'تنبيهات المهام', desc: 'إشعار المهام المستحقة' },
                        { key: 'weekly' as const, label: 'التقرير الأسبوعي', desc: 'ملخص أسبوعي للإنجازات' },
                    ].map(item => (
                        <div key={item.key} className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50">
                            <div className="text-right">
                                <h4 className="font-bold text-sm text-foreground">{item.label}</h4>
                                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                            </div>
                            <button onClick={async () => {
                                const newState = !notifications[item.key];
                                setNotifications(prev => ({ ...prev, [item.key]: newState }));

                                if (newState) {
                                    // Try to subscribe to push notifications
                                    const result = await subscribeToPushNotifications();
                                    if (!result.success && result.error) {
                                        // If permission denied or failed, revert toggle
                                        console.error(result.error);
                                        setNotifications(prev => ({ ...prev, [item.key]: false }));
                                        alert('لم نتمكن من تفعيل الإشعارات. يرجى التأكد من السماح للإشعارات في إعدادات المتصفح.');
                                    }
                                } else {
                                    // If turning off the last notification type, optionally unsubscribe
                                    const willBeAllOff = Object.entries(notifications).every(([k, v]) => k === item.key ? !v : !v);
                                    if (willBeAllOff) {
                                        await unsubscribeFromPushNotifications();
                                    }
                                }
                            }}
                                className={cn("w-12 h-7 rounded-full transition-colors relative", notifications[item.key] ? 'bg-primary' : 'bg-muted')}>
                                <div className={cn("w-5 h-5 rounded-full bg-white absolute top-1 transition-all", notifications[item.key] ? 'right-1' : 'right-6')} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Appearance Sub-page
    if (subPage === 'appearance') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSubPage(null)} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">المظهر</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50">
                        <div className="text-right">
                            <h4 className="font-bold text-sm text-foreground">الوضع الداكن</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">تفعيل/تعطيل الوضع الداكن</p>
                        </div>
                        <button onClick={() => setDarkMode(!darkMode)}
                            className={cn("w-12 h-7 rounded-full transition-colors relative", darkMode ? 'bg-primary' : 'bg-muted')}>
                            <div className={cn("w-5 h-5 rounded-full bg-white absolute top-1 transition-all", darkMode ? 'right-1' : 'right-6')} />
                        </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50">
                        <div className="text-right">
                            <h4 className="font-bold text-sm text-foreground">المؤثرات الصوتية</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">تفعيل/تعطيل أصوات التنبيه والإنجازات</p>
                        </div>
                        <button onClick={() => {
                            const newState = !soundEnabled;
                            setSoundEnabled(newState);
                            SoundManager.setEnabled(newState);
                            if (newState) SoundManager.playPop(); // Test sound when turned on
                        }}
                            className={cn("w-12 h-7 rounded-full transition-colors relative", soundEnabled ? 'bg-primary' : 'bg-muted')}>
                            <div className={cn("w-5 h-5 rounded-full bg-white absolute top-1 transition-all", soundEnabled ? 'right-1' : 'right-6')} />
                        </button>
                    </div>
                    <div className="p-4 bg-card rounded-2xl border border-border/50">
                        <h4 className="font-bold text-sm text-foreground mb-3 text-right">ثيم التطبيق</h4>
                        <div className="grid grid-cols-3 gap-3">
                            {appThemes.map(t => (
                                <button key={t.id} onClick={() => changeTheme(t.id)}
                                    className={cn("p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all",
                                        currentTheme.id === t.id ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : 'border-border/30 hover:border-border/60')}>
                                    <div className="w-8 h-8 rounded-full" style={{ backgroundColor: t.primary }} />
                                    <span className="text-xl">{t.emoji}</span>
                                    <span className="text-[10px] font-bold text-foreground">{t.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Language Sub-page
    if (subPage === 'language') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSubPage(null)} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">اللغة</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-3">
                    {[
                        { code: 'ar', name: 'العربية', native: 'العربية', flag: '🇮🇶' },
                        { code: 'en', name: 'الإنجليزية', native: 'English', flag: '🇬🇧' },
                    ].map(lang => (
                        <button key={lang.code} onClick={() => setLanguage(lang.code)}
                            className={cn("w-full flex items-center gap-4 p-4 rounded-2xl border transition-all",
                                language === lang.code ? 'bg-primary/5 border-primary' : 'bg-card border-border/50')}>
                            <span className="text-2xl">{lang.flag}</span>
                            <div className="flex-1 text-right">
                                <h4 className="font-bold text-sm text-foreground">{lang.name}</h4>
                                <p className="text-xs text-muted-foreground">{lang.native}</p>
                            </div>
                            {language === lang.code && <Check className="w-5 h-5 text-primary" />}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // Achievements Sub-page
    if (subPage === 'achievements') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSubPage(null)} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">الشارات والمكافآت</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-4">
                    {[
                        { icon: '🔥', title: 'سلسلة 7 أيام', desc: 'أكمل العادات لمدة 7 أيام متتالية', unlocked: true },
                        { icon: '🏋️', title: 'رياضي نشيط', desc: 'أكمل 10 تمارين', unlocked: true },
                        { icon: '📿', title: 'محافظ على الصلاة', desc: 'صلِّ جميع الصلوات لمدة 30 يوم', unlocked: false },
                        { icon: '📚', title: 'قارئ مثابر', desc: 'اقرأ 100 صفحة', unlocked: false },
                        { icon: '🎯', title: 'منجز المهام', desc: 'أكمل 50 مهمة بوموودورو', unlocked: false },
                        { icon: '💪', title: 'المنضبط', desc: 'حقق مؤشر انضباط 90%', unlocked: false },
                    ].map((badge, i) => (
                        <div key={i} className={cn("flex items-center gap-4 p-4 rounded-2xl border", badge.unlocked ? 'bg-primary/5 border-primary/20' : 'bg-muted/20 border-border/30 opacity-50')}>
                            <div className="text-3xl">{badge.icon}</div>
                            <div className="flex-1 text-right">
                                <h4 className="font-bold text-sm text-foreground">{badge.title}</h4>
                                <p className="text-xs text-muted-foreground mt-0.5">{badge.desc}</p>
                            </div>
                            {badge.unlocked && <Check className="w-5 h-5 text-primary" />}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Reports Sub-page
    if (subPage === 'reports') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="px-6 pt-10 pb-4 bg-card border-b border-border/50">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSubPage(null)} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
                            <ChevronLeft className="w-5 h-5 text-foreground rotate-180" />
                        </button>
                        <h1 className="text-xl font-bold text-foreground">التقارير الأسبوعية</h1>
                    </div>
                </header>
                <div className="px-6 mt-6 space-y-4">
                    <div className="bg-card rounded-2xl border border-border/50 p-5">
                        <h3 className="text-lg font-bold text-foreground mb-4 text-right">ملخص هذا الأسبوع</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'المهام المنجزة', value: '12', icon: '✅' },
                                { label: 'ساعات التركيز', value: '8.5', icon: '⏱️' },
                                { label: 'العادات المكتملة', value: '85%', icon: '🔥' },
                                { label: 'الصلوات', value: '33/35', icon: '🕌' },
                            ].map((stat, i) => (
                                <div key={i} className="bg-muted/30 rounded-xl p-4 text-center">
                                    <div className="text-2xl mb-1">{stat.icon}</div>
                                    <div className="text-xl font-bold text-foreground">{stat.value}</div>
                                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ========== MAIN PROFILE PAGE ==========

    const menuSections = [
        {
            title: 'الحساب',
            items: [
                { icon: User, label: 'المعلومات الشخصية', desc: 'الاسم، البريد الإلكتروني', page: 'personal-info' as SubPage },
                { icon: Shield, label: 'الأمان والخصوصية', desc: 'كلمة المرور، المصادقة', page: 'security' as SubPage },
            ],
        },
        {
            title: 'التفضيلات',
            items: [
                { icon: Bell, label: 'الإشعارات', desc: 'التنبيهات، الأذان', page: 'notifications' as SubPage },
                { icon: Moon, label: 'المظهر', desc: 'الوضع الداكن، الألوان', page: 'appearance' as SubPage },
                { icon: Languages, label: 'اللغة', desc: language === 'ar' ? 'العربية' : 'English', page: 'language' as SubPage },
            ],
        },
        {
            title: 'الإنجازات',
            items: [
                { icon: Award, label: 'الشارات والمكافآت', desc: 'إنجازاتك', page: 'achievements' as SubPage },
                { icon: BarChart3, label: 'التقارير الأسبوعية', desc: 'إحصائيات متقدمة', page: 'reports' as SubPage },
            ],
        },
    ];

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Header */}
            <header className="px-6 pt-10 pb-6 bg-card border-b border-border/50">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-foreground">حسابي</h1>
                    <button onClick={() => setSubPage('appearance')} className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 text-foreground transition-colors">
                        <Settings className="w-5 h-5" />
                    </button>
                </div>

                {/* Profile Card */}
                <div className="flex items-center gap-4 bg-primary/5 border border-primary/20 rounded-2xl p-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary/30">
                        <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover bg-muted" />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-bold text-foreground">{displayName}</h2>
                        <p className="text-sm text-muted-foreground">{displayEmail}</p>
                        <div className="flex items-center gap-1 mt-1">
                            <div className="flex items-center gap-1 text-primary text-xs font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                                <Award className="w-3 h-3" />
                                <span>المستوى 7</span>
                            </div>
                            {provider === 'google' && (
                                <div className="flex items-center gap-1 text-xs font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">
                                    Google
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Menu Sections */}
            <div className="px-6 mt-6 space-y-8">
                {menuSections.map((section) => (
                    <section key={section.title}>
                        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">{section.title}</h3>
                        <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden divide-y divide-border/30">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.label}
                                        onClick={() => setSubPage(item.page)}
                                        className="w-full flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors text-right"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 text-right">
                                            <h4 className="font-bold text-sm text-foreground">{item.label}</h4>
                                            <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                                        </div>
                                        <ChevronLeft className="w-5 h-5 text-muted-foreground/50" />
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ))}

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive font-bold text-sm hover:bg-destructive/10 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span>تسجيل الخروج</span>
                </button>
            </div>

            {/* Developer Credit Footer */}
            <div className="mt-8 flex justify-center pb-8">
                <DeveloperCredit />
            </div>
        </div>
    );
}
