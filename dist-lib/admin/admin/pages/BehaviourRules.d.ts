import { default as React } from 'react';
import { NexaStore } from '../../intelligence/store';
/**
 * Visual condition → action builder. "keyword" triggers fire from something
 * the user typed (matched in LocalIntelligenceEngine). "event" triggers fire
 * from the host application instead — call
 * window.NexaWidget.fireEvent(tenantId, "order_completed") (single-script) or
 * import { fireNexaEvent } from "@topintech/nexa-widget/react" (React) when
 * e.g. an order completes, and the matching rule's response + animation play
 * without the user having typed anything — Phase 2's event-bridge piece.
 */
export declare function BehaviourRules({ store, tenantId }: {
    store: NexaStore;
    tenantId: string;
}): React.JSX.Element;
