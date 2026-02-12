'use client';

import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';

export function useAdmin() {
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();

    const userProfileRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);

    const { data: userProfile, loading: profileLoading } = useDoc(userProfileRef);
    
    const isAdmin = !!userProfile && userProfile.role === 'admin';
    const loading = userLoading || profileLoading;

    return { user, isAdmin, loading };
}
