import { useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type { Contact, WhatsAppMessage } from "../types/whatsapp";

export function useInbox() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setError("Add the Supabase URL and publishable key to your environment.");
      setLoading(false);
      return;
    }
    const [contactResult, messageResult] = await Promise.all([
      supabase.from("trx_whatsapp_contacts").select("id,wa_id,profile_name,phone_number,last_seen_at,updated_at").order("updated_at", { ascending: false }).limit(200),
      supabase.from("trx_whatsapp_messages").select("id,contact_id,meta_message_id,from_number,to_number,direction,message_type,text_body,status,message_timestamp,created_at").order("created_at", { ascending: false }).limit(1000)
    ]);
    const failure = contactResult.error || messageResult.error;
    if (failure) {
      setError(failure.message);
      setLoading(false);
      return;
    }
    setContacts(contactResult.data || []);
    setMessages(messageResult.data || []);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void refresh();
    const channel = supabase.channel("wafdila-inbox")
      .on("postgres_changes", { event: "*", schema: "public", table: "trx_whatsapp_contacts" }, () => void refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "trx_whatsapp_messages" }, () => void refresh())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [refresh]);

  return { contacts, messages, loading, error, refresh };
}
