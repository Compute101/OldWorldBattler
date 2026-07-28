import { useMemo } from 'react';
import type { Terrain } from '../types';
import { forestClumps, shadeHex } from '../units';

interface Props {
  terrain: Terrain;
  selected?: boolean;
  showLabel?: boolean;
}

// Static visual for a terrain piece, drawn in the terrain's local (centered-on-origin,
// unrotated) coordinate space. Shared by the interactive builder (TerrainToken) and the
// read-only map export. The caller positions and rotates it via `translate(x y) rotate(rotation)`.
export default function TerrainShape({ terrain, selected = false, showLabel = true }: Props) {
  const rx = terrain.widthIn / 2;
  const ry = (terrain.depthIn || terrain.widthIn) / 2;
  const clumps = useMemo(() => forestClumps(terrain.id), [terrain.id]);
  const rubble = useMemo(() => forestClumps(`${terrain.id}-rubble`), [terrain.id]);

  // Fixed triangular layout for the 3 pillars - one pointing toward the top of
  // the local coordinate space, two below - with a stone shade per pillar so
  // they read as distinct blocks rather than a single mass.
  const pillarAngles = [-90, 30, 150];
  const pillarShades = [-0.1, 0.2, -0.32];

  const shapeEl =
    terrain.shape === 'circle' ? (
      <circle
        cx={0}
        cy={0}
        r={terrain.widthIn / 2}
        fill={terrain.color}
        stroke={selected ? '#ffffff' : '#000000'}
        strokeWidth={selected ? 0.15 : 0.08}
      />
    ) : terrain.shape === 'pillars' ? (
      <g>
        <circle
          cx={0}
          cy={0}
          r={rx}
          fill="none"
          stroke={selected ? '#ffffff' : '#000000'}
          strokeWidth={selected ? 0.15 : 0.08}
          strokeDasharray="0.2 0.2"
        />
        {pillarAngles.map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const dist = rx * 0.5;
          const pillarR = rx * 0.24;
          return (
            <circle
              key={i}
              cx={Math.cos(rad) * dist}
              cy={Math.sin(rad) * dist}
              r={pillarR}
              fill={shadeHex(terrain.color, pillarShades[i])}
              stroke="#2a2a2a"
              strokeOpacity={0.5}
              strokeWidth={0.04}
            />
          );
        })}
      </g>
    ) : terrain.shape === 'dwarfMine' ? (
      <g>
        {/* excavated spoil mound, terraced toward the shaft */}
        <circle
          cx={0}
          cy={0}
          r={rx}
          fill={terrain.color}
          stroke={selected ? '#ffffff' : '#000000'}
          strokeWidth={selected ? 0.15 : 0.08}
        />
        <circle cx={0} cy={0} r={rx * 0.74} fill={shadeHex(terrain.color, -0.18)} />
        <circle cx={0} cy={0} r={rx * 0.5} fill={shadeHex(terrain.color, -0.36)} />
        {/* rubble and ore spoil scattered across the mound */}
        {rubble.map((c, i) => (
          <circle
            key={i}
            cx={c.dx * rx}
            cy={c.dy * rx}
            r={c.r * rx * 0.55}
            fill={c.shade > 0 ? shadeHex('#6b6b6b', c.shade * 0.3) : shadeHex('#4f3f2a', c.shade * 0.3)}
            stroke="#000000"
            strokeOpacity={0.35}
            strokeWidth={0.03}
          />
        ))}
        {/* mine cart rail leading up to the shaft */}
        <g stroke="#3a3020" strokeWidth={rx * 0.02}>
          <line x1={-rx * 0.06} y1={-rx * 0.28} x2={-rx * 0.06} y2={-rx * 0.95} />
          <line x1={rx * 0.06} y1={-rx * 0.28} x2={rx * 0.06} y2={-rx * 0.95} />
          {[0.38, 0.52, 0.66, 0.8, 0.94].map((t, i) => (
            <line key={i} x1={-rx * 0.1} y1={-rx * t} x2={rx * 0.1} y2={-rx * t} />
          ))}
        </g>
        {/* the shaft opening itself */}
        <circle cx={0} cy={0} r={rx * 0.3} fill="#141210" stroke="#000000" strokeWidth={rx * 0.02} />
        {/* timber headframe braced over the opening */}
        <g stroke="#4a3520" strokeWidth={rx * 0.055} strokeLinecap="round">
          <line x1={-rx * 0.34} y1={-rx * 0.34} x2={rx * 0.34} y2={-rx * 0.34} />
          <line x1={-rx * 0.34} y1={rx * 0.34} x2={rx * 0.34} y2={rx * 0.34} />
          <line x1={-rx * 0.34} y1={-rx * 0.34} x2={-rx * 0.34} y2={rx * 0.34} />
          <line x1={rx * 0.34} y1={-rx * 0.34} x2={rx * 0.34} y2={rx * 0.34} />
          <line x1={-rx * 0.34} y1={-rx * 0.34} x2={rx * 0.34} y2={rx * 0.34} />
          <line x1={rx * 0.34} y1={-rx * 0.34} x2={-rx * 0.34} y2={rx * 0.34} />
        </g>
      </g>
    ) : terrain.shape === 'forest' ? (
      <g>
        <ellipse
          cx={0}
          cy={0}
          rx={rx}
          ry={ry}
          fill={shadeHex(terrain.color, -0.2)}
          stroke={selected ? '#ffffff' : '#000000'}
          strokeWidth={selected ? 0.15 : 0.08}
        />
        {clumps.map((c, i) => (
          <circle
            key={i}
            cx={c.dx * rx}
            cy={c.dy * ry}
            r={c.r * Math.min(rx, ry)}
            fill={shadeHex(terrain.color, c.shade * 0.35)}
            stroke="#1a2410"
            strokeOpacity={0.4}
            strokeWidth={0.03}
          />
        ))}
      </g>
    ) : (
      <rect
        x={-terrain.widthIn / 2}
        y={-terrain.depthIn / 2}
        width={terrain.widthIn}
        height={terrain.depthIn}
        fill={terrain.color}
        stroke={selected ? '#ffffff' : '#000000'}
        strokeWidth={selected ? 0.15 : 0.08}
      />
    );

  return (
    <>
      {shapeEl}
      {showLabel && (
        <text
          x={0}
          y={0}
          transform={`rotate(${-terrain.rotation})`}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={Math.min(terrain.widthIn, terrain.depthIn || terrain.widthIn) * 0.25}
          fill="#fff"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {terrain.name}
        </text>
      )}
    </>
  );
}
