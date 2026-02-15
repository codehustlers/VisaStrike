
# Project Analysis & Conventions

This document provides a comprehensive analysis of the project's architecture, technology stack, and established development conventions. Its purpose is to serve as a guide for maintaining code quality, consistency, and a shared understanding of the system's design.

## 1. Technology Stack & Versions

The application is built on a modern, full-stack TypeScript foundation.

- **Framework:** Next.js v15.5.9 (using the App Router)
- **UI Library:** React v19.2.1
- **Language:** TypeScript v5
- **Styling:** Tailwind CSS v3.4.1 with a custom theme defined in `src/app/globals.css`. The `cn()` utility is used for merging classes.
- **Component Library:** ShadCN UI, with components located in `src/components/ui`.
- **Backend & Database:** Firebase v11.9.1 (specifically Firestore and Firebase Authentication).
- **Generative AI:** Genkit v1.28.0, utilizing the `@genkit-ai/google-genai` plugin for server-side AI flows.
- **Form Management:** React Hook Form v7.54.2, paired with Zod v3.24.2 for schema-based validation.
- **Payments:**
    - **Card/Other:** `react-paystack` v5.0.0
    - **Mobile Money:** Custom M-Pesa integration via a Genkit flow.

## 2. Architecture Patterns & Design Decisions

The project follows a set of deliberate architectural patterns designed for security, maintainability, and developer experience.

- **Client-Side Firebase:** All interactions with Firestore and Firebase Authentication (reads, writes, auth state) are handled on the client within `'use client';` components. This is a core architectural principle of the project.
- **Decoupled Backend Logic:** Server-side operations and third-party API integrations (e.g., M-Pesa, Bird.com) are encapsulated within Genkit flows in the `src/ai/flows/` directory. This keeps sensitive logic and credentials off the client.
- **Centralized Data Model Blueprint:** The `docs/backend.json` file serves as a canonical "blueprint" for all Firestore data structures and entities. This is the source of truth for the application's data model and must be kept in sync with application logic.
- **Custom Firebase Hooks:** The project uses a suite of custom hooks (`useUser`, `useDoc`, `useCollection`, `useAuthUser`) to provide a consistent and simplified interface for interacting with Firebase services.
- **Centralized Permission Error Handling:** A key architectural feature is the custom error handling system (`src/firebase/errors.ts`, `src/firebase/error-emitter.ts`, `FirebaseErrorListener.tsx`). This system intercepts Firestore permission errors, enriches them with context, and throws them to the Next.js development overlay. This provides immediate, actionable feedback when a security rule is violated.
- **Configuration Management:** All secret keys and environment-specific variables are managed in an untracked `.env.local` file.

## 3. Established Coding Patterns & Conventions

Adherence to these patterns is critical for maintaining a clean and predictable codebase.

- **Directory Structure:**
    - `/src/app`: Contains all pages and layouts (App Router).
    - `/src/components`: Reusable components, with UI primitives in `/src/components/ui`.
    - `/src/firebase`: All Firebase-related code, including initialization, providers, and hooks.
    - `/src/hooks`: Custom React hooks.
    - `/src/lib`: Shared utilities and static data definitions (`services.ts`).
    - `/src/ai`: Genkit configuration and server-side flows.
    - `/docs`: Contains the data model blueprint (`backend.json`).
- **File Naming:** Use kebab-case for all new files (e.g., `my-new-component.tsx`).
- **Firebase Writes (Mutations):** All Firestore write operations (`setDoc`, `addDoc`, `updateDoc`, `deleteDoc`) **must not** be awaited. Instead, a `.catch()` block must be chained to them to capture any errors and emit a `FirestorePermissionError` using the global `errorEmitter`.
- **Memoization of Firebase Refs:** To prevent infinite render loops, all Firestore `query` or `doc` references that are created dynamically within a component must be wrapped in a `useMemo` hook.
- **State Management:** Local component state is managed with `useState`. Application-wide user and profile state is managed via the `useAuthUser` hook.
- **Styling:** The `cn()` utility function must be used to combine static and conditional Tailwind CSS classes. Do not use hardcoded color classes (e.g., `text-red-500`); instead, use semantic theme colors (e.g., `text-destructive`).

## 4. Testing Approaches and Coverage Requirements

While the project currently lacks a formal testing suite, the following standards are recommended for implementation.

- **Testing Libraries:**
    - **Unit/Integration:** Vitest or Jest.
    - **E2E:** Playwright or Cypress.
    - **Security Rules:** Firebase Emulator Suite with its dedicated testing utilities.
- **Coverage Requirements:**
    - **Critical Paths (High Priority):** 100% test coverage is required for:
        - Authentication flows (signup, login, role checks).
        - All payment processing logic (`PaystackButton`, `MpesaButton`).
        - Commission calculation and creation.
        - The `useReferralTracking` hook.
    - **Backend Flows (Medium Priority):** Unit tests should be written for all Genkit flows, mocking external API calls.
    - **UI Components (Low Priority):** Component tests to verify rendering and basic interactivity. Snapshot tests can be used to prevent unintended UI regressions.
    - **Firestore Security Rules:** A dedicated test suite for `firestore.rules` is mandatory to prevent data access vulnerabilities. Tests should cover all `allow` conditions for every path.
