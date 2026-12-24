import React from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';
import type { Comfort } from '../../comfort';
import { CONTENT } from '../../data';

const { comfort: text } = CONTENT.site;

interface ComfortSwitchesProps {
  comfort: Comfort;
  onChange: (comfort: Comfort) => void;
}

/** Three small boxes in the top bar: text size, motion, and light or dark. */
export const ComfortSwitches: React.FC<ComfortSwitchesProps> = ({ comfort, onChange }) => {
  const next = (level: number) => (level + 1) % 3;
  const MotionIcon = comfort.motion ? Pause : Play;
  const ThemeIcon = comfort.light ? Moon : Sun;
  const switches = [
    {
      label: `${text.textSize}: ${text.textSizes[comfort.text]}`,
      change: { text: next(comfort.text) },
      face: <span style={{ fontSize: `${0.875 + comfort.text * 0.2}rem` }}>Aa</span>,
    },
    {
      label: `${text.motion}: ${comfort.motion ? text.motionOn : text.motionOff}`,
      change: { motion: !comfort.motion },
      face: <MotionIcon className="w-5 h-5" />,
    },
    {
      label: `${text.colors}: ${comfort.light ? text.colorsLight : text.colorsDark}`,
      change: { light: !comfort.light },
      face: <ThemeIcon className="w-5 h-5" />,
    },
  ];

  return (
    <div className="flex shrink-0">
      {switches.map(({ label, change, face }) => (
        <button
          key={Object.keys(change)[0]}
          data-switch={Object.keys(change)[0]}
          type="button"
          title={label}
          aria-label={label}
          onClick={() => onChange({ ...comfort, ...change })}
          className="comfort-switch w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center leading-none normal-case cursor-pointer"
        >
          {face}
        </button>
      ))}
    </div>
  );
};
