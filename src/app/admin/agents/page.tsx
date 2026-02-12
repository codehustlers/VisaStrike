'use client';

import { useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, where, doc, updateDoc, type DocumentData } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Loader } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type AgentStatus = 'pending_approval' | 'active' | 'disabled' | 'banned';

interface AgentProfile extends DocumentData {
    id: string;
    name: string;
    email: string;
    role: 'referral_agent';
    agent_status: AgentStatus;
    whatsapp_phone: string;
    createdAt: { toDate: () => Date };
}

const getStatusBadgeVariant = (status: AgentStatus): BadgeProps['variant'] => {
    switch (status) {
        case 'pending_approval':
            return 'secondary';
        case 'active':
            return 'default';
        case 'disabled':
            return 'outline';
        case 'banned':
            return 'destructive';
        default:
            return 'secondary';
    }
};

const statusOptions: AgentStatus[] = ['pending_approval', 'active', 'disabled', 'banned'];

export default function AgentsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const agentsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'users'), 
            where('role', '==', 'referral_agent'),
            orderBy('createdAt', 'desc')
        );
    }, [firestore]);

    const { data: agents, loading } = useCollection<AgentProfile>(agentsQuery);

    const handleStatusChange = (agentId: string, newStatus: AgentStatus) => {
        if (!firestore) return;
        const agentRef = doc(firestore, 'users', agentId);
        const updateData = { agent_status: newStatus };

        updateDoc(agentRef, updateData)
            .then(() => {
                toast({
                    title: 'Status Updated',
                    description: `Agent status changed to ${newStatus}.`,
                })
            })
            .catch(serverError => {
                const permissionError = new FirestorePermissionError({
                    path: agentRef.path,
                    operation: 'update',
                    requestResourceData: updateData
                });
                errorEmitter.emit('permission-error', permissionError);
                toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: serverError.message || "Could not update agent status.",
                });
            });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Referral Agents</CardTitle>
                <CardDescription>Approve and manage referral agents.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="flex items-center justify-center p-8">
                        <Loader className="h-6 w-6 animate-spin text-primary" />
                    </div>
                )}
                {!loading && agents && (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>WhatsApp Phone</TableHead>
                                <TableHead>Date Joined</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {agents.map(agent => (
                                <TableRow key={agent.id}>
                                    <TableCell className="font-medium">{agent.name}</TableCell>
                                    <TableCell>{agent.email}</TableCell>
                                    <TableCell>{agent.whatsapp_phone}</TableCell>
                                    <TableCell>{agent.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right w-[200px]">
                                        <Select 
                                            defaultValue={agent.agent_status}
                                            onValueChange={(value) => handleStatusChange(agent.id, value as AgentStatus)}
                                       >
                                           <SelectTrigger>
                                                <SelectValue />
                                           </SelectTrigger>
                                           <SelectContent>
                                                {statusOptions.map(status => (
                                                    <SelectItem key={status} value={status}>
                                                        <Badge variant={getStatusBadgeVariant(status)} className="mr-2">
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
                 {!loading && (!agents || agents.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground">
                        No agents have registered yet.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}
