'use server';
/**
 * @fileOverview A wrapper for the Kenya eFNS API.
 *
 * This file provides a secure backend flow to interact with the eFNS portal.
 * It includes functions for verifying permits, checking application status, and pre-filling data.
 * NOTE: This is currently a MOCK implementation and does not call a live API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schemas for different actions

// 1. Verify Permit
const VerifyPermitInputSchema = z.object({
  permitNumber: z.string().describe('The permit number to verify.'),
});
const VerifyPermitOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the permit is valid.'),
  holderName: z.string().describe('The name of the permit holder.'),
  expiryDate: z.string().describe('The expiry date of the permit (ISO 8601).'),
  permitType: z.string().describe('The type of permit (e.g., Work Permit, Student Pass).'),
});

// 2. Check Application Status
const CheckStatusInputSchema = z.object({
  applicationId: z.string().describe('The eFNS application ID.'),
});
const CheckStatusOutputSchema = z.object({
  status: z.string().describe('The current status of the application.'),
  lastUpdate: z.string().describe('The date of the last status update (ISO 8601).'),
  details: z.string().describe('Additional details about the current status.'),
});

// 3. Prefill Data
const PrefillDataInputSchema = z.object({
  documentNumber: z.string().describe('The National ID or Alien ID number.'),
});
const PrefillDataOutputSchema = z.object({
  fullName: z.string().describe('The full name of the individual.'),
  dateOfBirth: z.string().describe('The date of birth (YYYY-MM-DD).'),
  nationality: z.string().describe('The nationality of the individual.'),
});

// Union schema for input and output
const EfnsApiInputSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('verifyPermit'), payload: VerifyPermitInputSchema }),
  z.object({ action: z.literal('checkStatus'), payload: CheckStatusInputSchema }),
  z.object({ action: z.literal('prefillData'), payload: PrefillDataInputSchema }),
]);
export type EfnsApiInput = z.infer<typeof EfnsApiInputSchema>;

const EfnsApiOutputSchema = z.union([
    VerifyPermitOutputSchema,
    CheckStatusOutputSchema,
    PrefillDataOutputSchema,
]);
export type EfnsApiOutput = z.infer<typeof EfnsApiOutputSchema>;


// The main exported function that the client will call.
export async function queryEfnsApi(input: EfnsApiInput): Promise<EfnsApiOutput> {
  // In a real implementation, you would add authentication/authorization checks here.
  // e.g., ensure the user is an admin or has the right permissions.
  return efnsApiFlow(input);
}


// The Genkit flow that contains the logic.
const efnsApiFlow = ai.defineFlow(
  {
    name: 'efnsApiFlow',
    inputSchema: EfnsApiInputSchema,
    outputSchema: EfnsApiOutputSchema,
  },
  async (input) => {
    // This is a MOCK implementation.
    // In a real-world scenario, you would make a secure HTTP request
    // to the eFNS API endpoint here using your secret credentials.

    console.log(`[eFNS MOCK] Received action: ${input.action}`);

    switch (input.action) {
      case 'verifyPermit':
        // Mock logic for verifying a permit
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
        return {
          isValid: true,
          holderName: 'JANE DOE',
          expiryDate: '2025-12-31T00:00:00.000Z',
          permitType: 'Class G Work Permit',
        };

      case 'checkStatus':
        // Mock logic for checking application status
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
        return {
          status: 'Pending Review',
          lastUpdate: new Date().toISOString(),
          details: 'Your application is currently pending review by an immigration officer. No further action is required at this time.',
        };
      
      case 'prefillData':
        // Mock logic for prefilling data
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
        return {
          fullName: 'JOHN MWANGI DOE',
          dateOfBirth: '1990-05-15',
          nationality: 'Kenyan',
        };
      
      default:
          throw new Error('Invalid action');
    }
  }
);
