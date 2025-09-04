
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, FileText, CheckCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons';
import type { Proposal } from '@/types/proposal';

const mockProposals: Proposal[] = [
  { id: 'prop-123', name: 'Project Phoenix RFP', status: 'In Progress', lastUpdated: '2 hours ago' },
  { id: 'prop-124', name: 'City Infrastructure Upgrade', status: 'In Progress', lastUpdated: '1 day ago' },
  { id: 'prop-125', name: 'Quantum Computing Research Grant', status: 'Completed', lastUpdated: '3 weeks ago' },
  { id: 'prop-126', name: 'Healthcare Data Platform', status: 'Completed', lastUpdated: '1 month ago' },
];

export default function Dashboard() {
  const router = useRouter();
  const [proposals] = useState<Proposal[]>(mockProposals);

  const inProgressProposals = proposals.filter(p => p.status === 'In Progress');
  const completedProposals = proposals.filter(p => p.status === 'Completed');

  const handleNewProposal = () => {
    // In a real app, you'd create a new proposal ID and navigate
    router.push(`/proposal/new`);
  };

  const navigateToProposal = (id: string) => {
    router.push(`/proposal/${id}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <h1 className="text-xl font-bold tracking-tighter">vTech Proposal Agent</h1>
        </div>
        <Button onClick={handleNewProposal}>
          <PlusCircle className="w-4 h-4 mr-2" />
          New Proposal
        </Button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <FileText className="text-primary"/>
            In Progress
          </h2>
          {inProgressProposals.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {inProgressProposals.map(prop => (
                <Card key={prop.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigateToProposal(prop.id)}>
                  <CardHeader>
                    <CardTitle className="text-lg">{prop.name}</CardTitle>
                    <CardDescription>Last updated {prop.lastUpdated}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm font-medium text-primary">Status: {prop.status}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-dashed border-2 rounded-lg">
                <p className="text-muted-foreground">No proposals in progress. Start a new one!</p>
            </div>
          )}
        </div>

        <div>
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
                <CheckCircle className="text-green-600"/>
                Completed
            </h2>
            {completedProposals.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedProposals.map(prop => (
                <Card key={prop.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigateToProposal(prop.id)}>
                    <CardHeader>
                        <CardTitle className="text-lg">{prop.name}</CardTitle>
                        <CardDescription>Completed {prop.lastUpdated}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm font-medium text-green-600">Status: {prop.status}</p>
                    </CardContent>
                </Card>
              ))}
            </div>
             ) : (
            <div className="text-center py-12 border-dashed border-2 rounded-lg">
                <p className="text-muted-foreground">No completed proposals yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
