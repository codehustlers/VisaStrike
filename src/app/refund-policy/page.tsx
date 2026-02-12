import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RefundPolicyPage() {
  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl mb-8">Refund Policy</h1>
          <Card>
            <CardHeader>
              <CardTitle>Key Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
                <p><strong>1. Deposits:</strong> A 50% deposit is required to commence any work. This deposit is used to allocate resources to your case.</p>
                <p><strong>2. Non-Refundable Deposit:</strong> The deposit becomes non-refundable the moment our team begins work on your case. This includes, but is not limited to, initial file review, research, or communication regarding your case specifics.</p>
                <p><strong>3. Cancellation Before Work Begins:</strong> If you choose to cancel your service before any substantive work has begun, you may be eligible for a refund of your deposit, minus any non-refundable payment processing fees incurred by us.</p>
                <p><strong>4. Service Guarantee:</strong> We guarantee the quality of our professional services. We do not guarantee any immigration outcome, and refunds will not be issued based on the decisions made by government authorities.</p>
                <p><strong>5. How to Request a Cancellation:</strong> All cancellation requests must be submitted in writing to our support email.</p>
                <p className="text-sm italic pt-4">This is a summary. The full legal text should be provided by a qualified legal professional.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
