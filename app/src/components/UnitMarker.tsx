import type { Unit } from '../types';
import UnitTypeIcon from './UnitTypeIcon';

interface Props {
  unit: Unit;
  widthIn: number;
  depthIn: number;
  selected?: boolean;
  showLabel?: boolean;
}

// Static visual for a unit token: base fill, facing arrow, and troop icon,
// drawn in the unit's local (centered-on-origin, unrotated) coordinate space.
// Shared by the interactive builder (UnitToken) and the read-only map export,
// so both stay visually in sync. The caller is responsible for positioning
// and rotating it (`translate(x y) rotate(facing)`); interactive drag/rotate
// handles live in UnitToken.
export default function UnitMarker({ unit, widthIn, depthIn, selected = false, showLabel = false }: Props) {
  return (
    <>
      <UnitFill unit={unit} widthIn={widthIn} depthIn={depthIn} selected={selected} />
      <line x1={0} y1={0} x2={0} y2={-depthIn / 2} stroke="#ffffff" strokeWidth={0.08} />
      <polygon
        points={`0,${-depthIn / 2 - 0.4} -0.3,${-depthIn / 2 + 0.2} 0.3,${-depthIn / 2 + 0.2}`}
        fill="#ffffff"
      />
      <g transform={`rotate(${-unit.facing})`} style={{ pointerEvents: 'none' }}>
        <UnitTypeIcon icon={unit.icon} size={Math.min(widthIn, depthIn) * 0.6} />
      </g>
      {showLabel && (
        <text
          x={0}
          y={depthIn / 2 + 0.9}
          transform={`rotate(${-unit.facing})`}
          textAnchor="middle"
          dominantBaseline="hanging"
          fontSize={0.7}
          fill="#ffffff"
          style={{ paintOrder: 'stroke', stroke: '#000', strokeWidth: 0.1, pointerEvents: 'none' }}
        >
          {unit.name}
        </text>
      )}
    </>
  );
}

export function UnitFill({
  unit,
  widthIn,
  depthIn,
  selected,
}: {
  unit: Unit;
  widthIn: number;
  depthIn: number;
  selected: boolean;
}) {
  const w = widthIn;
  const h = depthIn;
  const stroke = selected ? '#ffffff' : '#222222';
  const strokeWidth = selected ? 0.12 : 0.05;
  const fillOpacity = 0.55;

  let minorShape: React.ReactNode = null;
  switch (unit.colorScheme) {
    case 'vertical':
      minorShape = <rect x={0} y={-h / 2} width={w / 2} height={h} fill={unit.colorMinor} fillOpacity={fillOpacity} />;
      break;
    case 'horizontal':
      minorShape = <rect x={-w / 2} y={0} width={w} height={h / 2} fill={unit.colorMinor} fillOpacity={fillOpacity} />;
      break;
    case 'diagonal':
      minorShape = (
        <polygon
          points={`${w / 2},${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}`}
          fill={unit.colorMinor}
          fillOpacity={fillOpacity}
        />
      );
      break;
  }

  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={unit.colorMajor} fillOpacity={fillOpacity} />
      {minorShape}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
}
