/**
 * Game State Management - Converted from GameApp.cs Singleton
 */

export interface GameConfig {
  tileMovementEnabled: boolean;
  secondsSinceStart: number;
  totalTilesInCorrectPosition: number;
  totalTiles: number;
}

export class GameState {
  private static instance: GameState;

  private config: GameConfig = {
    tileMovementEnabled: false,
    secondsSinceStart: 0,
    totalTilesInCorrectPosition: 0,
    totalTiles: 0
  };

  private jigsawImageNames: string[] = [];
  private imageIndex: number = 0;

  private listeners: Set<(config: GameConfig) => void> = new Set();

  private constructor() {}

  static getInstance(): GameState {
    if (!GameState.instance) {
      GameState.instance = new GameState();
    }
    return GameState.instance;
  }

  setImageNames(names: string[]): void {
    this.jigsawImageNames = names;
    this.imageIndex = 0;
  }

  getJigsawImageName(): string {
    if (this.jigsawImageNames.length === 0) {
      return 'default-image';
    }
    const imageName = this.jigsawImageNames[this.imageIndex++];
    if (this.imageIndex === this.jigsawImageNames.length) {
      this.imageIndex = 0;
    }
    return imageName;
  }

  subscribe(listener: (config: GameConfig) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.config));
  }

  setTileMovementEnabled(enabled: boolean): void {
    this.config.tileMovementEnabled = enabled;
    this.notifyListeners();
  }

  incrementSecondsSinceStart(): void {
    this.config.secondsSinceStart += 1;
    this.notifyListeners();
  }

  incrementTilesInCorrectPosition(): void {
    this.config.totalTilesInCorrectPosition += 1;
    this.notifyListeners();
  }

  setTotalTiles(total: number): void {
    this.config.totalTiles = total;
    this.notifyListeners();
  }

  resetGameState(): void {
    this.config = {
      tileMovementEnabled: false,
      secondsSinceStart: 0,
      totalTilesInCorrectPosition: 0,
      totalTiles: 0
    };
    this.notifyListeners();
  }

  getCurrentConfig(): GameConfig {
    return { ...this.config };
  }
}
