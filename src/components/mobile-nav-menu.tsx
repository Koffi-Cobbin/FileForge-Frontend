import { useState } from "react";
import { Link } from "wouter";
import { LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SECTION_PAGES } from "@/lib/page-sections";
import { trackGoogleAnalyticsEvent } from "@/lib/analytics";

interface MobileNavMenuProps {
  location: string;
  authenticated: boolean;
  onLogout?: () => void;
}

export function MobileNavMenu({ location, authenticated, onLogout }: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
          {authenticated && (
            <div className="space-y-1">
              <Link href="/dashboard" onClick={closeMenu}>
                <Button variant="ghost" className={`w-full justify-start ${location === "/dashboard" ? "bg-muted text-foreground" : ""}`}>
                  Dashboard
                </Button>
              </Link>
              <Link href="/apps" onClick={closeMenu}>
                <Button variant="ghost" className={`w-full justify-start ${location.startsWith("/apps") ? "bg-muted text-foreground" : ""}`}>
                  Apps
                </Button>
              </Link>
            </div>
          )}

          {SECTION_PAGES.map((page) => (
            <div key={page.path} className="space-y-1">
              <Link href={page.path} onClick={closeMenu}>
                <Button variant="ghost" className={`w-full justify-start ${location === page.path ? "bg-muted text-foreground" : ""}`}>
                  {page.label}
                </Button>
              </Link>
              <div className="ml-3 border-l border-border pl-3">
                {page.sections.map((section) => {
                  const className = "block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";
                  const trackSection = () => {
                    trackGoogleAnalyticsEvent(
                      page.path === "/docs" ? "docs_section_opened" : "provider_section_opened",
                      { section: section.id },
                    );
                  };

                  return location === page.path ? (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={() => {
                        trackSection();
                        closeMenu();
                      }}
                      className={className}
                    >
                      {section.label}
                    </a>
                  ) : (
                    <Link
                      key={section.id}
                      href={`${page.path}#${section.id}`}
                      onClick={() => {
                        trackSection();
                        closeMenu();
                      }}
                      className={className}
                    >
                      {section.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {authenticated ? (
            <div className="space-y-1 border-t pt-4">
              <Link href="/profile" onClick={closeMenu}>
                <Button variant="ghost" className={`w-full justify-start ${location === "/profile" ? "bg-muted text-foreground" : ""}`}>
                  Profile
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  closeMenu();
                  onLogout?.();
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="space-y-1 border-t pt-4">
              <Link href="/login" onClick={closeMenu}>
                <Button variant="ghost" className="w-full justify-start">Log in</Button>
              </Link>
              <Link href="/register" onClick={closeMenu}>
                <Button className="w-full justify-start">Sign up</Button>
              </Link>
            </div>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
