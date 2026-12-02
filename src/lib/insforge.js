import { createClient } from '@insforge/sdk';

export const insforge = createClient({
  baseUrl: import.meta.env.VITE_INSFORGE_URL || 'https://e4z4irv9.us-east.insforge.app',
  anonKey: import.meta.env.VITE_INSFORGE_ANON_KEY || 'anon_3ac229048694bcec637f7bcf94d0a18cfaf5f8dacc0d2e2f11d774696d6fb75f'
});

export default insforge;
