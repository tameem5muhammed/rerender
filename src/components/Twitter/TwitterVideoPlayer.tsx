export const TwitterVideoPlayer = ({ url, poster }: { url: string, poster?: string }) => (
  <video 
    src={url}
    poster={poster}
    controls 
    autoPlay 
    muted      
    loop      
    playsInline 
    className="w-full h-full min-h-0 object-contain bg-black rounded-2xl border border-twitter-border overflow-hidden"
    style={{ minHeight: 0 }}
  />
);