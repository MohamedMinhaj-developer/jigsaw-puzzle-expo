/**
 * Main Jigsaw Board Component
 * React Native component that displays and manages the puzzle board
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Text,
  ScrollView,
  SafeAreaView
} from 'react-native';

import { BoardGenerator, TileData } from '../models/BoardGenerator';
import { GameState } from '../models/GameState';
import JigsawTileComponent from './JigsawTile';

interface JigsawBoardProps {
  imageUri: string;
  onGameComplete?: () => void;
}

const JigsawBoard: React.FC<JigsawBoardProps> = ({ imageUri, onGameComplete }) => {
  const [tiles, setTiles] = useState<TileData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [boardDimensions, setBoardDimensions] = useState({ width: 0, height: 0 });
  const [tilesPlaced, setTilesPlaced] = useState(0);

  const windowWidth = Dimensions.get('window').width;
  const windowHeight = Dimensions.get('window').height;

  useEffect(() => {
    loadAndGenerateBoard();
  }, [imageUri]);

  useEffect(() => {
    const unsubscribe = GameState.getInstance().subscribe(config => {
      setTilesPlaced(config.totalTilesInCorrectPosition);
      if (
        config.totalTilesInCorrectPosition > 0 &&
        config.totalTilesInCorrectPosition === config.totalTiles
      ) {
        onGameComplete?.();
      }
    });
    return unsubscribe;
  }, [onGameComplete]);

  const loadAndGenerateBoard = async () => {
    try {
      setLoading(true);
      setError(null);

      // For now, simulate board generation
      // In a real app, you would load the image and extract pixel data
      const generator = new BoardGenerator();

      // Create a simple test pixel data (you would load from image in production)
      const testWidth = 200; // 2x2 tiles
      const testHeight = 200;
      const testData = new Uint8ClampedArray(testWidth * testHeight * 4);

      // Fill with a gradient pattern for visualization
      for (let i = 0; i < testData.length; i += 4) {
        const idx = i / 4;
        const x = idx % testWidth;
        const y = Math.floor(idx / testWidth);
        testData[i] = (x / testWidth) * 255;     // R
        testData[i + 1] = (y / testHeight) * 255; // G
        testData[i + 2] = 128;                     // B
        testData[i + 3] = 255;                     // A
      }

      const tileData = generator.GenerateBoard({
        width: testWidth,
        height: testHeight,
        data: testData
      });

      const dimensions = generator.GetBoardDimensions();

      setTiles(tileData);
      setBoardDimensions({
        width: dimensions.width,
        height: dimensions.height
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(`Failed to generate board: ${errorMessage}`);
      console.error('Board generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Generating puzzle...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const maxBoardWidth = Math.min(boardDimensions.width, windowWidth - 20);
  const maxBoardHeight = Math.min(boardDimensions.height, windowHeight - 200);
  const scale = Math.min(maxBoardWidth / boardDimensions.width, maxBoardHeight / boardDimensions.height, 1);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Tiles Placed: {tilesPlaced} / {tiles.length}
        </Text>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        scrollEnabled={true}
      >
        <View
          style={[
            styles.board,
            {
              width: boardDimensions.width * scale,
              height: boardDimensions.height * scale,
              transform: [{ scale }]
            }
          ]}
        >
          {tiles.map((tileData, index) => (
            <JigsawTileComponent key={`tile-${index}`} tileData={tileData} scale={scale} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0'
  },
  statsBar: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  statsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333'
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20
  },
  board: {
    backgroundColor: '#ffffff',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666'
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    paddingHorizontal: 20
  }
});

export default JigsawBoard;
