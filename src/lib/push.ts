import { createClient } from '@/lib/supabase/client';

export async function registerServiceWorker() {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
        try {
            const registration = await navigator.serviceWorker.register('/sw.js');
            return registration;
        } catch (error) {
            console.error('Service Worker registration failed:', error);
            return null;
        }
    }
    return null;
}

export async function subscribeToPushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        return { success: false, error: 'Push notifications are not supported by this browser.' };
    }

    try {
        const registration = await navigator.serviceWorker.ready;

        // Ask for permission if not already granted
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            return { success: false, error: 'Permission not granted for notifications.' };
        }

        const applicationServerKey = urlB64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!);

        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKey
        });

        // Save subscription to Supabase
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, error: 'User not logged in' };

        const subJson = subscription.toJSON();

        const { error } = await supabase.from('user_subscriptions').upsert({
            user_id: user.id,
            endpoint: subJson.endpoint,
            auth_key: subJson.keys?.auth,
            p256dh_key: subJson.keys?.p256dh
        }, { onConflict: 'user_id, endpoint' });

        if (error) throw error;

        return { success: true };
    } catch (error: any) {
        console.error('Failed to subscribe:', error);
        return { success: false, error: error.message };
    }
}

export async function unsubscribeFromPushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        return { success: true };
    }
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        if (subscription) {
            await subscription.unsubscribe();
            // Optional: delete from DB
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase.from('user_subscriptions').delete().match({
                    user_id: user.id,
                    endpoint: subscription.endpoint
                });
            }
        }
        return { success: true };
    } catch (error) {
        console.error('Unsubscribe error:', error);
        return { success: false };
    }
}

// Utility function to convert VAPID key
function urlB64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}
