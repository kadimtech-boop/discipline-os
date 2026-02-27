'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Sparkles, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { DeveloperCredit } from '@/components/ui/developer-credit';

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>}>
            <LoginContent />
        </Suspense>
    );
}

function LoginContent() {
    const [mode, setMode] = useState<'login' | 'signup'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();

    // Inline validation
    const [emailTouched, setEmailTouched] = useState(false);
    const [passwordTouched, setPasswordTouched] = useState(false);
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const passwordValid = password.length >= 6;

    useEffect(() => { setMounted(true); }, []);

    // Handle OAuth PKCE code exchange (with guard for React StrictMode)
    const codeExchanged = useRef(false);
    useEffect(() => {
        const code = searchParams.get('code');
        if (code && !codeExchanged.current) {
            codeExchanged.current = true;
            // Clean URL immediately to prevent re-use
            window.history.replaceState({}, '', '/login');
            const exchangeCode = async () => {
                setLoading(true);
                try {
                    const supabase = createClient();
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error) {
                        // Check if user is already logged in despite the error
                        const { data: { session } } = await supabase.auth.getSession();
                        if (session) {
                            router.push('/');
                            router.refresh();
                            return;
                        }
                        setMessage({ type: 'error', text: 'فشل تسجيل الدخول بـ Google. حاول مرة أخرى.' });
                    } else {
                        router.push('/');
                        router.refresh();
                    }
                } catch {
                    setMessage({ type: 'error', text: 'حدث خطأ غير متوقع. حاول مرة أخرى.' });
                }
                setLoading(false);
            };
            exchangeCode();
        }
    }, [searchParams, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const supabase = createClient();

            if (mode === 'login') {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) {
                    setMessage({ type: 'error', text: error.message === 'Invalid login credentials' ? 'بيانات الدخول غير صحيحة. تحقق من البريد وكلمة المرور.' : error.message });
                } else {
                    router.push('/');
                    router.refresh();
                }
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { full_name: name } },
                });
                if (error) {
                    setMessage({ type: 'error', text: error.message });
                } else {
                    setMessage({ type: 'success', text: 'تم إنشاء الحساب بنجاح! تحقق من بريدك الإلكتروني لتأكيد الحساب.' });
                }
            }
        } catch {
            setMessage({ type: 'error', text: 'حدث خطأ غير متوقع. حاول مرة أخرى.' });
        }
        setLoading(false);
    };

    const handleSocialLogin = async (provider: 'google' | 'github' | 'apple') => {
        try {
            const supabase = createClient();
            await supabase.auth.signInWithOAuth({
                provider,
                options: { redirectTo: `${window.location.origin}/auth/callback` },
            });
        } catch {
            setMessage({ type: 'error', text: 'فشل الاتصال بالخدمة. حاول مرة أخرى.' });
        }
    };

    if (!mounted) return null;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#0a0a0f]">
            {/* Animated background orbs */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    className="absolute w-[500px] h-[500px] rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #6a25f4 0%, transparent 70%)', top: '-10%', right: '-10%' }}
                    animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                    className="absolute w-[400px] h-[400px] rounded-full opacity-15"
                    style={{ background: 'radial-gradient(circle, #a855f7 0%, transparent 70%)', bottom: '-5%', left: '-10%' }}
                    animate={{ scale: [1, 1.3, 1], x: [0, -20, 0], y: [0, 30, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                    className="absolute w-[200px] h-[200px] rounded-full opacity-10"
                    style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                />
            </div>

            {/* Floating grid pattern */}
            <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
                style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
            />

            {/* Main card */}
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-full max-w-[420px] mx-auto px-6"
            >
                {/* Logo */}
                <motion.div
                    className="text-center mb-10"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                >
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/30 mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">Discipline OS</h1>
                    <p className="mt-2 text-sm text-white/50">نظام الانضباط الذاتي — ارتقِ بحياتك</p>
                </motion.div>

                {/* Glass card */}
                <motion.div
                    layout
                    className="relative rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl shadow-2xl shadow-black/30 p-8 overflow-hidden"
                >
                    {/* Inner glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-[1px] bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

                    {/* Mode Toggle */}
                    <div className="flex bg-white/[0.06] rounded-2xl p-1 mb-8">
                        <button
                            onClick={() => { setMode('login'); setMessage(null); }}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${mode === 'login' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-white/50 hover:text-white/70'}`}
                        >
                            تسجيل الدخول
                        </button>
                        <button
                            onClick={() => { setMode('signup'); setMessage(null); }}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all duration-300 ${mode === 'signup' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-white/50 hover:text-white/70'}`}
                        >
                            حساب جديد
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Name field (signup only) */}
                        <AnimatePresence mode="popLayout">
                            {mode === 'signup' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <label className="block text-xs font-semibold text-white/60 mb-2">الاسم الكامل</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            required={mode === 'signup'}
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="محمد أحمد"
                                            className="w-full px-4 py-3 pr-4 rounded-xl bg-white/[0.06] border border-white/10 text-white placeholder-white/25 focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Email */}
                        <div>
                            <label className="block text-xs font-semibold text-white/60 mb-2">البريد الإلكتروني</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    onBlur={() => setEmailTouched(true)}
                                    placeholder="user@example.com"
                                    dir="ltr"
                                    className={`w-full px-4 py-3 pl-11 rounded-xl bg-white/[0.06] border text-white placeholder-white/25 focus:outline-none focus:ring-2 transition-all text-sm ${emailTouched && !emailValid && email ? 'border-red-500/50 focus:ring-red-500/20' : 'border-white/10 focus:border-primary/60 focus:ring-primary/20'}`}
                                />
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                {emailTouched && email && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                                        {emailValid ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-400" />
                                        ) : (
                                            <AlertCircle className="w-4 h-4 text-red-400" />
                                        )}
                                    </motion.div>
                                )}
                            </div>
                            {emailTouched && !emailValid && email && (
                                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs mt-1.5 font-medium">
                                    أدخل بريد إلكتروني صالح
                                </motion.p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-semibold text-white/60 mb-2">كلمة المرور</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    onBlur={() => setPasswordTouched(true)}
                                    placeholder="••••••••"
                                    dir="ltr"
                                    className={`w-full px-4 py-3 pl-11 pr-11 rounded-xl bg-white/[0.06] border text-white placeholder-white/25 focus:outline-none focus:ring-2 transition-all text-sm ${passwordTouched && !passwordValid && password ? 'border-red-500/50 focus:ring-red-500/20' : 'border-white/10 focus:border-primary/60 focus:ring-primary/20'}`}
                                />
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {passwordTouched && !passwordValid && password && (
                                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs mt-1.5 font-medium">
                                    كلمة المرور يجب أن تكون 6 أحرف على الأقل
                                </motion.p>
                            )}
                        </div>

                        {/* Message */}
                        <AnimatePresence>
                            {message && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${message.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}
                                >
                                    {message.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
                                    <span>{message.text}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit */}
                        <motion.button
                            type="submit"
                            disabled={loading || (!emailValid && emailTouched) || (!passwordValid && passwordTouched)}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3.5 bg-gradient-to-r from-primary to-purple-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <span>{mode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب'}</span>
                            )}
                        </motion.button>

                        {mode === 'login' && (
                            <button type="button" onClick={async () => {
                                if (!email || !emailValid) { setMessage({ type: 'error', text: 'أدخل بريدك الإلكتروني أولاً' }); return; }
                                setLoading(true);
                                try {
                                    const supabase = createClient();
                                    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
                                    if (error) { setMessage({ type: 'error', text: error.message }); }
                                    else { setMessage({ type: 'success', text: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني' }); }
                                } catch { setMessage({ type: 'error', text: 'حدث خطأ. حاول مرة أخرى.' }); }
                                setLoading(false);
                            }} className="w-full text-center text-xs text-white/40 hover:text-primary transition-colors">
                                نسيت كلمة المرور؟
                            </button>
                        )}
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-xs text-white/30 font-medium">أو</span>
                        <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Social Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={() => handleSocialLogin('google')}
                            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:border-white/20 transition-all text-sm font-semibold"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                            <span>المتابعة مع Google</span>
                        </button>

                    </div>
                </motion.div>

                {/* Footer */}
                <motion.p
                    className="text-center text-[11px] text-white/20 mt-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    بتسجيل الدخول، أنت توافق على شروط الخدمة وسياسة الخصوصية
                </motion.p>

                <motion.div
                    className="mt-6 flex justify-center pb-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                >
                    <DeveloperCredit />
                </motion.div>
            </motion.div>
        </div>
    );
}
