/**
 * Individual Jigsaw Tile Component
 * Handles tile rendering, dragging, and placement detection
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  PanResponder,
  Animated as RNAnimated,
  Image,
  GestureResponderEvent,
  PanResponderGestureState
} from 'react-native';
import { GameState } from '../models/GameState';
import { TileData } from '../models/BoardGenerator';

interface JigsawTileProps {
  tileData: TileData;
  scale?: number;
}

const JigsawTile: React.FC<JigsawTileProps> = ({ tileData, scale = 1 }) => {
  const { tile, position, pixelData } = tileData;
  const [tileImage, setTileImage] = useState<string | null>(null);
  const [isPlaced, setIsPlaced] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  const pan = useRef(
    new RNAnimated.ValueXY({
      x: position.x * scale + (Math.random() - 0.5) * 100,
      y: position.y * scale + (Math.random() - 0.5) * 100
    })
  ).current;

  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isPlaced,
      onMoveShouldSetPanResponder: () => !isPlaced,
      onPanResponderGrant: () => {
        setIsPreview(true);
      },
      onPanResponderMove: (evt: GestureResponderEvent, { dx, dy }: PanResponderGestureState) => {
        if (!isPlaced) {
          pan.setValue({
            x: (position.x * scale + (Math.random() - 0.5) * 100) + dx,
            y: (position.y * scale + (Math.random() - 0.5) * 100) + dy
          });
        }
      },
      onPanResponderRelease: (
        evt: GestureResponderEvent,
        { dx, dy }: PanResponderGestureState
      ) => {
        if (!isPlaced) {
          const newX = position.x * scale + dx;
          const newY = position.y * scale + dy;

          // Check if tile is close to original position (within 40 pixels)
          const distance = Math.sqrt(
            Math.pow(newX - position.x * scale, 2) + Math.pow(newY - position.y * scale, 2)
          );

          if (distance < 40) {
            // Snap to original position
            RNAnimated.spring(pan, {
              toValue: { x: position.x * scale, y: position.y * scale },
              useNativeDriver: false
            }).start();

            setIsPlaced(true);
            setIsPreview(false);
            GameState.getInstance().incrementTilesInCorrectPosition();
          } else {
            // Return to random position
            RNAnimated.spring(pan, {
              toValue: {
                x: position.x * scale + (Math.random() - 0.5) * 100,
                y: position.y * scale + (Math.random() - 0.5) * 100
              },
              useNativeDriver: false
            }).start();
            setIsPreview(false);
          }
        }
      }
    })
  );

  useEffect(() => {
    // Convert pixel data to image URI
    const convertPixelDataToImage = async () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = pixelData.width;
        canvas.height = pixelData.height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          const imageData = ctx.createImageData(pixelData.data, pixelData.width);
          ctx.putImageData(imageData, 0, 0);
          setTileImage(canvas.toDataURL('image/png'));
        }
      } catch (err) {
        console.error('Failed to convert pixel data to image:', err);
      }
    };

    if (typeof window !== 'undefined' && window.document) {
      convertPixelDataToImage();
    }
  }, [pixelData]);

  const tileSize = pixelData.width * scale;

  if (!tileImage) {
    return (
      <View
        style={[
          styles.tile,
          {
            width: tileSize,
            height: tileSize
          }
        ]}
      />
    );
  }

  return (
    <RNAnimated.View
      style={[
        styles.tile,
        {
          width: tileSize,
          height: tileSize,
          opacity: isPreview ? 0.8 : 1,
          transform: [{ translateX: pan.x }, { translateY: pan.y }],
          zIndex: isPlaced ? 1 : isPreview ? 1000 : 10
        }
      ]}
      {...(panResponder ? panResponder.panHandlers : {})}
    >
      <Image
        source={{ uri: tileImage }}
        style={styles.tileImage}
        resizeMode="contain"
      />
      {isPlaced && <View style={styles.placedIndicator} />}
    </RNAnimated.View>
  );
};

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: '#999',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3
  },
  tileImage: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  placedIndicator: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50'
  }
});

export default JigsawTile;
