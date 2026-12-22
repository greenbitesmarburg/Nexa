import { default as React } from 'react';
import { NexaConfig } from '../core/types';
export interface WidgetProps {
    config: NexaConfig;
}
export declare function dispatchNexaEvent(tenantId: string, eventName: string): void;
export declare function Widget({ config }: WidgetProps): React.JSX.Element;
