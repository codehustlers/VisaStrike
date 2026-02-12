'use server';
/**
 * @fileOverview A wrapper for the Bird.com communications API.
 *
 * This file provides a secure backend flow to send messages (e.g., SMS, WhatsApp).
 * NOTE: This is currently a MOCK implementation and does not call a live API.
 * The API key is assumed to be in the BIRD_API_KEY environment variable.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SendSmsInputSchema = z.object({
  to: z.string().describe("The recipient's phone number, in E.164 format."),
  from: z.string().describe('The sender ID or channel ID.'),
  body: z.string().describe('The content of the message.'),
});
export type SendSmsInput = z.infer<typeof SendSmsInputSchema>;

const SendSmsOutputSchema = z.object({
  success: z.boolean(),
  messageId: z.string().optional(),
  status: z.string(),
});
export type SendSmsOutput = z.infer<typeof SendSmsOutputSchema>;

export async function sendSms(input: SendSmsInput): Promise<SendSmsOutput> {
  // In a real implementation, you would add authentication checks here.
  return sendSmsFlow(input);
}

const sendSmsFlow = ai.defineFlow(
  {
    name: 'birdSendSmsFlow',
    inputSchema: SendSmsInputSchema,
    outputSchema: SendSmsOutputSchema,
  },
  async (input) => {
    // This is a MOCK implementation.
    // In a real-world scenario, you would:
    // 1. Get BIRD_API_KEY from process.env
    // 2. Use an HTTP client to call the Bird.com API endpoint for sending SMS.
    //    (e.g., POST to https://rest.bird.com/messages)
    // 3. Handle the response and potential errors.

    console.log(`[BIRD.COM MOCK] Received SMS request.`);
    console.log(` > To: ${input.to}`);
    console.log(` > From: ${input.from}`);
    console.log(` > Body: ${input.body}`);

    const apiKey = process.env.BIRD_API_KEY;

    if (!apiKey) {
        console.error('[BIRD.COM MOCK] Error: BIRD_API_KEY is not set in environment variables.');
        return {
            success: false,
            status: 'failed_configuration_error',
        };
    }
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Simulate a successful request
    const mockMessageId = `mb-mock-${Date.now()}`;
    return {
      success: true,
      messageId: mockMessageId,
      status: 'sent',
    };
  }
);
