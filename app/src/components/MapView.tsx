import { useRef } from 'react';
import type { BoardState } from '../types';
import TerrainShape from './TerrainShape';
import UnitMarker from './UnitMarker';
import { buildDeploymentZones, buildGridLines, DEPLOYMENT_ZONE_COLORS } from './BoardVisuals';
import { footprintInches } from '../units';

interface Props {
  board: BoardState;
  campaignName: string;
  battleName: string;
  onExit: () => void;
}

const PX_PER_INCH = 12;
const PADDING = 24;
const TITLE_H = 56;

interface LegendItem {
  label: string;
  color: string;
  shape: 'rect' | 'circle';
}

interface LegendSection {
  title: string;
  items: LegendItem[];
}

function layoutLegend(sections: LegendSection[], width: number) {
  const columns = Math.max(1, Math.min(4, Math.floor(width / 200)));
  const colWidth = width / columns;
  const rowH = 22;
  const headerH = 22;
  const sectionGap = 10;
  let y = 0;
  const elements: React.ReactNode[] = [];

  for (const section of sections) {
    if (section.items.length === 0) continue;
    elements.push(
      <text key={`${section.title}-h`} x={0} y={y + 15} fontSize={13} fontWeight={700} fill="#e8e8e8">
        {section.title}
      </text>,
    );
    y += headerH;
    const rows = Math.ceil(section.items.length / columns);
    section.items.forEach((item, i) => {
      const col = i % columns;
      const row = Math.floor(i / columns);
      const x = col * colWidth;
      const iy = y + row * rowH;
      elements.push(
        <g key={`${section.title}-${i}`}>
          {item.shape === 'circle' ? (
            <circle cx={x + 7} cy={iy + rowH / 2} r={7} fill={item.color} stroke="#000" strokeWidth={0.6} />
          ) : (
            <rect x={x} y={iy + rowH / 2 - 7} width={14} height={14} fill={item.color} stroke="#000" strokeWidth={0.6} />
          )}
          <text x={x + 20} y={iy + rowH / 2 + 4} fontSize={12} fill="#c8ccd6">
            {item.label}
          </text>
        </g>,
      );
    });
    y += rows * rowH + sectionGap;
  }

  return { elements, height: y };
}

function slugify(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function MapView({ board, campaignName, battleName, onExit }: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { widthIn, heightIn, units, terrain, deploymentZones } = board;

  const mapX = PADDING;
  const mapY = PADDING + TITLE_H;
  const mapW = widthIn * PX_PER_INCH;
  const mapH = heightIn * PX_PER_INCH;

  const factionItems: LegendItem[] = [];
  const seenFactions = new Set<string>();
  for (const u of units) {
    const name = u.faction.trim() || 'Faction';
    if (seenFactions.has(name)) continue;
    seenFactions.add(name);
    factionItems.push({ label: name, color: u.colorMajor, shape: 'rect' });
  }

  const terrainItems: LegendItem[] = [];
  const seenTerrain = new Set<string>();
  for (const t of terrain) {
    const key = `${t.name}|${t.color}`;
    if (seenTerrain.has(key)) continue;
    seenTerrain.add(key);
    terrainItems.push({
      label: t.name,
      color: t.color,
      shape:
        t.shape === 'circle' || t.shape === 'pillars' || t.shape === 'dwarfMine' ? 'circle' : 'rect',
    });
  }

  const zoneItems: LegendItem[] = [];
  if (deploymentZones.enabled) {
    const edges = deploymentZones.edges;
    if (edges.includes('north') || edges.includes('west')) {
      zoneItems.push({ label: 'Player 1 deployment', color: DEPLOYMENT_ZONE_COLORS.playerOne, shape: 'rect' });
    }
    if (edges.includes('south') || edges.includes('east')) {
      zoneItems.push({ label: 'Player 2 deployment', color: DEPLOYMENT_ZONE_COLORS.playerTwo, shape: 'rect' });
    }
  }

  const legendSections: LegendSection[] = [
    { title: 'Forces', items: factionItems },
    { title: 'Terrain', items: terrainItems },
    { title: 'Deployment Zones', items: zoneItems },
  ];
  const { elements: legendElements, height: legendH } = layoutLegend(legendSections, mapW);
  const legendGap = legendH > 0 ? 16 : 0;

  const totalW = mapW + PADDING * 2;
  const totalH = mapY + mapH + legendGap + legendH + PADDING;

  const subtitle = [
    `${widthIn}" x ${heightIn}" battlefield`,
    board.phase === 'battle' ? `Turn ${board.turn}` : 'Setup',
    `Generated ${new Date().toLocaleDateString()}`,
  ].join('  ·  ');

  function handleDownload() {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svg);
    if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(source)) {
      source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([`<?xml version="1.0" standalone="no"?>\r\n${source}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = slugify(`${campaignName}-${battleName}`) || 'battle-map';
    a.download = `${slug}-map.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <div className="main">
        <div className="toolbar">
          <button onClick={onExit}>← Exit Map Mode</button>
          <span className="toolbar-breadcrumb">
            {campaignName} / {battleName} — Map Mode
          </span>
          <button onClick={handleDownload}>⬇ Download SVG</button>
        </div>
        <div className="map-preview-wrap">
          <svg
            ref={svgRef}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${totalW} ${totalH}`}
            width={totalW}
            height={totalH}
            className="map-export-svg"
          >
            <rect x={0} y={0} width={totalW} height={totalH} fill="#16171d" />
            <text x={PADDING} y={PADDING + 20} fontSize={22} fontWeight={700} fill="#f2f2f2">
              {campaignName} — {battleName}
            </text>
            <text x={PADDING} y={PADDING + 40} fontSize={13} fill="#9ca3af">
              {subtitle}
            </text>

            <rect x={mapX} y={mapY} width={mapW} height={mapH} fill="none" stroke="#2e303a" strokeWidth={2} />
            <svg x={mapX} y={mapY} width={mapW} height={mapH} viewBox={`0 0 ${widthIn} ${heightIn}`}>
              <rect x={0} y={0} width={widthIn} height={heightIn} fill="#3a5f3a" />
              {buildGridLines(widthIn, heightIn)}
              {buildDeploymentZones(deploymentZones, widthIn, heightIn)}
              {terrain.map((t) => (
                <g key={t.id} transform={`translate(${t.x} ${t.y}) rotate(${t.rotation})`}>
                  <TerrainShape terrain={t} />
                </g>
              ))}
              {units.map((u) => {
                const { widthIn: uw, depthIn: ud } = footprintInches(u);
                return (
                  <g key={u.id} transform={`translate(${u.x} ${u.y}) rotate(${u.facing})`}>
                    <UnitMarker unit={u} widthIn={uw} depthIn={ud} showLabel />
                  </g>
                );
              })}
            </svg>

            {legendH > 0 && (
              <g transform={`translate(${mapX} ${mapY + mapH + legendGap})`}>{legendElements}</g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
