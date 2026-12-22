import { Locale } from '../core/types';
export interface ResponseConfig {
    greetings: Record<Locale, string>;
    fallback: Record<Locale, string>;
    prohibitedTopics: string[];
    prohibitedReply: Record<Locale, string>;
}
export declare const DEFAULT_RESPONSE_CONFIG: ResponseConfig;
/** Demo mode: this browser's localStorage stands in for the database. */
export declare class LocalData {
    readonly prefix: string;
    constructor(tenantId: string);
    get<T>(key: string, fallback: T): T;
    set<T>(key: string, value: T): void;
}
