import { default as React } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
/** Administrator sign-in, using the project's own Supabase Auth users. */
export declare function Login({ client, tenantId }: {
    client: SupabaseClient;
    tenantId: string;
}): React.JSX.Element;
