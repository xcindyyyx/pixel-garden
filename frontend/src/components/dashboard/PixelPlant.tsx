import type { Plant } from '../../api';

// A plant drawn from square pixels on a 9 by 14 grid
// Placeholder until the real plant sprites are ready

type Pixel = [x: number, y: number, w: number, h: number, part: Part];
type Part = 'stem' | 'leaf' | 'flower' | 'center' | 'seed';

const SHAPES: Pixel[][] = [
  // Seed
  [
    [3, 13, 3, 1, 'seed'],
    [4, 12, 1, 1, 'seed'],
  ],
  // Sprout
  [
    [4, 10, 1, 4, 'stem'],
    [2, 9, 2, 1, 'leaf'],
    [5, 9, 2, 1, 'leaf'],
  ],
  // Small plant
  [
    [4, 7, 1, 7, 'stem'],
    [2, 10, 2, 1, 'leaf'],
    [5, 8, 2, 1, 'leaf'],
    [5, 11, 2, 1, 'leaf'],
  ],
  // Bud
  [
    [4, 5, 1, 9, 'stem'],
    [2, 10, 2, 1, 'leaf'],
    [5, 8, 2, 1, 'leaf'],
    [3, 3, 3, 2, 'flower'],
    [4, 2, 1, 1, 'flower'],
  ],
  // Bloom
  [
    [4, 6, 1, 8, 'stem'],
    [2, 10, 2, 1, 'leaf'],
    [5, 9, 2, 1, 'leaf'],
    [3, 1, 3, 1, 'flower'],
    [2, 2, 5, 3, 'flower'],
    [3, 5, 3, 1, 'flower'],
    [4, 3, 1, 1, 'center'],
  ],
];

// A dead plant is a bare brown stick
const DEAD: Pixel[] = [
  [4, 9, 1, 5, 'stem'],
  [5, 9, 1, 1, 'stem'],
  [6, 10, 1, 1, 'stem'],
];

const PALETTES = {
  healthy: { stem: '#3f8a3a', leaf: '#5fb04a', seed: '#a37a4c' },
  wilted: { stem: '#8a8a3e', leaf: '#b3a65a', seed: '#a37a4c' },
  dead: { stem: '#7b5a3c', leaf: '#7b5a3c', seed: '#7b5a3c' },
};

interface Props {
  plant: Plant;
  color: string;
  className?: string;
}

export default function PixelPlant({ plant, color, className }: Props) {
  const pixels = plant.health === 'dead' ? DEAD : SHAPES[plant.stage] ?? SHAPES[0];
  const palette = PALETTES[plant.health];
  const fills: Record<Part, string> = {
    ...palette,
    flower: plant.health === 'healthy' ? color : '#c9b49a',
    center: '#ffe9a8',
  };

  return (
    <svg className={className} viewBox="0 0 9 14" shapeRendering="crispEdges" aria-hidden="true">
      {pixels.map(([x, y, w, h, part], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={fills[part]} />
      ))}
    </svg>
  );
}
