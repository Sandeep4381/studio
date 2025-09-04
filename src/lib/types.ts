import type { AnalyzeRFPContentOutput } from '@/ai/flows/analyze-rfp-content';
import type { AnswerRfpQuestionsOutput } from '@/ai/flows/answer-rfp-questions';
import type { DraftProposalSectionsOutput } from '@/ai/flows/draft-proposal-sections';
import type { GenerateClientProfileOutput } from '@/ai/flows/generate-client-profile';

export type {
  AnalyzeRFPContentOutput,
  AnswerRfpQuestionsOutput,
  DraftProposalSectionsOutput,
  GenerateClientProfileOutput,
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
