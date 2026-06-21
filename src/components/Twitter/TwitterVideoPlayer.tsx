import { Video, staticFile } from "remotion";

export const TwitterVideoPlayer = ({ 
  url, 
  poster, 
  isRemotion 
}: { 
  url: string, 
  poster?: string, 
  isRemotion?: boolean 
}) => {

  const className = "w-full h-full min-h-0 object-contain bg-black rounded-2xl border border-twitter-border overflow-hidden";

  if (isRemotion) {
    const cleanPath = url.startsWith("/") ? url.substring(1) : url;
    const isDirectUrl = url.startsWith("blob:") || url.startsWith("http");
    const videoSrc = isDirectUrl ? url : staticFile(cleanPath);

    return (
      <Video
        src={videoSrc}
        className={className}
        style={{ minHeight: 0 }}
      />
    );
  }

  return (
    <video 
      src={url}
      poster={poster}
      controls 
      autoPlay 
      muted      
      loop      
      playsInline 
      className={className}
      style={{ minHeight: 0 }}
    />
  );
};