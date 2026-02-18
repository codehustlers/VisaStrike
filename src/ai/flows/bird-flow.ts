'use server';
/**
 * @fileOverview A wrapper for the Bird.com communications API.
 *
 * This file provides a secure backend flow to send messages (e.g., SMS, WhatsApp).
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
    const apiKey = process.env.BIRD_API_KEY;

    if (!apiKey) {
      console.error('[Bird.com] Error: BIRD_API_KEY is not set in environment variables.');
      return {
        success: false,
        status: 'failed_configuration_error',
      };
    }

    try {
      const response = await fetch('https://rest.bird.com/messages', {
        method: 'POST',
        headers: {
          'Authorization': `ApiKey ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originator: input.from,
          recipients: [input.to],
          body: input.body,
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        const errorMessage = responseData.errors?.[0]?.description || `API request failed with status ${response.status}`;
        console.error('[Bird.com] API Error:', errorMessage, responseData);
        return {
          success: false,
          status: `failed_api_error`,
        };
      }

      // Assuming the successful response contains an 'id' for the message and a 'status'
      return {
        success: true,
        messageId: responseData.id,
        status: responseData.status || 'sent',
      };

    } catch (error: any) {
      console.error('[Bird.com] Network or runtime error:', error);
      return {
        success: false,
        status: 'failed_network_error',
      };
    }
  }
);
