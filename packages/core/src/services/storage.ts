import { Address } from '../domain/address';

export interface StorageService {
  save(address: Address): Promise<void>;

  getAll(): Promise<Address[]>;

  delete(index: number): Promise<void>;

  clear(): Promise<void>;
}
