import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Zap, Upload, RefreshCw, Server, ArrowUpRight, Radio } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import type { ProviderCapabilities } from "@/lib/types";
import { PublicNav } from "@/components/public-nav";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout";
import { PROVIDER_SECTIONS } from "@/lib/page-sections";
import { PROVIDER_DETAILS, PROVIDER_DETAILS_BY_ID, type ProviderDetail } from "@/lib/provider-details";
import { useProviders } from "@/hooks/use-providers";
import { trackGoogleAnalyticsEvent } from "@/lib/analytics";

// ── Navigation ─────────────────────────────────────────────────────────────

// ── Sidebar ────────────────────────────────────────────────────────────────

function ProvidersSidebar({ activeSection }: { activeSection: string }) {
  return (
    <nav className="space-y-1">
      {PROVIDER_SECTIONS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          onClick={() => trackGoogleAnalyticsEvent("provider_section_opened", { section: item.id })}
          className={`block px-3 py-2 rounded-md text-sm transition-colors ${
            activeSection === item.id
              ? "bg-primary text-primary-foreground font-medium"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function StatusDot({ active }: { active: boolean }) {
  return active ? (
    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
  ) : (
    <XCircle className="h-4 w-4 text-muted-foreground shrink-0" />
  );
}

function CapabilityBadges({ capabilities }: { capabilities: ProviderCapabilities }) {
  return (
    <>
      {capabilities.supports_direct_upload && (
        <Badge variant="outline" className="text-xs gap-1 text-blue-600 border-blue-500/20 bg-blue-500/10">
          <Zap className="h-3 w-3" /> Direct upload
        </Badge>
      )}
      {capabilities.supports_folders && (
        <Badge variant="outline" className="text-xs gap-1 text-purple-600 border-purple-500/20 bg-purple-500/10">
          Folders
        </Badge>
      )}
      {capabilities.supports_collections && (
        <Badge variant="outline" className="text-xs gap-1 text-orange-600 border-orange-500/20 bg-orange-500/10">
          Collections
        </Badge>
      )}
      {capabilities.supports_streaming && (
        <Badge variant="outline" className="text-xs gap-1 text-emerald-600 border-emerald-500/20 bg-emerald-500/10">
          <Radio className="h-3 w-3" /> Streaming
        </Badge>
      )}
    </>
  );
}

function ProviderCard({
  detail,
  capabilities,
  available,
}: {
  detail: ProviderDetail;
  capabilities: ProviderCapabilities;
  available: boolean | null;
}) {
  const Icon = detail.icon;
  return (
    <Card className={`border-border/60 ${available === false ? "opacity-60" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Icon className={`h-5 w-5 ${detail.iconColor}`} />
            </div>
            <div className="min-w-0">
              <CardTitle className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base">
                {detail.name}
                {available !== null && (
                  <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                    <StatusDot active={available} />
                    {available ? "Available" : "Not available"}
                  </span>
                )}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">{detail.tagline}</p>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <CapabilityBadges capabilities={capabilities} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-muted-foreground leading-relaxed">{detail.description}</p>

        {/* Supported file types */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Supported types</h4>
          <ul className="space-y-1">
            {detail.supportedTypes.map((t) => (
              <li key={t} className="text-sm flex items-start gap-2">
                <Upload className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Required credentials */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Credentials</h4>
          <p className="text-xs text-muted-foreground mb-2">{detail.credentialNote}</p>
          <div className="divide-y divide-border/50 rounded-lg border border-border/60 overflow-hidden">
            {detail.credentials.map((c) => (
              <div key={c.field} className="flex items-start gap-3 px-4 py-3 bg-muted/10 text-sm">
                <code className="font-mono text-xs bg-muted rounded px-1.5 py-0.5 shrink-0 mt-0.5">{c.field}</code>
                <span className="text-muted-foreground">{c.description}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Notes</h4>
          <ul className="space-y-1.5">
            {detail.notes.map((n) => (
              <li key={n} className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                {n}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-border/60 pt-4">
          <Link
            href="/docs"
            onClick={() => trackGoogleAnalyticsEvent("docs_section_opened", { source: "providers", provider: detail.id })}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View provider documentation
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

function detailToCapabilities(detail: ProviderDetail): ProviderCapabilities {
  return {
    name: detail.id,
    supports_direct_upload: detail.supportsDirectUpload,
    supports_streaming: detail.supportsStreaming,
    supports_folders: detail.supportsFolders,
    supports_collections: detail.supportsCollections,
  };
}

function GenericProviderCard({ capabilities }: { capabilities: ProviderCapabilities }) {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Server className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-base">{capabilities.name}</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">Storage provider</p>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <CapabilityBadges capabilities={capabilities} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">
          This provider is registered with FileForge. Detailed credential guidance for it is not available on this page yet.
        </p>
        <Link
          href="/docs"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View API documentation
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default function Providers() {
  const [location] = useLocation();
  const { data, isLoading, isError, refetch, isFetching } = useProviders();

  const { profile } = useAuth();
  const [activeSection, setActiveSection] = useState("overview");
  const isLoggedIn = !!profile;

  const liveProviders = data?.providers ?? null;

  // Scroll to top on route change
  useEffect(() => {
    const sectionId = decodeURIComponent(window.location.hash.slice(1));
    if (!sectionId) {
      window.scrollTo(0, 0);
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location]);

  // Track scroll position to update active section
  useEffect(() => {
    const handleScroll = () => {
      const sections = PROVIDER_SECTIONS.map((item) => ({
        id: item.id,
        el: document.getElementById(item.id),
      }));

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section.el) {
          const rect = section.el.getBoundingClientRect();
          if (rect.top <= 120) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const providersContent = (
    <div className="w-full min-w-0 max-w-4xl space-y-10">

          {/* Hero */}
          <section id="overview" className="scroll-mt-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <Server className="h-8 w-8 text-primary" />
                  <h1 className="text-3xl font-bold tracking-tight">Providers</h1>
                </div>
                <p className="text-muted-foreground text-lg">
                  Storage providers FileForge can route your file uploads to.
                </p>
              </div>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="flex items-center gap-1.5 self-start text-xs text-muted-foreground hover:text-foreground transition-colors sm:mt-1 sm:shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                {isFetching ? "Refreshing…" : "Refresh providers"}
              </button>
            </div>

            {/* Status banners */}
            {isError && (
                <Card className="border-destructive/30 bg-destructive/5 mt-6">
                  <CardContent className="pt-4 pb-4">
                    <p className="text-sm text-muted-foreground">
                      Could not reach the FileForge API to load live provider capabilities. Showing the documented providers below.
                    </p>
                  </CardContent>
                </Card>
              )}

              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-6">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Loading provider capabilities…
                </div>
              )}

              {data && (
                <Card className="border-emerald-500/30 bg-emerald-500/5 mt-6">
                  <CardContent className="pt-4 pb-4 flex items-center gap-3">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">Provider registry reachable.</span>{" "}
                      {liveProviders?.length
                        ? `${liveProviders.length} provider${liveProviders.length !== 1 ? "s" : ""} available: ${liveProviders.map((provider) => provider.name).join(", ")}.`
                        : "No providers are currently registered."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* How providers work */}
            <section id="how-it-works" className="space-y-4 scroll-mt-20">
              <h2 className="text-xl font-bold border-b border-border pb-2">How Providers Work</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                A provider is a third-party storage service that FileForge uploads files to on your behalf. You register credentials
                for a provider under each App, and FileForge uses those credentials when processing upload requests that specify
                that provider. Files are stored in <span className="font-medium text-foreground">your</span> provider account —
                FileForge never holds your files directly.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                To use a provider, go to your App, open the <span className="font-medium text-foreground">Credentials</span> section,
                and add the required fields for that provider. You can register multiple providers per App and set one as the default.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <Card className="bg-muted/20 border-border/60">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs gap-1 text-purple-600 border-purple-500/20 bg-purple-500/10">
                        Folders
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Organise files into a folder hierarchy. Upload files to specific folders (e.g., &quot;products/shoes&quot;)
                      and list folder contents. Creates folders automatically when uploading to a new path.
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-muted/20 border-border/60">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs gap-1 text-orange-600 border-orange-500/20 bg-orange-500/10">
                        Collections
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Group related files into virtual collections (e.g., &quot;Summer Campaign 2026&quot;). Files remain in their
                      original location but can be accessed and managed through the collection.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Provider cards — API is the source of truth for availability and capabilities */}
            {liveProviders
              ? liveProviders.map((provider) => {
                  const detail = PROVIDER_DETAILS_BY_ID[provider.name];
                  return (
                    <section
                      key={provider.name}
                      id={detail?.sectionId ?? provider.name}
                      className="scroll-mt-20"
                    >
                      {detail ? (
                        <ProviderCard detail={detail} capabilities={provider} available />
                      ) : (
                        <GenericProviderCard capabilities={provider} />
                      )}
                    </section>
                  );
                })
              : PROVIDER_DETAILS.map((detail) => (
                  <section key={detail.id} id={detail.sectionId} className="scroll-mt-20">
                    <ProviderCard
                      detail={detail}
                      capabilities={detailToCapabilities(detail)}
                      available={null}
                    />
                  </section>
                ))}

          </div>
  );

  if (isLoggedIn) {
    return <Layout>{providersContent}</Layout>;
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNav extra={<Badge variant="outline" className="text-xs">Providers</Badge>} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto py-8 pr-4">
          <ProvidersSidebar activeSection={activeSection} />
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 py-8 lg:pl-4">
          {providersContent}
        </main>
      </div>
    </div>
  );
}
