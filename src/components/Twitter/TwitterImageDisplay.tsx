import Image from "next/image";

export const TwitterImageDisplay = ({ urls }: { urls?: string[] }) => {
  if (!urls || urls.length === 0) return null;

  const count = urls.length;

  if (count === 1) {
    return (
      <div className="relative w-full h-full bg-black rounded-2xl border border-twitter-border overflow-hidden">
        <Image src={urls[0]} alt="Post media" fill className="object-contain" />
      </div>
    );
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-1 w-full h-full rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full"><Image src={urls[0]} alt="Media 1" fill className="object-cover" /></div>
        <div className="relative w-full h-full"><Image src={urls[1]} alt="Media 2" fill className="object-cover" /></div>
      </div>
    );
  }

  if (count === 3) {
    return (
      <div className="grid grid-cols-2 gap-1 w-full h-full rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full"><Image src={urls[0]} alt="Media 1" fill className="object-cover" /></div>
        <div className="grid grid-rows-2 gap-1 h-full w-full">
          <div className="relative w-full h-full"><Image src={urls[1]} alt="Media 2" fill className="object-cover" /></div>
          <div className="relative w-full h-full"><Image src={urls[2]} alt="Media 3" fill className="object-cover" /></div>
        </div>
      </div>
    );
  }

  if (count >= 4) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full rounded-2xl border border-twitter-border overflow-hidden">
        <div className="relative w-full h-full"><Image src={urls[0]} alt="Media 1" fill className="object-cover" /></div>
        <div className="relative w-full h-full"><Image src={urls[1]} alt="Media 2" fill className="object-cover" /></div>
        <div className="relative w-full h-full"><Image src={urls[2]} alt="Media 3" fill className="object-cover" /></div>
        <div className="relative w-full h-full"><Image src={urls[3]} alt="Media 4" fill className="object-cover" /></div>
      </div>
    );
  }

  return null;
};