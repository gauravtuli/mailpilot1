'use server';

/**
 * @fileOverview Summarizes data extracted from a database upload for email personalization.
 *
 * - summarizeEmailData - A function that summarizes the email data.
 * - SummarizeEmailDataInput - The input type for the summarizeEmailData function.
 * - SummarizeEmailDataOutput - The return type for the summarizeEmailData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeEmailDataInputSchema = z.object({
  csvData: z
    .string()
    .describe('The uploaded CSV data as a string.'),
});
export type SummarizeEmailDataInput = z.infer<typeof SummarizeEmailDataInputSchema>;

const SummarizeEmailDataOutputSchema = z.object({
  summary: z.string().describe('A summary of the key information extracted from the CSV data.'),
});
export type SummarizeEmailDataOutput = z.infer<typeof SummarizeEmailDataOutputSchema>;

export async function summarizeEmailData(input: SummarizeEmailDataInput): Promise<SummarizeEmailDataOutput> {
  return summarizeEmailDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeEmailDataPrompt',
  input: {schema: SummarizeEmailDataInputSchema},
  output: {schema: SummarizeEmailDataOutputSchema},
  prompt: `You are an expert data summarizer, tasked with providing a concise overview of data extracted from a CSV file. The goal is to help users confirm key properties have been extracted correctly for personalized email campaigns.

  Here is the CSV data:
  {{{csvData}}}

  Provide a summary highlighting the key data fields available for personalization (e.g., names, brand names, specific product details) and the number of entries.
  Focus on identifying potential data quality issues, such as missing values or inconsistencies in formatting.
`,
});

const summarizeEmailDataFlow = ai.defineFlow(
  {
    name: 'summarizeEmailDataFlow',
    inputSchema: SummarizeEmailDataInputSchema,
    outputSchema: SummarizeEmailDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
