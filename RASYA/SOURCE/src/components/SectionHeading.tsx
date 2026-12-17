import type { ReactNode } from 'react';
import Reveal from './Reveal';

interface Props {
  eyebrow: string;
  title: ReactNode;
  light?: boolean;
  right?: ReactNode;
}

export default function SectionHeading({ eyebrow, title, light, right }: Props) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <Reveal>
        <p className={`eyebrow ${light ? '!text-paper/50' : ''}`}>{eyebrow}</p>
        <h2 className={`display t-h2 mt-4 ${light ? 'text-paper' : ''}`}>{title}</h2>
      </Reveal>
      {right && <Reveal delay={0.1}>{right}</Reveal>}
    </div>
  );
}
