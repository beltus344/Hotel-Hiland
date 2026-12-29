export interface ContactSettings {
  hotel_name: string;
  address: string;
  landline: string;
  mobile: string;
  email: string;
  whatsapp: string;
}

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  hotel_name: "Hotel Hiland",
  address:
    "1784, Rajdanga Main Road, Beside Hotel VIVANTA,Kolkata, Kolkata - 700107, West Bengal, India.",
  landline: "033-2441-8292",
  mobile: "9903242407",
  email: "resv.hotelhiland@yahoo.in",
  whatsapp: "+91 9903242407",
};

export function toPhoneHref(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("91")) return `tel:+${digits}`;
  if (digits.startsWith("0")) return `tel:+91${digits.slice(1)}`;
  return `tel:+91${digits}`;
}

export function toWhatsAppHref(value: string, message?: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `91${digits.slice(1)}`;
  else if (!digits.startsWith("91")) digits = `91${digits}`;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
