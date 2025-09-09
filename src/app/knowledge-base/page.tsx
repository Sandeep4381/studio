
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookText, ChevronLeft, Plus, Trash2, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';

const MOCK_KB_CONTENT = [
    "vTech is a leading provider of innovative software solutions, specializing in cloud-native application development, enterprise-grade AI integration, and scalable data platforms. With over 15 years of experience, we have successfully delivered more than 200 projects for Fortune 500 companies.",
    "Our core competencies include: React, Next.js, TypeScript, Python, and Google Cloud Platform (GCP). We are a certified Google Cloud Partner.",
    "Our project management methodology is based on Agile principles, ensuring iterative development, transparent communication, and on-time delivery. We use Jira for tracking and have a 98% client satisfaction rate."
];

export default function KnowledgeBasePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [knowledgeBase, setKnowledgeBase] = useState<string[]>(MOCK_KB_CONTENT);
    const [newItem, setNewItem] = useState('');

    const handleAddItem = () => {
        if (newItem.trim()) {
            setKnowledgeBase(prev => [...prev, newItem.trim()]);
            setNewItem('');
            toast({ title: "Knowledge Base updated", description: "New information has been added." });
        }
    };
    
    const handleRemoveItem = (index: number) => {
        setKnowledgeBase(prev => prev.filter((_, i) => i !== index));
        toast({ title: "Item removed", description: "The selected item has been removed from the Knowledge Base." });
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                // Split content by newlines and filter out empty lines
                const newItems = content.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
                setKnowledgeBase(prev => [...prev, ...newItems]);
                toast({ title: "File uploaded", description: `${newItems.length} items added to the Knowledge Base.` });
            };
            reader.readAsText(file);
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
                    <h1 className="text-xl font-bold tracking-tighter">vTech Proposal Agent</h1>
                </div>
            </header>

            <main className="flex-1 w-full max-w-4xl mx-auto p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <BookText className="w-8 h-8 text-primary" />
                            <div>
                                <CardTitle className="text-2xl">Knowledge Base</CardTitle>
                                <CardDescription>Manage your company's boilerplate data. This information will be used by the AI to improve proposal generation.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Current Data</h3>
                            {knowledgeBase.length > 0 ? (
                                <ul className="space-y-3">
                                    {knowledgeBase.map((item, index) => (
                                        <li key={index} className="flex items-start justify-between gap-4 p-3 border rounded-md bg-muted/50">
                                            <p className="text-sm text-foreground flex-1">{item}</p>
                                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7" onClick={() => handleRemoveItem(index)}>
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                                    <p>Your Knowledge Base is empty.</p>
                                    <p className="text-sm">Add data manually or upload a file to get started.</p>
                                </div>
                            )}
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Add New Data</h3>
                            
                            {/* Manual Text Input */}
                            <div className="space-y-2">
                                <label htmlFor="new-kb-item" className="font-medium text-sm">Add a text snippet:</label>
                                <Textarea 
                                    id="new-kb-item"
                                    placeholder="e.g., vTech is a certified Google Cloud Partner..."
                                    value={newItem}
                                    onChange={(e) => setNewItem(e.target.value)}
                                    className="min-h-[100px]"
                                />
                                <div className="flex justify-end">
                                    <Button onClick={handleAddItem}>
                                        <Plus className="w-4 h-4 mr-2" />
                                        Add to Knowledge Base
                                    </Button>
                                </div>
                            </div>

                            <div className="relative flex items-center">
                                <Separator className="flex-1" />
                                <span className="px-4 text-sm text-muted-foreground">OR</span>
                                <Separator className="flex-1" />
                            </div>

                            {/* File Upload Input */}
                            <div className="space-y-2">
                                <label htmlFor="kb-file-upload" className="font-medium text-sm">Upload a text file:</label>
                                <div className="flex items-center justify-center w-full">
                                    <label htmlFor="kb-file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                                            <p className="text-xs text-muted-foreground">TXT file (each line will be a new item)</p>
                                        </div>
                                        <Input id="kb-file-upload" type="file" className="hidden" onChange={handleFileUpload} accept=".txt"/>
                                    </label>
                                </div> 
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
