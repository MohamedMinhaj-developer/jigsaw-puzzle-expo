# Jigsaw Puzzle Game - Expo Project

**An interactive Jigsaw Puzzle Game built with Expo and React Native, featuring realistic puzzle pieces generated using Bézier curves.**

## 📋 Overview

This is a complete conversion of the Unity Jigsaw Puzzle Game to React Native/Expo. It features:

- **Bézier Curve Mathematics**: Exact mathematical implementation from the original Unity C# code
- **Procedural Tile Generation**: Creates realistic jigsaw puzzle pieces with interconnecting edges
- **Flood Fill Algorithm**: Extracts tile shapes from images with precision
- **Touch Gesture Handling**: Smooth dragging and placement mechanics
- **Game State Management**: Tracks progress and game completion
- **Cross-Platform**: Works on iOS, Android, and Web

## ✨ Features

✅ **Mathematical Accuracy**
- Bernstein polynomial basis functions
- Binomial coefficient calculations
- High-resolution Bézier curve interpolation (0.001 step interval)

✅ **Puzzle Generation**
- Automatic tile generation from any image
- Realistic interlocking edges (bumps & indents)
- Procedural edge randomization
- Padding and boundary handling

✅ **Game Mechanics**
- Draggable tiles with spring animations
- Proximity-based placement detection
- Progress tracking
- Game completion detection
- Visual feedback for placed tiles

✅ **User Experience**
- Image selection from gallery
- Responsive UI
- Real-time statistics
- Smooth animations

## 📦 Installation

### Prerequisites
- Node.js >= 16
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### Setup

```bash
# Clone the repository
git clone https://github.com/MohamedMinhaj-developer/jigsaw-puzzle-expo.git
cd jigsaw-puzzle-expo

# Install dependencies
npm install
# or
yarn install
```

## 🎮 Running the Project

### Start Development Server
```bash
npm start
# or
expo start
```

### Run on Specific Platform

**iOS** (macOS only):
```bash
npm run ios
# or
expo start --ios
```

**Android**:
```bash
npm run android
# or
expo start --android
```

**Web**:
```bash
npm run web
# or
expo start --web
```

## 📱 Usage

1. **Launch the app** on your device or emulator
2. **Select an Image**
   - Tap "Select Image"
   - Choose an image from your gallery (preferably square, multiple of 100px)
3. **Start Puzzle**
   - Tap "Start Puzzle" to begin
   - The image is automatically divided into tiles
4. **Play**
   - Drag tiles to arrange them
   - Release near original position (~40px) to place
   - Watch the progress counter
   - Complete all tiles to win!

## 🏗️ Project Structure

```
jigsaw-puzzle-expo/
├── src/
│   ├── utils/
│   │   └── BezierCurve.ts          # Core Bézier curve mathematics
│   ├── models/
│   │   ├── JigsawTile.ts           # Individual tile logic
│   │   ├── BoardGenerator.ts       # Board generation engine
│   │   └── GameState.ts            # Game state management
│   ├── components/
│   │   ├── JigsawBoard.tsx         # Main board component
│   │   └── JigsawTile.tsx          # Tile rendering & interaction
│   ├── screens/
│   │   └── HomeScreen.tsx          # Home/menu screen
│   └── App.tsx                      # App entry point
├── app.json                         # Expo configuration
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript configuration
└── README.md                        # This file
```

## 🔬 Technical Details

### Bézier Curve Implementation

The puzzle pieces are generated using parametric Bézier curves with:

```typescript
// Bernstein basis polynomial
B_i,n(t) = C(n,i) * t^i * (1-t)^(n-i)

// Bézier point calculation
P(t) = Σ(B_i,n(t) * P_i) for i = 0 to n
```

**Template Control Points** (16 points defining jigsaw edge shape):
```
[0,0] → [35,15] → [47,13] → [45,5] → [48,0]
↓
[25,-5] → [15,-18] → [36,-20] → [64,-20] → [85,-18]
↓
[75,-5] → [52,0] → [55,5] → [53,13] → [65,15] → [100,0]
```

### Tile Generation Pipeline

1. **Load Image** → Extract pixel data
2. **Add Padding** → 20px border (total tile size: 140x140)
3. **Generate Curves** → Apply Bézier curves for each edge
4. **Set Edge Types** → Randomly assign bumps/indents
5. **Flood Fill** → Extract interior pixels based on shape
6. **Create Texture** → Convert pixel data to renderable image

### Flood Fill Algorithm

- Marks boundary pixels from Bézier curves
- Uses stack-based flood fill from tile center
- Extracts all interior pixels
- Preserves color and transparency information

## 🎯 Key Classes

### `BezierCurve`
- `Point2(t, controlPoints)`: Calculate single Bézier point
- `PointList2(controlPoints, interval)`: Generate curve points
- Static factorial table for binomial coefficients

### `JigsawTile`
- `CreateCurve(direction, type)`: Generate edge shape
- `Apply()`: Process tile shape via flood fill
- Direction: UP, DOWN, LEFT, RIGHT
- Type: POS (bump), NEG (indent), NONE (straight)

### `BoardGenerator`
- `GenerateBoard(pixelData)`: Create full puzzle
- `LoadBaseTexture()`: Prepare image with padding
- `CreateTile(i, j)`: Generate individual tile
- Handles tile interlocking logic

### `GameState`
- Singleton pattern for global game state
- Tracks tiles placed, time elapsed
- Observer pattern for state changes

## 🎨 Customization

### Adjust Tile Size

Edit in `src/models/JigsawTile.ts`:
```typescript
static readonly TILE_SIZE = 100;  // Change this value
static readonly PADDING = 20;      // Change padding
```

### Modify Edge Shape

Edit template control points in `src/models/JigsawTile.ts`:
```typescript
static readonly TEMPLATE_CONTROL_POINTS: Vector2[] = [
  { x: 0, y: 0 },
  // ... modify these points
  { x: 100, y: 0 }
];
```

### Change Placement Tolerance

Edit in `src/components/JigsawTile.tsx`:
```typescript
if (distance < 40) {  // Change 40 to adjust tolerance
  // Snap to position
}
```

## 🐛 Troubleshooting

**Issue**: Image selection not working
- **Solution**: Ensure image permissions are granted in app settings

**Issue**: Tiles not generating
- **Solution**: Image dimensions must be multiples of 100px (default TILE_SIZE)

**Issue**: Performance issues with large boards
- **Solution**: Reduce image size or increase TILE_SIZE for fewer tiles

## 📚 References

- **Original Unity Project**: [shamim-akhtar/jigsaw-puzzle](https://github.com/shamim-akhtar/jigsaw-puzzle)
- **Bézier Curves**: Mathematical foundation for puzzle edge generation
- **Expo Documentation**: [expo.dev](https://expo.dev)
- **React Native**: [reactnative.dev](https://reactnative.dev)

## 📄 License

MIT License - Feel free to use this project for personal and commercial purposes.

## 👨‍💻 Author

**Mohamed Minhaj**
- GitHub: [@MohamedMinhaj-developer](https://github.com/MohamedMinhaj-developer)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## ⭐ Acknowledgments

- Original Unity/C# implementation by Shamim Akhtar
- Expo and React Native communities
- Mathematical foundations of Bézier curves

## 📞 Support

If you encounter any issues or have questions, please:

1. Check the [Issues](https://github.com/MohamedMinhaj-developer/jigsaw-puzzle-expo/issues) tab
2. Create a new issue with detailed description
3. Include device/platform information
4. Provide error logs if available

---

**Made with ❤️ using TypeScript, React Native, and Expo**
