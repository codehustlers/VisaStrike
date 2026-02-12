import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowRight } from 'lucide-react';

export default function NextStepsPage() {
  return (
    <div className="bg-background min-h-[calc(100vh-8rem)] flex items-center">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <Card className="text-center p-8">
            <CardHeader>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4"/>
              <CardTitle className="font-headline text-3xl">Payment Successful!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xl text-muted-foreground">Your case has been initiated.</p>
              <p>You will receive an email confirmation shortly with your order details and a secure link to our Intake Portal. To proceed immediately, click the button below.</p>
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/start/intake">
                  Go to Intake Portal <ArrowRight className="ml-2 h-5 w-5"/>
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
