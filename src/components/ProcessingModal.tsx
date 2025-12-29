import React from 'react';
import {
  View,
  Text,
  Modal,
  ActivityIndicator,
  Button,
  StyleSheet,
} from 'react-native';

interface Props {
  visible: boolean;
  progress: number;
  onCancel: () => void;
}

export const ProcessingModal: React.FC<Props> = ({
  visible,
  progress,
  onCancel,
}) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Rendering video...</Text>
          <ActivityIndicator
            size="large"
            color="#007AFF"
            style={{ marginVertical: 20 }}
          />
          <Text style={styles.progressText}>{progress}%</Text>
          <Button title="Cancel" color="red" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  title: { fontSize: 16, marginBottom: 10 },
  progressText: { fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
});
