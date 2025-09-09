
'use client';

import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Paperclip, Plus, Trash2, FileText, File, FileCode } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useToast } from '@/hooks/use-toast';
import type { AttachedDocument } from '@/lib/types';
import { Input } from './ui/input';

type AttachedDocumentsProps = {
  docs: AttachedDocument[];
  setDocs: React.Dispatch<React.SetStateAction<AttachedDocument[]>>;
};

const getFileIcon = (type: AttachedDocument['type']) => {
    switch (type) {
        case 'pdf': return <FileCode className="w-5 h-5 text-red-500" />;
        case 'docx': return <FileText className="w-5 h-5 text-blue-500" />;
        case 'txt': return <FileText className="w-5 h-5 text-gray-500" />;
        default: return <File className="w-5 h-5 text-muted-foreground" />;
    }
}

export function AttachedDocuments({ docs, setDocs }: AttachedDocumentsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileAdd = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newDocs: AttachedDocument[] = Array.from(files).map(file => {
        let type: AttachedDocument['type'] = 'other';
        if (file.type === 'application/pdf') type = 'pdf';
        else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') type = 'docx';
        else if (file.type === 'text/plain') type = 'txt';
        
        return {
          id: nanoid(),
          name: file.name,
          type,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        };
      });
      setDocs(prev => [...prev, ...newDocs]);
      toast({ title: `${newDocs.length} document(s) added.`});
    }
  };

  const handleRemoveDoc = (id: string) => {
    setDocs(prev => prev.filter(doc => doc.id !== id));
    toast({ title: 'Document removed.'});
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Paperclip className="w-6 h-6 text-primary" />
          <div>
            <CardTitle>Attached Documents</CardTitle>
            <CardDescription>Manage supporting files for this proposal.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {docs.length > 0 ? (
            docs.map(doc => (
              <div key={doc.id} className="flex items-center justify-between gap-3 p-2 border rounded-md bg-muted/50">
                <div className='flex items-center gap-3 flex-1 min-w-0'>
                    <div className='flex-shrink-0'>{getFileIcon(doc.type)}</div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate" title={doc.name}>{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.size}</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7 flex-shrink-0" onClick={() => handleRemoveDoc(doc.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-6 border-2 border-dashed rounded-lg">
              <p>No documents attached.</p>
            </div>
          )}
        </div>
        <Button className="w-full mt-4" variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Document
        </Button>
        <Input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileAdd} 
            multiple
        />
      </CardContent>
    </Card>
  );
}
