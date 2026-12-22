import { NexaConfig } from '../core/types';
declare global {
    interface Window {
        NexaWidget?: {
            init: (config: NexaConfig) => void;
            destroy: () => void;
            /** Fires a host-triggered behaviour-rule event (order completed, booking
             * confirmed, etc.) for the given tenant — see Behaviour Rules' "event"
             * trigger kind. No-op if no rule is configured for that event name. */
            fireEvent: (tenantId: string, eventName: string) => void;
        };
    }
}
