
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, Loader, Shield, Rows } from "lucide-react";
import { Logo } from "@/components/icons";
import { signOut, useAuth } from "@/firebase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation";
import { useAuthUser } from "@/hooks/use-auth-user";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/pricing", label: "Pricing & Services" },
  { href: "/features", label: "Feature Comparison" },
  { href: "/support", label: "Support" },
];

export function Header() {
  const { user, loading, isAdmin, isAgent } = useAuthUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  }

  const dashboardHref = isAdmin ? '/admin' : isAgent ? '/agents/dashboard' : '/account';

  const AuthButtons = () => {
    if (loading) {
      return <Loader className="animate-spin" />;
    }
    if (user) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-full">
              <User />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={dashboardHref}>Dashboard</Link>
            </DropdownMenuItem>
            {!isAdmin && !isAgent && (
              <DropdownMenuItem asChild>
                <Link href="/start/intake">Start New Case</Link>
              </DropdownMenuItem>
            )}
            
            {isAdmin && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Panel
                  </Link>
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    return (
      <>
        <Button variant="ghost" asChild>
          <Link href="/login">Log In</Link>
        </Button>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/signup">Sign Up</Link>
        </Button>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <AuthButtons />
        </div>
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="grid gap-6 p-6">
                <Link href="/" className="flex items-center gap-2">
                   <Logo />
                </Link>
                <nav className="grid gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-lg font-medium"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                 <div className="grid gap-4">
                  {user ? (
                    <>
                      <Button asChild className="w-full">
                        <Link href={dashboardHref}>My Dashboard</Link>
                      </Button>
                      {isAdmin && (
                        <Button asChild variant="outline" className="w-full">
                          <Link href="/admin">Admin Panel</Link>
                        </Button>
                      )}
                      <Button variant="destructive" onClick={handleSignOut} className="w-full">
                        Log Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                          <Link href="/signup">Sign Up</Link>
                      </Button>
                       <Button variant="outline" asChild className="w-full">
                          <Link href="/login">Log In</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
