export function isPublicSupabaseImage(src: string): boolean {
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/hotel-hiland/")
    );
  } catch {
    return false;
  }
}
