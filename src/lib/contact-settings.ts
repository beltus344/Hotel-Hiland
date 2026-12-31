import { cache } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_CONTACT_SETTINGS,
  type ContactSettings,
} from "@/types/contact-settings";

export const getContactSettings = cache(async (): Promise<ContactSettings> => {
  try {
    await io();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hotel_contact_settings")
      .select("hotel_name, address, landline, mobile, email, whatsapp")
      .eq("id", "hotel")
      .maybeSingle();

    if (error || !data) return DEFAULT_CONTACT_SETTINGS;

    return {
      hotel_name: data.hotel_name || DEFAULT_CONTACT_SETTINGS.hotel_name,
      address: data.address || DEFAULT_CONTACT_SETTINGS.address,
      landline: data.landline || DEFAULT_CONTACT_SETTINGS.landline,
      mobile: data.mobile || DEFAULT_CONTACT_SETTINGS.mobile,
      email: data.email || DEFAULT_CONTACT_SETTINGS.email,
      whatsapp: data.whatsapp || DEFAULT_CONTACT_SETTINGS.whatsapp,
    };
  } catch {
    return DEFAULT_CONTACT_SETTINGS;
  }
});
