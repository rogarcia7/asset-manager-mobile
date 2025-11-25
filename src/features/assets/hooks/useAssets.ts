import { useState, useEffect, useCallback } from 'react';
import { Asset, AssetPayload } from '../types';
import { assetService } from '../../../api/assetService'; 

export const useAssets = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await assetService.getAll();
      setAssets(data);
      setError(null);
    } catch (err) {
      setError('Não foi possível conectar ao servidor.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addAsset = async (data: AssetPayload) => {
    try {
      await assetService.create(data);
      await fetchAssets();
      return true;
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar ativo');
      return false;
    }
  };

  const updateAsset = async (id: number, data: AssetPayload) => {
    try {
      // CORREÇÃO AQUI: Usando o método do serviço
      await assetService.update(id, data); 
      await fetchAssets();
      return true;
    } catch (err) {
      console.error(err);
      alert('Erro ao atualizar ativo');
      return false;
    }
  };

  const removeAsset = async (id: number) => {
    try {
      await assetService.delete(id);
      await fetchAssets();
    } catch (err) {
      console.error(err);
      alert('Erro ao deletar');
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  return { assets, loading, error, refetch: fetchAssets, addAsset, updateAsset, removeAsset };
};