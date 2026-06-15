import { TwitterPostProps } from "@/types/TwitterPost";

type MetadataProps = Pick<TwitterPostProps, "timestamp" | "date" | "views"> & {
  showMetadata: boolean;
  showViews: boolean;
  showFooter: boolean;
};

export const TwitterPostMetadata = ({ 
  timestamp, 
  date, 
  views,
  showMetadata,
  showViews,
  showFooter 
}: MetadataProps) => {
  if (!showMetadata) return null;

  return (
    // Changed to 'flex-wrap' and replaced 'space-x' with 'gap-x' and 'gap-y' 
    // so items wrap gracefully to the next line if the card gets too narrow.
    <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px] text-twitter-muted py-3 mt-1 
      ${showFooter ? 'border-b border-twitter-border' : ''}`}
    >
      {/* Added 'whitespace-nowrap' to prevent individual items from splitting across lines */}
      {timestamp && <span className="whitespace-nowrap">{timestamp}</span>}
      {timestamp && date && <span>·</span>}
      {date && <span className="whitespace-nowrap">{date}</span>}
      
      {showViews && views && (
        <>
           {(timestamp || date) && <span>·</span>}
           {/* Added 'whitespace-nowrap' so the number and the word "Views" stay glued together */}
           <span className="text-twitter-text font-bold whitespace-nowrap">
             {views} <span className="text-twitter-muted font-normal">Views</span>
           </span>
        </>
      )}
    </div>
  );
};