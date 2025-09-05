"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, FileWarning } from "lucide-react";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { summarizeEmailData } from "@/ai/flows/summarize-email-data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Recipient } from "./Dashboard";

interface RecipientUploaderProps {
  onRecipientsChange: (recipients: Recipient[], headers: string[]) => void;
}

export default function RecipientUploader({ onRecipientsChange }: RecipientUploaderProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [fileName, setFileName] = useState("");

  const parseCSV = (csvText: string) => {
    try {
      const lines = csvText.trim().split(/\r\n|\n/);
      if (lines.length < 2) {
        throw new Error("CSV must have a header and at least one data row.");
      }
      const headerLine = lines[0].trim();
      const fileHeaders = headerLine.split(',').map(h => h.trim());
      
      const requiredHeaders = ['email'];
      for (const required of requiredHeaders) {
        if (!fileHeaders.includes(required)) {
          throw new Error(`CSV is missing required header: ${required}`);
        }
      }

      setHeaders(fileHeaders);

      const parsedRecipients: Recipient[] = [];
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        const values = lines[i].split(',');
        const recipient: Recipient = {};
        for (let j = 0; j < fileHeaders.length; j++) {
          recipient[fileHeaders[j]] = values[j] ? values[j].trim() : "";
        }
        parsedRecipients.push(recipient);
      }
      setRecipients(parsedRecipients);
      onRecipientsChange(parsedRecipients, fileHeaders);
      return { parsedRecipients, headerLine, lines };
    } catch (e: any) {
      setError(`Failed to parse CSV: ${e.message}`);
      setRecipients([]);
      setHeaders([]);
      onRecipientsChange([], []);
      return { parsedRecipients: [], headerLine: null, lines: [] };
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setError("");
      setSummary("");
      setRecipients([]);
      setIsSummarizing(true);
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = async (event) => {
        const csvText = event.target?.result as string;
        if (csvText) {
          const { parsedRecipients, headerLine, lines } = parseCSV(csvText);

          if (parsedRecipients.length > 0 && headerLine) {
            try {
              const dataToSummarize = [headerLine, ...lines.slice(1, 11)].join('\n');
              const result = await summarizeEmailData({ csvData: dataToSummarize });
              setSummary(result.summary);
            } catch (e) {
              setError("Could not generate data summary.");
              console.error(e);
            }
          }
        }
        setIsSummarizing(false);
      };
      reader.onerror = () => {
        setError("Failed to read the file.");
        setIsSummarizing(false);
      }
      reader.readAsText(file);
    }
  }, [onRecipientsChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  return (
    <AccordionItem value="item-1">
      <AccordionTrigger className="text-xl font-semibold">
        <span className="mr-2 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">1</span>
        Upload Recipients
      </AccordionTrigger>
      <AccordionContent>
        <Card>
          <CardContent className="pt-6">
            <div
              {...getRootProps()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center transition-colors ${
                isDragActive ? "border-primary bg-primary/10" : "hover:border-primary/50 hover:bg-secondary"
              }`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="font-semibold">
                {isDragActive ? "Drop the file here..." : "Drag & drop a .CSV file here, or click to select"}
              </p>
              <p className="text-sm text-muted-foreground">
                Make sure your file includes an 'email' column.
              </p>
            </div>

            {error && (
              <Alert variant="destructive" className="mt-4">
                <FileWarning className="h-4 w-4" />
                <AlertTitle>Upload Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {(isSummarizing || recipients.length > 0) && (
              <div className="mt-4">
                <h3 className="mb-2 text-lg font-medium">{fileName}</h3>
                {isSummarizing ? (
                  <div className="flex items-center space-x-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing your data...</span>
                  </div>
                ) : (
                  <>
                    {summary && (
                      <Alert className="mb-4 bg-secondary">
                        <AlertTitle>Data Summary</AlertTitle>
                        <AlertDescription>{summary}</AlertDescription>
                      </Alert>
                    )}
                    {recipients.length > 0 && (
                       <div className="max-h-60 overflow-y-auto rounded-md border">
                        <Table>
                          <TableHeader className="sticky top-0 bg-card">
                            <TableRow>
                              {headers.map((h) => (
                                <TableHead key={h}>{h}</TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {recipients.slice(0, 5).map((recipient, index) => (
                              <TableRow key={index}>
                                {headers.map((h) => (
                                  <TableCell key={`${index}-${h}`}>{recipient[h]}</TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </AccordionContent>
    </AccordionItem>
  );
}
