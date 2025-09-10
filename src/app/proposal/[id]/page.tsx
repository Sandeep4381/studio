
'use client';

import { useState, useEffect, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Bot, MessageSquare, ChevronLeft } from 'lucide-react';

import { analyzeRFPContent } from '@/ai/flows/analyze-rfp-content';
import { generateClientProfile } from '@/ai/flows/generate-client-profile';
import { draftProposalSections } from '@/ai/flows/draft-proposal-sections';
import { generateComplianceMatrix } from '@/ai/flows/generate-compliance-matrix';


import type {
  AnalyzeRFPContentOutput,
  GenerateClientProfileOutput,
  DraftProposalSectionsOutput,
  GenerateComplianceMatrixOutput,
  ChatMessage,
  KnowledgeItem,
  ProposalType,
  AttachedDocument,
} from '@/lib/types';

import { Button } from '@/components/ui/button';
import { RfpInputForm } from '@/components/rfp-input-form';
import { ResultsDisplay } from '@/components/results-display';
import { ChatPanel } from '@/components/chat-panel';
import { Logo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { MOCK_KB_CONTENT } from '@/lib/mock-data';
import { AttachedDocuments } from '@/components/attached-documents';

type LoadingStates = {
  analysis: boolean;
  capture: boolean;
  outline: boolean;
  draft: boolean;
  compliance: boolean;
};

// Helper function to retry promises
async function retry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  let lastError: Error | undefined;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (error.message && error.message.includes('503')) {
        console.warn(`Attempt ${i + 1} failed with 503 error. Retrying in ${delay}ms...`);
        await new Promise(res => setTimeout(res, delay));
      } else {
        // Don't retry on other errors
        throw error;
      }
    }
  }
  throw lastError;
}


export default function ProposalPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = use(params.id);
  const isNew = searchParams.get('new') === 'true';

  const [proposalName, setProposalName] = useState<string>('');
  const [rfpContent, setRfpContent] = useState<string>('');
  const [isRfpSubmitted, setIsRfpSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<LoadingStates>({
    analysis: false,
    capture: false,
    outline: false,
    draft: false,
    compliance: false,
  });
  
  const [knowledgeBase] = useState<KnowledgeItem[]>(MOCK_KB_CONTENT);
  const [relevantKb, setRelevantKb] = useState<string>('');


  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeRFPContentOutput | null>(null);
  const [captureResult, setCaptureResult] =
    useState<GenerateClientProfileOutput | null>(null);
  const [proposalDraft, setProposalDraft] =
    useState<DraftProposalSectionsOutput | null>(null);
  const [complianceMatrix, setComplianceMatrix] = 
    useState<GenerateComplianceMatrixOutput | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [attachedDocs, setAttachedDocs] = useState<AttachedDocument[]>([]);

  const { toast } = useToast();
  
  useEffect(() => {
    if (isNew) {
      setProposalName(`New Proposal`);
      setIsRfpSubmitted(false);
      setAttachedDocs([]);
    } else {
      // In a real app, you would fetch existing proposal data here based on the proposal's ID
      // For this mock, we'll just set some placeholder data.
      setProposalName(`Proposal ${id}`);
      setRfpContent("This is existing RFP content for a previously created proposal. The analysis would normally be pre-loaded.");
      setIsRfpSubmitted(true);
      setAttachedDocs([
          { id: 'doc1', name: 'Original_RFP.pdf', type: 'pdf', size: '2.3 MB'},
          { id: 'doc2', name: 'Technical_Diagrams.docx', type: 'docx', size: '5.1 MB'}
      ]);
      // You would also fetch and set analysisResult, captureResult, etc.
    }
  }, [isNew, id]);


  const handleRfpSubmit = (content: string, name: string, type: ProposalType, initialDoc?: AttachedDocument) => {
    setRfpContent(content);
    setProposalName(name);

    if (initialDoc) {
        setAttachedDocs([initialDoc]);
    }
    
    const filteredKb = knowledgeBase.filter(item => item.category === 'General' || item.category === type);
    const kbContent = filteredKb.map(item => item.content).join('\n\n');
    setRelevantKb(kbContent);

    setIsRfpSubmitted(true);
    triggerAnalysisAndCapture(content, kbContent);
  };
  
  const triggerAnalysisAndCapture = async (content: string, kbContent: string) => {
    setIsLoading({ analysis: true, capture: true, compliance: true, outline: true, draft: false });
    setAnalysisResult(null);
    setCaptureResult(null);
    setComplianceMatrix(null);
    setProposalDraft(null);
    setChatMessages([]);

    try {
      const [analysis, capture, compliance] = await Promise.all([
        retry(() => analyzeRFPContent({ rfpContent: content, knowledgeBaseContent: kbContent })),
        retry(() => generateClientProfile({ rfpContent: content, knowledgeBaseContent: kbContent })),
        retry(() => generateComplianceMatrix({ rfpContent: content, knowledgeBaseContent: kbContent })),
      ]);
      setAnalysisResult(analysis);
      setCaptureResult(capture);
      setComplianceMatrix(compliance);
    } catch (error) {
      console.error('Error during initial analysis:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description:
          'There was an error processing the RFP content. Please try again.',
      });
      // Don't reset the whole submission, just show error
    } finally {
      setIsLoading((prev) => ({ ...prev, analysis: false, capture: false, compliance: false, outline: false }));
    }
  }


  const handleGenerateDraft = async (proposalOutline: string) => {
    setIsLoading((prev) => ({ ...prev, draft: true }));
    setProposalDraft(null);

    try {
      const draft = await retry(() => draftProposalSections({
        rfpContent,
        proposalOutline,
        knowledgeBaseContent: relevantKb, // Draft always uses KB
      }));
      setProposalDraft(draft);
    } catch (error) {
      console.error('Error generating proposal draft:', error);
      toast({
        variant: 'destructive',
        title: 'Draft Generation Failed',
        description: 'Could not generate the proposal draft. Please try again.',
      });
    } finally {
      setIsLoading((prev) => ({ ...prev, draft: false }));
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="h-8 w-8">
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Logo className="w-8 h-8" />
          <h1 className="text-xl font-semibold tracking-tighter">{proposalName}</h1>
        </div>
        {isRfpSubmitted && (
          <div className="flex items-center gap-4">
            <Button onClick={() => setIsChatOpen(true)}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat with RFP
            </Button>
          </div>
        )}
      </header>

      <main
        className={`flex-1 w-full mx-auto p-4 md:p-8 transition-all duration-300 ${
          !isRfpSubmitted ? 'flex items-center justify-center max-w-6xl' : ''
        }`}
      >
        {!isRfpSubmitted ? (
          <RfpInputForm
            onSubmit={handleRfpSubmit}
            isProcessing={isLoading.analysis || isLoading.capture || isLoading.compliance}
          />
        ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 w-full max-w-screen-2xl mx-auto">
                <div className='xl:col-span-8 2xl:col-span-9'>
                    <ResultsDisplay
                        analysisResult={analysisResult}
                        captureResult={captureResult}
                        proposalDraft={proposalDraft}
                        complianceMatrix={complianceMatrix}
                        onGenerateDraft={handleGenerateDraft}
                        isLoading={isLoading}
                        rfpContent={rfpContent}
                        knowledgeBaseContent={relevantKb}
                    />
                </div>
                 <div className="xl:col-span-4 2xl:col-span-3">
                    <AttachedDocuments docs={attachedDocs} setDocs={setAttachedDocs} />
                </div>
            </div>
        )}
      </main>

      <ChatPanel
        isOpen={isChatOpen}
        setIsOpen={setIsChatOpen}
        rfpContent={rfpContent}
        chatMessages={chatMessages}
        setChatMessages={setChatMessages}
      />
    </div>
  );
}
