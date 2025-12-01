import AsyncStorage from '@react-native-async-storage/async-storage';
import { Address, StorageService } from '@cep-address-form/core';

const STORAGE_KEY = '@cep_address_form:addresses';

export class MobileStorageService implements StorageService {
  async save(address: Address): Promise<void> {
    try {
      const addresses = await this.getAll();
      addresses.push(address);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
    } catch (error) {
      console.error('Erro ao salvar endereço:', error);
      throw error;
    }
  }

  async getAll(): Promise<Address[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (!data) {
        return [];
      }
      return JSON.parse(data) as Address[];
    } catch (error) {
      console.error('Erro ao buscar endereços:', error);
      return [];
    }
  }

  async delete(index: number): Promise<void> {
    try {
      const addresses = await this.getAll();
      if (index >= 0 && index < addresses.length) {
        addresses.splice(index, 1);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
      }
    } catch (error) {
      console.error('Erro ao excluir endereço:', error);
      throw error;
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Erro ao limpar endereços:', error);
      throw error;
    }
  }
}

export const storageService = new MobileStorageService();

