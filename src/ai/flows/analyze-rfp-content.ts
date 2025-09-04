'use server';
/**
 * @fileOverview Analyzes RFP content to extract key requirements, scope, and deadlines.
 *
 * - analyzeRFPContent - A function that analyzes RFP content.
 * - AnalyzeRFPContentInput - The input type for the analyzeRFPContent function.
 * - AnalyzeRFPContentOutput - The return type for the analyzeRFPContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeRFPContentInputSchema = z.object({
  rfpContent: z.string().describe('The content of the RFP document.'),
});
export type AnalyzeRFPContentInput = z.infer<typeof AnalyzeRFPContentInputSchema>;

const AnalyzeRFPContentOutputSchema = z.object({
  requirements: z.string().describe('Key requirements outlined in the RFP, as a bulleted list.'),
  scope: z.string().describe('The scope of the project, as a bulleted list.'),
  deadlines: z.string().describe('Important deadlines for the project, as a bulleted list.'),
});
export type AnalyzeRFPContentOutput = z.infer<typeof AnalyzeRFPContentOutputSchema>;

export async function analyzeRFPContent(input: AnalyzeRFPContentInput): Promise<AnalyzeRFPContentOutput> {
  return analyzeRFPContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeRFPContentPrompt',
  input: {schema: AnalyzeRFPContentInputSchema},
  output: {schema: AnalyzeRFPContentOutputSchema},
  prompt: `You are an AI assistant tasked with analyzing RFP documents.

  Your goal is to extract the key requirements, project scope, and important deadlines from the RFP content provided. Please format your response for each section as a bulleted list.

  RFP Content: {{{rfpContent}}}`,
});

const analyzeRFPContentFlow = ai.defineFlow(
  {
    name: 'analyzeRFPContentFlow',
    inputSchema: AnalyzeRFPContentInputSchema,
    outputSchema: AnalyzeRFPContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
