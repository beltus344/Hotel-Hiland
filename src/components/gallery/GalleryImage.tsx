import Image from "next/image";
import { isPublicSupabaseImage } from "@/lib/public-storage-image";

interface GalleryImageProps {
  src: string;
  alt: string;
  className: string;
  width: number;
  height: number;
  sizes?: string;
  loading?: "eager" | "lazy";
  preload?: boolean;
  fill?: boolean;
  quality?: number;
}

export default function GalleryImage({
  src,
  alt,
  className,
  width,
  height,
  sizes,
  loading,
  preload,
  fill,
  quality,
}: GalleryImageProps) {
  const isPublicStorageImage = isPublicSupabaseImage(src);

  return (
    <Image
      src={src}
      alt={alt}
      {...(!fill ? { width, height } : {})}
      sizes={sizes}
      loading={
        isPublicStorageImage
          ? loading ?? (preload ? "eager" : "lazy")
          : loading
      }
      fetchPriority={isPublicStorageImage && preload ? "high" : undefined}
      preload={isPublicStorageImage ? undefined : preload}
      unoptimized={isPublicStorageImage}
      fill={fill}
      quality={quality}
      className={
        isPublicStorageImage && fill
          ? `absolute inset-0 h-full w-full ${className}`
          : className
      }
    />
  );
}
