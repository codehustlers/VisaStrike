
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format, differenceInDays } from "date-fns";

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
import { ArrowRight, Loader, CalendarIcon, AlertTriangle } from "lucide-react";
import { useUser, useFirestore, useStorage } from "@/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required."),
  email: z.string().email("Invalid email address."),
  phone: z.string().min(10, "A valid phone number is required."),
  citizenship: z.string().min(2, "Citizenship is required."),
  contactMethod: z.enum(["Email", "WhatsApp", "Phone"]),
  entryDate: z.date({ required_error: "Your date of entry is required."}),
  visaExpiryDate: z.date({ required_error: "Your visa/permit expiry date is required."}),
  caseSummary: z.string().min(50, "Please provide a brief summary of at least 50 characters."),
  documentUpload: z.any().optional(),
  policeClearanceUpload: z.any().optional(),
  terms: z.boolean().refine(val => val === true, {
    message: "You must confirm the information is true and complete.",
  }),
}).refine(data => {
    // If overstay is > 90 days, police clearance is required.
    if (data.visaExpiryDate) {
        const overstay = differenceInDays(new Date(), data.visaExpiryDate);
        if (overstay > 90) {
            return !!data.policeClearanceUpload && data.policeClearanceUpload.length > 0;
        }
    }
    return true;
}, {
    message: "A Police Clearance Certificate is mandatory for overstays exceeding 90 days.",
    path: ["policeClearanceUpload"],
});

export default function IntakeFormPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = useStorage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [overstayDays, setOverstayDays] = useState<number | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user?.displayName || "",
      email: user?.email || "",
      phone: "",
      citizenship: "",
      caseSummary: "",
      terms: false,
    },
  });

  const visaExpiryDate = form.watch("visaExpiryDate");

  useEffect(() => {
    if (visaExpiryDate) {
      const today = new Date();
      // Set time to 0 to compare dates only
      today.setHours(0, 0, 0, 0);
      const expiry = new Date(visaExpiryDate);
      expiry.setHours(0, 0, 0, 0);

      if (expiry < today) {
        const duration = differenceInDays(today, expiry);
        setOverstayDays(duration);
      } else {
        setOverstayDays(0);
      }
    } else {
      setOverstayDays(null);
    }
  }, [visaExpiryDate]);


  useEffect(() => {
    if (user) {
      form.reset({
        fullName: user.displayName || "",
        email: user.email || "",
        phone: "",
        citizenship: "",
        caseSummary: "",
        terms: false,
      });
    }
  }, [user, form]);

  const uploadFile = async (fileList: FileList | undefined, folder: string): Promise<string | null> => {
      if (!user || !storage || !fileList || fileList.length === 0) return null;
      const file = fileList[0];
      const storageRef = ref(storage, `${folder}/${user.uid}/${Date.now()}-${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      return getDownloadURL(uploadResult.ref);
  }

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
    
    try {
        const [documentUrl, policeClearanceUrl] = await Promise.all([
            uploadFile(values.documentUpload, 'intake-documents'),
            uploadFile(values.policeClearanceUpload, 'police-clearance')
        ]);

        const { documentUpload, policeClearanceUpload, ...formData } = values;

        const intakeData = {
            ...formData,
            userId: user.uid,
            createdAt: serverTimestamp(),
            documentUrl: documentUrl,
            policeClearanceUrl: policeClearanceUrl,
            overstayDuration: overstayDays,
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

    } catch (error: any) { 
        console.error("File upload error:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: error.message || "A document could not be uploaded.",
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
  const policeClearanceUploadRef = form.register("policeClearanceUpload");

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
               <div className="grid md:grid-cols-2 gap-8">
                <FormField control={form.control} name="entryDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Entry</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                 )} />
                <FormField control={form.control} name="visaExpiryDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Visa/Permit Expiry Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                 )} />
              </div>
              
              {overstayDays !== null && overstayDays > 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Overstay Detected</AlertTitle>
                  <AlertDescription>
                    Our system has calculated an overstay of approximately <span className="font-bold">{overstayDays} day(s)</span>. Please provide a detailed explanation in the case summary. Penalties may apply.
                  </AlertDescription>
                </Alert>
              )}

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
                      <FormControl><Textarea placeholder="Briefly describe your situation, including key dates (visa expiry, entry date, etc.) and reasons for any overstay." className="min-h-[120px]" {...field} /></FormControl>
                      <FormMessage />
                  </FormItem>
              )} />
              
               <FormField control={form.control} name="documentUpload" render={({ field }) => (
                  <FormItem>
                      <FormLabel>Upload Supporting Documents</FormLabel>
                      <FormControl><Input type="file" {...documentUploadRef} /></FormControl>
                      <FormDescription>Upload a single file (PDF, JPG, PNG) containing your passport bio page, visa/permit page, and entry stamp. Max size: 5MB.</FormDescription>
                      <FormMessage />
                  </FormItem>
              )} />
              
              {overstayDays !== null && overstayDays > 90 && (
                <FormField control={form.control} name="policeClearanceUpload" render={({ field }) => (
                  <FormItem className="rounded-md border border-destructive bg-destructive/5 p-4">
                      <FormLabel className="font-bold text-destructive">Police Clearance Certificate (Mandatory)</FormLabel>
                      <FormControl><Input type="file" {...policeClearanceUploadRef} className="bg-background" /></FormControl>
                      <FormDescription className="text-destructive/80">As your overstay exceeds 90 days, a police clearance certificate is required for your application.</FormDescription>
                      <FormMessage />
                  </FormItem>
              )} />
              )}
              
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
