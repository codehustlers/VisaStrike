import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, Minus } from "lucide-react";
import { packages } from "@/lib/services";
import { cn } from "@/lib/utils";
import PaystackButton from "@/components/paystack-button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import MpesaButton from "@/components/mpesa-button";

const allFeaturesList = [
    "Full Case Review & Analysis",
    "Risk & Options Assessment Report",
    "Step-by-Step Action Plan",
    "Secure Document Checklist",
    "Priority Support (Email/WhatsApp)",
    "Application Form Preparation & Review",
    "Supporting Document Compilation & Vetting",
    "Submission-Ready Package",
    "Guidance on Government Fee Payments",
    "Penalty & Waiver Assessment",
    "Special Pass Application Support (if applicable)",
    "Liaison with Immigration Officials (where permissible)",
    "Comprehensive Regularization Strategy",
    "Dedicated Senior Case Commander",
    "24/7 Priority Hotline",
    "Accompanied Visits (where required/permissible)",
    "End-to-End Concierge Service",
];
const allFeatures = [...new Set(allFeaturesList)];

export default function PricingPage() {
    const pricingHeaderImage = PlaceHolderImages.find(p => p.id === 'pricing-header');

    const getPackageFeatures = (pkgId: string): string[] => {
        const pkg = packages.find(p => p.id === pkgId);
        if (!pkg) return [];

        let features = pkg.features.filter(f => !f.startsWith("Includes all"));
        
        if (pkg.features.some(f => f.startsWith("Includes all StrikeResolve"))) {
            features = [...features, ...getPackageFeatures("strikeresolve")];
        } else if (pkg.features.some(f => f.startsWith("Includes all StrikeExtend"))) {
            features = [...features, ...getPackageFeatures("strikeextend")];
        } else if (pkg.features.some(f => f.startsWith("Includes all StrikeStart"))) {
            features = [...features, ...getPackageFeatures("strikestart")];
        }
        
        return [...new Set(features)];
    }

    const featureMatrix = allFeatures.map(feature => {
        return {
            feature,
            packages: packages.map(pkg => {
                const pkgFeatures = getPackageFeatures(pkg.id);
                return pkgFeatures.includes(feature);
            })
        }
    });

  return (
    <div className="bg-background">
      <section
        className="relative w-full h-[40vh] flex items-center justify-center text-center text-white"
      >
        <div className="absolute inset-0 bg-primary/60" />
        {pricingHeaderImage && (
            <Image
                src={pricingHeaderImage.imageUrl}
                alt={pricingHeaderImage.description}
                fill
                className="object-cover -z-10"
                data-ai-hint={pricingHeaderImage.imageHint}
            />
        )}
        <div className="relative container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Pricing & Services</h1>
                <p className="max-w-[900px] text-white/90 md:text-xl">
                Transparent pricing for professional immigration support. Choose your package and start today.
                </p>
            </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <p className="text-sm text-muted-foreground">50% deposit required to start work. Balance due before submission/final deliverables.</p>
          </div>

          <div className="mx-auto grid max-w-sm items-stretch gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-4">
            {packages.map((pkg, index) => (
              <Card key={pkg.id} className={cn("flex flex-col", index === 2 ? "border-primary shadow-lg" : "")}>
                <CardHeader className="pb-4">
                  {index === 2 && <div className="text-sm font-semibold text-primary">MOST POPULAR</div>}
                  <CardTitle className="font-headline">{pkg.name}</CardTitle>
                  <CardDescription>{pkg.bestFor}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 grid gap-4">
                  <div>
                    <span className="text-4xl font-bold font-headline">KES {pkg.price.toLocaleString()}</span>
                    <p className="text-sm text-muted-foreground">Total Fee</p>
                  </div>
                  <div className="rounded-md border bg-secondary p-2 text-center">
                      <span className="font-bold text-lg text-primary">KES {pkg.deposit.toLocaleString()}</span>
                      <p className="text-sm text-secondary-foreground">Deposit Due Today</p>
                  </div>
                  <ul className="grid gap-2 text-sm">
                    {getPackageFeatures(pkg.id).slice(0, 4).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {getPackageFeatures(pkg.id).length > 4 && <li className="text-sm text-muted-foreground">...and more</li>}
                  </ul>
                </CardContent>
                <CardFooter className="flex flex-col items-stretch gap-2">
                  <div className="text-center text-sm font-semibold mb-2">Pay Deposit With:</div>
                  <div className="grid grid-cols-2 gap-2">
                    <MpesaButton
                      amount={pkg.deposit}
                      metadata={{
                        package_name: pkg.name,
                        package_id: pkg.id,
                      }}
                    />
                    <PaystackButton
                      email="user@example.com"
                      amount={pkg.deposit * 100}
                      metadata={{
                        package_name: pkg.name,
                        package_id: pkg.id,
                      }}
                      text="Card / Other"
                      className="w-full"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground text-center mt-2">What happens next: Pay deposit, then access our secure intake form.</p>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="hidden lg:block pt-16">
            <h2 className="font-headline text-center text-3xl font-bold tracking-tighter sm:text-4xl mb-8">
              Compare All Features
            </h2>
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px]">Feature</TableHead>
                            {packages.map(pkg => (
                                <TableHead key={pkg.id} className="text-center">{pkg.name}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {featureMatrix.map(({ feature, packages: pkgSupport }, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-medium">{feature}</TableCell>
                                {pkgSupport.map((supported, i) => (
                                    <TableCell key={i} className="text-center">
                                        {supported ? <Check className="mx-auto h-5 w-5 text-primary" /> : <Minus className="mx-auto h-5 w-5 text-muted-foreground" />}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
          </div>

          <div className="pt-16">
             <h2 className="font-headline text-center text-3xl font-bold tracking-tighter sm:text-4xl mb-8">
              Service-Specific Questions
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
                {packages.map(pkg => (
                    <div key={pkg.id}>
                        <h3 className="font-headline font-bold text-xl mb-4">{pkg.name}</h3>
                        <Accordion type="single" collapsible className="w-full">
                            {pkg.faqs.map((faq, index) => (
                                <AccordionItem value={`${pkg.id}-faq-${index}`} key={index}>
                                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                                    <AccordionContent>{faq.answer}</AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
