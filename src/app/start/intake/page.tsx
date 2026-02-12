
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Loader } from "lucide-react";
import { useUser } from "@/firebase";

const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().min(10, "A valid phone number is required."),
  citizenship: z.string().min(2, "Citizenship is required."),
  contactMethod: z.enum(["Email", "WhatsApp", "Phone"]),
  caseSummary: z.string().min(50, "Please provide a brief summary of at least 50 characters."),
  hasOverstayed: z.boolean().default(false),
  overstayDetails: z.string().optional(),
  documentUpload: z.any().optional(), // File upload logic to be added
  terms: z.boolean().refine(val => val === true, {
    message: "You must confirm the information is true and complete.",
  }),
});

export default function IntakeFormPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login?redirect=/start/intake');
    }
  }, [user, loading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user?.displayName || "",
      email: user?.email || "",
      phone: "",
      citizenship: "",
      caseSummary: "",
      hasOverstayed: false,
      terms: false,
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        fullName: user.displayName || "",
        email: user.email || "",
      });
    }
  }, [user, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    // TODO: Implement secure file upload to Firebase Storage
    // and save form data to Firestore
    toast({
      title: "Intake Form Submitted!",
      description: "Our team will review your information and get in touch shortly.",
    });
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="text-center mb-8">
            <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Secure Intake Portal</h1>
            <p className="text-muted-foreground mt-2">Please provide your details below. This information is confidential and secure.</p>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <FormField control={form.control} name="fullName" render={({ field }) => ( <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="email" render={({ field }) => ( <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input placeholder="john.doe@example.com" {...field} readOnly /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="phone" render={({ field }) => ( <FormItem><FormLabel>Phone / WhatsApp</FormLabel><FormControl><Input placeholder="+254 712 345 678" {...field} /></FormControl><FormMessage /></FormItem> )} />
                <FormField control={form.control} name="citizenship" render={({ field }) => ( <FormItem><FormLabel>Citizenship</FormLabel><FormControl><Input placeholder="Country of citizenship" {...field} /></FormControl><FormMessage /></FormItem> )} />
              </div>
              <FormField control={form.control} name="contactMethod" render={({ field }) => (
                  <FormItem>
                      <FormLabel>Preferred Contact Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select a method" /></SelectTrigger></FormControl>
                          <SelectContent>
                              <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                              <SelectItem value="Email">Email</SelectItem>
                              <SelectItem value="Phone">Phone Call</SelectItem>
                          </SelectContent>
                      </Select>
                      <FormMessage />
                  </FormItem>
              )} />
              <FormField control={form.control} name="caseSummary" render={({ field }) => (
                  <FormItem>
                      <FormLabel>Brief Case Summary</FormLabel>
                      <FormControl><Textarea placeholder="Briefly describe your situation, including key dates (visa expiry, entry date, etc.)." className="min-h-[120px]" {...field} /></FormControl>
                      <FormMessage />
                  </FormItem>
              )} />
              <FormField control={form.control} name="hasOverstayed" render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      <div className="space-y-1 leading-none">
                          <FormLabel>Have you overstayed your visa or permit?</FormLabel>
                      </div>
                  </FormItem>
              )} />
              {form.watch("hasOverstayed") && (
                <FormField control={form.control} name="overstayDetails" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Overstay Details</FormLabel>
                        <FormControl><Textarea placeholder="Please provide details about your overstay, including the duration and any reasons." {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
              )}
               <FormField control={form.control} name="documentUpload" render={({ field }) => (
                  <FormItem>
                      <FormLabel>Upload Documents (Coming Soon)</FormLabel>
                      <FormControl><Input type="file" {...form.register("documentUpload")} disabled /></FormControl>
                      <FormDescription>Secure document upload will be enabled soon. You can submit your case now and upload documents later.</FormDescription>
                      <FormMessage />
                  </FormItem>
              )} />
              <FormField control={form.control} name="terms" render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      <div className="space-y-1 leading-none">
                          <FormLabel>Confirmation</FormLabel>
                          <FormDescription>I confirm that the information provided is true and complete to the best of my knowledge.</FormDescription>
                           <FormMessage />
                      </div>
                  </FormItem>
              )} />

              <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Submit Intake Form <ArrowRight className="ml-2 h-5 w-5"/></Button>
              <p className="text-sm text-muted-foreground text-center">After submission, our team will review your case and contact you within one business day via your preferred method.</p>
            </form>
          </Form>
        </div>
      </section>
    </div>
  );
}
