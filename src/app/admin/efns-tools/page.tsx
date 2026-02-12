'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { queryEfnsApi, type EfnsApiOutput } from '@/ai/flows/efns-flow';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Schemas for the forms
const verifyPermitSchema = z.object({
  permitNumber: z.string().min(5, 'Permit number is required.'),
});

const checkStatusSchema = z.object({
  applicationId: z.string().min(5, 'Application ID is required.'),
});

const prefillDataSchema = z.object({
  documentNumber: z.string().min(5, 'Document number is required.'),
});

// Component for displaying results
const ResultDisplay = ({ title, data }: { title: string, data: any }) => (
    <Card className="mt-4 bg-muted">
        <CardHeader>
            <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <pre className="text-sm bg-background p-4 rounded-md overflow-x-auto">
                {JSON.stringify(data, null, 2)}
            </pre>
        </CardContent>
    </Card>
);

export default function EfnsToolsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ type: string; data: EfnsApiOutput} | null>(null);

  const verifyPermitForm = useForm<z.infer<typeof verifyPermitSchema>>({
    resolver: zodResolver(verifyPermitSchema),
    defaultValues: { permitNumber: '' },
  });
  
  const checkStatusForm = useForm<z.infer<typeof checkStatusSchema>>({
    resolver: zodResolver(checkStatusSchema),
    defaultValues: { applicationId: '' },
  });

  const prefillDataForm = useForm<z.infer<typeof prefillDataSchema>>({
    resolver: zodResolver(prefillDataSchema),
    defaultValues: { documentNumber: '' },
  });

  async function handleVerifyPermit(values: z.infer<typeof verifyPermitSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await queryEfnsApi({ action: 'verifyPermit', payload: values });
      setResult({ type: 'Permit Details', data: response });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCheckStatus(values: z.infer<typeof checkStatusSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await queryEfnsApi({ action: 'checkStatus', payload: values });
      setResult({ type: 'Application Status', data: response });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePrefillData(values: z.infer<typeof prefillDataSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await queryEfnsApi({ action: 'prefillData', payload: values });
      setResult({ type: 'Prefilled Data', data: response });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Verify Permit</CardTitle>
          <CardDescription>Check the validity of an existing permit or pass.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...verifyPermitForm}>
            <form onSubmit={verifyPermitForm.handleSubmit(handleVerifyPermit)} className="flex items-end gap-4">
              <FormField
                control={verifyPermitForm.control}
                name="permitNumber"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Permit Number</FormLabel>
                    <FormControl><Input placeholder="P1234567" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader className="animate-spin" /> : <Search />}
                Verify
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Check Application Status</CardTitle>
          <CardDescription>Get the current status of an eFNS application.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...checkStatusForm}>
            <form onSubmit={checkStatusForm.handleSubmit(handleCheckStatus)} className="flex items-end gap-4">
              <FormField
                control={checkStatusForm.control}
                name="applicationId"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Application ID</FormLabel>
                    <FormControl><Input placeholder="APP-XYZ-001" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader className="animate-spin" /> : <Search />}
                Check
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

       <Card>
        <CardHeader>
          <CardTitle>Prefill Data</CardTitle>
          <CardDescription>Fetch data from an ID number (for demonstration).</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...prefillDataForm}>
            <form onSubmit={prefillDataForm.handleSubmit(handlePrefillData)} className="flex items-end gap-4">
              <FormField
                control={prefillDataForm.control}
                name="documentNumber"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>National ID / Alien ID</FormLabel>
                    <FormControl><Input placeholder="12345678" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader className="animate-spin" /> : <Search />}
                Fetch
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {result && <ResultDisplay title={result.type} data={result.data} />}
    </div>
  );
}
