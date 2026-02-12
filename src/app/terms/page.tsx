import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl mb-8">Terms of Service</h1>
          <Card>
            <CardHeader>
              <CardTitle>Key Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
                <p><strong>1. Services Provided:</strong> We provide professional immigration support services, not legal advice. Outcomes and processing times are not guaranteed.</p>
                <p><strong>2. Client Obligations:</strong> You confirm that all information provided is true and complete.</p>
                <p><strong>3. Payments & Deposits:</strong> 50% deposit is required to start work. Deposits are non-refundable once work begins.</p>
                <p><strong>4. Refund Policy:</strong> Details on refunds for cancellations before work commences.</p>
                <p><strong>5. Limitation of Liability:</strong> Our liability is limited to the amount of fees paid.</p>
                <p><strong>6. Confidentiality:</strong> We are committed to protecting your data.</p>
                <p><strong>7. Governing Law:</strong> These terms are governed by the laws of Kenya.</p>
                <p className="text-sm italic pt-4">This is a summary. The full legal text should be provided by a qualified legal professional.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
