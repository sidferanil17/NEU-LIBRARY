'use server';
/**
 * @fileOverview A Genkit flow for generating personalized welcome messages or study tips.
 *
 * - generatePersonalizedWelcomeMessage - A function that generates a personalized welcome message or study tip.
 * - PersonalizedWelcomeMessageInput - The input type for the generatePersonalizedWelcomeMessage function.
 * - PersonalizedWelcomeMessageOutput - The return type for the generatePersonalizedWelcomeMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedWelcomeMessageInputSchema = z.object({
  college: z.string().describe('The name of the user\'s college.'),
});
export type PersonalizedWelcomeMessageInput = z.infer<
  typeof PersonalizedWelcomeMessageInputSchema
>;

const PersonalizedWelcomeMessageOutputSchema = z.object({
  message: z.string().describe('The personalized welcome message or study tip.'),
});
export type PersonalizedWelcomeMessageOutput = z.infer<
  typeof PersonalizedWelcomeMessageOutputSchema
>;

export async function generatePersonalizedWelcomeMessage(
  input: PersonalizedWelcomeMessageInput
): Promise<PersonalizedWelcomeMessageOutput> {
  return personalizedWelcomeMessageFlow(input);
}

const personalizedWelcomeMessagePrompt = ai.definePrompt({
  name: 'personalizedWelcomeMessagePrompt',
  input: {schema: PersonalizedWelcomeMessageInputSchema},
  output: {schema: PersonalizedWelcomeMessageOutputSchema},
  prompt: `You are an encouraging and helpful assistant for college students. Your task is to generate a brief, personalized welcome message or a useful study tip for a student from a specific college.

Keep the message concise and relevant to the academic context.

College: {{{college}}}

Generate the message/tip:`,
});

const personalizedWelcomeMessageFlow = ai.defineFlow(
  {
    name: 'personalizedWelcomeMessageFlow',
    inputSchema: PersonalizedWelcomeMessageInputSchema,
    outputSchema: PersonalizedWelcomeMessageOutputSchema,
  },
  async input => {
    const {output} = await personalizedWelcomeMessagePrompt(input);
    return output!;
  }
);
