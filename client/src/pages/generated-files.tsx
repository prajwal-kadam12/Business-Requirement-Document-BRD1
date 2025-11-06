import { useQuery } from "@tanstack/react-query";
import { FileText, Download, Mail, File } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Document } from "@shared/schema";

export default function GeneratedFiles() {
  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  if (isLoading) {
    return (
      <div className="container max-w-7xl mx-auto p-8">
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const handleDownload = (documentId: string, format: "docx" | "pdf") => {
    window.open(`/api/download/${documentId}/${format}`, "_blank");
  };

  return (
    <div className="container max-w-7xl mx-auto p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold" data-testid="text-page-title">
          Generated Files
        </h1>
        <p className="text-muted-foreground">
          Access and manage your previously generated documents
        </p>
      </div>

      {!documents || documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <File className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              You haven't generated any documents yet. Head to the Notes Editor to create your first BRD or Purchase Order.
            </p>
            <Button asChild data-testid="button-create-first">
              <a href="/editor">
                <FileText className="w-4 h-4 mr-2" />
                Create First Document
              </a>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => (
            <Card key={doc.id} data-testid={`card-document-${doc.id}`} className="hover-elevate transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg truncate" data-testid={`text-title-${doc.id}`}>
                        {doc.title}
                      </CardTitle>
                      <Badge variant={doc.type === "BRD" ? "default" : "secondary"} data-testid={`badge-type-${doc.id}`}>
                        {doc.type}
                      </Badge>
                    </div>
                    <CardDescription data-testid={`text-date-${doc.id}`}>
                      Created {format(new Date(doc.createdAt), "PPP 'at' p")}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(doc.id, "docx")}
                      data-testid={`button-download-docx-${doc.id}`}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      .docx
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(doc.id, "pdf")}
                      data-testid={`button-download-pdf-${doc.id}`}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      .pdf
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="prose prose-sm max-w-none line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: doc.content.substring(0, 300) + "..." }}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
