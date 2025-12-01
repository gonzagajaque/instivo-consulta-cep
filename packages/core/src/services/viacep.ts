import axios, { AxiosInstance } from 'axios';
import { Address, ViaCepResponse } from '../domain/address';
import { normalizeCep } from '../utils/cep';

class ViaCepService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'https://viacep.com.br/ws',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async fetchAddressByCep(cep: string): Promise<Address | null> {
    try {
      const normalizedCep = normalizeCep(cep);

      if (normalizedCep.length !== 8) {
        return null;
      }

      const response = await this.client.get<ViaCepResponse>(
        `/${normalizedCep}/json/`
      );

      const data = response.data;

      if (data.erro || !data.cep) {
        return null;
      }

      return {
        cep: normalizeCep(data.cep),
        logradouro: data.logradouro || '',
        numero: '',
        complemento: data.complemento || undefined,
        bairro: data.bairro || '',
        cidade: data.localidade || '',
        estado: data.uf || '',
      };
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      return null;
    }
  }
}

export const viaCepService = new ViaCepService();
