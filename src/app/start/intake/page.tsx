
"use client";

import { useEffect, useState } from "react";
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
import { useUser, useFirestore, useStorage } from "@/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().min(10, "A valid phone number is required."),
  citizenship: z.string().min(2, "Citizenship is required."),
  contactMethod: z.enum(["Email", "WhatsApp", "Phone"]),
  caseSummary: z.string().min(50, "Please provide a brief summary of at least 50 characters."),
  hasOverstayed: z.boolean().default(false),
  overstayDetails: z.string().optional(),
  documentUpload: z.any().optional(),
  terms: z.boolean().refine(val => val === true, {
    message: "You must confirm the information is true and complete.",
  }),
}).refine(data => !data.hasOverstayed || (data.hasOverstayed && data.overstayDetails && data.overstayDetails.length > 0), {
    message: "Overstay details are required if you have overstayed.",
    path: ["overstayDetails"],
});

export default function IntakeFormPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = useStorage();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace('/login?redirect=/start/intake');
    }
  }, [user, userLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user?.displayName || "",
      email: user?.email || "",
      phone: "",
      citizenship: "",
      caseSummary: "",
      hasOverstayed: false,
      overstayDetails: "",
      terms: false,
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        fullName: user.displayName || "",
        email: user.email || "",
        phone: "",
        citizenship: "",
        caseSummary: "",
        hasOverstayed: false,
        overstayDetails: "",
        terms: false,
      });
    }
  }, [user, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be logged in to submit the form.",
      });
      return;
    }

    setIsSubmitting(true);
    let documentUrl: string | null = null;

    try {
        const fileList = values.documentUpload as FileList | undefined;
        if (fileList && fileList.length > 0) {
            const file = fileList[0];
            const storageRef = ref(storage, `intake-documents/${user.uid}/${Date.now()}-${file.name}`);
            const uploadResult = await uploadBytes(storageRef, file);
            documentUrl = await getDownloadURL(uploadResult.ref);
        }

        const { documentUpload, ...formData } = values;

        const intakeData = {
            ...formData,
            userId: user.uid,
            createdAt: serverTimestamp(),
            documentUrl: documentUrl,
            status: "Submitted",
        };

        const intakeFormsCollection = collection(firestore, "intakeForms");

        addDoc(intakeFormsCollection, intakeData)
            .then(() => {
                toast({
                    title: "Intake Form Submitted!",
                    description: "Our team will review your information and get in touch shortly.",
                });
                router.push('/account');
            })
            .catch((serverError) => {
                console.error("Firestore submission error:", serverError);
                const permissionError = new FirestorePermissionError({
                    path: 'intakeForms/<new-doc-id>',
                    operation: 'create',
                    requestResourceData: intakeData,
                });
                errorEmitter.emit('permission-error', permissionError);
                 toast({
                    variant: "destructive",
                    title: "Submission Failed",
                    description: serverError.message || "Could not save your form data.",
                });
            })
            .finally(() => {
                setIsSubmitting(false);
            });

    } catch (error: any) { // Catches storage errors
        console.error("File upload error:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: error.message || "Your document could not be uploaded.",
        });
        setIsSubmitting(false);
    }
  }

  if (userLoading || !user) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  const documentUploadRef = form.register("documentUpload");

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
                      <FormLabel>Upload Documents</FormLabel>
                      <FormControl><Input type="file" {...documentUploadRef} /></FormControl>
                      <FormDescription>Upload a single file (PDF, JPG, PNG). Max size: 5MB.</FormDescription>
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

              <Button type="submit" size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                Submit Intake Form <ArrowRight className="ml-2 h-5 w-5"/>
              </Button>
              <p className="text-sm text-muted-foreground text-center">After submission, our team will review your case and contact you within one business day via your preferred method.</p>
            </form>
          </Form>
        </div>
      </section>
    </div>
  );
}
