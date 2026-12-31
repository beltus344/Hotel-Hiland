"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { isPublicSupabaseImage } from "@/lib/public-storage-image";

interface AboutForm {
  title: string;
  description: string;
  secondDescription: string;
  highlight1: string;
  highlight2: string;
  highlight3: string;
  image: string;
}

export default function AboutEditor() {
  const [form, setForm] = useState<AboutForm>({
    title: "A Welcoming Stay, A Memorable Experience",
    description: "",
    secondDescription: "",
    highlight1: "24/7 Front Desk",
    highlight2: "Beside Hotel VIVANTA,Kolkata",
    highlight3: "Clean & Cozy Rooms",
    image: "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadAboutContent() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("home_page_content")
          .select("content")
          .eq("id", "home")
          .single();

        if (error) throw error;

        const about = data?.content?.about;

        if (about) {
          setForm((prev) => ({
            ...prev,
            ...about,
          }));
        }
      } catch (error) {
        console.error("About loading error:", error);
        alert("Unable to load About content.");
      } finally {
        setLoading(false);
      }
    }

    loadAboutContent();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function saveAboutContent() {
    try {
      setSaving(true);

      const supabase = createClient();
      let aboutImageUrl = form.image;

      // Agar nayi image select ki hai to save ke saath hi upload kar do
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop()?.toLowerCase();

        if (!fileExt || !["png", "jpg", "jpeg", "webp"].includes(fileExt)) {
          alert("Please select a valid image (PNG, JPG, JPEG, WEBP).");
          return;
        }

        const filePath = `home/about-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("hotel-hiland")
          .upload(filePath, imageFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("hotel-hiland")
          .getPublicUrl(filePath);

        aboutImageUrl = urlData.publicUrl;
      }

      const { data, error: fetchError } = await supabase
        .from("home_page_content")
        .select("content")
        .eq("id", "home")
        .single();

      if (fetchError) throw fetchError;

      const updatedAbout = {
        ...form,
        image: aboutImageUrl,
      };

      const updatedContent = {
        ...(data.content || {}),
        about: updatedAbout,
      };

      const { error } = await supabase
        .from("home_page_content")
        .update({
          content: updatedContent,
          updated_at: new Date().toISOString(),
          is_published: true,
        })
        .eq("id", "home");

      if (error) throw error;

      setForm(updatedAbout);
      setImageFile(null);

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview("");
      }

      alert("About content saved successfully!");
    } catch (error) {
      console.error("About save error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Unable to save About content."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] p-6">
      <div>
        <h2 className="font-heading text-2xl font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
          About Section
        </h2>
        <p className="mt-0.5 text-sm text-[#68736B] dark:text-[#A6B2A8]">
          Manage your homepage About content.
        </p>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-[#68736B] dark:text-[#A6B2A8]">
          Loading About content...
        </p>
      ) : (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
              About Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E]"
              placeholder="A Welcoming Stay, A Memorable Experience"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
              First Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E]"
              placeholder="Enter first description"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
              Second Description
            </label>
            <textarea
              name="secondDescription"
              value={form.secondDescription}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E]"
              placeholder="Enter second description"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {(["highlight1", "highlight2", "highlight3"] as const).map(
              (field, index) => (
                <div key={field}>
                  <label className="mb-1.5 block text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
                    Highlight {index + 1}
                  </label>
                  <input
                    name={field}
                    value={form[field]}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5 text-sm text-[#202923] dark:text-[#F1F0E8] outline-none focus:border-[#B8955A] focus:bg-white dark:focus:bg-[#19251E]"
                    placeholder="Enter highlight"
                  />
                </div>
              )
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#202923] dark:text-[#F1F0E8]">
              About Image
            </label>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                if (file.size > 5 * 1024 * 1024) {
                  alert("Image size must be less than 5 MB");
                  e.target.value = "";
                  return;
                }

                if (imagePreview) {
                  URL.revokeObjectURL(imagePreview);
                }

                setImageFile(file);
                setImagePreview(URL.createObjectURL(file));
              }}
              className="w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] bg-[#F7F5EF] dark:bg-[#111A15] px-3.5 py-2.5 text-sm text-[#68736B] dark:text-[#A6B2A8] file:mr-3 file:rounded-md file:border-0 file:bg-[#0B6E3D] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />

            {(imagePreview || form.image) && (
              <Image
                src={imagePreview || form.image}
                alt="About preview"
                width={640}
                height={160}
                unoptimized={Boolean(imagePreview) || isPublicSupabaseImage(form.image)}
                className="mt-3 h-40 w-full rounded-lg border border-[#E4E1D8] dark:border-[#34453A] object-cover"
              />
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={saveAboutContent}
              disabled={saving}
              className="rounded-lg bg-[#0B6E3D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#084C2B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
