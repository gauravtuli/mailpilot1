"use client";

import { useState } from "react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight, Send, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import type { Recipient } from "./Dashboard";
import { useToast } from "@/hooks/use-toast";
import { sendEmailsAction } from "@/app/actions";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";


interface PreviewAndSendProps {
  isDisabled: boolean;
  recipients: Recipient[];
  subject: string;
  body: string;
  attachment: File | null;
  accessToken: string | null;
}

export default function PreviewAndSend({
  isDisabled,
  recipients,
  subject,
  body,
  attachment,
  accessToken
}: PreviewAndSendProps) {
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  const { toast } = useToast();

  const getPersonalizedContent = (template: string, recipient: Recipient) => {
    if (!recipient) return template;
    let personalized = template;
    for (const key in recipient) {
      personalized = personalized.replace(new RegExp(`{{${key}}}`, "g"), recipient[key]);
    }
    return personalized;
  };

  const handleSend = async () => {
    if (!accessToken) {
      toast({
        title: "Authentication Error",
        description: "Cannot send emails without authentication. Please log in again.",
        variant: "destructive",
      });
      return;
    }
    setIsSending(true);
    setSendError(null);
    setSendSuccess(null);
    
    let attachmentData: { name: string; type: string; content: string } | undefined;
    if (attachment) {
      const reader = new FileReader();
      const promise = new Promise<void>((resolve, reject) => {
        reader.onload = (e) => {
          const content = (e.target?.result as string).split(",")[1];
          attachmentData = {
            name: attachment.name,
            type: attachment.type,
            content: content,
          };
          resolve();
        };
        reader.onerror = reject;
        reader.readAsDataURL(attachment);
      });
      await promise;
    }

    try {
        const result = await sendEmailsAction({
            accessToken,
            recipients,
            subject,
            body,
            attachment: attachmentData,
        });

        if (result.success) {
            setSendSuccess(`${result.sentCount} of ${result.totalCount} emails were sent successfully.`);
        } else {
            setSendError(result.error || "An unknown error occurred.");
        }
    } catch (e: any) {
        setSendError(e.message || "Failed to initiate sending process.");
    } finally {
        setIsSending(false);
    }
  };

  const currentRecipient = recipients[previewIndex];
  const personalizedSubject = getPersonalizedContent(subject, currentRecipient);
  const personalizedBody = getPersonalizedContent(body, currentRecipient);

  return (
    <AccordionItem value="item-3" disabled={isDisabled}>
      <AccordionTrigger className="text-xl font-semibold" disabled={isDisabled}>
        <span className="mr-2 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">3</span>
        Preview & Send
      </AccordionTrigger>
      <AccordionContent>
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">Email Preview</h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPreviewIndex((p) => Math.max(0, p - 1))}
                    disabled={previewIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground w-24 text-center">
                    {recipients.length > 0 ? `Recipient ${previewIndex + 1} of ${recipients.length}` : 'No recipients'}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setPreviewIndex((p) => Math.min(recipients.length - 1, p + 1))}
                    disabled={previewIndex === recipients.length - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="rounded-lg border bg-secondary/50 p-4 space-y-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-muted-foreground">Subject</p>
                  <p>{personalizedSubject || "No subject"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-muted-foreground">Body</p>
                  <div
                    className="prose prose-sm max-w-none whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{ __html: personalizedBody || "No body" }}
                  />
                </div>
                 {attachment && (
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-muted-foreground">Attachment</p>
                        <p className="text-sm">{attachment.name}</p>
                    </div>
                )}
              </div>
            </div>

            <div className="text-center">
              <Button size="lg" onClick={handleSend} disabled={isSending}>
                {isSending ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Send className="mr-2 h-5 w-5" />
                )}
                Send {recipients.length > 0 ? `${recipients.length} Emails` : 'Emails'}
              </Button>
            </div>
            
            {sendError && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertTitle>Send Failed</AlertTitle><AlertDescription>{sendError}</AlertDescription></Alert>}
            {sendSuccess && <Alert variant="success"><CheckCircle className="h-4 w-4" /><AlertTitle>Send Complete</AlertTitle><AlertDescription>{sendSuccess}</AlertDescription></Alert>}

          </CardContent>
        </Card>
      </AccordionContent>
    </AccordionItem>
  );
}
