import dotenv from 'dotenv';
import { createAdminClient } from '@insforge/sdk';

dotenv.config();

const INSFORGE_URL = process.env.INSFORGE_URL;
const INSFORGE_API_KEY = process.env.INSFORGE_API_KEY;

if (!INSFORGE_URL || !INSFORGE_API_KEY) {
  console.warn('[IDEON] Warning: INSFORGE_URL or INSFORGE_API_KEY is missing in environment variables.');
}

export const adminClient = createAdminClient({
  baseUrl: INSFORGE_URL || 'https://97bzapma.us-east.insforge.app/',
  apiKey: INSFORGE_API_KEY || ''
});

export default adminClient;
