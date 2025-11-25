import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StatusBar, Alert } from 'react-native';
import { useAssets } from '../hooks/useAssets';
import { AssetFormModal } from '../components/AssetFormModal';
import { styles } from './AssetsScreen.styles';
import { Asset } from '../types';

export const AssetsScreen = () => {
  const { assets, loading, refetch, addAsset, updateAsset, removeAsset } = useAssets();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);


  const handleCreate = () => {
    setEditingAsset(null);
    setModalVisible(true);
  };


  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setModalVisible(true);
  };


  const handleDelete = (id: number) => {
    Alert.alert(
      "Excluir Ativo",
      "Tem certeza? Essa ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: () => removeAsset(id) }
      ]
    );
  };

  if (loading && assets.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e293b" />
      
      <View style={styles.header}>
        <Text style={styles.title}>📦 Ativos de TI</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleCreate}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={assets}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={refetch}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum ativo cadastrado.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.assetName}>{item.name}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.assetSerial}>S/N: {item.serialNumber}</Text>
            

            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
                <Text style={styles.actionText}>✏️ Editar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => handleDelete(item.id)}>
                <Text style={[styles.actionText, styles.deleteText]}>🗑️ Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <AssetFormModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        initialData={editingAsset} 
        onSave={async (data) => {
          let success = false;
          if (editingAsset) {
            success = await updateAsset(editingAsset.id, data);
          } else {
            success = await addAsset(data);
          }
          
          if (success) setModalVisible(false);
        }}
      />
    </View>
  );
};