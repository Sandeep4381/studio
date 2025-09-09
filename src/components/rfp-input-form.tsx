
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FileText, Loader2, Sparkles, Upload } from 'lucide-react';
import React, { useState, useRef } from 'react';
import * as pdfjs from 'pdfjs-dist';
import mammoth from 'mammoth';
import { nanoid } from 'nanoid';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ProposalType, AttachedDocument } from '@/lib/types';


// The workerSrc property is required for pdfjs-dist
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const formSchema = z.object({
  proposalName: z.string().min(1, 'Proposal name is required.'),
  proposalType: z.enum(['Fed', 'SLED'], { required_error: 'You must select a proposal type.'}),
  rfpContent: z.string().optional(),
  rfpFile: z.any().optional(),
}).refine(data => data.rfpContent || data.rfpFile, {
    message: "Either RFP content or an RFP file is required.",
    path: ["rfpContent"],
});

type RfpInputFormProps = {
  onSubmit: (content: string, name: string, type: ProposalType, initialDoc?: AttachedDocument) => void;
  isProcessing: boolean;
};

export function RfpInputForm({ onSubmit, isProcessing }: RfpInputFormProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<AttachedDocument | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      proposalName: '',
      rfpContent: '',
    },
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      let fileType: AttachedDocument['type'] = 'other';
      if (file.type === 'application/pdf') fileType = 'pdf';
      else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') fileType = 'docx';
      else if (file.type === 'text/plain') fileType = 'txt';
      
      const newDoc: AttachedDocument = {
          id: nanoid(),
          name: file.name,
          type: fileType,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      };
      setUploadedFile(newDoc);

      if (!form.getValues('proposalName')) {
        form.setValue('proposalName', file.name.replace(/\.[^/.]+$/, ""));
      }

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
                title: "Invalid File Type",
                description: "Please upload a .txt, .pdf, or .docx file.",
            });
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setUploadedFile(null);
            return;
        }
        form.setValue('rfpContent', text);
        form.clearErrors('rfpContent');
      } catch (error) {
        console.error('Error processing file:', error);
        toast({
            variant: "destructive",
            title: "File Processing Error",
            description: "There was an error reading the file content.",
        });
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        setUploadedFile(null);
      }
    }
  };


  function handleFormSubmit(values: z.infer<typeof formSchema>) {
    if (values.rfpContent && values.proposalName && values.proposalType) {
        onSubmit(values.rfpContent, values.proposalName, values.proposalType, uploadedFile || undefined);
    }
  }

  return (
    <Card className="w-full max-w-3xl shadow-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleFormSubmit)}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-md bg-primary/10">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>Start a New Proposal</CardTitle>
                <CardDescription>
                  Provide proposal details, then paste your RFP content or upload a document to begin.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <FormField
                control={form.control}
                name="proposalName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Proposal Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Project Phoenix RFP" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="proposalType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Proposal Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Fed or SLED" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="Fed">Fed (Federal)</SelectItem>
                        <SelectItem value="SLED">SLED (State, Local, Education)</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <Tabs defaultValue="paste" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="paste" onClick={() => { setUploadedFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}>Paste Content</TabsTrigger>
                <TabsTrigger value="upload">Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="paste" className="pt-4">
                <FormField
                  control={form.control}
                  name="rfpContent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">RFP Content</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Paste your full RFP document text here..."
                          className="min-h-[300px] text-base"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              <TabsContent value="upload" className="pt-4">
                <div className="flex items-center justify-center w-full">
                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            {uploadedFile ? (
                                <p className="font-semibold text-primary">{uploadedFile.name}</p>
                            ) : (
                                <>
                                    <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                    <p className="text-xs text-muted-foreground">TXT, PDF, or DOCX</p>
                                </>
                            )}
                        </div>
                        <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".txt,.pdf,.docx" ref={fileInputRef}/>
                    </label>
                </div> 
              </TabsContent>
            </Tabs>
             <FormField
                control={form.control}
                name="rfpContent"
                render={() => (
                    <FormItem>
                        <FormMessage />
                    </FormItem>
                )}
             />
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="submit"
              disabled={isProcessing || !form.formState.isValid}
              size="lg"
            >
              {isProcessing ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-5 h-5 mr-2" />
              )}
              Start Analysis
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
