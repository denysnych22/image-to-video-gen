import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

interface Props {
  videoUri: string;
  onSave: () => void;
  onShare: () => void;
}

export const VideoResult: React.FC<Props> = ({ videoUri, onSave, onShare }) => {
  return (
    <View style={styles.resultSection}>
      <Text style={styles.label}>Result:</Text>
      <Video
        source={{ uri: videoUri }}
        style={styles.video}
        useNativeControls
        resizeMode={ResizeMode.CONTAIN}
        isLooping
      />
      <View style={styles.row}>
        <Button title="Save to Gallery" onPress={onSave} />
        <Button title="Share" onPress={onShare} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  resultSection: { marginTop: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  video: {
    width: '100%',
    height: 200,
    backgroundColor: 'black',
    marginBottom: 10,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});
