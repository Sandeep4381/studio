
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookText, ChevronLeft, Plus, Trash2, Upload, File, Link, Type } from 'lucide-react';
import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type KnowledgeCategory = 'Fed' | 'SLED' | 'Common';

type KnowledgeItem = {
    content: string;
    source: string;
    type: 'manual' | 'file' | 'url';
    category: KnowledgeCategory;
};

const MOCK_KB_CONTENT: KnowledgeItem[] = [
    { content: "vTech is a CMMI Level 3 certified company.", source: "manual input", type: 'manual', category: 'Fed'},
    { content: "We hold a GSA Schedule 70 contract.", source: "manual input", type: 'manual', category: 'Fed'},
    { content: "Our team has extensive experience with state-level procurement processes.", source: "manual input", type: 'manual', category: 'SLED'},
    { content: "vTech is a leading provider of innovative software solutions, specializing in cloud-native application development, enterprise-grade AI integration, and scalable data platforms. With over 15 years of experience, we have successfully delivered more than 200 projects for Fortune 500 companies.", source: "manual input", type: 'manual', category: 'Common'},
    { content: "Our core competencies include: React, Next.js, TypeScript, Python, and Google Cloud Platform (GCP). We are a certified Google Cloud Partner.", source: "manual input", type: 'manual', category: 'Common' },
    { content: "Our project management methodology is based on Agile principles, ensuring iterative development, transparent communication, and on-time delivery. We use Jira for tracking and have a 98% client satisfaction rate.", source: "manual input", type: 'manual', category: 'Common' }
];

const getIconForType = (type: KnowledgeItem['type']) => {
    switch (type) {
        case 'manual': return <Type className="w-4 h-4 text-muted-foreground" />;
        case 'file': return <File className="w-4 h-4 text-muted-foreground" />;
        case 'url': return <Link className="w-4 h-4 text-muted-foreground" />;
        default: return <BookText className="w-4 h-4 text-muted-foreground" />;
    }
};

const getCategoryBadgeVariant = (category: KnowledgeCategory) => {
    switch(category) {
        case 'Fed': return 'default';
        case 'SLED': return 'secondary';
        case 'Common': return 'outline';
        default: return 'outline';
    }
}

export default function KnowledgeBasePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeItem[]>(MOCK_KB_CONTENT);
    const [newItem, setNewItem] = useState('');
    const [url, setUrl] = useState('');
    const [isFetchingUrl, setIsFetchingUrl] = useState(false);
    const [currentCategory, setCurrentCategory] = useState<KnowledgeCategory>('Common');

    const handleAddItem = () => {
        if (newItem.trim()) {
            const newEntry: KnowledgeItem = { content: newItem.trim(), source: 'manual input', type: 'manual', category: currentCategory };
            setKnowledgeBase(prev => [newEntry, ...prev]);
            setNewItem('');
            toast({ title: "Knowledge Base updated", description: "New information has been added." });
        }
    };
    
    const handleRemoveItem = (index: number) => {
        setKnowledgeBase(prev => prev.filter((_, i) => i !== index));
        toast({ title: "Item removed", description: "The selected item has been removed from the Knowledge Base." });
    };

    const handleAddUrl = async () => {
        if (!url.trim()) return;
        setIsFetchingUrl(true);
        toast({ title: "Fetching content from URL...", description: "This might take a moment." });
        
        // In a real app, you would have a backend service to scrape the URL content to avoid CORS issues.
        // For this demo, we'll just mock it.
        setTimeout(() => {
            const newEntry: KnowledgeItem = { content: `Content from ${url}. Web scraping is a complex task that requires a backend service to handle reliably. This is a placeholder demonstrating the UI flow.`, source: url, type: 'url', category: currentCategory };
            setKnowledgeBase(prev => [newEntry, ...prev]);
            setUrl('');
            setIsFetchingUrl(false);
            toast({ title: "URL Content Added", description: "Successfully fetched and added content from the URL." });
        }, 2000);
    }

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            toast({ title: "Processing file...", description: file.name });
            let text = '';
            try {
                 if (file.type === 'text/plain') {
                    text = await file.text();
                } else if (file.type === 'application/pdf') {
                    const arrayBuffer = await file.arrayBuffer();
                    const pdf = await pdfjs.getDocument(arrayBuffer).promise;
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const content = await page.getTextContent();
                        text += content.items.map(item => (item as any).str).join(' ');
                    }
                } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
                    const arrayBuffer = await file.arrayBuffer();
                    const result = await mammoth.extractRawText({ arrayBuffer });
                    text = result.value;
                } else {
                    toast({
                        variant: "destructive",
                        title: "Unsupported File Type",
                        description: "Please upload a .txt, .pdf, or .docx file.",
                    });
                    return;
                }

                const newItems = text.split(/\r?\n\s*\r?\n/).map(line => line.trim()).filter(line => line.length > 20); // Split by paragraphs and filter small lines
                const newEntries: KnowledgeItem[] = newItems.map(content => ({ content, source: file.name, type: 'file', category: currentCategory}));

                setKnowledgeBase(prev => [...newEntries, ...prev]);
                toast({ title: "File uploaded successfully", description: `${newItems.length} items from ${file.name} added to the Knowledge Base.` });

            } catch (error) {
                console.error("File processing error:", error);
                toast({ variant: "destructive", title: "File Error", description: "Could not process the uploaded file."})
            }
        }
    };
    
    const AddDataFooter = ({onAdd}: {onAdd?: () => void}) => (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t mt-4">
            <RadioGroup defaultValue="Common" value={currentCategory} onValueChange={(value: KnowledgeCategory) => setCurrentCategory(value)} className="flex items-center gap-4">
                <Label className="font-semibold">Category:</Label>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Fed" id="r-fed" />
                    <Label htmlFor="r-fed">Fed</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="SLED" id="r-sled" />
                    <Label htmlFor="r-sled">SLED</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Common" id="r-common" />
                    <Label htmlFor="r-common">Common</Label>
                </div>
            </RadioGroup>
            {onAdd && (
                <Button onClick={onAdd}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add to Knowledge Base
                </Button>
            )}
        </div>
    );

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
                                <CardDescription>Manage your company's boilerplate data for Fed, SLED, and Common use. This information improves proposal generation.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Current Data</h3>
                            {knowledgeBase.length > 0 ? (
                                <ul className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                                    {knowledgeBase.map((item, index) => (
                                        <li key={index} className="flex items-start justify-between gap-4 p-3 border rounded-md bg-muted/50">
                                            <div className='flex-shrink-0 pt-1'>{getIconForType(item.type)}</div>
                                            <div className="flex-1">
                                                <p className="text-sm text-foreground">{item.content}</p>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <p className="text-xs text-muted-foreground">Source: {item.source}</p>
                                                    <Badge variant={getCategoryBadgeVariant(item.category)}>{item.category}</Badge>
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7 flex-shrink-0" onClick={() => handleRemoveItem(index)}>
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
                            <Tabs defaultValue="paste" className="w-full">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="paste"><Type className="w-4 h-4 mr-2"/>Paste Text</TabsTrigger>
                                    <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2"/>Upload File</TabsTrigger>
                                    <TabsTrigger value="url"><Link className="w-4 h-4 mr-2"/>From URL</TabsTrigger>
                                </TabsList>
                                <TabsContent value="paste" className="pt-4">
                                    <div className="space-y-2">
                                        <label htmlFor="new-kb-item" className="font-medium text-sm sr-only">Add a text snippet:</label>
                                        <Textarea 
                                            id="new-kb-item"
                                            placeholder="e.g., vTech is a certified Google Cloud Partner..."
                                            value={newItem}
                                            onChange={(e) => setNewItem(e.target.value)}
                                            className="min-h-[150px]"
                                        />
                                        <AddDataFooter onAdd={handleAddItem}/>
                                    </div>
                                </TabsContent>
                                <TabsContent value="upload" className="pt-4">
                                    <div className="space-y-2">
                                        <label htmlFor="kb-file-upload" className="font-medium text-sm sr-only">Upload a document:</label>
                                        <div className="flex items-center justify-center w-full">
                                            <label htmlFor="kb-file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted">
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                                                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span></p>
                                                    <p className="text-xs text-muted-foreground">TXT, PDF, or DOCX files</p>
                                                </div>
                                                <Input id="kb-file-upload" type="file" className="hidden" onChange={handleFileUpload} accept=".txt,.pdf,.docx"/>
                                            </label>
                                        </div> 
                                        <AddDataFooter />
                                    </div>
                                </TabsContent>
                                <TabsContent value="url" className="pt-4">
                                    <div className="space-y-2">
                                        <label htmlFor="url-input" className="font-medium text-sm sr-only">Import from a website:</label>
                                        <div className="flex gap-2">
                                            <Input 
                                                id="url-input"
                                                placeholder="https://example.com"
                                                value={url}
                                                onChange={(e) => setUrl(e.target.value)}
                                                disabled={isFetchingUrl}
                                            />
                                            <Button onClick={handleAddUrl} disabled={isFetchingUrl || !url.trim()}>
                                                {isFetchingUrl ? 'Fetching...' : 'Fetch Content'}
                                            </Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Note: Web page scraping is complex and may not work for all sites.</p>
                                        <AddDataFooter />
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
