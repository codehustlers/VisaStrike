import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl mb-8">Privacy Policy</h1>
          <Card>
            <CardHeader>
              <CardTitle>Key Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
                <p><strong>1. Information We Collect:</strong> Details on personal data collected (e.g., name, contact info, case details, documents).</p>
                <p><strong>2. How We Use Your Information:</strong> Explanation of how data is used to provide services, communicate, and for administrative purposes.</p>
                <p><strong>3. Data Sharing and Disclosure:</strong> Information on when data might be shared (e.g., with your consent, for legal reasons).</p>
                <p><strong>4. Data Security:</strong> Our commitment and measures to protect your personal information.</p>
                <p><strong>5. Data Retention:</strong> How long we keep your information.</p>
                <p><strong>6. Your Rights:</strong> Your rights regarding your personal data (access, correction, etc.).</p>
                <p><strong>7. Changes to This Policy:</strong> How we notify users of policy changes.</p>
                <p className="text-sm italic pt-4">This is a summary. The full legal text should be provided by a qualified legal professional.</p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
