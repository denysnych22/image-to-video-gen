import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Alert,
  Button,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

import { generateVideo, cancelProcessing } from './src/services/FFmpegService';

import { ImageSelector } from './src/components/ImageSelector';
import { SettingsPanel } from './src/components/SettingsPanel';
import { ProcessingModal } from './src/components/ProcessingModal';
import { VideoResult } from './src/components/VideoResult';
import { AppSettings, ImageItem } from './src/types/types';

export default function App() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    resolution: '720p',
    duration: 3,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUri, setVideoUri] = useState<string | null>(null);

  const pickImages = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 5,
      quality: 1,
    });

    if (!result.canceled) {
      const newImages = result.assets.map((asset) => ({
        id: Date.now().toString() + Math.random().toString(),
        uri: asset.uri,
      }));
      const combined = [...images, ...newImages].slice(0, 5);
      setImages(combined);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleCreateVideo = async () => {
    if (images.length < 3) {
      Alert.alert('Error', 'Please select at least 3 images');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setVideoUri(null);

    try {
      const uri = await generateVideo(images, settings, (p) => setProgress(p));
      if (uri) {
        setVideoUri(uri);
      } else {
        Alert.alert('Error', 'Failed to create video');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'An error occurred during rendering');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async () => {
    await cancelProcessing();
    setIsProcessing(false);
    setProgress(0);
  };

  const saveVideo = async () => {
    if (!videoUri) return;
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status === 'granted') {
      await MediaLibrary.saveToLibraryAsync(videoUri);
      Alert.alert('Success', 'Video saved to gallery!');
    } else {
      Alert.alert(
        'Permission denied',
        'Cannot save video without gallery permissions.'
      );
    }
  };

  const shareVideo = async () => {
    if (videoUri && (await Sharing.isAvailableAsync())) {
      await Sharing.shareAsync(videoUri);
    } else {
      Alert.alert('Error', 'Sharing is not available on this device');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Image to Video Converter</Text>

        <ImageSelector
          images={images}
          onAdd={pickImages}
          onRemove={removeImage}
        />

        <SettingsPanel settings={settings} onUpdate={setSettings} />

        <View style={styles.createBtnContainer}>
          <Button
            title="Create Video"
            onPress={handleCreateVideo}
            disabled={isProcessing || images.length < 3}
          />
        </View>

        {videoUri && !isProcessing && (
          <VideoResult
            videoUri={videoUri}
            onSave={saveVideo}
            onShare={shareVideo}
          />
        )}
      </ScrollView>

      <ProcessingModal
        visible={isProcessing}
        progress={progress}
        onCancel={handleCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  scrollContent: { padding: 20, paddingBottom: 50 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  createBtnContainer: { marginVertical: 10 },
});
