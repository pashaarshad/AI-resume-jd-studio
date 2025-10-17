'use server';
/**
 * @fileOverview A Genkit flow for testing AI capabilities using a chatbot interface.
 *
 * - testAICapabilities - A function that handles the chatbot testing process.
 * - TestAICapabilitiesInput - The input type for the testAICapabilities function.
 * - TestAICapabilitiesOutput - The return type for the testAICapabilities function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TestAICapabilitiesInputSchema = z.object({
  query: z.string().describe('The query to send to the AI chatbot.'),
});
export type TestAICapabilitiesInput = z.infer<typeof TestAICapabilitiesInputSchema>;

const TestAICapabilitiesOutputSchema = z.object({
  response: z.string().describe('The response from the AI chatbot.'),
});
export type TestAICapabilitiesOutput = z.infer<typeof TestAICapabilitiesOutputSchema>;

export async function testAICapabilities(input: TestAICapabilitiesInput): Promise<TestAICapabilitiesOutput> {
  return testAICapabilitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'testAICapabilitiesPrompt',
  input: {schema: TestAICapabilitiesInputSchema},
  output: {schema: TestAICapabilitiesOutputSchema},
  prompt: `You are a chatbot designed to test the capabilities of an AI resume optimization service. Respond to the following query:

Query: {{{query}}}`,
});

const testAICapabilitiesFlow = ai.defineFlow(
  {
    name: 'testAICapabilitiesFlow',
    inputSchema: TestAICapabilitiesInputSchema,
    outputSchema: TestAICapabilitiesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
