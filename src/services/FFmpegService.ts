import { NativeModules } from 'react-native';
import { AppSettings, ImageItem } from '../types/types';

const { VideoCreator } = NativeModules;

let activeInterval: NodeJS.Timeout | null = null;

export const generateVideo = async (
  images: ImageItem[],
  settings: AppSettings,
  onProgress: (progress: number) => void
): Promise<string | null> => {
  if (activeInterval) {
    clearInterval(activeInterval);
    activeInterval = null;
  }

  try {
    let currentProgress = 0;
    onProgress(0);

    activeInterval = setInterval(() => {
      currentProgress += 5;
      if (currentProgress >= 90) {
        currentProgress = 90;
      }
      onProgress(currentProgress);
    }, 200);

    const imageUris = images.map((img) => img.uri);

    const videoUri = await VideoCreator.createVideo(imageUris, {
      resolution: settings.resolution,
      duration: settings.duration,
    });

    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    onProgress(100);

    return videoUri;
  } catch (error) {
    if (activeInterval) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    console.log('Video generation finished with error or cancelled:', error);
    return null;
  }
};

export const cancelProcessing = async () => {
  if (activeInterval) {
    clearInterval(activeInterval);
    activeInterval = null;
  }

  try {
    if (VideoCreator.cancelVideo) {
      await VideoCreator.cancelVideo();
      console.log('Native cancel requested');
    } else {
      console.warn('VideoCreator.cancelVideo method not found via bridge');
    }
  } catch (e) {
    console.error('Error calling native cancel:', e);
  }
};
