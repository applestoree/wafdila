export interface Contact {
  id: string;
  wa_id: string;
  profile_name: string | null;
  phone_number: string | null;
  last_seen_at: string | null;
  updated_at: string;
}
export interface WhatsAppMessage {
  id: string;
  contact_id: string | null;
  meta_message_id: string | null;
  from_number: string | null;
  to_number: string | null;
  direction: "inbound" | "outbound";
  message_type: string | null;
  text_body: string | null;
  status: "received" | "pending" | "accepted" | "sent" | "delivered" | "read" | "failed" | "unknown";
  message_timestamp: string | null;
  created_at: string;
}
