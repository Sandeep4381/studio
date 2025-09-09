import type { AnalyzeRFPContentOutput } from '@/ai/flows/analyze-rfp-content';
import type { AnswerRfpQuestionsOutput } from '@/ai/flows/answer-rfp-questions';
import type { DraftProposalSectionsOutput as DraftOutput } from '@/ai/flows/draft-proposal-sections';
import type { GenerateClientProfileOutput } from '@/ai/flows/generate-client-profile';
import type { GenerateProposalOutlineOutput } from '@/ai/flows/generate-proposal-outline';


export type DraftProposalSectionsOutput = DraftOutput;

export type {
  AnalyzeRFPContentOutput,
  AnswerRfpQuestionsOutput,
  GenerateClientProfileOutput,
  GenerateProposalOutlineOutput,
};

export type KnowledgeCategory = 'Fed' | 'SLED' | 'General';
export type ProposalType = 'Fed' | 'SLED';

export type KnowledgeItem = {
    content: string;
    source: string;
    type: 'manual' | 'file' | 'url';
    category: KnowledgeCategory;
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export type OutlineSection = {
  id: number;
  title: string;
  description: string;
};

export type ProposalSection = {
  content: string;
  source: 'AI-generated' | 'Knowledge Base';
  knowledgeBaseExcerpts: string[];
}
