
// Простой синтезатор звуков на Web Audio API, чтобы не зависеть от внешних mp3 файлов
const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const getCtx = () => {
    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

export type SoundEffectType = 
    | 'correct' 
    | 'wrong' 
    | 'error'
    | 'toast_error'
    | 'notification'
    | 'click' 
    | 'success' 
    | 'celebrate'
    | 'fanfare'
    | 'lesson_complete'
    | 'select' 
    | 'button_press' 
    | 'screen_transition' 
    | 'transition' 
    | 'streak_update' 
    | 'freeze_use' 
    | 'purchase'
    | 'chess_move'
    | 'capture';

let lastSoundTimestamp = 0;
const lastPlayedByGroup: Record<string, number> = {};

export const getLastSoundTimestamp = (): number => lastSoundTimestamp;

const getSoundGroup = (type: string): string => {
    if (type === 'wrong' || type === 'error' || type === 'toast_error') return 'error_group';
    if (type === 'screen_transition' || type === 'transition') return 'transition_group';
    if (type === 'click' || type === 'select' || type === 'button_press') return 'click_group';
    if (type === 'success' || type === 'celebrate' || type === 'fanfare' || type === 'lesson_complete') return 'celebrate_group';
    return type;
};

export const triggerHapticFeedback = (type: SoundEffectType | 'correct' | 'wrong' | 'light' | 'medium' | 'heavy' | string, enabled: boolean = true) => {
    if (!enabled) return;
    try {
        if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'vibrate' in navigator && typeof navigator.vibrate === 'function') {
            if (type === 'correct') {
                // Двойной мягкий тактильный импульс успеха
                navigator.vibrate([40, 50, 40]);
            } else if (type === 'wrong' || type === 'error' || type === 'toast_error') {
                // Выразительный двойной вибро-отклик ошибки
                navigator.vibrate([80, 50, 120]);
            } else if (type === 'success' || type === 'celebrate' || type === 'fanfare' || type === 'lesson_complete' || type === 'streak_update') {
                // Праздничный каскад вибраций
                navigator.vibrate([50, 40, 50, 40, 90]);
            } else if (type === 'purchase' || type === 'freeze_use' || type === 'notification') {
                navigator.vibrate([30, 40, 60]);
            } else if (type === 'click' || type === 'select' || type === 'button_press' || type === 'chess_move' || type === 'screen_transition' || type === 'transition' || type === 'light') {
                // Короткий деликатный щелчок
                navigator.vibrate(15);
            } else if (type === 'medium') {
                navigator.vibrate(40);
            } else if (type === 'heavy') {
                navigator.vibrate(80);
            }
        }
    } catch {
        // Safe fallback if vibrate is blocked or unsupported in browser iframe
    }
};

export const playSound = (type: SoundEffectType | string) => {
    try {
        const now = Date.now();
        const group = getSoundGroup(type);
        const cooldownMs = group === 'error_group' ? 140 : group === 'transition_group' ? 90 : 45;
        if (now - (lastPlayedByGroup[group] || 0) < cooldownMs) {
            return;
        }
        lastPlayedByGroup[group] = now;
        lastSoundTimestamp = now;

        // Trigger haptic vibration on mobile devices
        triggerHapticFeedback(type);

        const ctx = getCtx();
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'correct') {
            // Звонкий мажорный перелив (Дзынь!)
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, t); // C5
            osc.frequency.linearRampToValueAtTime(659.25, t + 0.1); // E5
            
            // Вторая гармоника для яркости
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(1046.50, t); // C6
            gain2.gain.setValueAtTime(0.05, t);
            gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            osc2.start(t);
            osc2.stop(t + 0.3);

            gain.gain.setValueAtTime(0.1, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            
            osc.start(t);
            osc.stop(t + 0.4);
        } 
        else if (type === 'wrong' || type === 'error' || type === 'toast_error') {
            // Отчетливый низкий двойной сигнал ошибки / предупреждения
            osc.type = 'sawtooth';
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 460;
            
            osc.disconnect();
            osc.connect(filter);
            filter.connect(gain);
            
            osc.frequency.setValueAtTime(190, t);
            osc.frequency.linearRampToValueAtTime(120, t + 0.16);
            osc.frequency.setValueAtTime(145, t + 0.18);
            osc.frequency.linearRampToValueAtTime(95, t + 0.36);
            
            gain.gain.setValueAtTime(0.16, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
            
            osc.start(t);
            osc.stop(t + 0.38);
        }
        else if (type === 'click' || type === 'select' || type === 'button_press') {
            // Легкий тактильный щелчок кнопки / выбора
            osc.type = type === 'select' ? 'triangle' : 'sine';
            const startFreq = type === 'button_press' ? 920 : type === 'select' ? 740 : 820;
            const endFreq = type === 'select' ? 520 : 390;
            osc.frequency.setValueAtTime(startFreq, t);
            osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.048);
            gain.gain.setValueAtTime(type === 'button_press' ? 0.065 : 0.08, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
            
            osc.start(t);
            osc.stop(t + 0.05);
        }
        else if (type === 'chess_move') {
            // Четкий деревянный щелчок хода фигуры на доске
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(280, t);
            osc.frequency.exponentialRampToValueAtTime(95, t + 0.065);
            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
            osc.start(t);
            osc.stop(t + 0.07);
        }
        else if (type === 'capture') {
            // Деревянный сочный стук взятия шахматной фигуры (Capture)
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(360, t);
            osc.frequency.exponentialRampToValueAtTime(110, t + 0.08);
            gain.gain.setValueAtTime(0.25, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc.start(t);
            osc.stop(t + 0.08);

            // Резонансный низкий отклик
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(180, t);
            osc2.frequency.exponentialRampToValueAtTime(50, t + 0.1);
            gain2.gain.setValueAtTime(0.2, t);
            gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
            osc2.start(t);
            osc2.stop(t + 0.1);
        }
        else if (type === 'screen_transition' || type === 'transition') {
            // Мягкий восходящий перелив при смене экранов
            osc.type = 'sine';
            osc.frequency.setValueAtTime(330, t);
            osc.frequency.exponentialRampToValueAtTime(660, t + 0.11);
            gain.gain.setValueAtTime(0.045, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

            osc.start(t);
            osc.stop(t + 0.12);

            playNote(ctx, 783.99, t + 0.05, 0.09, 'sine', 0.035);
        }
        else if (type === 'notification') {
            // Приятное уведомление
            playNote(ctx, 659.25, t, 0.09, 'sine', 0.06);
            playNote(ctx, 880.00, t + 0.07, 0.14, 'sine', 0.06);
        }
        else if (type === 'streak_update') {
            // Праздничный трезвон при обновлении стрейка
            playNote(ctx, 440.00, t, 0.08);       // A4
            playNote(ctx, 554.37, t + 0.08, 0.08); // C#5
            playNote(ctx, 659.25, t + 0.16, 0.08); // E5
            playNote(ctx, 880.00, t + 0.24, 0.3);  // A5
        }
        else if (type === 'freeze_use') {
            // Ледяной хрустальный перелив при использовании заморозки стрейка
            playNote(ctx, 1174.66, t, 0.12, 'sine'); // D6
            playNote(ctx, 880.00, t + 0.08, 0.12, 'sine'); // A5
            playNote(ctx, 1479.98, t + 0.16, 0.25, 'sine'); // F#6
        }
        else if (type === 'purchase') {
            // Звук покупки монет / кристалла (Дзинь-дзинь)
            playNote(ctx, 987.77, t, 0.08, 'triangle');       // B5
            playNote(ctx, 1318.51, t + 0.08, 0.25, 'triangle'); // E6
        }
        else if (type === 'success' || type === 'celebrate' || type === 'fanfare' || type === 'lesson_complete') {
            // Фанфары (Завершение урока / победа)
            playNote(ctx, 523.25, t, 0.1); // C5
            playNote(ctx, 659.25, t + 0.09, 0.1); // E5
            playNote(ctx, 783.99, t + 0.18, 0.18); // G5
            playNote(ctx, 1046.50, t + 0.28, 0.42); // C6
        }
    } catch (e) {
        console.error("Audio error", e);
    }
};

const playNote = (ctx: AudioContext, freq: number, time: number, duration: number, oscType: OscillatorType = 'triangle', volume: number = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = oscType;
    osc.frequency.setValueAtTime(freq, time);
    
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    
    osc.start(time);
    osc.stop(time + duration);
};
