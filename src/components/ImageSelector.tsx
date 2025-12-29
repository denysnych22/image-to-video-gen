import React from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  Button,
  StyleSheet,
} from 'react-native';
import { ImageItem } from '../types/types';

interface Props {
  images: ImageItem[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export const ImageSelector: React.FC<Props> = ({ images, onAdd, onRemove }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>1. Selected Images ({images.length}/5):</Text>

      <FlatList
        horizontal
        data={images}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.uri }} style={styles.thumbnail} />
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => onRemove(item.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No photos selected</Text>
        }
      />

      <Button
        title="Add Photos"
        onPress={onAdd}
        disabled={images.length >= 5}
      />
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
  listContent: { padding: 10, paddingRight: 20 },
  imageContainer: {
    marginRight: 15,
    position: 'relative',
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  thumbnail: { width: 90, height: 90, borderRadius: 8 },
  removeBtn: {
    position: 'absolute',
    right: -8,
    top: -8,
    backgroundColor: '#ff4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    borderWidth: 1.5,
    borderColor: 'white',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  removeBtnText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: -1,
  },
  emptyText: { color: 'gray', fontStyle: 'italic', marginBottom: 10 },
});
