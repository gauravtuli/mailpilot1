// Summarizes a single email thread into a concise summary.

'use server';

/**
 * @fileOverview This file defines a Genkit flow to summarize an email thread.
 *
 * It exports:
 * - `summarizeEmailThread`: An asynchronous function that takes an `SummarizeEmailThreadInput` and returns a `SummarizeEmailThreadOutput`.
 * - `SummarizeEmailThreadInput`: The input type for the `summarizeEmailThread` function, defining the email thread to be summarized.
 * - `SummarizeEmailThreadOutput`: The output type for the `summarizeEmailThread` function, providing the summary of the email thread.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeEmailThreadInputSchema = z.object({
  emailThread: z.string().describe('The complete content of the email thread to summarize.'),
});
export type SummarizeEmailThreadInput = z.infer<typeof SummarizeEmailThreadInputSchema>;

const SummarizeEmailThreadOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the email thread.'),
});
export type SummarizeEmailThreadOutput = z.infer<typeof SummarizeEmailThreadOutputSchema>;

export async function summarizeEmailThread(input: SummarizeEmailThreadInput): Promise<SummarizeEmailThreadOutput> {
  return summarizeEmailThreadFlow(input);
}

const summarizeEmailThreadPrompt = ai.definePrompt({
  name: 'summarizeEmailThreadPrompt',
  input: {schema: SummarizeEmailThreadInputSchema},
  output: {schema: SummarizeEmailThreadOutputSchema},
  prompt: `You are an AI expert in summarization. Please summarize the following email thread, providing a concise and informative overview of the main points and key decisions:

Email Thread:
{{{emailThread}}}
`,
});

const summarizeEmailThreadFlow = ai.defineFlow(
  {
    name: 'summarizeEmailThreadFlow',
    inputSchema: SummarizeEmailThreadInputSchema,
    outputSchema: SummarizeEmailThreadOutputSchema,
  },
  async input => {
    const {output} = await summarizeEmailThreadPrompt(input);
    return output!;
  }
);
