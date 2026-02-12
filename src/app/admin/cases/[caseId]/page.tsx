'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useFirestore, useDoc } from '@/firebase';
import { doc, updateDoc, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader, ArrowLeft, Paperclip } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface IntakeForm extends DocumentData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  citizenship: string;
  contactMethod: string;
  caseSummary: string;
  hasOverstayed: boolean;
  overstayDetails?: string;
  documentUrl?: string;
  status: 'Submitted' | 'In Review' | 'Action Plan Ready' | 'Completed';
  createdAt: { toDate: () => Date };
}

const statusOptions: IntakeForm['status'][] = ['Submitted', 'In Review', 'Action Plan Ready', 'Completed'];

export default function CaseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const caseId = params.caseId as string;

    const caseRef = useMemo(() => {
        if (!firestore || !caseId) return null;
        return doc(firestore, 'intakeForms', caseId);
    }, [firestore, caseId]);

    const { data: caseData, loading } = useDoc<IntakeForm>(caseRef);

    const handleStatusChange = (newStatus: IntakeForm['status']) => {
        if (!caseRef) return;
        const updateData = { status: newStatus };

        updateDoc(caseRef, updateData)
            .then(() => {
                toast({
                    title: 'Status Updated',
                    description: `Case status changed to ${newStatus}.`,
                })
            })
            .catch(serverError => {
                const permissionError = new FirestorePermissionError({
                    path: caseRef.path,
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

    if (loading) {
        return <div className="flex items-center justify-center p-8"><Loader className="h-8 w-8 animate-spin" /></div>;
    }

    if (!caseData) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Case Not Found</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>The requested case could not be found.</p>
                    <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <div className="space-y-6">
            <Button variant="outline" size="sm" onClick={() => router.push('/admin/cases')}>
                <ArrowLeft className="mr-2" /> Back to All Cases
            </Button>
            
            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Case Summary</CardTitle>
                            <CardDescription>Submitted on {caseData.createdAt.toDate().toLocaleDateString()}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{caseData.caseSummary}</p>
                            {caseData.hasOverstayed && (
                                <div className="mt-4 p-4 bg-destructive/10 border-l-4 border-destructive rounded">
                                    <h4 className="font-semibold text-destructive">Overstay Declared</h4>
                                    <p className="text-sm text-destructive/90 mt-1">{caseData.overstayDetails}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {caseData.documentUrl && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Document Vault</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Button asChild>
                                    <Link href={caseData.documentUrl} target="_blank" rel="noopener noreferrer">
                                        <Paperclip className="mr-2" /> View Uploaded Document
                                    </Link>
                                </Button>
                                <p className="text-xs text-muted-foreground mt-2">Document is stored securely. Click to open in a new tab.</p>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Client Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                           <p><strong>Name:</strong> {caseData.fullName}</p>
                           <p><strong>Email:</strong> {caseData.email}</p>
                           <p><strong>Phone:</strong> {caseData.phone}</p>
                           <p><strong>Citizenship:</strong> {caseData.citizenship}</p>
                           <p><strong>Contact via:</strong> {caseData.contactMethod}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Case Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Select defaultValue={caseData.status} onValueChange={(value) => handleStatusChange(value as IntakeForm['status'])}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.map(status => (
                                        <SelectItem key={status} value={status}>{status}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground mt-2">Changing the status here will update it for the client.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
