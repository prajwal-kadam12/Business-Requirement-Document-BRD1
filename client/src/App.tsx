import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Dashboard from "@/pages/dashboard";
import NotesEditor from "@/pages/notes-editor";
import Settings from "@/pages/settings";
import GeneratedFiles from "@/pages/generated-files";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/editor" component={NotesEditor} />
      <Route path="/settings" component={Settings} />
      <Route path="/files" component={GeneratedFiles} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              <header className="flex items-center justify-between px-6 py-4 border-b bg-background/95 backdrop-blur sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <div className="hidden md:block">
                    <h1 className="text-lg font-semibold text-foreground">ReqGen</h1>
                    <p className="text-xs text-muted-foreground">AI-Powered Document Generator</p>
                  </div>
                </div>
                <img 
                  src="/cybaem-logo.png" 
                  alt="Cybaem Tech" 
                  className="h-8 w-auto"
                  data-testid="img-header-logo"
                />
              </header>
              <main className="flex-1 overflow-auto bg-background">
                <Router />
              </main>
              <footer className="border-t bg-card/50 backdrop-blur">
                <div className="container mx-auto px-6 py-4">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src="/cybaem-logo.png" 
                        alt="Cybaem Tech" 
                        className="h-6 w-auto"
                        data-testid="img-footer-logo"
                      />
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium">Designed by </span>
                        <span className="font-semibold text-foreground">Cybaem Tech</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Beyond Limits</span>
                      <span className="hidden md:inline">•</span>
                      <span className="hidden md:inline">© 2025 Cybaem Tech. All rights reserved.</span>
                    </div>
                  </div>
                </div>
              </footer>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
