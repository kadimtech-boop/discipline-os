export class SoundManager {
    private static audioContext: AudioContext | null = null;
    private static isEnabled: boolean = true;

    // Initialize context only on user interaction to abide by browser autoplay policies
    private static initContext() {
        if (typeof window === 'undefined') return;

        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    public static setEnabled(enabled: boolean) {
        this.isEnabled = enabled;
        if (typeof window !== 'undefined') {
            localStorage.setItem('sound_enabled', enabled ? 'true' : 'false');
        }
    }

    public static getEnabled(): boolean {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('sound_enabled');
            if (stored !== null) {
                this.isEnabled = stored === 'true';
            }
        }
        return this.isEnabled;
    }

    // A pleasant "ding-ding" for completing tasks
    public static playSuccess() {
        if (!this.getEnabled()) return;
        this.initContext();
        const ctx = this.audioContext;
        if (!ctx) return;

        const playNote = (freq: number, startTime: number, duration: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, startTime);

            // Envelope to make it sound like a bell/chime
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05); // Attack
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration); // Release

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        const now = ctx.currentTime;
        // Ascending major third (C5 -> E5)
        playNote(523.25, now, 0.4);
        playNote(659.25, now + 0.15, 0.6);
    }

    // A soft pop for adding items (tasks, habits, etc.)
    public static playPop() {
        if (!this.getEnabled()) return;
        this.initContext();
        const ctx = this.audioContext;
        if (!ctx) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle'; // Slightly rounded sound

        const now = ctx.currentTime;

        // Pitch drop for a "pop" effect
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);

        // Fast envelope
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    // A subtle click/tick for navigation or minor interactions
    public static playTick() {
        if (!this.getEnabled()) return;
        this.initContext();
        const ctx = this.audioContext;
        if (!ctx) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // High frequency noise burst essentially
        osc.type = 'square';

        const now = ctx.currentTime;

        osc.frequency.setValueAtTime(1000, now);

        // Extremely short burst
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.02);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.02);
    }

    // A gentle ringing alarm for the Pomodoro timer
    public static playAlarm() {
        if (!this.getEnabled()) return;
        this.initContext();
        const ctx = this.audioContext;
        if (!ctx) return;

        const now = ctx.currentTime;

        const playRing = (timeOffset: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now + timeOffset); // A5
            // Harmonics
            const osc2 = ctx.createOscillator();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(1760, now + timeOffset); // A6

            gain.gain.setValueAtTime(0, now + timeOffset);
            gain.gain.linearRampToValueAtTime(0.2, now + timeOffset + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, now + timeOffset + 0.5);

            osc.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now + timeOffset);
            osc2.start(now + timeOffset);
            osc.stop(now + timeOffset + 0.5);
            osc2.stop(now + timeOffset + 0.5);
        };

        // Play 3 rings
        playRing(0);
        playRing(0.6);
        playRing(1.2);
    }
}
