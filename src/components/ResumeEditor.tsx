'use client';

import { useState, useEffect, useRef } from 'react';
import { optimizeResumeWithAI } from '@/ai/flows/optimize-resume-with-ai';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { LoaderCircle, Upload, Sparkles, Copy, FileDown } from 'lucide-react';

export default function ResumeEditor() {
  const [resumeText, setResumeText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [optimizedResume, setOptimizedResume] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedResume = localStorage.getItem('resumeText');
      const savedJobDesc = localStorage.getItem('jobDesc');
      if (savedResume) setResumeText(savedResume);
      if (savedJobDesc) setJobDesc(savedJobDesc);
    } catch (error) {
      console.error('Failed to read from localStorage', error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('resumeText', resumeText);
    } catch (error) {
      console.error('Failed to save resume to localStorage', error);
    }
  }, [resumeText]);

  useEffect(() => {
    try {
      localStorage.setItem('jobDesc', jobDesc);
    } catch (error) {
      console.error('Failed to save job description to localStorage', error);
    }
  }, [jobDesc]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setResumeText(e.target?.result as string);
          toast({
            title: 'Success',
            description: 'Resume content loaded from file.',
          });
        };
        reader.readAsText(file);
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a .txt file. For other formats, please copy and paste the content.',
        });
      }
    }
  };

  const handleOptimize = async () => {
    if (!resumeText.trim() || !jobDesc.trim()) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please provide both your resume and the job description.',
      });
      return;
    }

    setIsLoading(true);
    setOptimizedResume('');
    try {
      const result = await optimizeResumeWithAI({
        resume: resumeText,
        jobDescription: jobDesc,
      });
      setOptimizedResume(result.optimizedResume);
    } catch (error) {
      console.error('Optimization failed:', error);
      toast({
        variant: 'destructive',
        title: 'Optimization Failed',
        description: 'An error occurred while optimizing your resume. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(optimizedResume);
    toast({
      title: 'Copied to Clipboard!',
      description: 'The optimized resume has been copied.',
    });
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="no-print flex flex-col gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Your Resume</CardTitle>
            <CardDescription>Paste your resume below or upload a .txt file.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="resume-file">Upload .txt file</Label>
              <div className="flex space-x-2">
                <Input id="resume-file" type="file" accept=".txt" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-2" />
                  Choose File
                </Button>
              </div>
            </div>
            <Textarea
              placeholder="Paste your resume content here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="h-80 min-h-80 font-code"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Job Description</CardTitle>
            <CardDescription>Paste the job description you are applying for.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Paste the job description here..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              className="h-60 min-h-60"
            />
          </CardContent>
        </Card>

        <Button onClick={handleOptimize} disabled={isLoading} size="lg" className="w-full">
          {isLoading ? <LoaderCircle className="animate-spin mr-2" /> : <Sparkles className="mr-2" />}
          {isLoading ? 'Optimizing...' : 'Optimize with AI'}
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="flex-1 flex flex-col printable-area">
          <CardHeader className="no-print">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>AI-Optimized Resume</CardTitle>
                <CardDescription>Your resume, tailored for the job.</CardDescription>
              </div>
              {optimizedResume && (
                <div className="flex space-x-2">
                  <Button variant="outline" size="icon" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy</span>
                  </Button>
                  <Button variant="outline" size="icon" onClick={handleDownloadPdf}>
                    <FileDown className="h-4 w-4" />
                    <span className="sr-only">Download PDF</span>
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground p-8 space-y-4">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold text-lg">AI is working its magic...</p>
                <p className="max-w-md">Analyzing your resume against the job description to highlight your strengths and align your experience.</p>
              </div>
            ) : (
              <div id="printable-resume-content" className="prose dark:prose-invert max-w-none w-full h-full rounded-md border bg-muted/30 p-4 overflow-auto printable-resume font-code">
                <pre className="whitespace-pre-wrap break-words bg-transparent p-0 m-0 font-code text-sm">
                  {optimizedResume || 'Your optimized resume will appear here...'}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
