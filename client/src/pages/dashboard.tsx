import { Link } from "wouter";
import { FileText, Settings, FolderOpen, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const actionCards = [
    {
      icon: Sparkles,
      title: "Create Document",
      description: "Start with notes and refine them with AI to generate professional BRDs or Purchase Orders",
      link: "/editor",
      testId: "card-create-document",
      buttonText: "Go to Editor",
      buttonTestId: "button-go-to-editor",
    },
    {
      icon: Settings,
      title: "Configure Settings",
      description: "Set up your company details, logo, and Hugging Face API key for AI refinement",
      link: "/settings",
      testId: "card-settings",
      buttonText: "Open Settings",
      buttonTestId: "button-go-to-settings",
    },
    {
      icon: FolderOpen,
      title: "View Generated Files",
      description: "Access your previously generated documents and download or email them",
      link: "/files",
      testId: "card-files",
      buttonText: "View Files",
      buttonTestId: "button-go-to-files",
    },
  ];

  return (
    <div className="min-h-full bg-gradient-to-br from-background via-purple-50 dark:via-purple-950/20 to-violet-50 dark:to-violet-950/20">
      <div className="container max-w-7xl mx-auto p-8 space-y-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="h-16 w-1.5 bg-gradient-to-b from-primary via-purple-500 to-violet-500 rounded-full shadow-lg shadow-primary/20"></div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-600 to-violet-600 bg-clip-text text-transparent" data-testid="text-page-title">
                Welcome to ReqGen
              </h1>
              <p className="text-lg text-muted-foreground mt-2">
                Transform rough notes into professional documents with AI-powered refinement
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {actionCards.map((card, index) => {
            const gradients = [
              'from-purple-500/20 via-violet-500/15 to-purple-500/5',
              'from-violet-500/20 via-purple-500/15 to-violet-500/5',
              'from-indigo-500/20 via-purple-500/15 to-indigo-500/5'
            ];
            const iconGradients = [
              'from-purple-600 to-violet-600',
              'from-violet-600 to-purple-600',
              'from-indigo-600 to-purple-600'
            ];
            return (
              <Card key={card.title} className="hover-elevate transition-all border-2 border-primary/10 shadow-lg shadow-primary/5 overflow-hidden relative" data-testid={card.testId}>
                <div className={`absolute inset-0 bg-gradient-to-br ${gradients[index]} opacity-50`}></div>
                <CardHeader className="space-y-4 relative z-10">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${iconGradients[index]} flex items-center justify-center shadow-lg shadow-primary/30`}>
                    <card.icon className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold">{card.title}</CardTitle>
                    <CardDescription className="mt-2 text-sm">{card.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10">
                  <Link href={card.link}>
                    <Button className="w-full shadow-md" size="lg" data-testid={card.buttonTestId}>
                      {card.buttonText}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-2 border-primary/20 shadow-xl shadow-primary/10 bg-gradient-to-br from-card via-purple-50/50 dark:via-purple-950/10 to-violet-50/30 dark:to-violet-950/10">
          <CardHeader>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">Quick Start Guide</CardTitle>
            <CardDescription className="text-base">Follow these steps to create your first professional document</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-violet-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/30">
                1
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">Configure Settings</h3>
                <p className="text-sm text-muted-foreground">
                  Add your company logo, details, and Hugging Face API key in the Settings page
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/30">
                2
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">Write Your Notes</h3>
                <p className="text-sm text-muted-foreground">
                  Use the Notes Editor to capture rough client requirements or purchase details
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/30">
                3
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">Refine with AI</h3>
                <p className="text-sm text-muted-foreground">
                  Click "Refine with AI" to transform your notes into structured, professional content
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/30">
                4
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">Generate & Share</h3>
                <p className="text-sm text-muted-foreground">
                  Create your document as Word or PDF, then download or email it directly to clients
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
