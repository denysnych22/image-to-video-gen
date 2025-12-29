import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { AppSettings } from '../types/types';

interface Props {
  settings: AppSettings;
  onUpdate: (newSettings: AppSettings) => void;
}

export const SettingsPanel: React.FC<Props> = ({ settings, onUpdate }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>2. Settings:</Text>

      <View style={styles.row}>
        <Text>Quality: </Text>
        <View style={styles.btnGroup}>
          <Button
            title="720p"
            onPress={() => onUpdate({ ...settings, resolution: '720p' })}
            color={settings.resolution === '720p' ? '#007AFF' : 'gray'}
          />
          <Button
            title="1080p"
            onPress={() => onUpdate({ ...settings, resolution: '1080p' })}
            color={settings.resolution === '1080p' ? '#007AFF' : 'gray'}
          />
        </View>
      </View>

      <View style={styles.row}>
        <Text>Slide Duration (sec): </Text>
        <View style={styles.btnGroup}>
          {[2, 3, 4].map((d) => (
            <Button
              key={d}
              title={`${d}s`}
              onPress={() => onUpdate({ ...settings, duration: d as any })}
              color={settings.duration === d ? '#007AFF' : 'gray'}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
  },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  btnGroup: { flexDirection: 'row', gap: 5 },
});
