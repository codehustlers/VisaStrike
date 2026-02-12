'use server';
/**
 * @fileOverview A wrapper for the Safaricom M-Pesa Daraja API.
 *
 * This file provides a secure backend flow to initiate STK push requests.
 * NOTE: This is currently a MOCK implementation and does not call a live API.
 * The API keys are assumed to be in environment variables for a real implementation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MpesaStkInputSchema = z.object({
  phone: z.string().describe('The customer\'s phone number, starting with 254.'),
  amount: z.number().describe('The amount to be charged.'),
  metadata: z.any().describe('Any additional metadata for the transaction.'),
});
export type MpesaStkInput = z.infer<typeof MpesaStkInputSchema>;

const MpesaStkOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type MpesaStkOutput = z.infer<typeof MpesaStkOutputSchema>;

export async function initiateMpesaStkPush(input: MpesaStkInput): Promise<MpesaStkOutput> {
  // In a real implementation, you would add authentication checks here.
  return mpesaStkPushFlow(input);
}

const mpesaStkPushFlow = ai.defineFlow(
  {
    name: 'mpesaStkPushFlow',
    inputSchema: MpesaStkInputSchema,
    outputSchema: MpesaStkOutputSchema,
  },
  async (input) => {
    // This is a MOCK implementation.
    // In a real-world scenario, you would:
    // 1. Get SAFARICOM_CONSUMER_KEY and SAFARICOM_CONSUMER_SECRET from process.env
    // 2. Call the Daraja API to get an OAuth2 token.
    // 3. Call the Daraja STK Push endpoint with the payment details.
    // 4. Handle the response and potential errors.
    // 5. You would also need a callback URL to receive the final status.

    console.log(`[M-PESA MOCK] Received STK Push request for KES ${input.amount} to ${input.phone}.`);
    console.log(`[M-PESA MOCK] Metadata:`, input.metadata);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    // Basic phone number validation for the mock
    if (!input.phone.startsWith('254') || input.phone.length !== 12) {
      return {
        success: false,
        message: 'Invalid phone number format. It must start with 254 and be 12 digits long.',
      }
    }

    // Simulate a successful request
    return {
      success: true,
      message: 'STK push sent to your phone. Please enter your M-Pesa PIN to complete the payment.',
    };
  }
);
