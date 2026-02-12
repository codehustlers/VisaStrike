'use client';

import { useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, Files, UserCheck, Clock } from "lucide-react";
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard() {
  const firestore = useFirestore();

  const agentsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'referral_agent'));
  }, [firestore]);

  const casesQuery = useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'intakeForms');
  }, [firestore]);

  const { data: agents, loading: agentsLoading } = useCollection(agentsQuery);
  const { data: cases, loading: casesLoading } = useCollection(casesQuery);

  const loading = agentsLoading || casesLoading;

  const totalAgents = agents?.length ?? 0;
  const pendingAgents = agents?.filter(a => a.agent_status === 'pending_approval').length ?? 0;
  const totalCases = cases?.length ?? 0;
  const openCases = cases?.filter(c => c.status === 'Submitted' || c.status === 'In Review').length ?? 0;

  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-4">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Agents Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{totalAgents}</div>}
            <p className="text-xs text-muted-foreground">All registered referral agents.</p>
          </CardContent>
        </Card>

        {/* Pending Approval Agents Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{pendingAgents}</div>}
            <p className="text-xs text-muted-foreground">Agents awaiting KYC review.</p>
          </CardContent>
        </Card>

        {/* Total Cases Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
            <Files className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{totalCases}</div>}
            <p className="text-xs text-muted-foreground">All intake forms submitted.</p>
          </CardContent>
        </Card>

        {/* Open Cases Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Cases</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{openCases}</div>}
            <p className="text-xs text-muted-foreground">Cases that are 'Submitted' or 'In Review'.</p>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Welcome</CardTitle>
          <CardDescription>This is your backoffice. Manage agents and cases from the sidebar.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
