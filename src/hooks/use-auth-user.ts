'use client';

import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc, type DocumentData } from 'firebase/firestore';
import { useMemo } from 'react';
import type { User } from 'firebase/auth';

interface AuthUser {
    user: User | null;
    profile: DocumentData | null;
    loading: boolean;
    isAdmin: boolean;
    isAgent: boolean;
}

export function useAuthUser(): AuthUser {
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();

    const userProfileRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);

    const { data: profile, loading: profileLoading } = useDoc(userProfileRef);
    
    const loading = userLoading || profileLoading;

    const isAdmin = !!profile && profile.role === 'admin';
    const isAgent = !!profile && profile.role === 'referral_agent';

    return { user, profile, loading, isAdmin, isAgent };
}
