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
  requirements: z.string().describe("Key requirements from the RFP. MUST be a bulleted list using Markdown (e.g., '- Requirement 1\\n- Requirement 2'). Each point MUST be on a new line."),
  scope: z.string().describe("The scope of the project. MUST be a bulleted list using Markdown (e.g., '- Scope item 1\\n- Scope item 2'). Each point MUST be on a new line."),
  deadlines: z.string().describe("Important project deadlines. MUST be a bulleted list using Markdown (e.g., '- Deadline 1\\n- Deadline 2'). Each point MUST be on a new line."),
  evaluationCriteria: z.string().describe("The proposal evaluation criteria. MUST be a bulleted list using Markdown (e.g., '- Criterion 1\\n- Criterion 2'). Each point MUST be on a new line."),
  gapAnalysis: z.string().describe("A gap analysis of RFP requirements vs. typical capabilities. MUST be a bulleted list using Markdown (e.g., '- Gap 1\\n- Gap 2'). Each point MUST be on a new line."),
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

  Your goal is to extract the key requirements, project scope, important deadlines, evaluation criteria, and perform a gap analysis.

  For every field in your output, you MUST format the response as a bulleted list using Markdown.
  - Start each point with a hyphen.
  - Each point MUST be on a new line. Do not combine points into a single paragraph.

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
