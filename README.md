# Wafdila — WhatsApp Cloud API

A small mobile-first WhatsApp inbox built with React, Vite, TypeScript, PWA and Supabase.

## MVP
- Contact list backed by public.trx_whatsapp_contacts
- Conversation history backed by public.trx_whatsapp_messages
- Realtime refresh for contact and message changes
- Text message sending through the existing trx_whatsapp_send_message Edge Function
- Installable PWA

## Local setup
1. Use Node.js 22 or later.
2. Run npm install.
3. Copy .env.example to .env.local.
4. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.
5. Run npm run dev.

## Verification
- npm run typecheck
- npm run build

## Backend contract
The frontend reads the existing trx_whatsapp_contacts and trx_whatsapp_messages tables and subscribes to their Postgres Changes events. Outbound text messages invoke trx_whatsapp_send_message with a JSON body containing to and text.

Never put a Meta access token or Supabase service-role key in a VITE_ environment variable.

## Security note
The current Supabase project has anonymous SELECT grants and public-read RLS policies for these inbox tables, and the existing send Edge Function has JWT verification disabled. This implementation preserves that existing backend configuration and does not modify production policies or secrets. Add staff authentication and enforce authorization in the Edge Function and database policies before exposing the app publicly.

## Deployment
No production deployment is configured by this branch. Review and CI verification come first.
