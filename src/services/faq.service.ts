import { createClient } from "@/lib/supabase/client";
import type { FAQ, FAQInput } from "@/types/faq";

export async function getFAQs(activeOnly = false): Promise<FAQ[]> {
  const supabase = createClient();
  let query = supabase.from("faqs").select("*");
  if (activeOnly) query = query.eq("is_active", true);
  const { data, error } = await query.order("display_order").order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as FAQ[];
}

export async function createFAQ(input: FAQInput): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("faqs").insert(input);
  if (error) throw new Error(error.message);
}

export async function updateFAQ(id: string, input: FAQInput): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("faqs").update({ ...input, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteFAQ(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
