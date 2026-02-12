'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Loader, Paperclip } from 'lucide-react';

interface IntakeForm extends DocumentData {
  id: string;
  fullName: string;
  email: string;
  caseSummary: string;
  documentUrl?: string;
  status: 'Submitted' | 'In Review' | 'Action Plan Ready' | 'Completed';
  createdAt: { toDate: () => Date };
}

const getStatusBadgeVariant = (status: IntakeForm['status']): BadgeProps['variant'] => {
    switch (status) {
        case 'Submitted':
            return 'default';
        case 'In Review':
            return 'secondary';
        case 'Action Plan Ready':
            return 'outline';
        case 'Completed':
            return 'default';
        default:
            return 'secondary';
    }
};

export default function CasesPage() {
    const firestore = useFirestore();
    const router = useRouter();

    const casesQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'intakeForms'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: cases, loading } = useCollection<IntakeForm>(casesQuery);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Cases</CardTitle>
                <CardDescription>Review and manage all submitted intake forms. Click a row to view details.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="flex items-center justify-center p-8">
                        <Loader className="h-6 w-6 animate-spin text-primary" />
                    </div>
                )}
                {!loading && cases && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Submitted</TableHead>
                                <TableHead>Client Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Summary</TableHead>
                                <TableHead>Doc</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cases.map(form => (
                                <TableRow 
                                    key={form.id} 
                                    className="cursor-pointer hover:bg-muted"
                                    onClick={() => router.push(`/admin/cases/${form.id}`)}
                                >
                                    <TableCell>{form.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{form.fullName}</TableCell>
                                    <TableCell>{form.email}</TableCell>
                                    <TableCell className="max-w-[200px] truncate">{form.caseSummary}</TableCell>
                                    <TableCell>
                                      {form.documentUrl && <Paperclip className="h-4 w-4 text-muted-foreground" />}
                                    </TableCell>
                                    <TableCell className="text-right">
                                       <Badge variant={getStatusBadgeVariant(form.status)}>{form.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
                 {!loading && (!cases || cases.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                        No cases found.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
