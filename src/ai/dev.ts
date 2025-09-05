import { config } from 'dotenv';
config();

import '@/ai/flows/generate-email-draft.ts';
import '@/ai/flows/summarize-email-data.ts';
import '@/ai/flows/summarize-email-thread.ts';
