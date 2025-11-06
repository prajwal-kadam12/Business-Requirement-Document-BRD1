import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Download, Mail, X, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { EmailModal } from "@/components/email-modal";
import type { CompanySettings, GenerateDocumentRequest } from "@shared/schema";

interface PreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: "BRD" | "PO";
  content: string;
  companySettings?: CompanySettings;
}

export function PreviewModal({
  open,
  onOpenChange,
  documentType,
  content,
  companySettings,
}: PreviewModalProps) {
  const { toast } = useToast();
  const [generatedDocId, setGeneratedDocId] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [documentTitle, setDocumentTitle] = useState(
    `${documentType} - ${new Date().toLocaleDateString()}`
  );

  const generateMutation = useMutation({
    mutationFn: async (data: GenerateDocumentRequest) => {
      return await apiRequest<{ documentId: string; message: string }>("POST", "/api/generate", data);
    },
    onSuccess: (data) => {
      setGeneratedDocId(data.documentId);
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Document generated",
        description: "Your document is ready for download or email",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleConfirmCreate = () => {
    generateMutation.mutate({
      content,
      type: documentType,
      title: documentTitle,
    });
  };

  const handleDownload = (format: "docx" | "pdf") => {
    if (generatedDocId) {
      window.open(`/api/download/${generatedDocId}/${format}`, "_blank");
    }
  };

  const documentTypeLabel = documentType === "BRD" 
    ? "Business Requirement Document" 
    : "Purchase Order";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl">Document Preview</DialogTitle>
            <DialogDescription>
              Review your {documentTypeLabel} before generating
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-auto">
            <div className="bg-white dark:bg-gray-900 shadow-lg rounded-md p-8 space-y-6 mx-auto max-w-3xl">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b-2 border-gray-300 dark:border-gray-700">
                <div className="flex-1">
                  {companySettings?.logoPath && (
                    <img
                      src={companySettings.logoPath}
                      alt="Company logo"
                      className="max-w-[150px] max-h-[60px] object-contain mb-4"
                    />
                  )}
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                    {companySettings?.companyName || "Company Name"}
                  </h2>
                </div>
                <div className="text-right text-sm text-gray-600 dark:text-gray-400">
                  <p>{companySettings?.address || "Company Address"}</p>
                  <p className="mt-1">{companySettings?.contactInfo || "Contact Info"}</p>
                </div>
              </div>

              {/* Document Type and Title */}
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {documentTypeLabel}
                </h1>
                <input
                  type="text"
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  className="text-lg text-center bg-transparent border-b border-dashed border-gray-400 dark:border-gray-600 focus:outline-none focus:border-primary w-full max-w-md mx-auto px-2 py-1"
                  placeholder="Document title"
                  data-testid="input-document-title"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date().toLocaleDateString("en-US", { 
                    year: "numeric", 
                    month: "long", 
                    day: "numeric" 
                  })}
                </p>
              </div>

              {/* Content */}
              <div 
                className="prose prose-sm max-w-none dark:prose-invert text-gray-800 dark:text-gray-200"
                dangerouslySetInnerHTML={{ __html: content }}
              />

              {/* Footer */}
              <div className="pt-4 border-t-2 border-gray-300 dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
                <p>Page 1</p>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t gap-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-preview"
            >
              <X className="w-4 h-4 mr-2" />
              Go Back
            </Button>
            
            {!generatedDocId ? (
              <Button
                onClick={handleConfirmCreate}
                disabled={generateMutation.isPending}
                data-testid="button-confirm-create"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Confirm & Create"
                )}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleDownload("docx")}
                  data-testid="button-download-docx"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download .docx
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDownload("pdf")}
                  data-testid="button-download-pdf"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download .pdf
                </Button>
                <Button
                  onClick={() => setShowEmailModal(true)}
                  data-testid="button-send-email"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {generatedDocId && (
        <EmailModal
          open={showEmailModal}
          onOpenChange={setShowEmailModal}
          documentId={generatedDocId}
          documentTitle={documentTitle}
        />
      )}
    </>
  );
}
