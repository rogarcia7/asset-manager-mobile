import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Asset, AssetPayload } from '../types';
import { AssetScanner } from './AssetScanner';
import { styles } from './AssetFormModal.styles';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (data: AssetPayload) => Promise<void>;
  initialData?: Asset | null; 
}

const STATUS_OPTIONS = ['Em Estoque', 'Em Uso', 'Manutenção', 'Descomissionado'];

export const AssetFormModal = ({ visible, onClose, onSave, initialData }: Props) => {
  const [serialNumber, setSerialNumber] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('Em Estoque');
  const [purchaseDate, setPurchaseDate] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);


  useEffect(() => {
    if (visible) {
      if (initialData) {
        setSerialNumber(initialData.serialNumber);
        setName(initialData.name);
        setStatus(initialData.status);

        setPurchaseDate(initialData.purchaseDate ? initialData.purchaseDate.split('T')[0] : '');
      } else {

        setSerialNumber('');
        setName('');
        setStatus('Em Estoque');
        setPurchaseDate(new Date().toISOString().split('T')[0]); 
      }
    }
  }, [visible, initialData]);

  const handleSave = async () => {
    if (!serialNumber || !name) return alert('Serial e Nome são obrigatórios!');
    
    setLoading(true);
    await onSave({
      serialNumber,
      name,
      status,
      purchaseDate: purchaseDate ? new Date(purchaseDate).toISOString() : null
    });
    setLoading(false);
    onClose();
  };

  return (
    <>
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.title}>
                {initialData ? 'Editar Ativo' : 'Novo Ativo'}
              </Text>


              <Text style={styles.label}>Serial Number</Text>
              <TextInput 
                style={styles.input} 
                value={serialNumber} 
                onChangeText={setSerialNumber}
                placeholder="Digite ou escaneie..." 
                placeholderTextColor="#475569"
              />
              <TouchableOpacity style={styles.scanButton} onPress={() => setScannerVisible(true)}>
                <Text style={styles.scanButtonText}>📷 Ler Código de Barras</Text>
              </TouchableOpacity>


              <Text style={styles.label}>Nome do Equipamento</Text>
              <TextInput 
                style={styles.input} 
                value={name} 
                onChangeText={setName}
                placeholder="Ex: Notebook Dell" 
                placeholderTextColor="#475569"
              />


              <Text style={styles.label}>Data de Compra (AAAA-MM-DD)</Text>
              <TextInput 
                style={styles.input} 
                value={purchaseDate} 
                onChangeText={setPurchaseDate}
                placeholder="2023-01-01" 
                placeholderTextColor="#475569"
                keyboardType="numbers-and-punctuation"
              />

              <Text style={styles.label}>Status</Text>
              <View style={styles.statusContainer}>
                {STATUS_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.statusButton, status === opt && styles.statusButtonActive]}
                    onPress={() => setStatus(opt)}
                  >
                    <Text style={[styles.statusText, status === opt && styles.statusTextActive]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>


              <View style={styles.actions}>
                <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={loading}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Salvar</Text>}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <AssetScanner 
        visible={scannerVisible} 
        onClose={() => setScannerVisible(false)} 
        onScan={(code) => {
          setSerialNumber(code);
          setScannerVisible(false);
        }}
      />
    </>
  );
};