# 📸 Image to Video Converter (React Native + Swift)

This application allows users to create MP4 videos from selected images with smooth cross-dissolve transitions. The project is built with **React Native (Expo)** and utilizes a **Native Module written in Swift** to achieve maximum rendering performance and memory efficiency.

## ✨ Features

- **Image Selection:** Select up to 5 images from the device gallery.
- **Video Customization:**
  - **Resolution:** Support for **720p** and **1080p**.
  - **Duration:** Customizable slide duration (2s, 3s, 4s).
- **High Performance:**
  - Uses iOS `AVAssetWriter` and `CoreGraphics` for hardware-accelerated encoding.
  - **Smart Resizing:** Images are downscaled to target resolution _before_ processing to minimize memory usage.
  - **Caching:** Optimized pre-loading logic to ensure smooth 30 FPS rendering.
- **User Experience:**
  - Real-time progress updates.
  - **Cancellable:** Rendering can be stopped instantly without freezing the app.
  - Video preview, save to gallery, and sharing capabilities.

## 🛠 Tech Stack

- **Frontend:** React Native, Expo SDK 50+, TypeScript.
- **Native Module (iOS):** Swift, AVFoundation, UIKit, Core Video.
- **UI Components:** Custom React Native components using standard StyleSheet.

## 🚀 Installation & Setup

Since this project uses custom native code (Swift), it **will not run** in the standard "Expo Go" app. You must build a Development Client or run it on a simulator.

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd <your-project-folder>
npm install
# or
yarn install
2. Generate Native Directories (Prebuild)
This command generates the /ios and /android folders and links the native Swift module.

Bash
npx expo prebuild

3. Run on iOS (Simulator or Device)
Ensure you have Xcode and CocoaPods installed (macOS only).

Bash
npx expo run:ios


Note: Currently, the native video generation module is implemented for iOS only (VideoCreator.swift). Android support requires a separate Kotlin implementation.

🧠 Native Module Internals (Swift)
The VideoCreator Swift class addresses performance bottlenecks common in JS-based video processing:

Resize on Load: Images are scaled to the exact video dimensions (e.g., 1280x720) immediately upon loading using UIGraphicsImageRenderer. This prevents processing 12MP+ camera photos every frame.

Concurrency: Video generation runs on a background DispatchQueue to keep the React Native UI thread responsive.

Coordinate System Fix: Core Graphics and UIKit have different coordinate systems. The module automatically flips the context (context.scaleBy(x: 1.0, y: -1.0)) to ensure videos are not rendered upside down.

Clean Cancellation: Implements atomic flags (isCancelled) to safely stop the AVAssetWriter and clean up temporary files if the user cancels the operation.



📝 Troubleshooting
Video generation is slow: Ensure you are using the latest version of VideoCreator.swift which includes the targetSize optimization. Simulators are naturally slower than real devices.

Build failed: Try cleaning the iOS build folder:

Bash

cd ios
rm -rf Pods
pod install
cd ..
npx expo run:ios
📄 License
This project is open-source and available under the MIT License.

```
