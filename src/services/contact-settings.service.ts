import { createClient } from "@/lib/supabase/client";
import type { ContactSettings } from "@/types/contact-settings";

const supabase = createClient();

export async function getContactSettingsForAdmin(): Promise<ContactSettings> {
  const { data, error } = await supabase
    .from("hotel_contact_settings")
    .select("hotel_name, address, landline, mobile, email, whatsapp")
    .eq("id", "hotel")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateContactSettings(
  values: Partial<ContactSettings>
): Promise<ContactSettings> {
  const updates = Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, value?.trim()])
  );
  const { data, error } = await supabase
    .from("hotel_contact_settings")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "hotel")
    .select("hotel_name, address, landline, mobile, email, whatsapp")
    .single();

  if (error) throw new Error(error.message);
  return data;
}
