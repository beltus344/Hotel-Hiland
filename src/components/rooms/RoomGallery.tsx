"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { isPublicSupabaseImage } from "@/lib/public-storage-image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageOff,
  X,
} from "lucide-react";

interface RoomGalleryProps {
  images: string[];
  roomNumber: string;
  hotelName: string;
}

export default function RoomGallery({
  images,
  roomNumber,
  hotelName,
}: RoomGalleryProps) {
  const validImages = images.filter(Boolean);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handlePrev = useCallback(() => {
    setSelectedImage((prev) =>
      prev === 0 ? validImages.length - 1 : prev - 1
    );
  }, [validImages.length]);

  const handleNext = useCallback(() => {
    setSelectedImage((prev) =>
      prev === validImages.length - 1 ? 0 : prev + 1
    );
  }, [validImages.length]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (e.key === "ArrowLeft" && validImages.length > 1) handlePrev();
      if (e.key === "ArrowRight" && validImages.length > 1) handleNext();
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, validImages.length, handlePrev, handleNext]);

  if (validImages.length === 0) {
    return (
      <div className="flex h-[350px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-white dark:bg-[#19251E] text-[#68736B] dark:text-[#A6B2A8] shadow-sm sm:h-[480px]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F5EF] dark:bg-[#111A15] text-[#B8955A]">
          <ImageOff size={28} />
        </div>
        <div className="text-center">
          <p className="font-heading text-lg font-semibold text-[#084C2B] dark:text-[#E7EFE9]">
            Photos coming soon
          </p>
          <p className="mt-0.5 font-sans text-xs text-[#68736B] dark:text-[#A6B2A8]">
            {hotelName} • Room #{roomNumber}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3.5">
        {/* Main Image Frame */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#E4E1D8] dark:border-[#34453A] bg-[#1A211C] shadow-md">
          <Image
            src={validImages[selectedImage]}
            unoptimized={isPublicSupabaseImage(validImages[selectedImage])}
            alt={`${hotelName} Room ${roomNumber} - Photo ${selectedImage + 1}`}
            width={1200}
            height={480}
            sizes="(max-width: 640px) 100vw, 1200px"
            onClick={() => setIsLightboxOpen(true)}
            className="h-[350px] w-full cursor-zoom-in object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] sm:h-[480px]"
          />

          {/* Top & Bottom Gradients */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />

          {/* Room Label Badge */}
          <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/45 px-3 py-1 font-sans text-xs font-semibold tracking-wide text-white backdrop-blur-md">
            Room #{roomNumber}
          </span>

          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label="Open full-screen photo"
            title="View full screen"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-all hover:bg-[#B8955A] hover:text-white"
          >
            <Expand size={16} />
          </button>

          {/* Image Counter Badge */}
          {validImages.length > 1 && (
            <span className="absolute bottom-4 right-4 rounded-full border border-white/25 bg-black/55 px-3 py-1 font-sans text-xs font-semibold text-white backdrop-blur-md">
              {selectedImage + 1} / {validImages.length}
            </span>
          )}

          {/* Prev / Next Controls */}
          {validImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/90 dark:bg-[#19251E]/90 text-[#084C2B] dark:text-[#E7EFE9] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#084C2B] hover:text-white"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/90 dark:bg-[#19251E]/90 text-[#084C2B] dark:text-[#E7EFE9] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#084C2B] hover:text-white"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails Strip */}
        {validImages.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {validImages.map((image, index) => {
              const isActive = selectedImage === index;

              return (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View room photo ${index + 1}`}
                  aria-pressed={isActive}
                  className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 sm:h-24 sm:w-28 ${
                    isActive
                      ? "border-[#B8955A] ring-2 ring-[#084C2B]/20"
                      : "border-[#E4E1D8] dark:border-[#34453A] opacity-70 hover:border-[#B8955A]/70 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={image}
                    unoptimized={isPublicSupabaseImage(image)}
                    alt={`Room ${roomNumber} thumbnail ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 96px, 112px"
                    className={`h-full w-full object-cover transition-transform duration-300 ${
                      isActive ? "scale-105" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Room ${roomNumber} photo viewer`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setIsLightboxOpen(false);
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 dark:bg-[#19251E]/10 text-white transition-colors hover:bg-white/25 dark:hover:bg-[#19251E]/25"
          >
            <X size={20} />
          </button>

          {/* Counter */}
          <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/10 dark:bg-[#19251E]/10 px-3.5 py-1.5 font-sans text-xs font-semibold text-white">
            Room #{roomNumber} • {selectedImage + 1} / {validImages.length}
          </div>

          {/* Prev */}
          {validImages.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 dark:bg-[#19251E]/10 text-white transition-colors hover:bg-[#B8955A]"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Large Image */}
          <Image
            src={validImages[selectedImage]}
            unoptimized={isPublicSupabaseImage(validImages[selectedImage])}
            alt={`${hotelName} Room ${roomNumber} full view`}
            width={1200}
            height={800}
            style={{ width: "auto", height: "auto" }}
            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
          />

          {/* Next */}
          {validImages.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 dark:bg-[#19251E]/10 text-white transition-colors hover:bg-[#B8955A]"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
