import { CharacterId, Locale, NexaConfig } from '../core/types';
export interface ResponseConfig {
    greetings: Record<Locale, string>;
    fallback: Record<Locale, string>;
    prohibitedTopics: string[];
    prohibitedReply: Record<Locale, string>;
    /** Character Studio's settings — optional, and left out of
     * DEFAULT_RESPONSE_CONFIG on purpose: undefined here means "no saved
     * override", so the widget keeps using whatever its own embed
     * script/component config says until an admin actually saves one. */
    character?: CharacterId;
    assistantName?: string;
    brandColor?: string;
    theme?: NexaConfig["theme"];
    defaultLanguage?: Locale;
    position?: NexaConfig["position"];
    allowRemoteVoice?: boolean;
}
export declare const DEFAULT_RESPONSE_CONFIG: ResponseConfig;
/** Demo mode: this browser's localStorage stands in for the database. */
export declare class LocalData {
    readonly prefix: string;
    constructor(tenantId: string);
    get<T>(key: string, fallback: T): T;
    set<T>(key: string, value: T): void;
}
