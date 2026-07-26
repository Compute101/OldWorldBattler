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
          const dist = rx * 0.42;
          const pillarR = rx * 0.34;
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
