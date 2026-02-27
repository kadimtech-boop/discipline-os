'use client';

import { useState, useEffect, useRef } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes, Prayer, Madhab } from 'adhan';

// Baghdad Coordinates
const BAGHDAD_LAT = 33.3152;
const BAGHDAD_LNG = 44.3661;

const arabicPrayerNames: Record<string, string> = {
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
    none: 'الفجر'
};

// Map Prayer enum to string key
function prayerToKey(prayer: typeof Prayer[keyof typeof Prayer]): string {
    switch (prayer) {
        case Prayer.Fajr: return 'fajr';
        case Prayer.Sunrise: return 'sunrise';
        case Prayer.Dhuhr: return 'dhuhr';
        case Prayer.Asr: return 'asr';
        case Prayer.Maghrib: return 'maghrib';
        case Prayer.Isha: return 'isha';
        default: return 'none';
    }
}

export function usePrayerTimes() {
    const [prayers, setPrayers] = useState<Record<string, Date> | null>(null);
    const [nextPrayer, setNextPrayer] = useState<{ name: string; time: Date } | null>(null);
    const [timeLeft, setTimeLeft] = useState<string>('');
    const nextPrayerRef = useRef<{ name: string; time: Date } | null>(null);

    useEffect(() => {
        const fetchPrayers = () => {
            const coordinates = new Coordinates(BAGHDAD_LAT, BAGHDAD_LNG);
            const params = CalculationMethod.UmmAlQura();
            params.madhab = Madhab.Shafi;

            const date = new Date();
            const prayerTimes = new PrayerTimes(coordinates, date, params);

            setPrayers({
                fajr: prayerTimes.fajr,
                sunrise: prayerTimes.sunrise,
                dhuhr: prayerTimes.dhuhr,
                asr: prayerTimes.asr,
                maghrib: prayerTimes.maghrib,
                isha: prayerTimes.isha,
            });

            const next = prayerTimes.nextPrayer();
            const nextKey = prayerToKey(next);

            if (nextKey !== 'none') {
                const nextPrayerTime = prayerTimes.timeForPrayer(next);
                if (nextPrayerTime) {
                    const np = {
                        name: arabicPrayerNames[nextKey],
                        time: nextPrayerTime,
                    };
                    setNextPrayer(np);
                    nextPrayerRef.current = np;
                }
            } else {
                // After Isha — next prayer is Fajr tomorrow
                const tomorrow = new Date(date);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const tomorrowPrayers = new PrayerTimes(coordinates, tomorrow, params);
                const np = {
                    name: arabicPrayerNames['fajr'],
                    time: tomorrowPrayers.fajr,
                };
                setNextPrayer(np);
                nextPrayerRef.current = np;
            }
        };

        fetchPrayers();

        // Countdown timer using ref (no stale state)
        const interval = setInterval(() => {
            const current = nextPrayerRef.current;
            if (current && current.time) {
                const now = new Date();
                const diffMs = current.time.getTime() - now.getTime();

                if (diffMs <= 0) {
                    fetchPrayers(); // Recalculate when prayer time passes
                    return;
                }

                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                const secs = Math.floor((diffMs % (1000 * 60)) / 1000);

                setTimeLeft(`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return { prayers, nextPrayer, timeLeft };
}
