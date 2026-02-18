# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Preparing for Production

Before deploying your application, please complete the following steps:

### 1. Configure Environment Variables

This project uses a `.env` file to store secret keys. I have created this file for you with the Bird.com API key you provided. You will need to add any other keys, such as your `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`.

**IMPORTANT:** The `.env` file should not be committed to your source code repository. The included `.gitignore` file is already configured to prevent this.

### 2. Configure Firebase

Open the file `src/firebase/config.ts` and replace the placeholder configuration with the actual configuration from your Firebase project. You can find this in the Firebase Console under **Project Settings > General > Your apps > Firebase SDK snippet > Config**.

Your application will not connect to Firebase services until this step is completed.

### 3. Build and Run

To create a production-optimized build of your application, run the following command:

```bash
npm run build
```

This will check for type errors and linting issues and compile your application into a `.next` folder.

To run the production server, use:

```bash
npm run start
```

This will start the server on the default port (usually 3000).
