'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

const COOKIE_NAME = 'vs_affiliate_ref';
const COOKIE_MAX_AGE_DAYS = 30;

// Simple cookie utility functions, safe for client-side execution.
function setCookie(name: string, value: string, days: number) {
    if (typeof document === 'undefined') return;
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

export function getReferralCodeFromCookie(): string | null {
    if (typeof document === 'undefined') return null;
    const nameEQ = COOKIE_NAME + "=";
    const ca = document.cookie.split(';');
    for(let i=0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0)==' ') c = c.substring(1,c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length,c.length);
    }
    return null;
}

/**
 * This hook checks for a 'ref' query parameter on page load.
 * If found, it stores the referral code in a first-party cookie.
 */
export const useReferralTracking = () => {
    const searchParams = useSearchParams();
    const refCode = searchParams.get('ref');

    useEffect(() => {
        // If a ?ref=... parameter is in the URL, set the cookie.
        // This will overwrite any existing cookie.
        if (refCode) {
            setCookie(COOKIE_NAME, refCode, COOKIE_MAX_AGE_DAYS);
        }
    }, [refCode]);
};
