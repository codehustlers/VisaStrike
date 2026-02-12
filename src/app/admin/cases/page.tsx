'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, doc, updateDoc, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Loader, ExternalLink } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

const statusOptions: IntakeForm['status'][] = ['Submitted', 'In Review', 'Action Plan Ready', 'Completed'];

export default function CasesPage() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const casesQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'intakeForms'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: cases, loading } = useCollection<IntakeForm>(casesQuery);
    
    const handleStatusChange = (formId: string, newStatus: IntakeForm['status']) => {
        if (!firestore) return;
        const formRef = doc(firestore, 'intakeForms', formId);
        const updateData = { status: newStatus };

        updateDoc(formRef, updateData)
            .then(() => {
                toast({
                    title: 'Status Updated',
                    description: `Case status changed to ${newStatus}.`,
                })
            })
            .catch(serverError => {
                const permissionError = new FirestorePermissionError({
                    path: formRef.path,
                    operation: 'update',
                    requestResourceData: updateData
                });
                errorEmitter.emit('permission-error', permissionError);
                toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: serverError.message || "Could not update status.",
                });
            });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Cases</CardTitle>
                <CardDescription>Review and manage all submitted intake forms.</CardDescription>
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
                                <TableHead>Document</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cases.map(form => (
                                <TableRow key={form.id}>
                                    <TableCell>{form.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{form.fullName}</TableCell>
                                    <TableCell>{form.email}</TableCell>
                                    <TableCell className="max-w-[200px] truncate">{form.caseSummary}</TableCell>
                                    <TableCell>
                                      {form.documentUrl ? (
                                        <Button variant="link" asChild className="p-0 h-auto">
                                            <Link href={form.documentUrl} target="_blank" rel="noopener noreferrer">
                                                View <ExternalLink className="ml-1 h-4 w-4" />
                                            </Link>
                                        </Button>
                                      ) : (
                                        <span className="text-muted-foreground">None</span>
                                      )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                       <Select 
                                            defaultValue={form.status}
                                            onValueChange={(value) => handleStatusChange(form.id, value as IntakeForm['status'])}
                                       >
                                           <SelectTrigger className="w-[180px] ml-auto">
                                                <SelectValue />
                                           </SelectTrigger>
                                           <SelectContent>
                                                {statusOptions.map(status => (
                                                    <SelectItem key={status} value={status}>
                                                        {status}
                                                    </SelectItem>
                                                ))}
                                           </SelectContent>
                                       </Select>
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
