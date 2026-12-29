import { connection } from "next/server";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingContact from "@/components/layout/FloatingContact";
import { getContactSettings } from "@/lib/contact-settings";

export default async function PublicChrome({
  part,
}: {
  part: "header" | "footer";
}) {
  await connection();

  const contactSettings = await getContactSettings();

  if (part === "header") {
    return <Header contactSettings={contactSettings} />;
  }

  return (
    <>
      <Footer contactSettings={contactSettings} />
      <FloatingContact contactSettings={contactSettings} />
    </>
  );
}