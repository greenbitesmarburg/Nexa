import { default as React } from 'react';
import { dispatchNexaEvent } from './Widget';
import { NexaConfig } from '../core/types';
export type { NexaConfig } from '../core/types';
/** Fires a host-triggered behaviour-rule event for the given tenant — see
 * Behaviour Rules' "event" trigger kind. No-op if no rule matches it. */
export declare const fireNexaEvent: typeof dispatchNexaEvent;
export declare function NexaAssistant({ config }: {
    config: NexaConfig;
}): React.JSX.Element;
