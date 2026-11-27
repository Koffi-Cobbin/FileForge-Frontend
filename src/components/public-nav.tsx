import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { Menu } from "lucide-react";
import { useState } from "react";

interface PublicNavProps {
  /** Extra content to show after the Badge (e.g., section label) */
  extra?: React.ReactNode;
}

export function PublicNav({ extra }: PublicNavProps) {
  const [location] = useLocation();
  const { profile } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link href={profile ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              FF
            </div>
            <span className="text-lg font-bold tracking-tight hidden sm:block">FileForge</span>
          </Link>
          {extra && <div className="hidden sm:flex">{extra}</div>}
        </div>
        <nav aria-label="Main navigation" className="hidden shrink-0 items-center gap-2 sm:flex">
          <Link href="/providers">
            <Button variant="ghost" size="sm" className={location === "/providers" ? "text-foreground" : ""}>
              Providers
            </Button>
          </Link>
          <Link href="/docs">
            <Button variant="ghost" size="sm" className={location === "/docs" ? "text-foreground" : ""}>
              Docs
            </Button>
          </Link>
          {profile ? (
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </nav>
        <div className="sm:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,calc(100vw-2rem))] p-6">
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-2">
                <Link href="/providers" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className={`w-full justify-start ${location === "/providers" ? "bg-muted text-foreground" : ""}`}>
                    Providers
                  </Button>
                </Link>
                <Link href="/docs" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className={`w-full justify-start ${location === "/docs" ? "bg-muted text-foreground" : ""}`}>
                    Docs
                  </Button>
                </Link>
                {profile ? (
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start">Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start">Log in</Button>
                    </Link>
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full justify-start">Sign up</Button>
                    </Link>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
