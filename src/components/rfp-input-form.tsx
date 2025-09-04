'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FileText, Loader2, Sparkles } from 'lucide-react';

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

const formSchema = z.object({
  rfpContent: z.string().min(100, {
    message: 'RFP content must be at least 100 characters.',
  }),
});

type RfpInputFormProps = {
  onSubmit: (content: string) => void;
  isProcessing: boolean;
};

export function RfpInputForm({ onSubmit, isProcessing }: RfpInputFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rfpContent: '',
    },
  });

  function handleFormSubmit(values: z.infer<typeof formSchema>) {
    onSubmit(values.rfpContent);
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
                  Paste your RFP content below to begin.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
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
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="submit"
              disabled={isProcessing}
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
