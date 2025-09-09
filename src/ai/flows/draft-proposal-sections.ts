'use server';

/**
 * @fileOverview AI flow to draft proposal sections based on the approved outline and knowledge base.
 *
 * - draftProposalSections - Function to generate proposal sections.
 * - DraftProposalSectionsInput - Input type for the function.
 * - DraftProposalSectionsOutput - Output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DraftProposalSectionsInputSchema = z.object({
  proposalOutline: z
    .string()
    .describe('The approved proposal outline to guide section drafting.'),
  rfpContent: z
    .string()
    .describe('The RFP content to provide context for section drafting.'),
  knowledgeBaseContent: z
    .string()
    .describe('Relevant content from the knowledge base to incorporate into the sections.'),
});

export type DraftProposalSectionsInput = z.infer<
  typeof DraftProposalSectionsInputSchema
>;

const DraftProposalSectionsOutputSchema = z.object({
  executiveSummary: z.string().describe('Draft of the executive summary.'),
  technicalApproach: z.string().describe('Draft of the technical approach.'),
  managementApproach: z.string().describe('Draft of the management approach.'),
  pastPerformance: z.string().describe('Draft of the past performance section.'),
  appendices: z.string().describe('Draft of the appendices section.'),
});

export type DraftProposalSectionsOutput = z.infer<
  typeof DraftProposalSectionsOutputSchema
>;

export async function draftProposalSections(
  input: DraftProposalSectionsInput
): Promise<DraftProposalSectionsOutput> {
  return draftProposalSectionsFlow(input);
}

const draftProposalSectionsPrompt = ai.definePrompt({
  name: 'draftProposalSectionsPrompt',
  input: {schema: DraftProposalSectionsInputSchema},
  output: {schema: DraftProposalSectionsOutputSchema},
  prompt: `You are an AI proposal writer. Use the proposal outline, RFP content, and the provided knowledge base to create the first draft of each section. Make sure to incorporate relevant information from the knowledge base where appropriate.

Proposal Outline: {{{proposalOutline}}}

RFP Content: {{{rfpContent}}}

Knowledge Base: {{{knowledgeBaseContent}}}

Write drafts for the following sections:

Executive Summary:
Technical Approach:
Management Approach:
Past Performance:
Appendices:`,
});

const draftProposalSectionsFlow = ai.defineFlow(
  {
    name: 'draftProposalSectionsFlow',
    inputSchema: DraftProposalSectionsInputSchema,
    outputSchema: DraftProposalSectionsOutputSchema,
  },
  async input => {
    const {output} = await draftProposalSectionsPrompt(input);
    return output!;
  }
);
