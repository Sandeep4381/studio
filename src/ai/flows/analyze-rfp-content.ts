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
  requirements: z.string().describe('Key requirements outlined in the RFP. Format as a bulleted list, with each point on a new line.'),
  scope: z.string().describe('The scope of the project. Format as a bulleted list, with each point on a new line.'),
  deadlines: z.string().describe('Important deadlines for the project. Format as a bulleted list, with each point on a new line.'),
  evaluationCriteria: z.string().describe('The evaluation criteria for the proposal. Format as a bulleted list, with each point on a new line.'),
  gapAnalysis: z.string().describe('A gap analysis between what is requested in the RFP and what a typical software development company might have. Format as a bulleted list, with each point on a new line.'),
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

  Your goal is to extract the key requirements, project scope, important deadlines, evaluation criteria, and perform a gap analysis from the RFP content provided. The gap analysis should compare the RFP requirements against the typical capabilities of a software development and services company. Please format your response for each section as a bulleted list, ensuring each bullet point starts on a new line.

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
