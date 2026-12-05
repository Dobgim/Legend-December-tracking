import type { ReactNode } from 'react';
import { Reveal } from './motion';

export function SectionHeading({
  eyebrow,
  title,
  text,
  dark = false,
  align = 'center',
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  dark?: boolean;
  align?: 'center' | 'left';
}) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <span className="eyebrow">
        <span className="h-px w-8 bg-signal-500" />
        {eyebrow}
      </span>
      <h2 className={`mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl ${dark ? 'text-white' : 'text-ink-900'}`}>
        {title}
      </h2>
      {text && <p className={`mt-4 text-base sm:text-lg ${dark ? 'text-ink-300' : 'text-ink-500'}`}>{text}</p>}
    </Reveal>
  );
}
