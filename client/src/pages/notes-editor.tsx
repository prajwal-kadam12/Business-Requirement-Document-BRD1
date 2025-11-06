import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./notes-editor.css";
import { Sparkles, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DocumentTypeDialog } from "@/components/document-type-dialog";
import { PreviewModal } from "@/components/preview-modal";
import type { RefineRequest, CompanySettings } from "@shared/schema";

export default function NotesEditor() {
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [refinedContent, setRefinedContent] = useState("");
  const [showDocTypeDialog, setShowDocTypeDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState<"BRD" | "PO" | null>(null);

  const { data: settings } = useQuery<CompanySettings | null>({
    queryKey: ["/api/settings"],
  });

  const refineMutation = useMutation({
    mutationFn: async (data: RefineRequest) => {
      const response = await apiRequest<{ refinedText: string }>("POST", "/api/refine", data);
      return response;
    },
    onSuccess: (data) => {
      setRefinedContent(data.refinedText);
      toast({
        title: "Content refined successfully",
        description: "Your notes have been transformed into structured content",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Refinement failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleRefine = () => {
    if (!content.trim()) {
      toast({
        title: "No content to refine",
        description: "Please enter some notes first",
        variant: "destructive",
      });
      return;
    }

    if (!settings?.apiKey) {
      toast({
        title: "API key required",
        description: "Please configure your Hugging Face API key in Settings",
        variant: "destructive",
      });
      return;
    }

    refineMutation.mutate({
      text: content,
      apiKey: settings.apiKey,
    });
  };

  const handleGenerateDocument = () => {
    if (!refinedContent && !content) {
      toast({
        title: "No content available",
        description: "Please write some notes or refine your content first",
        variant: "destructive",
      });
      return;
    }
    setShowDocTypeDialog(true);
  };

  const handleDocTypeSelect = (type: "BRD" | "PO") => {
    setSelectedDocType(type);
    setShowDocTypeDialog(false);
    setShowPreview(true);
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["clean"],
    ],
  };

  return (
    <div className="container max-w-7xl mx-auto p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold" data-testid="text-page-title">
          Notes Editor
        </h1>
        <p className="text-muted-foreground">
          Write your rough notes and refine them with AI into professional documents
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Your Notes</CardTitle>
            <CardDescription>
              Enter rough client requirements or purchase details
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="flex-1 border rounded-md" data-testid="editor-notes">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                className="h-full"
                placeholder="Start typing your notes here... Include client requirements, project scope, deliverables, or purchase order details."
              />
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleRefine}
                disabled={refineMutation.isPending || !content.trim()}
                className="flex-1"
                data-testid="button-refine-ai"
              >
                {refineMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Refining...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Refine with AI
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Refined Content</CardTitle>
            <CardDescription>
              AI-refined, structured content ready for document generation
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div
              className="flex-1 border rounded-md p-4 bg-muted/30 overflow-auto prose prose-sm max-w-none"
              data-testid="text-refined-content"
            >
              {refinedContent ? (
                <div dangerouslySetInnerHTML={{ __html: refinedContent }} />
              ) : (
                <p className="text-muted-foreground italic">
                  Refined content will appear here after you click "Refine with AI"
                </p>
              )}
            </div>
            <div className="flex gap-2 mt-4">
              <Button
                onClick={handleGenerateDocument}
                disabled={!refinedContent && !content}
                className="flex-1"
                data-testid="button-generate-document"
              >
                <FileText className="w-4 h-4 mr-2" />
                Generate Document
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {!settings?.apiKey && (
        <Card className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/10">
          <CardContent className="p-4">
            <p className="text-sm text-amber-900 dark:text-amber-100">
              <strong>API Key Required:</strong> Please configure your Hugging Face API key in{" "}
              <a href="/settings" className="underline hover:no-underline">
                Settings
              </a>{" "}
              to use AI refinement.
            </p>
          </CardContent>
        </Card>
      )}

      <DocumentTypeDialog
        open={showDocTypeDialog}
        onOpenChange={setShowDocTypeDialog}
        onSelect={handleDocTypeSelect}
      />

      {selectedDocType && (
        <PreviewModal
          open={showPreview}
          onOpenChange={setShowPreview}
          documentType={selectedDocType}
          content={refinedContent || content}
          companySettings={settings}
        />
      )}
    </div>
  );
}
