import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as adhan from "https://esm.sh/adhan@4"
import webpush from "https://esm.sh/web-push@3.6.7"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        const supabase = createClient(supabaseUrl, supabaseServiceKey)

        // Calculate prayer times for Baghdad (or default)
        const coordinates = new adhan.Coordinates(33.3152, 44.3661)
        const params = adhan.CalculationMethod.UmmAlQura()
        params.madhab = adhan.Madhab.Shafi
        const date = new Date()
        const prayerTimes = new adhan.PrayerTimes(coordinates, date, params)

        const next = prayerTimes.nextPrayer()
        if (next === 'none') {
            return new Response(JSON.stringify({ message: "No more prayers today." }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            })
        }

        const nextTime = prayerTimes.timeForPrayer(next)
        if (!nextTime) {
            return new Response("Error calculating.", { status: 500, headers: corsHeaders })
        }

        const minutesStr = Math.round((nextTime.getTime() - date.getTime()) / 60000)

        // Web Push notification setup
        let pushResults = [];

        // Example logic: if the prayer is within 15 minutes, send a notification
        if (minutesStr <= 15 && minutesStr >= 0) {
            console.log(`Sending notification to users. Prayer ${next} is in ${minutesStr} minutes.`)

            // Set VAPID Details
            const publicKey = Deno.env.get('NEXT_PUBLIC_VAPID_PUBLIC_KEY');
            const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');

            if (publicKey && privateKey) {
                webpush.setVapidDetails(
                    'mailto:admin@discipline-os.com',
                    publicKey,
                    privateKey
                );

                // Fetch all user subscriptions
                const { data: subscriptions, error } = await supabase.from('user_subscriptions').select('*');

                if (error) {
                    console.error("Error fetching subscriptions:", error);
                } else if (subscriptions && subscriptions.length > 0) {
                    // Send push notifications
                    pushResults = await Promise.all(subscriptions.map(async (sub) => {
                        const pushSubscription = {
                            endpoint: sub.endpoint,
                            keys: {
                                auth: sub.auth_key,
                                p256dh: sub.p256dh_key
                            }
                        };

                        const payload = JSON.stringify({
                            title: 'تنبيه الصلاة',
                            body: `اقترب موعد صلاة ${next === 'fajr' ? 'الفجر' : next === 'dhuhr' ? 'الظهر' : next === 'asr' ? 'العصر' : next === 'maghrib' ? 'المغرب' : 'العشاء'} المتبقي ${minutesStr} دقيقة.`,
                            url: '/prayer'
                        });

                        try {
                            await webpush.sendNotification(pushSubscription, payload);
                            return { success: true, endpoint: sub.endpoint };
                        } catch (err: any) {
                            console.error('Error sending push:', err);
                            // Delete invalid subscriptions (e.g., user revoked permission)
                            if (err.statusCode === 410 || err.statusCode === 404) {
                                await supabase.from('user_subscriptions').delete().eq('id', sub.id);
                            }
                            return { success: false, endpoint: sub.endpoint, error: err.message };
                        }
                    }));
                }
            } else {
                console.warn("VAPID keys not configured in Edge Function secrets.");
            }
        }

        return new Response(JSON.stringify({
            prayer: next,
            time: nextTime,
            minutes_left: minutesStr,
            push_sent: pushResults.length > 0,
            push_results: pushResults
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})
