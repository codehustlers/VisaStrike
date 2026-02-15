'use client';

import { useReferralTracking } from '@/hooks/use-referral-tracking';

/**
 * A client component that calls the referral tracking hook.
 * It needs to be wrapped in a <Suspense> boundary in a server component
 * because the hook uses useSearchParams.
 */
export function ReferralTracker() {
    useReferralTracking();
    
    // This component renders nothing. It's only job is to run the hook.
    return null;
}
