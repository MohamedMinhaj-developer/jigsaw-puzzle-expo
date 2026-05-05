/**
 * Home Screen - Main entry point for the app
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Button,
  ScrollView,
  Image,
  ActivityIndicator,
  SafeAreaView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import JigsawBoard from '../components/JigsawBoard';
import { GameState } from '../models/GameState';

export default function HomeScreen() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);

  const handleSelectImage = async () => {
    try {
      setLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1
      });

      if (!result.canceled && result.assets[0].uri) {
        setSelectedImage(result.assets[0].uri);
        setGameStarted(false);
        setGameComplete(false);
        GameState.getInstance().resetGameState();
      }
    } catch (err) {
      console.error('Image picker error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartGame = () => {
    if (selectedImage) {
      setGameStarted(true);
      setGameComplete(false);
      GameState.getInstance().resetGameState();
      GameState.getInstance().setTileMovementEnabled(true);
    }
  };

  const handleGameComplete = () => {
    setGameComplete(true);
    GameState.getInstance().setTileMovementEnabled(false);
  };

  if (gameStarted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Jigsaw Puzzle</Text>
          {gameComplete && <Text style={styles.completeText}>🎉 Puzzle Complete!</Text>}
        </View>
        <JigsawBoard imageUri={selectedImage!} onGameComplete={handleGameComplete} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Jigsaw Puzzle Game</Text>

          {selectedImage ? (
            <View style={styles.previewContainer}>
              <Image source={{ uri: selectedImage }} style={styles.preview} />
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>No image selected</Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <Button
              title={loading ? 'Loading...' : 'Select Image'}
              onPress={handleSelectImage}
              disabled={loading}
            />
          </View>

          {selectedImage && (
            <View style={styles.buttonContainer}>
              <Button title="Start Puzzle" onPress={handleStartGame} color="green" />
            </View>
          )}

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>How to Play:</Text>
            <Text style={styles.infoText}>
              1. Select an image from your gallery{`\n`}
              2. Tap "Start Puzzle" to begin{`\n`}
              3. Drag tiles to arrange them{`\n`}
              4. Place tiles in their correct positions{`\n`}
              5. Complete the entire puzzle!
            </Text>
          </View>

          <View style={styles.featuresSection}>
            <Text style={styles.featureTitle}>Features:</Text>
            <Text style={styles.featureText}>
              ✓ Bézier curve-based realistic jigsaw edges{`\n`}
              ✓ Smooth tile dragging and placement{`\n`}
              ✓ Procedural puzzle generation{`\n`}
              ✓ Game state tracking{`\n`}
              ✓ Touch-friendly interface
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1
  },
  content: {
    padding: 20,
    alignItems: 'center'
  },
  header: {
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333'
  },
  completeText: {
    fontSize: 24,
    color: 'green',
    fontWeight: 'bold'
  },
  previewContainer: {
    marginVertical: 20,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5
  },
  preview: {
    width: 300,
    height: 300,
    borderRadius: 10
  },
  placeholder: {
    width: 300,
    height: 300,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginVertical: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ccc'
  },
  placeholderText: {
    color: '#999',
    fontSize: 16
  },
  buttonContainer: {
    marginVertical: 10,
    width: '80%'
  },
  infoSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF'
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333'
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 24
  },
  featuresSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f0f7ff',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#34C759'
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333'
  },
  featureText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 24
  }
});
