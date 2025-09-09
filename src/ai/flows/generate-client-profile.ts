'use server';

/**
 * @fileOverview This flow generates a client profile, identifies potential incumbents and competitors,
 * and highlights the client's pain points based on the uploaded RFP documents.
 *
 * - generateClientProfile - A function that generates the client profile.
 * - GenerateClientProfileInput - The input type for the generateClientProfile function.
 * - GenerateClientProfileOutput - The return type for the generateClientProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateClientProfileInputSchema = z.object({
  rfpContent: z
    .string()
    .describe('The content of the RFP document.'),
});
export type GenerateClientProfileInput = z.infer<typeof GenerateClientProfileInputSchema>;

const GenerateClientProfileOutputSchema = z.object({
  clientProfile: z.string().describe("A client profile. MUST be a bulleted list using Markdown (e.g., '- Point 1\\n- Point 2'). Each point MUST be on a new line."),
  incumbents: z.string().describe("Potential incumbents. MUST be a bulleted list using Markdown (e.g., '- Incumbent 1\\n- Incumbent 2'). Each point MUST be on a new line."),
  competitors: z.string().describe("Potential competitors. MUST be a bulleted list using Markdown (e.g., '- Competitor 1\\n- Competitor 2'). Each point MUST be on a new line."),
  painPoints: z.string().describe("The client's pain points. MUST be a bulleted list using Markdown (e.g., '- Pain point 1\\n- Pain point 2'). Each point MUST be on a new line."),
});
export type GenerateClientProfileOutput = z.infer<typeof GenerateClientProfileOutputSchema>;

export async function generateClientProfile(input: GenerateClientProfileInput): Promise<GenerateClientProfileOutput> {
  return generateClientProfileFlow(input);
}

const generateClientProfilePrompt = ai.definePrompt({
  name: 'generateClientProfilePrompt',
  input: {schema: GenerateClientProfileInputSchema},
  output: {schema: GenerateClientProfileOutputSchema},
  prompt: `Based on the following RFP content, generate a client profile, identify potential incumbents and competitors, and highlight the client's potential pain points.
  
  For every field in your output, you MUST format the response as a bulleted list using Markdown.
  - Start each point with a hyphen.
  - Each point MUST be on a new line.

RFP Content: {{{rfpContent}}}`,
});

const generateClientProfileFlow = ai.defineFlow(
  {
    name: 'generateClientProfileFlow',
    inputSchema: GenerateClientProfileInputSchema,
    outputSchema: GenerateClientProfileOutputSchema,
  },
  async input => {
    const {output} = await generateClientProfilePrompt(input);
    return output!;
  }
);
