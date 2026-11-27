import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { Menu } from "lucide-react";
import { useState } from "react";
import { SECTION_PAGES } from "@/lib/page-sections";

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
            <SheetContent side="right" className="w-[min(20rem,calc(100vw-2rem))] overflow-y-auto p-6">
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile navigation" className="mt-6 space-y-4 pb-6">
                {SECTION_PAGES.map((page) => (
                  <div key={page.path} className="space-y-1">
                    <Link href={page.path} onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className={`w-full justify-start ${location === page.path ? "bg-muted text-foreground" : ""}`}>
                        {page.label}
                      </Button>
                    </Link>
                    <div className="ml-3 border-l border-border pl-3">
                      {page.sections.map((section) => {
                        const className = "block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
                        const closeMenu = () => setMobileMenuOpen(false);

                        return location === page.path ? (
                          <a
                            key={section.id}
                            href={`#${section.id}`}
                            onClick={closeMenu}
                            className={className}
                          >
                            {section.label}
                          </a>
                        ) : (
                          <Link
                            key={section.id}
                            href={`${page.path}#${section.id}`}
                            onClick={closeMenu}
                            className={className}
                          >
                            {section.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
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
