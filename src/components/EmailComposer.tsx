"use client";

import { useState } from "react";
import { Sparkles, Paperclip, X, Loader2 } from "lucide-react";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { generateEmailDraft } from "@/ai/flows/generate-email-draft";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "./ui/badge";

interface EmailComposerProps {
  isDisabled: boolean;
  headers: string[];
  subject: string;
  onSubjectChange: (subject: string) => void;
  body: string;
  onBodyChange: (body: string) => void;
  attachment: File | null;
  onAttachmentChange: (file: File | null) => void;
}

export default function EmailComposer({
  isDisabled,
  headers,
  subject,
  onSubjectChange,
  body,
  onBodyChange,
  attachment,
  onAttachmentChange,
}: EmailComposerProps) {
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerateClick = async () => {
    if (!aiPrompt.trim()) {
      toast({
        title: "Prompt is empty",
        description: "Please enter a prompt to generate an email.",
        variant: "destructive",
      });
      return;
    }
    setIsGenerating(true);
    try {
      const result = await generateEmailDraft({ prompt: aiPrompt, personalizationData: {} });
      onBodyChange(result.emailDraft);
    } catch (e) {
      console.error(e);
      toast({
        title: "Generation Failed",
        description: "Could not generate email draft. Please try again.",
        variant: "destructive",
      });
    }
    setIsGenerating(false);
  };
  
  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onAttachmentChange(e.target.files[0]);
    }
  };

  const removeAttachment = () => {
    onAttachmentChange(null);
    const fileInput = document.getElementById('attachment-input') as HTMLInputElement;
    if (fileInput) {
        fileInput.value = '';
    }
  };

  return (
    <AccordionItem value="item-2" disabled={isDisabled}>
      <AccordionTrigger className="text-xl font-semibold" disabled={isDisabled}>
        <span className="mr-2 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground">2</span>
        Compose Email
      </AccordionTrigger>
      <AccordionContent>
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Your email subject"
                value={subject}
                onChange={(e) => onSubjectChange(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ai-prompt">Generate with AI</Label>
                <div className="flex gap-2">
                  <Input
                    id="ai-prompt"
                    placeholder="e.g., A friendly follow-up email"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                  />
                  <Button onClick={handleGenerateClick} disabled={isGenerating}>
                    {isGenerating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">Generate</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="body">Body</Label>
                <Textarea
                  id="body"
                  placeholder="Write your email here. Use {{variable}} for personalization."
                  className="min-h-48"
                  value={body}
                  onChange={(e) => onBodyChange(e.target.value)}
                />
              </div>

              {headers.length > 0 && (
                <div>
                  <Label>Personalization Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {headers.map((header) => (
                      <Badge variant="secondary" key={header} className="font-code">
                        {`{{${header}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="attachment-input">Attachment</Label>
              {!attachment ? (
                <div className="relative">
                  <Input id="attachment-input" type="file" className="pr-12" onChange={handleAttachmentChange} />
                  <Paperclip className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
              ) : (
                 <div className="flex items-center justify-between rounded-md border border-input bg-background p-2">
                    <div className="flex items-center gap-2">
                        <Paperclip className="h-5 w-5 text-primary" />
                        <span className="text-sm font-medium">{attachment.name}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={removeAttachment}>
                        <X className="h-4 w-4" />
                    </Button>
                 </div>
              )}
            </div>

          </CardContent>
        </Card>
      </AccordionContent>
    </AccordionItem>
  );
}
