import TwitterPostHeader from "./TwitterPostHeader";
import { TwitterPostContent } from "./TwitterPostContent";
import TwitterPostMedia from "./TwitterPostMedia";
import { TwitterPostMetadata } from "./TwitterPostMetadata";
import { TwitterPostFooter } from "./TwitterPostFooter";
import { TwitterPostProps, PostDisplayOptions } from "../../types/TwitterPost";

const defaultOptions: PostDisplayOptions = {
  showProfilePhoto: true,
  showFollowButton: true,
  showMetadata: true,
  showViews: true,
  showFooter: true,
};

export default function TwitterPost({ 
  post, 
  options = defaultOptions,
  isRemotion = false // Defaults to false for the browser preview
}: { 
  post: TwitterPostProps, 
  options?: PostDisplayOptions,
  isRemotion?: boolean 
}) {
  return (
    <article className={`w-full h-full max-h-full flex flex-col overflow-y-auto font-chirp hover:bg-[var(--hover-bg)] overflow-hidden pt-0.5 pb-2`}>
      <div className="w-full h-full p-4 flex flex-col min-h-0">
        
        <div className="flex-shrink-0">
          <TwitterPostHeader
            name={post.name}
            username={post.username}
            avatarUrl={post.avatarUrl}
            isVerified={post.isVerified}
            showProfilePhoto={options.showProfilePhoto}
            showFollowButton={options.showFollowButton}
            isRemotion={isRemotion} // <--- ADD THIS LINE
          />
          <TwitterPostContent text={post.content} />
        </div>

        <div className="w-full flex-1 flex flex-col min-h-0 overflow-hidden my-2">
          {/* Pass the flag down */}
          <TwitterPostMedia
            type={post.mediaType}
            url={post.mediaUrl}
            urls={post.mediaUrls}
            poster={post.posterUrl}
            isRemotion={isRemotion}
          />
        </div>

        <div className="flex-shrink-0">
          {options.showMetadata && (
            <TwitterPostMetadata
              timestamp={post.timestamp}
              date={post.date}
              views={post.views}
              showMetadata={options.showMetadata}
              showViews={options.showViews}
              showFooter={options.showFooter}
            />
          )}
          
          {options.showFooter && (
            <TwitterPostFooter
              replies={post.replies}
              retweets={post.retweets}
              likes={post.likes}
              bookmarks={post.bookmarks}
              showFooter={options.showFooter}
            />
          )}
        </div>
      </div>
    </article>
  );
}