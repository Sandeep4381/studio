
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusCircle, FileText, ChevronRight, BookText, UserCog, LogOut } from 'lucide-react';
import { nanoid } from 'nanoid';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Logo } from '@/components/icons';
import type { Proposal } from '@/types/proposal';
import { cn } from '@/lib/utils';
import { ProposalType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';


const mockProposals: Proposal[] = [
  { id: 'prop-123', name: 'Project Phoenix RFP', status: 'In Progress', lastUpdated: '2 hours ago', user: 'Alex Smith', type: 'Fed' },
  { id: 'prop-124', name: 'City Infrastructure Upgrade', status: 'In Progress', lastUpdated: '1 day ago', user: 'Maria Garcia', type: 'SLED' },
  { id: 'prop-125', 'name': 'Quantum Computing Research Grant', status: 'Completed', lastUpdated: '3 weeks ago', user: 'Alex Smith', type: 'Fed' },
  { id: 'prop-126', name: 'Healthcare Data Platform', status: 'Completed', lastUpdated: '1 month ago', user: 'Chen Wei', type: 'SLED' },
];

type FilterStatus = 'All' | 'In Progress' | 'Completed';
type FilterType = 'All' | ProposalType;

export default function Dashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const [proposals] = useState<Proposal[]>(mockProposals);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [typeFilter, setTypeFilter] = useState<FilterType>('All');


  const filteredProposals = proposals.filter(p => {
    const statusMatch = statusFilter === 'All' || p.status === statusFilter;
    const typeMatch = typeFilter === 'All' || p.type === typeFilter;
    return statusMatch && typeMatch;
  });

  const handleNewProposal = () => {
    const newProposalId = nanoid(10);
    router.push(`/proposal/${newProposalId}?new=true`);
  };

  const navigateToProposal = (id: string) => {
    router.push(`/proposal/${id}`);
  };
  
  const handleSignOut = async () => {
    try {
        await signOut(auth);
        toast({ title: "Signed out successfully."});
        router.push('/login');
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Sign out failed",
            description: "An error occurred while signing out. Please try again."
        });
    }
  }

  const ProposalTable = ({ proposals }: { proposals: Proposal[] }) => (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proposal Name</TableHead>
              <TableHead>Type</TableHead>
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
                  <TableCell>
                    <Badge variant={prop.type === 'Fed' ? 'default' : 'secondary'}>{prop.type}</Badge>
                  </TableCell>
                  <TableCell>{prop.user}</TableCell>
                  <TableCell>
                    <Badge variant={prop.status === 'Completed' ? 'outline' : 'default'}>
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
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                        No proposals match the current filters.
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
            <Button variant="outline" onClick={() => router.push('/admin/users')}>
                <UserCog className="w-4 h-4 mr-2" />
                User Management
            </Button>
            <Button onClick={handleNewProposal}>
              <PlusCircle className="w-4 h-4 mr-2" />
              New Proposal
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign Out">
                <LogOut className="w-4 h-4" />
            </Button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <FileText className="text-primary"/>
            All Proposals
          </h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 p-1 rounded-md bg-muted">
              {(['All', 'Fed', 'SLED'] as FilterType[]).map(type => (
                  <Button 
                      key={type}
                      variant={typeFilter === type ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setTypeFilter(type)}
                      className={cn("w-24", typeFilter === type && 'shadow-sm bg-background text-foreground hover:bg-background/80')}
                  >
                      {type}
                  </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 p-1 rounded-md bg-muted">
              {(['All', 'In Progress', 'Completed'] as FilterStatus[]).map(status => (
                  <Button 
                      key={status}
                      variant={statusFilter === status ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setStatusFilter(status)}
                      className={cn("w-28", statusFilter === status && 'shadow-sm bg-background text-foreground hover:bg-background/80')}
                  >
                      {status}
                  </Button>
              ))}
            </div>
          </div>
        </div>
        
        <ProposalTable proposals={filteredProposals} />
      </main>
    </div>
  );
}
