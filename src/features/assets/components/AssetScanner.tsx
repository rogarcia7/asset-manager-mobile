import React, { useState, useEffect } from 'react';
import { View, Modal, TouchableOpacity, Button, Text, StatusBar } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { styles } from './AssetScanner.styles';

interface Props {
  visible: boolean;
  onClose: () => void;
  onScan: (code: string) => void;
}

export const AssetScanner = ({ visible, onClose, onScan }: Props) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);


  useEffect(() => {
    if (visible) {
      setScanned(false);
    }
  }, [visible]);


  if (!permission) {
    return <View style={styles.container} />;
  }


  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.permissionOverlay}>
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionTitle}>Permissão Necessária</Text>
            <Text style={styles.permissionText}>
              O WipeGarcia precisa de acesso à câmera para ler o Serial Number do HD/SSD.
            </Text>
            <View style={styles.permissionButtons}>
              <Button onPress={requestPermission} title="Conceder Permissão" />
              <View style={{ marginTop: 10 }}>
                <Button onPress={onClose} title="Cancelar" color="#ef4444" />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (!scanned) {
      setScanned(true);
      onScan(data);

    }
  };

  return (
    <Modal 
      visible={visible} 
      animationType="slide" 
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" />
        
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "ean13", "code128", "code39"],
          }}
        >
          <View style={styles.overlay}>

            <View style={styles.topOverlay}>
              <Text style={styles.instructionText}>Aponte a câmera para o Serial Number</Text>
            </View>
            

            <View style={styles.middleRow}>
              <View style={styles.sideOverlay} />
              <View style={styles.scanFrame} />
              <View style={styles.sideOverlay} />
            </View>


            <View style={styles.bottomOverlay}>
              <Text style={[styles.instructionText, { marginBottom: 20, fontSize: 14, opacity: 0.8 }]}>
                O código será lido automaticamente
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </CameraView>
      </View>
    </Modal>
  );
};