'use client';

import { useMemo, useState, useEffect } from 'react';
import { useAuthUser } from '@/hooks/use-auth-user';
import { useFirestore, useCollection } from '@/firebase';
import { collection, orderBy, query, where, doc, writeBatch, addDoc, serverTimestamp, type DocumentData, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader, Info, Banknote } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Interfaces for our data
interface Commission extends DocumentData {
    id: string;
    agentId: string;
    commissionAmount: number;
    status: 'approved';
}
interface AgentProfile extends DocumentData {
    id: string;
    name: string;
}
interface Payout extends DocumentData {
    id: string;
    payoutDate: Timestamp;
    totalAmount: number;
    agentCount: number;
    notes: string;
}
interface PayableSummary {
    agentId: string;
    agentName: string;
    total: number;
    commissionCount: number;
}

// Main Component
export default function PayoutsPage() {
    const firestore = useFirestore();
    const { user } = useAuthUser();
    const { toast } = useToast();
    const [isProcessing, setIsProcessing] = useState(false);

    // Fetch approved commissions
    const approvedCommissionsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'commissions'), where('status', '==', 'approved'));
    }, [firestore]);
    const { data: approvedCommissions, loading: commissionsLoading } = useCollection<Commission>(approvedCommissionsQuery);

    // Fetch agents for their names
    const agentsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'users'), where('role', '==', 'referral_agent'));
    }, [firestore]);
    const { data: agents, loading: agentsLoading } = useCollection<AgentProfile>(agentsQuery);
    
    // Fetch past payouts for history
    const payoutsQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'payouts'), orderBy('payoutDate', 'desc'));
    }, [firestore]);
    const { data: pastPayouts, loading: payoutsLoading } = useCollection<Payout>(payoutsQuery);

    const [agentMap, setAgentMap] = useState<Map<string, string>>(new Map());
    useEffect(() => {
        if (agents) {
            const newMap = new Map<string, string>();
            agents.forEach(agent => newMap.set(agent.id, agent.name));
            setAgentMap(newMap);
        }
    }, [agents]);

    // Calculate payable summary
    const payableSummary = useMemo<PayableSummary[]>(() => {
        if (!approvedCommissions || !agentMap) return [];
        const summary: { [agentId: string]: { total: number, count: number } } = {};
        approvedCommissions.forEach(c => {
            if (!summary[c.agentId]) {
                summary[c.agentId] = { total: 0, count: 0 };
            }
            summary[c.agentId].total += c.commissionAmount;
            summary[c.agentId].count++;
        });

        return Object.entries(summary).map(([agentId, data]) => ({
            agentId,
            agentName: agentMap.get(agentId) || 'Unknown Agent',
            total: data.total,
            commissionCount: data.count,
        }));
    }, [approvedCommissions, agentMap]);

    const totalPayoutAmount = useMemo(() => payableSummary.reduce((sum, item) => sum + item.total, 0), [payableSummary]);
    const totalAgentsToPay = payableSummary.length;

    const handleProcessPayout = async () => {
        if (!firestore || !user || !approvedCommissions || approvedCommissions.length === 0) return;
        setIsProcessing(true);

        const notes = `Payout batch of KES ${totalPayoutAmount.toLocaleString()} to ${totalAgentsToPay} agents on ${new Date().toLocaleDateString()}`;

        try {
            // 1. Create a new payout record
            const payoutRef = await addDoc(collection(firestore, 'payouts'), {
                processedBy: user.uid,
                payoutDate: serverTimestamp(),
                totalAmount: totalPayoutAmount,
                agentCount: totalAgentsToPay,
                notes: notes,
            });

            // 2. Use a batch write to update all commissions
            const batch = writeBatch(firestore);
            approvedCommissions.forEach(commission => {
                const commissionRef = doc(firestore, 'commissions', commission.id);
                batch.update(commissionRef, { status: 'paid', payoutId: payoutRef.id });
            });
            await batch.commit();

            toast({
                title: 'Payout Processed!',
                description: 'All approved commissions have been marked as paid.',
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Payout Failed',
                description: error.message || 'An error occurred while processing the payout.',
            });
            console.error('Payout error:', error);
        } finally {
            setIsProcessing(false);
        }
    };
    
    const loading = commissionsLoading || agentsLoading || payoutsLoading;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold font-headline mb-4">Process Payouts</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>Create Payout Batch</CardTitle>
                    <CardDescription>Review all approved commissions and generate a payout batch. This will mark them as "paid".</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading && <Skeleton className="h-24 w-full" />}
                    {!loading && payableSummary.length > 0 ? (
                        <div className="space-y-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Agent</TableHead>
                                        <TableHead>Commissions</TableHead>
                                        <TableHead className="text-right">Total Payable (KES)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payableSummary.map(item => (
                                        <TableRow key={item.agentId}>
                                            <TableCell className="font-medium">{item.agentName}</TableCell>
                                            <TableCell>{item.commissionCount}</TableCell>
                                            <TableCell className="text-right font-mono">{item.total.toLocaleString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <Alert>
                                <Banknote className="h-4 w-4" />
                                <AlertTitle>Total Batch Payout: KES {totalPayoutAmount.toLocaleString()}</AlertTitle>
                                <AlertDescription>
                                    This action will mark {approvedCommissions?.length} commissions as paid across {totalAgentsToPay} agents. This action is irreversible.
                                </AlertDescription>
                            </Alert>
                             <Button onClick={handleProcessPayout} disabled={isProcessing}>
                                {isProcessing && <Loader className="animate-spin mr-2" />}
                                Process Payout & Mark as Paid
                            </Button>
                        </div>
                    ) : (
                        !loading && (
                            <div className="text-center py-12 text-muted-foreground">
                                <Info className="mx-auto h-8 w-8" />
                                <h3 className="mt-4 font-semibold">No commissions are currently approved for payout.</h3>
                                <p className="text-sm">Approve commissions from the ledger to get started.</p>
                            </div>
                        )
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Payout History</CardTitle>
                    <CardDescription>A log of all previously processed payout batches.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading && <Skeleton className="h-32 w-full" />}
                    {!loading && pastPayouts && pastPayouts.length > 0 ? (
                        <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Total Amount</TableHead>
                                    <TableHead>Agents Paid</TableHead>
                                    <TableHead>Notes</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pastPayouts.map(payout => (
                                    <TableRow key={payout.id}>
                                        <TableCell>{payout.payoutDate?.toDate().toLocaleDateString()}</TableCell>
                                        <TableCell>KES {payout.totalAmount.toLocaleString()}</TableCell>
                                        <TableCell>{payout.agentCount}</TableCell>
                                        <TableCell className="text-muted-foreground">{payout.notes}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                         !loading && (
                            <div className="text-center py-12 text-muted-foreground">
                                No payout history.
                            </div>
                        )
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
