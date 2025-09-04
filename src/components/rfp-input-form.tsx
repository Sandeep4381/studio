'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FileText, Loader2, Sparkles, Upload } from 'lucide-react';
import React, { useState, useRef } from 'react';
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

const formSchema = z.object({
  rfpContent: z.string().optional(),
  rfpFile: z.any().optional(),
}).refine(data => data.rfpContent || data.rfpFile, {
    message: "Either RFP content or an RFP file is required.",
    path: ["rfpContent"],
});

type RfpInputFormProps = {
  onSubmit: (content: string) => void;
  isProcessing: boolean;
};

export function RfpInputForm({ onSubmit, isProcessing }: RfpInputFormProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rfpContent: '',
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          form.setValue('rfpContent', text);
          onSubmit(text);
        };
        reader.readAsText(file);
      } else {
        toast({
            variant: "destructive",
            title: "Invalid File Type",
            description: "Please upload a plain text (.txt) file.",
        })
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
      }
    }
  };


  function handleFormSubmit(values: z.infer<typeof formSchema>) {
    if (values.rfpContent) {
        onSubmit(values.rfpContent);
    }
  }

  return (
    <Card className="w-full max-w-2xl shadow-lg">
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
                  Paste your RFP content or upload a document to begin.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="paste" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="paste">Paste Content</TabsTrigger>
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
                            <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-muted-foreground">Plain text file (.txt)</p>
                        </div>
                        <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".txt" ref={fileInputRef}/>
                    </label>
                </div> 
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="submit"
              disabled={isProcessing || !form.watch('rfpContent')}
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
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
