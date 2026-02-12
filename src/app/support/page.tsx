import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Phone, Mail, ArrowRight } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const supportChannels = [
    {
        icon: MessageSquare,
        title: "WhatsApp (Fastest)",
        description: "For quick questions and case updates.",
        cta: "Chat with us",
        href: "https://wa.me/254000000000"
    },
    {
        icon: Mail,
        title: "Email Support",
        description: "For detailed inquiries and document submission.",
        cta: "support@visastrike.com",
        href: "mailto:support@visastrike.com"
    },
    {
        icon: Phone,
        title: "Phone Call",
        description: "For urgent and complex conversations.",
        cta: "Call Us",
        href: "tel:+254000000000"
    }
]

export default function SupportPage() {
  const supportHeaderImage = PlaceHolderImages.find(p => p.id === 'support-image');

  return (
    <div className="bg-background">
      <section
        className="relative w-full h-[40vh] flex items-center justify-center text-center text-white"
      >
        <div className="absolute inset-0 bg-primary/60" />
        {supportHeaderImage && (
            <Image
                src={supportHeaderImage.imageUrl}
                alt={supportHeaderImage.description}
                fill
                className="object-cover -z-10"
                data-ai-hint={supportHeaderImage.imageHint}
            />
        )}
        <div className="relative container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Talk to Support</h1>
                <p className="max-w-[900px] text-white/90 md:text-xl">
                    We&apos;re here to help. Choose the best way to reach us.
                </p>
            </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          
          <div className="mx-auto grid max-w-sm gap-8 sm:max-w-4xl sm:grid-cols-2 lg:max-w-5xl lg:grid-cols-3">
              {supportChannels.map((channel, index) => (
                  <Card key={index} className="flex flex-col items-center justify-center p-6 text-center">
                      <channel.icon className="h-12 w-12 text-primary mb-4"/>
                      <CardHeader className="p-0">
                          <CardTitle className="font-headline">{channel.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0 mt-2">
                          <p className="text-muted-foreground">{channel.description}</p>
                      </CardContent>
                      <Button asChild className="mt-4 w-full bg-primary text-primary-foreground">
                          <Link href={channel.href}>{channel.cta}</Link>
                      </Button>
                  </Card>
              ))}
          </div>

          <div className="mt-16">
            <Card className="max-w-3xl mx-auto text-center p-6">
                <h3 className="font-headline font-bold text-xl">Support Hours</h3>
                <p className="text-muted-foreground mt-2">Our team is available:</p>
                <p className="font-semibold mt-1">Monday - Friday: 9:00 AM - 5:00 PM EAT</p>
                <p className="text-sm text-muted-foreground mt-2">We aim to respond to all inquiries within one business day.</p>
            </Card>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 bg-card">
          <div className="container mx-auto grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="font-headline text-3xl font-bold tracking-tighter md:text-4xl/tight">Ready to Start?</h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                The best way to resolve your situation is to begin. Our StrikeStart™ package is the perfect first step.
              </p>
            </div>
            <div className="flex justify-center">
                <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/pricing">
                    Start with StrikeStart™ <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                </Button>
            </div>
          </div>
        </section>
    </div>
  );
}
