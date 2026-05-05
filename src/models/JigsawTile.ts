/**
 * Jigsaw Tile Model - Exact conversion from Unity C# Tile.cs
 */

import { BezierCurve, Vector2 } from '../utils/BezierCurve';

export enum Direction {
  UP = 0,
  DOWN = 1,
  LEFT = 2,
  RIGHT = 3
}

export enum PosNegType {
  POS = 0,    // Bump protrusion (connects with indent)
  NEG = 1,    // Bump indentation (connects with protrusion)
  NONE = 2    // Straight edge (for border tiles)
}

export interface TilePixelData {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export class JigsawTile {
  /**
   * Template control points that define the jigsaw edge shape
   * These 16 points create the characteristic bumps and indentations
   */
  static readonly TEMPLATE_CONTROL_POINTS: Vector2[] = [
    { x: 0, y: 0 },
    { x: 35, y: 15 },
    { x: 47, y: 13 },
    { x: 45, y: 5 },
    { x: 48, y: 0 },      // Peak of bump
    { x: 25, y: -5 },
    { x: 15, y: -18 },
    { x: 36, y: -20 },    // Valley bottom
    { x: 64, y: -20 },    // Valley bottom
    { x: 85, y: -18 },
    { x: 75, y: -5 },
    { x: 52, y: 0 },
    { x: 55, y: 5 },
    { x: 53, y: 13 },
    { x: 65, y: 15 },
    { x: 100, y: 0 }      // End point
  ];

  // Tile configuration constants
  static readonly TILE_SIZE = 100;
  static readonly PADDING = 20;

  // Pre-computed Bézier curve points (high resolution: 0.001 interval)
  static readonly BEZ_CURVE = BezierCurve.PointList2(
    JigsawTile.TEMPLATE_CONTROL_POINTS,
    0.001
  );

  // Tile identity
  xIndex: number = 0;
  yIndex: number = 0;

  // Curve configuration for each direction
  private curveTypes: PosNegType[] = [
    PosNegType.NONE,
    PosNegType.NONE,
    PosNegType.NONE,
    PosNegType.NONE
  ];

  // Original and processed pixel data
  private originalPixelData: TilePixelData | null = null;
  public finalCutPixelData: TilePixelData | null = null;

  // Flood fill tracking
  private visited: boolean[][] | null = null;
  private fillStack: Vector2[] = [];

  /**
   * Initialize tile with original image pixel data
   */
  constructor(pixelData: TilePixelData) {
    this.originalPixelData = pixelData;
    
    const tileSizeWithPadding = 2 * JigsawTile.PADDING + JigsawTile.TILE_SIZE;
    
    // Create transparent tile texture
    this.finalCutPixelData = {
      width: tileSizeWithPadding,
      height: tileSizeWithPadding,
      data: new Uint8ClampedArray(tileSizeWithPadding * tileSizeWithPadding * 4)
    };

    // Initialize with transparent color
    for (let i = 0; i < this.finalCutPixelData.data.length; i += 4) {
      this.finalCutPixelData.data[i + 3] = 0; // Alpha = 0 (transparent)
    }
  }

  /**
   * Set the curve type for a specific direction
   */
  SetCurveType(dir: Direction, type: PosNegType): void {
    this.curveTypes[dir] = type;
  }

  /**
   * Get the curve type for a specific direction
   */
  GetCurveType(dir: Direction): PosNegType {
    return this.curveTypes[dir];
  }

  /**
   * Translate all points by an offset vector
   */
  private static TranslatePoints(points: Vector2[], offset: Vector2): Vector2[] {
    return points.map(p => ({
      x: p.x + offset.x,
      y: p.y + offset.y
    }));
  }

  /**
   * Invert Y coordinates (flip vertically for indent curves)
   */
  private static InvertY(points: Vector2[]): Vector2[] {
    return points.map(p => ({
      x: p.x,
      y: -p.y
    }));
  }

  /**
   * Swap X and Y coordinates (rotate 90° for different edges)
   */
  private static SwapXY(points: Vector2[]): Vector2[] {
    return points.map(p => ({
      x: p.y,
      y: p.x
    }));
  }

  /**
   * Create curve path for a specific direction with given type
   * Handles all transformations: translation, rotation, inversion
   */
  CreateCurve(dir: Direction, type: PosNegType): Vector2[] {
    let pts = [...JigsawTile.BEZ_CURVE];
    const paddingX = JigsawTile.PADDING;
    const paddingY = JigsawTile.PADDING;
    const sw = JigsawTile.TILE_SIZE;
    const sh = JigsawTile.TILE_SIZE;

    switch (dir) {
      case Direction.UP:
        if (type === PosNegType.POS) {
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY + sh
          });
        } else if (type === PosNegType.NEG) {
          pts = JigsawTile.InvertY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY + sh
          });
        } else {
          // NONE - straight edge
          pts = [];
          for (let i = 0; i < 100; i++) {
            pts.push({ x: i + paddingX, y: paddingY + sh });
          }
        }
        break;

      case Direction.RIGHT:
        if (type === PosNegType.POS) {
          pts = JigsawTile.SwapXY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX + sw,
            y: paddingY
          });
        } else if (type === PosNegType.NEG) {
          pts = JigsawTile.InvertY(pts);
          pts = JigsawTile.SwapXY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX + sw,
            y: paddingY
          });
        } else {
          pts = [];
          for (let i = 0; i < 100; i++) {
            pts.push({ x: paddingX + sw, y: i + paddingY });
          }
        }
        break;

      case Direction.DOWN:
        if (type === PosNegType.POS) {
          pts = JigsawTile.InvertY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY
          });
        } else if (type === PosNegType.NEG) {
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY
          });
        } else {
          pts = [];
          for (let i = 0; i < 100; i++) {
            pts.push({ x: i + paddingX, y: paddingY });
          }
        }
        break;

      case Direction.LEFT:
        if (type === PosNegType.POS) {
          pts = JigsawTile.InvertY(pts);
          pts = JigsawTile.SwapXY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY
          });
        } else if (type === PosNegType.NEG) {
          pts = JigsawTile.SwapXY(pts);
          pts = JigsawTile.TranslatePoints(pts, {
            x: paddingX,
            y: paddingY
          });
        } else {
          pts = [];
          for (let i = 0; i < 100; i++) {
            pts.push({ x: paddingX, y: i + paddingY });
          }
        }
        break;
    }

    return pts;
  }

  /**
   * Initialize flood fill algorithm
   * Marks all boundary pixels and prepares for flood filling
   */
  private FloodFillInit(): void {
    const tileSizeWithPadding = 2 * JigsawTile.PADDING + JigsawTile.TILE_SIZE;

    // Initialize visited array
    this.visited = Array(tileSizeWithPadding)
      .fill(null)
      .map(() => Array(tileSizeWithPadding).fill(false));

    // Mark boundary pixels as visited
    const boundaryPoints: Vector2[] = [];
    for (let i = 0; i < this.curveTypes.length; i++) {
      boundaryPoints.push(...this.CreateCurve(i as Direction, this.curveTypes[i]));
    }

    // Mark all boundary points as visited
    for (const pt of boundaryPoints) {
      const x = Math.round(pt.x);
      const y = Math.round(pt.y);
      if (x >= 0 && x < tileSizeWithPadding && y >= 0 && y < tileSizeWithPadding) {
        this.visited[x][y] = true;
      }
    }

    // Start flood fill from center
    const startX = Math.floor(tileSizeWithPadding / 2);
    const startY = Math.floor(tileSizeWithPadding / 2);

    if (startX >= 0 && startX < tileSizeWithPadding && startY >= 0 && startY < tileSizeWithPadding) {
      this.visited[startX][startY] = true;
      this.fillStack.push({ x: startX, y: startY });
    }
  }

  /**
   * Flood fill algorithm to mark interior pixels
   */
  private FloodFill(): void {
    if (!this.visited || !this.originalPixelData || !this.finalCutPixelData) return;

    const tileSizeWithPadding = 2 * JigsawTile.PADDING + JigsawTile.TILE_SIZE;

    while (this.fillStack.length > 0) {
      const v = this.fillStack.pop()!;
      const xx = v.x;
      const yy = v.y;

      // Set pixel color
      this.FillPixel(xx, yy);

      // Check right
      if (xx + 1 < tileSizeWithPadding && !this.visited[xx + 1][yy]) {
        this.visited[xx + 1][yy] = true;
        this.fillStack.push({ x: xx + 1, y: yy });
      }

      // Check left
      if (xx - 1 >= 0 && !this.visited[xx - 1][yy]) {
        this.visited[xx - 1][yy] = true;
        this.fillStack.push({ x: xx - 1, y: yy });
      }

      // Check up
      if (yy + 1 < tileSizeWithPadding && !this.visited[xx][yy + 1]) {
        this.visited[xx][yy + 1] = true;
        this.fillStack.push({ x: xx, y: yy + 1 });
      }

      // Check down
      if (yy - 1 >= 0 && !this.visited[xx][yy - 1]) {
        this.visited[xx][yy - 1] = true;
        this.fillStack.push({ x: xx, y: yy - 1 });
      }
    }
  }

  /**
   * Fill a single pixel with color from original image
   */
  private FillPixel(x: number, y: number): void {
    if (!this.originalPixelData || !this.finalCutPixelData) return;

    const sourceX = x + this.xIndex * JigsawTile.TILE_SIZE;
    const sourceY = y + this.yIndex * JigsawTile.TILE_SIZE;

    // Get pixel from original image
    const srcIdx = (sourceY * this.originalPixelData.width + sourceX) * 4;
    const dstIdx = (y * this.finalCutPixelData.width + x) * 4;

    // Copy RGBA values
    this.finalCutPixelData.data[dstIdx] = this.originalPixelData.data[srcIdx];
    this.finalCutPixelData.data[dstIdx + 1] = this.originalPixelData.data[srcIdx + 1];
    this.finalCutPixelData.data[dstIdx + 2] = this.originalPixelData.data[srcIdx + 2];
    this.finalCutPixelData.data[dstIdx + 3] = 255; // Full opacity
  }

  /**
   * Apply the tile shape - creates the final cut texture
   * Uses flood fill to mark interior pixels
   */
  Apply(): void {
    this.FloodFillInit();
    this.FloodFill();
  }
}
