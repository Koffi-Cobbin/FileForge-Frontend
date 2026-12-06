import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useEffect, useState } from "react";
import { 
  LogOut, 
  User, 
  Moon, 
  Sun, 
  LayoutDashboard, 
  Box, 
  BookText, 
  Server
} from "lucide-react";
import { MobileNavMenu } from "@/components/mobile-nav-menu";
import { SECTION_PAGES } from "@/lib/page-sections";
import { trackGoogleAnalyticsEvent } from "@/lib/analytics";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { profile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    const sectionPage = SECTION_PAGES.find((page) => page.path === location);
    if (!sectionPage) {
      setActiveSection(null);
      return;
    }

    const updateActiveSection = () => {
      let activeId = sectionPage.sections[0]?.id ?? null;
      for (const section of sectionPage.sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 120) {
          activeId = section.id;
        }
      }
      setActiveSection(activeId);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [location]);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/apps", label: "Apps", icon: Box },
    { href: "/providers", label: "Providers", icon: Server },
    { href: "/docs", label: "Docs", icon: BookText },
  ];

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const NavLinks = () => (
    <>
      <Link href="/" className="mb-8 flex items-center gap-2 px-2 hover:opacity-80 transition-opacity">
        <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold">
          FF
        </div>
        <span className="text-xl font-bold font-mono tracking-tight">FileForge</span>
      </Link>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const sectionPage = SECTION_PAGES.find((page) => page.path === item.href);

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  location === item.href || (item.href !== "/" && location.startsWith(item.href))
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
              {sectionPage && (
                <div className="ml-4 border-l border-border pl-3">
                  {sectionPage.sections.map((section) => {
                    const trackSection = () => {
                      trackGoogleAnalyticsEvent(
                        sectionPage.path === "/docs" ? "docs_section_opened" : "provider_section_opened",
                        { section: section.id },
                      );
                    };
                    const isActiveSection = activeSection === section.id;
                    const className = `block rounded-md px-3 py-1.5 text-sm transition-colors ${
                      isActiveSection
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`;

                    return location === sectionPage.path ? (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        onClick={trackSection}
                        className={className}
                        aria-current={isActiveSection ? "location" : undefined}
                      >
                        {section.label}
                      </a>
                    ) : (
                      <Link
                        key={section.id}
                        href={`${sectionPage.path}#${section.id}`}
                        onClick={trackSection}
                        className={className}
                        aria-current={isActiveSection ? "location" : undefined}
                      >
                        {section.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card px-4 py-6 sticky top-0 h-screen overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <NavLinks />
        
        <div className="mt-auto border-t pt-4 flex items-center justify-between">
          <Link href="/profile" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors truncate">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
              <User className="h-4 w-4" />
            </div>
            <span className="truncate">{profile?.email || "User"}</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={logout} title="Logout" className="shrink-0 text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b bg-card flex items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex items-center gap-2 md:hidden">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              FF
            </div>
            <span className="text-lg font-bold tracking-tight">FileForge</span>
          </Link>

          <div className="hidden md:block" /> {/* Spacer */}

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <div className="md:hidden">
              <MobileNavMenu location={location} authenticated={!!profile} onLogout={logout} />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
