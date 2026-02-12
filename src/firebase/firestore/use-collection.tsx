
'use client';

import { useState, useEffect } from 'react';
import { onSnapshot, type Query, type DocumentData } from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

interface UseCollection<T> {
    data: T[] | null;
    loading: boolean;
    error: Error | null;
}

export function useCollection<T extends DocumentData>(q: Query<T> | null): UseCollection<T> {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!q) {
      setData(null);
      setLoading(false);
      return;
    }
    
    setLoading(true);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setData(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        // Path extraction from a query is complex and can be brittle.
        // This provides a basic placeholder. For more detailed errors,
        // you might pass the path to the hook explicitly.
        const permissionError = new FirestorePermissionError({
          path: `collection query`,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(permissionError);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  // The query object `q` must be memoized in the component calling this hook
  // to prevent re-running this effect on every render.
  }, [q]);

  return { data, loading, error };
}
