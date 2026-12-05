import React from 'react';
import { ArrowSkinId, ArrowTone, Direction } from '../types/game';

interface ArrowSvgProps {
  dir: Direction;
  length: 1 | 2 | 3;
  tone: ArrowTone;
  skin: ArrowSkinId;
  darkMode: boolean;
  state?: 'normal' | 'blocked' | 'hinted' | 'blockerFlash';
}

function getStrokePalette(
  tone: ArrowTone,
  darkMode: boolean,
  state: ArrowSvgProps['state']
): { stroke: string; halo: string; shadow: string } {
  if (state === 'blocked') {
    return {
      stroke: darkMode ? '#F87171' : '#EF4444',
      halo: 'rgba(239, 68, 68, 0.22)',
      shadow: 'rgba(185, 28, 28, 0.25)',
    };
  }
  if (state === 'blockerFlash') {
    return {
      stroke: darkMode ? '#FBBF24' : '#D97706',
      halo: 'rgba(245, 158, 11, 0.24)',
      shadow: 'rgba(180, 83, 9, 0.22)',
    };
  }
  if (state === 'hinted') {
    return {
      stroke: darkMode ? '#22D3EE' : '#06B6D4',
      halo: 'rgba(6, 182, 212, 0.28)',
      shadow: 'rgba(8, 145, 178, 0.28)',
    };
  }

  if (darkMode) {
    switch (tone) {
      case 'navy':
        return {
          stroke: '#E2E8F0',
          halo: 'rgba(226, 232, 240, 0.12)',
          shadow: 'rgba(0, 0, 0, 0.45)',
        };
      case 'sky':
        return {
          stroke: '#38BDF8',
          halo: 'rgba(56, 189, 248, 0.16)',
          shadow: 'rgba(0, 0, 0, 0.45)',
        };
      case 'cyan':
        return {
          stroke: '#22D3EE',
          halo: 'rgba(34, 211, 238, 0.16)',
          shadow: 'rgba(0, 0, 0, 0.45)',
        };
    }
  }

  switch (tone) {
    case 'navy':
      return {
        stroke: '#0F2547',
        halo: 'rgba(15, 37, 71, 0.1)',
        shadow: 'rgba(15, 37, 71, 0.18)',
      };
    case 'sky':
      return {
        stroke: '#0284C7',
        halo: 'rgba(2, 132, 199, 0.12)',
        shadow: 'rgba(2, 132, 199, 0.18)',
      };
    case 'cyan':
      return {
        stroke: '#0891B2',
        halo: 'rgba(8, 145, 178, 0.12)',
        shadow: 'rgba(8, 145, 178, 0.18)',
      };
  }
}

export const ArrowSvg: React.FC<ArrowSvgProps> = ({
  dir,
  length,
  tone,
  skin,
  darkMode,
  state = 'normal',
}) => {
  const isHoriz = dir === 'L' || dir === 'R';
  const w = isHoriz ? length * 100 : 100;
  const h = isHoriz ? 100 : length * 100;
  const palette = getStrokePalette(tone, darkMode, state);

  // Draw normalized arrow pointing RIGHT along x-axis in local coordinates centered at (w/2, h/2)
  const rotDeg =
    dir === 'R' ? 0 : dir === 'D' ? 90 : dir === 'L' ? 180 : 270;

  const span = length * 100;
  const cx = w / 2;
  const cy = h / 2;

  // Consistent world-space stroke geometry across 1, 2, and 3 cell lengths
  const tailX = length === 1 ? -28 : -span / 2 + 34;
  const tipX = length === 1 ? 30 : span / 2 - 20;
  const headWidth = 21;
  const headDepth = 23;
  const strokeW = skin === 'compass' ? 11.5 : skin === 'chevron' ? 12.5 : skin === 'pebble' ? 14 : 13;

  const renderPathGeometry = (strokeColor: string, extraWidth = 0) => {
    const sw = strokeW + extraWidth;

    if (skin === 'chevron') {
      return (
        <g>
          {/* Tail chevron accent */}
          <path
            d={`M ${tailX - 5} -12 L ${tailX + 7} 0 L ${tailX - 5} 12`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={sw * 0.72}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.55}
          />
          {/* Continuous shaft */}
          <line
            x1={tailX + 8}
            y1={0}
            x2={tipX - 3}
            y2={0}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          {/* Open geometric arrowhead */}
          <path
            d={`M ${tipX - headDepth} ${-headWidth} L ${tipX} 0 L ${tipX - headDepth} ${headWidth}`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (skin === 'pebble') {
      return (
        <g>
          {/* Hollow terminal ring node */}
          <circle
            cx={tailX + 4}
            cy={0}
            r={9.5}
            fill="none"
            stroke={strokeColor}
            strokeWidth={sw * 0.68}
          />
          {/* Shaft connecting node to head */}
          <line
            x1={tailX + 14}
            y1={0}
            x2={tipX - 16}
            y2={0}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          {/* Rounded solid arrowhead */}
          <path
            d={`M ${tipX - 24} -17 L ${tipX + 2} 0 L ${tipX - 24} 17 Z`}
            fill={strokeColor}
            stroke={strokeColor}
            strokeWidth={6 + extraWidth * 0.5}
            strokeLinejoin="round"
          />
        </g>
      );
    }

    if (skin === 'compass') {
      return (
        <g>
          {/* Feathered tail fin */}
          <path
            d={`M ${tailX - 4} -11 L ${tailX + 6} 0 L ${tailX - 4} 11`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={sw * 0.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1={tailX + 4}
            y1={0}
            x2={tipX - 12}
            y2={0}
            stroke={strokeColor}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          {/* Precision spearhead */}
          <polygon
            points={`${tipX + 3},0 ${tipX - 26},-18 ${tipX - 18},0 ${tipX - 26},18`}
            fill={strokeColor}
            stroke={strokeColor}
            strokeWidth={3 + extraWidth * 0.4}
            strokeLinejoin="round"
          />
        </g>
      );
    }

    // Default 'classic': clean connected vector path with rounded tail node & crisp open arrowhead
    return (
      <g>
        <circle cx={tailX} cy={0} r={8.5 + extraWidth * 0.35} fill={strokeColor} />
        <line
          x1={tailX}
          y1={0}
          x2={tipX - 2}
          y2={0}
          stroke={strokeColor}
          strokeWidth={sw}
          strokeLinecap="round"
        />
        <path
          d={`M ${tipX - headDepth} ${-headWidth} L ${tipX} 0 L ${tipX - headDepth} ${headWidth}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-full select-none overflow-visible"
      aria-hidden="true"
    >
      {/* Subtle drop shadow shifted downward in screen space */}
      <g transform={`translate(${cx}, ${cy + 4}) rotate(${rotDeg})`} opacity={0.9}>
        {renderPathGeometry(palette.shadow, 2)}
      </g>

      {/* Optional focus/hint halo */}
      {(state === 'hinted' || state === 'blocked' || state === 'blockerFlash') && (
        <g transform={`translate(${cx}, ${cy}) rotate(${rotDeg})`}>
          {renderPathGeometry(palette.halo, 12)}
        </g>
      )}

      {/* Primary vector path */}
      <g transform={`translate(${cx}, ${cy}) rotate(${rotDeg})`}>
        {renderPathGeometry(palette.stroke, 0)}
      </g>
    </svg>
  );
};
