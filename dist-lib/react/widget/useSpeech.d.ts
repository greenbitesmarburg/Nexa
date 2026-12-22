import { Locale } from '../core/types';
export declare function useSpeechInput(locale: Locale, onResult: (text: string) => void): {
    supported: boolean;
    listening: boolean;
    start: () => void;
    stop: () => void;
};
export declare function useSpeechOutput(allowRemoteVoice?: boolean): {
    supported: boolean;
    muted: boolean;
    setMuted: import('react').Dispatch<import('react').SetStateAction<boolean>>;
    speak: (text: string, locale: Locale, on?: {
        start?: () => void;
        end?: () => void;
    }) => void;
};
