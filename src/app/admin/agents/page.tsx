'use client';

import { useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader } from 'lucide-react';

interface UserProfile extends DocumentData {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    createdAt: { toDate: () => Date };
}

export default function AgentsPage() {
    const firestore = useFirestore();

    const usersQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'users'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: users, loading } = useCollection<UserProfile>(usersQuery);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Agents</CardTitle>
                <CardDescription>Manage all registered users and their roles.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="flex items-center justify-center p-8">
                        <Loader className="h-6 w-6 animate-spin text-primary" />
                    </div>
                )}
                {!loading && users && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Date Joined</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map(user => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>
                                            {user.role}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{user.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
                 {!loading && (!users || users.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                        No users found.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
