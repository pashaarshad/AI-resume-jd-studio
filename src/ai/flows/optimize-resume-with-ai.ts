'use server';

/**
 * @fileOverview This file defines a Genkit flow for optimizing a resume using AI.
 *
 * The flow takes a resume and a job description as input, and returns an optimized resume.
 *
 * @file
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeResumeInputSchema = z.object({
  resume: z.string().describe('The resume to optimize.'),
  jobDescription: z.string().describe('The job description to match the resume against.'),
});

export type OptimizeResumeInput = z.infer<typeof OptimizeResumeInputSchema>;

const OptimizeResumeOutputSchema = z.object({
  optimizedResume: z.string().describe('The optimized resume.'),
});

export type OptimizeResumeOutput = z.infer<typeof OptimizeResumeOutputSchema>;

const optimizeResumePrompt = ai.definePrompt({
  name: 'optimizeResumePrompt',
  input: {schema: OptimizeResumeInputSchema},
  output: {schema: OptimizeResumeOutputSchema},
  prompt: `You are an AI resume optimization expert. You will be given a resume and a job description.
Your goal is to optimize the resume to better match the job description, while still adhering to industry best practices for resumes.

Resume:
{{resume}}

Job Description:
{{jobDescription}}

Optimized Resume:`,
});

const optimizeResumeFlow = ai.defineFlow(
  {
    name: 'optimizeResumeFlow',
    inputSchema: OptimizeResumeInputSchema,
    outputSchema: OptimizeResumeOutputSchema,
  },
  async input => {
    const {output} = await optimizeResumePrompt(input);
    return output!;
  }
);

export async function optimizeResumeWithAI(input: OptimizeResumeInput): Promise<OptimizeResumeOutput> {
  return optimizeResumeFlow(input);
}
