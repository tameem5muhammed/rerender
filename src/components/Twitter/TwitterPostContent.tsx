import React from 'react';

export const TwitterPostContent = ({ text }: { text: string }) => {
  const hasText = text && text.trim() !== "";

  if (!hasText) return <div className="mb-2" />;

  const formatText = (content: string) => {
    return content.split(' ').map((word, index) => {
      if (word.startsWith('#') || word.startsWith('@')) {
        return <span key={index} className="text-[#1D9BF0] hover:underline cursor-pointer">{word} </span>;
      }
      return <span key={index}>{word} </span>;
    });
  };

  // 2. The function 'formatText' is now used inside this return block
  return (
    <div className="text-twitter-text text-[15px] leading-5 whitespace-pre-wrap mb-3 mt-1">
      {formatText(text)}
    </div>
  );
};