import Link from "next/link";
import { Logo } from "@/components/icons";
import { Separator } from "@/components/ui/separator";

const legalLinks = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Refund Policy" },
];

export function Footer() {
  return (
    <footer className="bg-card">
        <Separator />
        <div className="container mx-auto px-4 py-8 md:px-6">
            <div className="grid gap-8 md:grid-cols-3">
                <div className="space-y-4">
                    <Logo />
                    <p className="text-sm text-muted-foreground">
                        We provide professional immigration support services. Outcomes and processing times are not guaranteed. Decisions rest with relevant authorities.
                    </p>
                </div>
                
                <div>
                    <h4 className="font-headline font-semibold">Affiliates</h4>
                    <ul className="mt-4 space-y-2">
                        <li>
                            <Link href="/agents/register" className="text-sm text-muted-foreground hover:text-foreground">
                                Become an Agent
                            </Link>
                        </li>
                        <li>
                            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
                                Agent Login
                            </Link>
                        </li>
                    </ul>
                </div>

                <div className="md:flex md:flex-col md:items-end">
                    <h4 className="font-headline font-semibold">Get Started</h4>
                    <ul className="mt-4 space-y-2">
                        <li>
                            <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground">
                                View Services
                            </Link>
                        </li>
                        <li>
                            <Link href="/support" className="text-sm text-muted-foreground hover:text-foreground">
                                Contact Support
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
            <Separator className="my-8" />
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                    © {new Date().getFullYear()} VisaStrike Kenya. All rights reserved.
                </p>
                <nav className="flex gap-4">
                    {legalLinks.map((link) => (
                        <Link key={link.href} href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    </footer>
  );
}
