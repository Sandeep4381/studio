
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, FileText, ChevronRight, BookText } from 'lucide-react';
import { nanoid } from 'nanoid';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Logo } from '@/components/icons';
import type { Proposal } from '@/types/proposal';
import { cn } from '@/lib/utils';

const mockProposals: Proposal[] = [
  { id: 'prop-123', name: 'Project Phoenix RFP', status: 'In Progress', lastUpdated: '2 hours ago', user: 'Alex Smith' },
  { id: 'prop-124', name: 'City Infrastructure Upgrade', status: 'In Progress', lastUpdated: '1 day ago', user: 'Maria Garcia' },
  { id: 'prop-125', 'name': 'Quantum Computing Research Grant', status: 'Completed', lastUpdated: '3 weeks ago', user: 'Alex Smith' },
  { id: 'prop-126', name: 'Healthcare Data Platform', status: 'Completed', lastUpdated: '1 month ago', user: 'Chen Wei' },
];

type FilterStatus = 'All' | 'In Progress' | 'Completed';

export default function Dashboard() {
  const router = useRouter();
  const [proposals] = useState<Proposal[]>(mockProposals);
  const [filter, setFilter] = useState<FilterStatus>('All');

  const filteredProposals = proposals.filter(p => {
    if (filter === 'All') return true;
    return p.status === filter;
  });

  const handleNewProposal = () => {
    const newProposalId = nanoid(10);
    router.push(`/proposal/${newProposalId}?new=true`);
  };

  const navigateToProposal = (id: string) => {
    router.push(`/proposal/${id}`);
  };

  const ProposalTable = ({ proposals }: { proposals: Proposal[] }) => (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proposal Name</TableHead>
              <TableHead>Owner Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-center">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {proposals.length > 0 ? (
                proposals.map(prop => (
                <TableRow key={prop.id} className="cursor-pointer" onClick={() => navigateToProposal(prop.id)}>
                  <TableCell className="font-medium">{prop.name}</TableCell>
                  <TableCell>{prop.user}</TableCell>
                  <TableCell>
                    <Badge variant={prop.status === 'Completed' ? 'secondary' : 'default'}>
                        {prop.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{prop.lastUpdated}</TableCell>
                  <TableCell className="text-center">
                    <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); navigateToProposal(prop.id); }}>
                      View / Edit
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No proposals match the current filter.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <h1 className="text-xl font-bold tracking-tighter">vTech Proposal Agent</h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push('/knowledge-base')}>
                <BookText className="w-4 h-4 mr-2" />
                Knowledge Base
            </Button>
            <Button onClick={handleNewProposal}>
              <PlusCircle className="w-4 h-4 mr-2" />
              New Proposal
            </Button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <FileText className="text-primary"/>
            All Proposals
          </h2>
          <div className="flex items-center gap-2 p-1 rounded-md bg-muted">
            {(['All', 'In Progress', 'Completed'] as FilterStatus[]).map(status => (
                <Button 
                    key={status}
                    variant={filter === status ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setFilter(status)}
                    className={cn("w-28", filter === status && 'shadow-sm bg-background text-foreground hover:bg-background/80')}
                >
                    {status}
                </Button>
            ))}
          </div>
        </div>
        
        <ProposalTable proposals={filteredProposals} />
      </main>
    </div>
  );
}
