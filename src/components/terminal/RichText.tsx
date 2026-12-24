import React from 'react';

interface RichTextProps {
  text: string;
  boldClassName?: string;
}

/** Renders the **bold** and [label](link) markup allowed in content/site.yaml. */
export const RichText: React.FC<RichTextProps> = ({ text, boldClassName = 'text-white font-bold' }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <span key={i} className={boldClassName}><RichText text={part.slice(2, -2)} /></span>;
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) return <a key={i} href={link[2]} {...externalLinkProps(link[2])} className="text-link">{link[1]}</a>;
      return part;
    })}
  </>
);

export const externalLinkProps = (url: string) =>
  url.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {};
