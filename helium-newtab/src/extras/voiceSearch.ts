// Minimal Web Speech API wrapper for one-shot voice search.
// Only activated on explicit mic button click; zero extra extension permissions required.

type SpeechRecognitionAlt = { transcript: string };
type SpeechRecognitionResultLike = { isFinal: boolean; [index: number]: SpeechRecognitionAlt };
type SpeechRecognitionEventLike = {
    resultIndex: number;
    results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionErrorLike = { error: string };

interface SpeechRecognitionLike {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    processLocally?: boolean;
    onresult: ((e: SpeechRecognitionEventLike) => void) | null;
    onerror: ((e: SpeechRecognitionErrorLike) => void) | null;
    onend: (() => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
}

type SpeechRecognitionAvailability = "available" | "downloadable" | "downloading" | "unavailable";

type SpeechRecognitionCtor = {
    new (): SpeechRecognitionLike;
    available?: (opts: { langs: string[]; processLocally?: boolean }) => Promise<SpeechRecognitionAvailability>;
};

function getCtor(): SpeechRecognitionCtor | null {
    if (typeof window === "undefined") return null;
    const w = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type VoiceSession = {
    stop: () => void;
    abort: () => void;
};

export type VoiceCallbacks = {
    lang?: string;
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (code: string) => void;
    onEnd: () => void;
};

export const isVoiceSearchSupported = (): boolean => getCtor() !== null;

async function resolveLocalLang(Ctor: SpeechRecognitionCtor, preferred: string): Promise<string | null> {
    if (typeof Ctor.available !== "function") return null;
    const candidates = [preferred];
    if (preferred.toLowerCase().startsWith("en") && preferred.toLowerCase() !== "en-us") {
        candidates.push("en-US");
    }
    for (const lang of candidates) {
        try {
            if ((await Ctor.available({ langs: [lang], processLocally: true })) === "available") {
                return lang;
            }
        } catch {}
    }
    return null;
}

export function startVoiceSearch(cb: VoiceCallbacks): VoiceSession | null {
    const Ctor = getCtor();
    if (!Ctor) return null;

    const preferredLang = cb.lang || (typeof navigator !== "undefined" ? navigator.language : "en-US") || "en-US";
    let rec: SpeechRecognitionLike | null = null;
    let finalText = "";
    let emittedFinal = false;
    let aborted = false;

    const boot = async () => {
        const localLang = await resolveLocalLang(Ctor, preferredLang);
        if (aborted) return;

        const instance = new Ctor();
        rec = instance;
        instance.lang = localLang ?? preferredLang;
        instance.continuous = false;
        instance.interimResults = true;
        instance.maxAlternatives = 1;
        if (localLang) instance.processLocally = true;

        instance.onresult = (e) => {
            if (aborted) return;
            let interim = "";
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const res = e.results[i];
                const chunk = res[0]?.transcript ?? "";
                if (res.isFinal) finalText += chunk;
                else interim += chunk;
            }
            const combined = (finalText + interim).trim();
            if (combined) cb.onInterim(combined);
            if (finalText.trim() && !interim.trim() && !emittedFinal) {
                emittedFinal = true;
                cb.onFinal(finalText.trim());
            }
        };

        instance.onerror = (e) => {
            if (aborted || e.error === "aborted") return;
            cb.onError(e.error);
        };

        instance.onend = () => {
            if (!aborted && finalText.trim() && !emittedFinal) {
                emittedFinal = true;
                cb.onFinal(finalText.trim());
            }
            cb.onEnd();
        };

        try {
            instance.start();
        } catch {
            if (!aborted) cb.onError("audio-capture");
            cb.onEnd();
        }
    };

    void boot();

    return {
        stop: () => {
            try {
                rec?.stop();
            } catch {}
        },
        abort: () => {
            aborted = true;
            try {
                rec?.abort();
            } catch {}
        },
    };
}
