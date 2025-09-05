"use client";

import type { User } from "firebase/auth";
import { useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import RecipientUploader from "@/components/RecipientUploader";
import EmailComposer from "./EmailComposer";
import PreviewAndSend from "./PreviewAndSend";

export interface Recipient {
  [key: string]: string;
}

interface DashboardProps {
  user: User;
  accessToken: string | null;
}

export default function Dashboard({ user, accessToken }: DashboardProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  const isReadyForCompose = recipients.length > 0;
  const isReadyForPreview = isReadyForCompose && subject.trim() !== "" && body.trim() !== "";

  return (
    <div className="container mx-auto max-w-5xl py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Welcome, {user.displayName?.split(" ")[0]}!</h2>
        <p className="text-muted-foreground">Let's set up your next email campaign.</p>
      </div>

      <Accordion type="single" collapsible className="w-full space-y-4" defaultValue="item-1">
        <RecipientUploader
          onRecipientsChange={(newRecipients, newHeaders) => {
            setRecipients(newRecipients);
            setHeaders(newHeaders);
          }}
        />
        <EmailComposer
          isDisabled={!isReadyForCompose}
          headers={headers}
          subject={subject}
          onSubjectChange={setSubject}
          body={body}
          onBodyChange={setBody}
          attachment={attachment}
          onAttachmentChange={setAttachment}
        />
        <PreviewAndSend
          isDisabled={!isReadyForPreview}
          recipients={recipients}
          subject={subject}
          body={body}
          attachment={attachment}
          accessToken={accessToken}
        />
      </Accordion>
    </div>
  );
}
