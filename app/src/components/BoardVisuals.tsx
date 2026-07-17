import type { DeploymentZones } from '../types';

// Faint reference grid (every inch, bold every foot). Shared by the interactive
// builder (Board) and the read-only map export so both stay visually in sync.
export function buildGridLines(widthIn: number, heightIn: number) {
  const lines = [];
  for (let x = 0; x <= widthIn; x++) {
    lines.push(
      <line
        key={`v${x}`}
        x1={x}
        y1={0}
        x2={x}
        y2={heightIn}
        stroke="#ffffff"
        strokeOpacity={x % 12 === 0 ? 0.35 : 0.12}
        strokeWidth={x % 12 === 0 ? 0.06 : 0.02}
      />,
    );
  }
  for (let y = 0; y <= heightIn; y++) {
    lines.push(
      <line
        key={`h${y}`}
        x1={0}
        y1={y}
        x2={widthIn}
        y2={y}
        stroke="#ffffff"
        strokeOpacity={y % 12 === 0 ? 0.35 : 0.12}
        strokeWidth={y % 12 === 0 ? 0.06 : 0.02}
      />,
    );
  }
  return lines;
}

export function buildDeploymentZones(deploymentZones: DeploymentZones, widthIn: number, heightIn: number) {
  if (!deploymentZones.enabled) return [];
  const d = deploymentZones.depthIn;
  const zones = [];
  for (const edge of deploymentZones.edges) {
    const isPlayerOne = edge === 'north' || edge === 'west';
    const fill = isPlayerOne ? '#2980b9' : '#c0392b';
    let rect;
    switch (edge) {
      case 'north':
        rect = { x: 0, y: 0, w: widthIn, h: d };
        break;
      case 'south':
        rect = { x: 0, y: heightIn - d, w: widthIn, h: d };
        break;
      case 'west':
        rect = { x: 0, y: 0, w: d, h: heightIn };
        break;
      case 'east':
        rect = { x: widthIn - d, y: 0, w: d, h: heightIn };
        break;
    }
    zones.push(
      <rect
        key={edge}
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={rect.h}
        fill={fill}
        fillOpacity={0.15}
        pointerEvents="none"
      />,
    );
  }
  return zones;
}

export const DEPLOYMENT_ZONE_COLORS = {
  playerOne: '#2980b9',
  playerTwo: '#c0392b',
};
