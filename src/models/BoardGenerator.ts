/**
 * Board Generator - Converts Unity BoardGen.cs logic to React Native
 * Generates jigsaw tile board from image
 */

import { JigsawTile, Direction, PosNegType, TilePixelData } from './JigsawTile';
import { GameState } from './GameState';

export interface TileData {
  tile: JigsawTile;
  position: { x: number; y: number };
  pixelData: TilePixelData;
}

export class BoardGenerator {
  private numTileX: number = 0;
  private numTileY: number = 0;
  private tiles: JigsawTile[][] = [];
  private basePixelData: TilePixelData | null = null;
  private ghostTransparency: number = 0.1;

  /**
   * Load and prepare base texture with padding
   */
  LoadBaseTexture(pixelData: TilePixelData): TilePixelData {
    const { width, height, data } = pixelData;

    // Validate image dimensions
    if (width % JigsawTile.TILE_SIZE !== 0 || height % JigsawTile.TILE_SIZE !== 0) {
      throw new Error(
        `Image must be of size that is a multiple of ${JigsawTile.TILE_SIZE}. Got ${width}x${height}`
      );
    }

    // Create padded texture
    const newWidth = width + JigsawTile.PADDING * 2;
    const newHeight = height + JigsawTile.PADDING * 2;
    const newData = new Uint8ClampedArray(newWidth * newHeight * 4);

    // Fill with white background
    for (let i = 0; i < newData.length; i += 4) {
      newData[i] = 255;     // R
      newData[i + 1] = 255; // G
      newData[i + 2] = 255; // B
      newData[i + 3] = 255; // A
    }

    // Copy original image with padding offset
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const srcIdx = (y * width + x) * 4;
        const dstIdx = ((y + JigsawTile.PADDING) * newWidth + (x + JigsawTile.PADDING)) * 4;

        newData[dstIdx] = data[srcIdx];
        newData[dstIdx + 1] = data[srcIdx + 1];
        newData[dstIdx + 2] = data[srcIdx + 2];
        newData[dstIdx + 3] = 255; // Full opacity
      }
    }

    return { width: newWidth, height: newHeight, data: newData };
  }

  /**
   * Create transparent preview view
   */
  CreateTransparentView(pixelData: TilePixelData): TilePixelData {
    const { width, height, data } = pixelData;
    const newData = new Uint8ClampedArray(width * height * 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Copy color
        newData[idx] = data[idx];
        newData[idx + 1] = data[idx + 1];
        newData[idx + 2] = data[idx + 2];

        // Adjust alpha based on position
        if (
          x > JigsawTile.PADDING &&
          x < width - JigsawTile.PADDING &&
          y > JigsawTile.PADDING &&
          y < height - JigsawTile.PADDING
        ) {
          newData[idx + 3] = Math.round(this.ghostTransparency * 255);
        } else {
          newData[idx + 3] = data[idx + 3];
        }
      }
    }

    return { width, height, data: newData };
  }

  /**
   * Create individual tile with Bézier curve shapes
   */
  private CreateTile(i: number, j: number): JigsawTile {
    const tile = new JigsawTile(this.basePixelData!);
    tile.xIndex = i;
    tile.yIndex = j;

    // LEFT side
    if (i === 0) {
      tile.SetCurveType(Direction.LEFT, PosNegType.NONE);
    } else {
      const leftTile = this.tiles[i - 1][j];
      const rightOp = leftTile.GetCurveType(Direction.RIGHT);
      tile.SetCurveType(
        Direction.LEFT,
        rightOp === PosNegType.NEG ? PosNegType.POS : PosNegType.NEG
      );
    }

    // DOWN side
    if (j === 0) {
      tile.SetCurveType(Direction.DOWN, PosNegType.NONE);
    } else {
      const downTile = this.tiles[i][j - 1];
      const upOp = downTile.GetCurveType(Direction.UP);
      tile.SetCurveType(
        Direction.DOWN,
        upOp === PosNegType.NEG ? PosNegType.POS : PosNegType.NEG
      );
    }

    // RIGHT side
    if (i === this.numTileX - 1) {
      tile.SetCurveType(Direction.RIGHT, PosNegType.NONE);
    } else {
      const toss = Math.random();
      tile.SetCurveType(Direction.RIGHT, toss < 0.5 ? PosNegType.POS : PosNegType.NEG);
    }

    // UP side
    if (j === this.numTileY - 1) {
      tile.SetCurveType(Direction.UP, PosNegType.NONE);
    } else {
      const toss = Math.random();
      tile.SetCurveType(Direction.UP, toss < 0.5 ? PosNegType.POS : PosNegType.NEG);
    }

    tile.Apply();
    return tile;
  }

  /**
   * Generate complete jigsaw board from image
   */
  GenerateBoard(pixelData: TilePixelData): TileData[] {
    // Load and prepare base texture
    this.basePixelData = this.LoadBaseTexture(pixelData);

    const baseWidth = pixelData.width;
    const baseHeight = pixelData.height;

    this.numTileX = Math.floor(baseWidth / JigsawTile.TILE_SIZE);
    this.numTileY = Math.floor(baseHeight / JigsawTile.TILE_SIZE);

    // Initialize tiles array
    this.tiles = [];
    const tileDataArray: TileData[] = [];

    for (let i = 0; i < this.numTileX; i++) {
      this.tiles[i] = [];
      for (let j = 0; j < this.numTileY; j++) {
        const tile = this.CreateTile(i, j);
        this.tiles[i][j] = tile;

        if (tile.finalCutPixelData) {
          tileDataArray.push({
            tile,
            position: {
              x: i * JigsawTile.TILE_SIZE,
              y: j * JigsawTile.TILE_SIZE
            },
            pixelData: tile.finalCutPixelData
          });
        }
      }
    }

    // Update game state
    const gameState = GameState.getInstance();
    gameState.setTotalTiles(this.numTileX * this.numTileY);

    return tileDataArray;
  }

  /**
   * Get dimensions of generated board
   */
  GetBoardDimensions(): { width: number; height: number; tilesX: number; tilesY: number } {
    return {
      width: this.numTileX * JigsawTile.TILE_SIZE,
      height: this.numTileY * JigsawTile.TILE_SIZE,
      tilesX: this.numTileX,
      tilesY: this.numTileY
    };
  }
}
