import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ShieldCheck, ArrowRight, MessageSquare, FileText, Briefcase, UserCheck } from "lucide-react";
import { packages, homeFaqs, homeTrustBadges } from "@/lib/services";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const heroImage = PlaceHolderImages.find(p => p.id === 'hero-image');

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-24">
              <div className="flex flex-col justify-center space-y-4">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  Visa Expired? Overstayed? We move fast — and we move smart.
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  Stabilize your immigration situation, reduce risk, and take the next legal step with structured professional support.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link href="/pricing">
                      Pay Deposit / Start <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/support">
                      <MessageSquare className="mr-2 h-5 w-5" /> Talk to Support
                    </Link>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">What happens next: After your deposit, you&apos;ll get a link to our secure intake portal to begin.</p>
              </div>
              <div className="flex items-center justify-center">
                {heroImage && 
                  <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    data-ai-hint={heroImage.imageHint}
                    width={1200}
                    height={800}
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full"
                  />
                }
              </div>
            </div>
          </div>
        </section>

        {/* Trust Badges Section */}
        <section className="w-full bg-primary text-primary-foreground py-4">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    {homeTrustBadges.map((badge, index) => (
                        <div key={index} className="flex items-center justify-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-accent" />
                            <span className="text-sm font-medium">{badge.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">Your Path to Resolution</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">A clear, structured process designed for speed and clarity.</p>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-4">
                    <div className="grid gap-1 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <FileText className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold">1. Start Your Case</h3>
                        <p className="text-sm text-muted-foreground">Choose a service package and pay the 50% deposit to get started instantly.</p>
                    </div>
                    <div className="grid gap-1 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Briefcase className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold">2. Submit Details</h3>
                        <p className="text-sm text-muted-foreground">Use our secure intake portal to provide all necessary case information and documents.</p>
                    </div>
                    <div className="grid gap-1 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <UserCheck className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold">3. We Build Your Case</h3>
                        <p className="text-sm text-muted-foreground">Our experts analyze your situation and prepare your action plan or application package.</p>
                    </div>
                    <div className="grid gap-1 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <ArrowRight className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold">4. Take Action</h3>
                        <p className="text-sm text-muted-foreground">Receive your submission-ready documents and clear instructions for the next steps.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Pricing Preview Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">Structured Professional Support</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">Choose the right level of support to stabilize your situation and move forward.</p>
                </div>
                <div className="mx-auto grid max-w-sm items-start gap-8 py-12 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-4">
                    {packages.map((pkg) => (
                        <Card key={pkg.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle className="font-headline">{pkg.name}</CardTitle>
                                <CardDescription>{pkg.bestFor}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="text-4xl font-bold font-headline">KES {pkg.price.toLocaleString()}</div>
                                <p className="text-sm text-muted-foreground">KES {pkg.deposit.toLocaleString()} Deposit</p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                                    <Link href="/pricing">Learn More</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
                <div className="text-center">
                    <Button asChild size="lg" variant="outline">
                        <Link href="/pricing">View Full Comparison & Features <ArrowRight className="ml-2 h-5 w-5" /></Link>
                    </Button>
                </div>
            </div>
        </section>

        {/* FAQ Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl">Frequently Asked Questions</h2>
                </div>
                <div className="mx-auto max-w-3xl py-8">
                    <Accordion type="single" collapsible className="w-full">
                        {homeFaqs.map((faq, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger>{faq.question}</AccordionTrigger>
                                <AccordionContent>{faq.answer}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>

        {/* CTA Banner Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary text-primary-foreground">
          <div className="container mx-auto grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">Don&apos;t Wait. Act Now.</h2>
              <p className="mx-auto max-w-[600px] text-primary-foreground/80 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Every day counts. Secure professional support to protect your status and plan your next move.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row justify-center">
                <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/pricing">
                    Pay Deposit / Start <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                <Link href="/support">
                    <MessageSquare className="mr-2 h-5 w-5" /> Talk to Support
                </Link>
                </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
