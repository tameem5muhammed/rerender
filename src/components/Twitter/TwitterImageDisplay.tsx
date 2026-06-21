import Image from "next/image";
import { Img, staticFile } from "remotion";

export const TwitterImageDisplay = ({ 
  urls, 
  isRemotion 
}: { 
  urls?: string[], 
  isRemotion?: boolean 
}) => {
  if (!urls || urls.length === 0) return null;

  const count = urls.length;

  const renderImage = (src: string, alt: string, classes: string) => {
    if (isRemotion) {
      const cleanPath = src.startsWith("/") ? src.substring(1) : src;
      const isDirectUrl = src.startsWith("blob:") || src.startsWith("http");
      const finalSrc = isDirectUrl ? src : staticFile(cleanPath);
      return <Img src={finalSrc} alt={alt} className={`w-full h-full ${classes}`} />;
    }
    return <Image src={src} alt={alt} fill className={classes} sizes="(max-width: 768px) 100vw, 576px" />;
  };

  // 1. SINGLE IMAGE: Rounded corners using object-contain.
  // The container forces the mask, the image is contained inside.
  if (count === 1) {
    return (
      // Remove rounded-2xl from here since parent handles it, 
      // ensuring 100% fill of the masked container.
      <div className="relative w-full h-full bg-transparent">
        {renderImage(urls[0], "Post media", "object-contain w-full h-full")}
      </div>
    );
  }

  // 2. MULTIPLE IMAGES: Grid with black background and border.
  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-1 w-full h-full bg-black rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full">{renderImage(urls[0], "Media 1", "object-cover")}</div>
        <div className="relative w-full h-full">{renderImage(urls[1], "Media 2", "object-cover")}</div>
      </div>
    );
  }

  if (count === 3) {
    return (
      <div className="grid grid-cols-2 gap-1 w-full h-full bg-black rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full">{renderImage(urls[0], "Media 1", "object-cover")}</div>
        <div className="grid grid-rows-2 gap-1 h-full w-full">
          <div className="relative w-full h-full">{renderImage(urls[1], "Media 2", "object-cover")}</div>
          <div className="relative w-full h-full">{renderImage(urls[2], "Media 3", "object-cover")}</div>
        </div>
      </div>
    );
  }

  if (count >= 4) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full bg-black rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full">{renderImage(urls[0], "Media 1", "object-cover")}</div>
        <div className="relative w-full h-full">{renderImage(urls[1], "Media 2", "object-cover")}</div>
        <div className="relative w-full h-full">{renderImage(urls[2], "Media 3", "object-cover")}</div>
        <div className="relative w-full h-full">{renderImage(urls[3], "Media 4", "object-cover")}</div>
      </div>
    );
  }

  return null;
};