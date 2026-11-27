import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { MobileNavMenu } from "@/components/mobile-nav-menu";

interface PublicNavProps {
  /** Extra content to show after the Badge (e.g., section label) */
  extra?: React.ReactNode;
}

export function PublicNav({ extra }: PublicNavProps) {
  const [location] = useLocation();
  const { profile, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link href={profile ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              FF
            </div>
            <span className="text-lg font-bold tracking-tight">FileForge</span>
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
          <MobileNavMenu location={location} authenticated={!!profile} onLogout={logout} />
        </div>
      </div>
    </header>
  );
}
