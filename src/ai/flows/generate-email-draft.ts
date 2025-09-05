'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating email drafts based on a user-provided prompt.
 *
 * It exports:
 * - `generateEmailDraft`: An asynchronous function that takes an `EmailDraftInput` and returns an `EmailDraftOutput`.
 * - `EmailDraftInput`: The input type for the `generateEmailDraft` function, defining the prompt and personalization data.
 * - `EmailDraftOutput`: The output type for the `generateEmailDraft` function, providing the generated email draft.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmailDraftInputSchema = z.object({
  prompt: z.string().describe('A prompt for generating the email draft.'),
  personalizationData: z.record(z.string()).describe('Personalization data to use in the email draft.  For example: {name: \'John Doe\', brandName: \'Acme Corp\'}'),
});
export type EmailDraftInput = z.infer<typeof EmailDraftInputSchema>;

const EmailDraftOutputSchema = z.object({
  emailDraft: z.string().describe('The generated email draft.'),
});
export type EmailDraftOutput = z.infer<typeof EmailDraftOutputSchema>;

export async function generateEmailDraft(input: EmailDraftInput): Promise<EmailDraftOutput> {
  return generateEmailDraftFlow(input);
}

const generateEmailDraftPrompt = ai.definePrompt({
  name: 'generateEmailDraftPrompt',
  input: {schema: EmailDraftInputSchema},
  output: {schema: EmailDraftOutputSchema},
  prompt: `You are an expert email copywriter. Generate an email draft based on the following prompt, personalizing it with the provided data:

Prompt: {{{prompt}}}

Personalization Data:
{{#each personalizationData}}
  {{@key}}: {{{this}}}
{{/each}}
`,
});

const generateEmailDraftFlow = ai.defineFlow(
  {
    name: 'generateEmailDraftFlow',
    inputSchema: EmailDraftInputSchema,
    outputSchema: EmailDraftOutputSchema,
  },
  async input => {
    const {output} = await generateEmailDraftPrompt(input);
    return output!;
  }
);
