const TOKEN = /(https?:\/\/[^\s]+|www\.[^\s]+|[@#][\w]+)/g;

export function TwitterPostContent({ text, compact = false }: { text: string; compact?: boolean }) {
  if (!text.trim()) return null;

  const parts = text.split(TOKEN);

  return (
    <p
      className={
        compact
          ? "whitespace-pre-wrap break-words text-[15px] leading-5 text-twitter-text"
          : "mt-3 whitespace-pre-wrap break-words text-[17px] leading-6 text-twitter-text"
      }
    >
      {parts.map((part, index) =>
        part.startsWith("@") || part.startsWith("#") || part.startsWith("http") || part.startsWith("www.") ? (
          <span key={index} className="text-[#1d9bf0]">
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </p>
  );
}
