const TOKEN = /([@#][\w]+)/g;

export function TwitterPostContent({ text }: { text: string }) {
  if (!text.trim()) return null;

  const parts = text.split(TOKEN);

  return (
    <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-5 text-twitter-text">
      {parts.map((part, index) =>
        part.startsWith("@") || part.startsWith("#") ? (
          <span key={index} className="text-[#1D9BF0]">
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </p>
  );
}
