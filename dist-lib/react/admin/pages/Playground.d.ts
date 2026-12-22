import { default as React } from 'react';
import { NexaStore } from '../../intelligence/store';
/** Lets an administrator try the live knowledge base, rules and response
 * config before publishing — the same LocalIntelligenceEngine the widget uses. */
export declare function Playground({ store, tenantId }: {
    store: NexaStore;
    tenantId: string;
}): React.JSX.Element;
