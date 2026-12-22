import { default as React } from 'react';
import { NexaStore } from '../../intelligence/store';
/**
 * Configures the actions offered as quick-action chips in the widget.
 * "navigate"/"link"/"webhook" are implemented (see src/intelligence/actions.ts);
 * "form" and "custom" are accepted here for forward-compat with a future
 * per-client adapter but will show a clear "not implemented" message if used.
 */
export declare function ActionBuilder({ store, tenantId }: {
    store: NexaStore;
    tenantId: string;
}): React.JSX.Element;
