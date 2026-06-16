export default function AspectRatioFrame({ 
  ratio, 
  children 
}: { 
  ratio: string, 
  children: React.ReactNode 
}) {
  const ratioMap: Record<string, string> = {
    "1:1": "aspect-square",
    "9:16": "aspect-[9/16]",
    "4:5": "aspect-[4/5]",
    "3:4": "aspect-[3/4]",
  };

  return (
    <div className={`w-full max-w-xl ${ratioMap[ratio] || "aspect-square"} bg-twitter-bg relative overflow-hidden flex items-center justify-center`}>
      <div className="absolute inset-0 flex items-center justify-center w-full h-full">
        {children}
      </div>
    </div>
  );
}