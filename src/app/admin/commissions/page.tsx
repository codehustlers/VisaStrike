'use client';

import { useMemo, useState, useEffect } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, doc, updateDoc, type DocumentData, Timestamp, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Loader } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type CommissionStatus = 'pending' | 'approved' | 'paid' | 'reversed';

interface Commission extends DocumentData {
    id: string;
    agentId: string;
    orderId: string;
    commissionAmount: number;
    baseAmount: number;
    status: CommissionStatus;
    createdAt: Timestamp;
}

interface AgentProfile extends DocumentData {
    id: string;
    name: string;
}

const getStatusBadgeVariant = (status: CommissionStatus): BadgeProps['variant'] => {
    switch (status) {
        case 'pending':
            return 'secondary';
        case 'approved':
            return 'default';
        case 'paid':
            return 'outline';
        case 'reversed':
            return 'destructive';
        default:
            return 'secondary';
    }
};

const statusOptions: CommissionStatus[] = ['pending', 'approved', 'paid', 'reversed'];

export default function CommissionsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();

    // Query for commissions
    const commissionsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'commissions'), orderBy('createdAt', 'desc'));
    }, [firestore]);
    const { data: commissions, loading: commissionsLoading } = useCollection<Commission>(commissionsQuery);

    // Query for agents to map names
    const agentsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'users'), where('role', '==', 'referral_agent'));
    }, [firestore]);
    const { data: agents, loading: agentsLoading } = useCollection<AgentProfile>(agentsQuery);

    const [agentMap, setAgentMap] = useState<Map<string, string>>(new Map());

    useEffect(() => {
        if (agents) {
            const newMap = new Map<string, string>();
            agents.forEach(agent => {
                newMap.set(agent.id, agent.name);
            });
            setAgentMap(newMap);
        }
    }, [agents]);

    const loading = commissionsLoading || agentsLoading;

    const handleStatusChange = (commissionId: string, newStatus: CommissionStatus) => {
        if (!firestore) return;
        const commissionRef = doc(firestore, 'commissions', commissionId);
        const updateData = { status: newStatus };

        updateDoc(commissionRef, updateData)
            .then(() => {
                toast({
                    title: 'Status Updated',
                    description: `Commission status changed to ${newStatus}.`,
                });
            })
            .catch(serverError => {
                const permissionError = new FirestorePermissionError({
                    path: commissionRef.path,
                    operation: 'update',
                    requestResourceData: updateData
                });
                errorEmitter.emit('permission-error', permissionError);
                toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: serverError.message || "Could not update commission status.",
                });
            });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Commission Ledger</CardTitle>
                <CardDescription>Review and manage all agent commissions.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="flex items-center justify-center p-8">
                        <Loader className="h-6 w-6 animate-spin text-primary" />
                    </div>
                )}
                {!loading && commissions && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Agent</TableHead>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Commission</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {commissions.map(commission => (
                                <TableRow key={commission.id}>
                                    <TableCell>{commission.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{agentMap.get(commission.agentId) || 'Unknown Agent'}</TableCell>
                                    <TableCell className="font-mono text-xs">{commission.orderId}</TableCell>
                                    <TableCell>KES {commission.commissionAmount.toLocaleString()}</TableCell>
                                    <TableCell className="w-[200px]">
                                        <Select 
                                            defaultValue={commission.status}
                                            onValueChange={(value) => handleStatusChange(commission.id, value as CommissionStatus)}
                                       >
                                           <SelectTrigger>
                                                <SelectValue />
                                           </SelectTrigger>
                                           <SelectContent>
                                                {statusOptions.map(status => (
                                                    <SelectItem key={status} value={status}>
                                                        <Badge variant={getStatusBadgeVariant(status)} className="capitalize">
                                                            {status.replace('_', ' ')}
                                                        </Badge>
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
                 {!loading && (!commissions || commissions.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                        No commissions have been generated yet.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
