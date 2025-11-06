import { FileText, ShoppingCart } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DocumentTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: "BRD" | "PO") => void;
}

export function DocumentTypeDialog({ open, onOpenChange, onSelect }: DocumentTypeDialogProps) {
  const documentTypes = [
    {
      type: "BRD" as const,
      title: "Business Requirement Document",
      description: "Detailed specifications for software projects, features, and client requirements",
      icon: FileText,
      testId: "card-select-brd",
    },
    {
      type: "PO" as const,
      title: "Purchase Order",
      description: "Formal procurement documents for goods and services with pricing details",
      icon: ShoppingCart,
      testId: "card-select-po",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Select Document Type</DialogTitle>
          <DialogDescription>
            Choose the type of document you want to generate
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {documentTypes.map((docType) => (
            <Card
              key={docType.type}
              className="cursor-pointer hover-elevate active-elevate-2 transition-all"
              onClick={() => onSelect(docType.type)}
              data-testid={docType.testId}
            >
              <CardHeader>
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <docType.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-lg">{docType.title}</CardTitle>
                <CardDescription>{docType.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
