'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  AnalyzeRFPContentOutput,
  CaptureClientProfileOutput,
  DraftProposalSectionsOutput,
} from '@/lib/types';
import {
  FileText,
  Target,
  FileSignature,
  BookMarked,
  Sparkles,
  Loader2,
  ClipboardCopy,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';

type LoadingStates = {
  analysis: boolean;
  capture: boolean;
  draft: boolean;
};

type ResultsDisplayProps = {
  analysisResult: AnalyzeRFPContentOutput | null;
  captureResult: CaptureClientProfileOutput | null;
  proposalDraft: DraftProposalSectionsOutput | null;
  onGenerateDraft: (outline: string) => void;
  isLoading: LoadingStates;
};

const SectionCard = ({
  title,
  children,
  isLoading,
}: {
  title: string;
  children: React.ReactNode;
  isLoading: boolean;
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="text-lg">{title}</CardTitle>
    </CardHeader>
    <CardContent className="prose prose-sm dark:prose-invert max-w-none">
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ) : (
        <div className="text-muted-foreground">{children}</div>
      )}
    </CardContent>
  </Card>
);

const AnalysisContent = ({
  result,
  isLoading,
}: {
  result: AnalyzeRFPContentOutput | null;
  isLoading: boolean;
}) => (
  <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
    <SectionCard title="Key Requirements" isLoading={isLoading}>
      {result?.requirements}
    </SectionCard>
    <SectionCard title="Project Scope" isLoading={isLoading}>
      {result?.scope}
    </SectionCard>
    <SectionCard title="Important Deadlines" isLoading={isLoading}>
      {result?.deadlines}
    </SectionCard>
  </div>
);

const CaptureContent = ({
  result,
  isLoading,
}: {
  result: CaptureClientProfileOutput | null;
  isLoading: boolean;
}) => (
  <div className="grid gap-6 md:grid-cols-2">
    <SectionCard title="Client Profile" isLoading={isLoading}>
      {result?.clientProfile}
    </SectionCard>
    <SectionCard title="Client Pain Points" isLoading={isLoading}>
      {result?.painPoints}
    </SectionCard>
    <SectionCard title="Potential Incumbents" isLoading={isLoading}>
      {result?.incumbents}
    </SectionCard>
    <SectionCard title="Potential Competitors" isLoading={isLoading}>
      {result?.competitors}
    </SectionCard>
  </div>
);

const proposalOutline = `
- **Executive Summary:** A concise overview of the entire proposal.
- **Technical Approach:** Detailed explanation of how we will solve the client's problem.
- **Management Approach:** Our plan for managing the project, including team structure and timelines.
- **Past Performance:** Examples of similar successful projects.
- **Appendices:** Supporting documents, team member resumes, etc.
`;

const OutlineContent = ({
  onGenerate,
  isLoading,
}: {
  onGenerate: (outline: string) => void;
  isLoading: boolean;
}) => (
  <Card>
    <CardHeader>
      <CardTitle>Proposal Outline</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="p-4 border-dashed border rounded-lg bg-muted/20">
        <ul className="space-y-2 text-muted-foreground">
          <li>
            <strong className="text-foreground">Executive Summary:</strong> A concise overview of the entire proposal.
          </li>
          <li>
            <strong className="text-foreground">Technical Approach:</strong> Detailed explanation of how we will solve the client's problem.
          </li>
          <li>
            <strong className="text-foreground">Management Approach:</strong> Our plan for managing the project, including team structure and timelines.
          </li>
          <li>
            <strong className="text-foreground">Past Performance:</strong> Examples of similar successful projects.
          </li>
          <li>
            <strong className="text-foreground">Appendices:</strong> Supporting documents, team member resumes, etc.
          </li>
        </ul>
      </div>
      <div className="flex justify-end mt-6">
        <Button
          onClick={() => onGenerate(proposalOutline)}
          disabled={isLoading}
          size="lg"
          className="bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5 mr-2" />
          )}
          Generate Full Proposal
        </Button>
      </div>
    </CardContent>
  </Card>
);

const CopyButton = ({ textToCopy }: { textToCopy: string }) => {
    const { toast } = useToast();
    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy);
        toast({
            title: "Copied to clipboard!",
            description: "The section content has been copied.",
        });
    };
    return (
        <Button variant="ghost" size="icon" onClick={handleCopy} className="text-muted-foreground hover:text-foreground h-7 w-7">
            <ClipboardCopy className="w-4 h-4" />
        </Button>
    );
};

const DraftContent = ({
  draft,
  isLoading,
}: {
  draft: DraftProposalSectionsOutput | null;
  isLoading: boolean;
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!draft) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12 border-dashed border-2 rounded-lg bg-muted/20">
        <FileSignature className="w-16 h-16 text-muted-foreground/50 mb-4" />
        <h3 className="text-xl font-semibold">No Draft Generated</h3>
        <p className="text-muted-foreground mt-2">
          Go to the &quot;Outline&quot; tab to generate the first draft of the proposal.
        </p>
      </div>
    );
  }

  const sections = [
    { title: 'Executive Summary', content: draft.executiveSummary },
    { title: 'Technical Approach', content: draft.technicalApproach },
    { title: 'Management Approach', content: draft.managementApproach },
    { title: 'Past Performance', content: draft.pastPerformance },
    { title: 'Appendices', content: draft.appendices },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generated Proposal Draft</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="item-0">
          {sections.map((section, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger className="text-base font-semibold hover:no-underline">
                <div className="flex justify-between items-center w-full pr-4">
                  {section.title}
                  <CopyButton textToCopy={section.content} />
                </div>
              </AccordionTrigger>
              <AccordionContent className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap px-1">
                {section.content}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};


export function ResultsDisplay({
  analysisResult,
  captureResult,
  proposalDraft,
  onGenerateDraft,
  isLoading,
}: ResultsDisplayProps) {
  return (
    <Tabs defaultValue="analysis" className="w-full">
      <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
        <TabsTrigger value="analysis" className="py-2.5">
          <FileText className="w-4 h-4 mr-2" />
          Analysis
        </TabsTrigger>
        <TabsTrigger value="capture" className="py-2.5">
          <Target className="w-4 h-4 mr-2" />
          Capture
        </TabsTrigger>
        <TabsTrigger value="outline" className="py-2.5">
          <FileSignature className="w-4 h-4 mr-2" />
          Outline
        </TabsTrigger>
        <TabsTrigger value="draft" className="py-2.5">
          <BookMarked className="w-4 h-4 mr-2" />
          Draft
          {isLoading.draft && <Loader2 className="w-4 h-4 ml-2 animate-spin" />}
          {proposalDraft && !isLoading.draft && (
            <span className="ml-2 h-2 w-2 rounded-full bg-green-500"></span>
          )}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="analysis" className="mt-6">
        <AnalysisContent
          result={analysisResult}
          isLoading={isLoading.analysis}
        />
      </TabsContent>
      <TabsContent value="capture" className="mt-6">
        <CaptureContent result={captureResult} isLoading={isLoading.capture} />
      </TabsContent>
      <TabsContent value="outline" className="mt-6">
        <OutlineContent onGenerate={onGenerateDraft} isLoading={isLoading.draft} />
      </TabsContent>
      <TabsContent value="draft" className="mt-6">
        <DraftContent draft={proposalDraft} isLoading={isLoading.draft} />
      </TabsContent>
    </Tabs>
  );
}
