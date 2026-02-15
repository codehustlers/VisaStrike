import { packages } from "@/lib/services";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, Minus } from "lucide-react";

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

export default function FeaturesPage() {

    const getPackageFeatures = (pkgId: string): string[] => {
        const pkg = packages.find(p => p.id === pkgId);
        if (!pkg) return [];

        let features = pkg.features.filter(f => !f.startsWith("Includes all"));
        
        if (pkg.features.some(f => f.startsWith("Includes all StrikeResolve"))) {
            features = [...features, ...getPackageFeatures("strikeresolve")];
        }
        if (pkg.features.some(f => f.startsWith("Includes all StrikeExtend"))) {
            features = [...features, ...getPackageFeatures("strikeextend")];
        }
        if (pkg.features.some(f => f.startsWith("Includes all StrikeStart"))) {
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
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                <h1 className="font-headline text-3xl font-bold tracking-tighter sm:text-5xl">Compare All Features</h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    A detailed breakdown of what's included in each professional support package.
                </p>
            </div>
            
            <Card>
              <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px] min-w-[250px] font-semibold text-foreground">Feature</TableHead>
                            {packages.map(pkg => (
                                <TableHead key={pkg.id} className="text-center min-w-[150px] font-semibold text-foreground">{pkg.name}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {featureMatrix.map(({ feature, packages: pkgSupport }, index) => (
                            <TableRow key={index} className="[&_td]:last:pr-6 [&_th]:last:pr-6">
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
              </div>
            </Card>

        </div>
      </section>
    </div>
  );
}
