import { default as React } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
/**
 * Standalone admin dashboard. Also designed to be embedded as a route inside
 * an existing app: render <AdminApp tenantId={...} supabase={yourClient} />
 * inside any layout and it uses that app's own sign-in. Without `supabase` it
 * shows its own sign-in form. Either way the user must be listed in
 * nexa_admins for this tenant.
 */
export declare function AdminApp({ tenantId, supabase }: {
    tenantId: string;
    supabase?: SupabaseClient;
}): React.JSX.Element;
