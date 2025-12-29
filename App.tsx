import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { StyleSheet, Text, TouchableOpacity, View, StatusBar, Linking } from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torchOn, setTorchOn] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);

  const isProcessing = useRef(false);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Preciso de acesso à câmera</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
          <Text style={styles.permissionText}>Permitir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (isProcessing.current) return;
    
    isProcessing.current = true;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    setScannedData(data);
  };

  const closePopup = () => {
    setScannedData(null);
    setTimeout(() => {
        isProcessing.current = false;
    }, 1000);
  };

  const handleAction = async () => {
    if (!scannedData) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (scannedData.startsWith('http')) {
      Linking.openURL(scannedData).catch(() => alert("URL inválida"));
    } else {
      await Clipboard.setStringAsync(scannedData);
      alert("Copiado!");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <CameraView 
        style={StyleSheet.absoluteFill} 
        facing={facing} 
        enableTorch={torchOn}
        onBarcodeScanned={handleBarCodeScanned}
      />

      {/* OVERLAY: Visual Only (Pass-through touches) */}
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.scannerFrame} />
      </View>

      <SafeAreaView style={styles.uiContainer}>
        
        {/* RESULT POPUP */}
        {scannedData && (
          <View style={styles.popup}>
            <View style={styles.popupText}>
              <Text style={styles.popupLabel}>Detectado</Text>
              <Text style={styles.popupContent} numberOfLines={1}>{scannedData}</Text>
            </View>
            <View style={styles.popupButtons}>
              <TouchableOpacity onPress={closePopup} style={styles.iconBtn}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleAction} style={styles.actionBtn}>
                <Text style={styles.actionBtnText}>
                    {scannedData.startsWith('http') ? 'Abrir' : 'Copiar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* CONTROLS (Only visible when NOT scanning) */}
        {!scannedData && (
          <View style={styles.controls}>
            <TouchableOpacity 
              style={styles.controlBtn} 
              onPress={() => setFacing(current => (current === 'back' ? 'front' : 'back'))}
            >
              <FontAwesome6 name="camera-rotate" size={20} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlBtn, { backgroundColor: torchOn ? '#fff' : 'rgba(0,0,0,0.5)' }]} 
              onPress={() => setTorchOn(t => !t)}
            >
              <Ionicons name={torchOn ? "flash" : "flash-off"} size={20} color={torchOn ? "#000" : "#fff"} />
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  message: { color: 'white', textAlign: 'center', marginTop: 100 },
  permissionButton: { alignSelf: 'center', marginTop: 20, backgroundColor: '#0A84FF', padding: 10, borderRadius: 8 },
  permissionText: { color: 'white' },
  
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  scannerFrame: { width: 220, height: 220, borderWidth: 2, borderColor: '#fff', borderRadius: 20, opacity: 0.5 },
  
  uiContainer: { flex: 1, justifyContent: 'flex-end', paddingBottom: 40 },
  
  popup: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(20,20,20,0.95)',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  popupText: { flex: 1 },
  popupLabel: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  popupContent: { color: 'white', fontSize: 16, fontWeight: '600', marginTop: 4 },
  
  popupButtons: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  iconBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 50 },
  actionBtn: { paddingVertical: 10, paddingHorizontal: 16, backgroundColor: '#0A84FF', borderRadius: 50 },
  actionBtnText: { color: 'white', fontWeight: 'bold' },

  controls: { flexDirection: 'row', justifyContent: 'space-evenly', width: '100%' },
  controlBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
});