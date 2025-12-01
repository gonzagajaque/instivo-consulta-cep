'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { type Address } from '@cep-address-form/core';
import { formatCep } from '@cep-address-form/core';
import { ConfirmDialog } from './ui/ConfirmDialog';

interface AddressListProps {
  refreshTrigger?: number;
}

function AddressListComponent({ refreshTrigger }: AddressListProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const fetchAddresses = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/address');
      if (response.ok) {
        const data = await response.json();
        setAddresses(data);
      }
    } catch (error) {
      console.error('Erro ao buscar endereços:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [refreshTrigger, fetchAddresses]);

  const handleDeleteClick = useCallback((index: number) => {
    setDeleteIndex(index);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (deleteIndex === null) return;

    try {
      const response = await fetch(`/api/address?index=${deleteIndex}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir endereço');
      }

      toast.success('Endereço excluído com sucesso!');
      setDeleteIndex(null);
      fetchAddresses();
    } catch {
      toast.error('Erro ao excluir endereço. Tente novamente.');
    }
  }, [deleteIndex, fetchAddresses]);

  const handleCancelDelete = useCallback(() => {
    setDeleteIndex(null);
  }, []);

  const boxIcon = useMemo(
    () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
      />
    </svg>
    ),
    []
  );

  const locationIcon = useMemo(
    () => (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
    ),
    []
  );

  const trashIcon = useMemo(
    () => (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
    ),
    []
  );

  const addressCountLabel = useMemo(
    () =>
      `${addresses.length} ${addresses.length === 1 ? 'endereço cadastrado' : 'endereços cadastrados'}`,
    [addresses.length]
  );

  if (isLoading) {
    return (
      <div className="card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="text-primary-600" aria-hidden="true">{boxIcon}</div>
            <h2 className="text-2xl font-bold text-gray-900">
              Endereços Cadastrados
            </h2>
          </div>
        </div>
        <p className="text-gray-500" role="status" aria-live="polite">Carregando...</p>
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="text-primary-600" aria-hidden="true">{boxIcon}</div>
            <h2 className="text-2xl font-bold text-gray-900">
              Endereços Cadastrados
            </h2>
          </div>
          <span 
            className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-sm font-medium"
            aria-label="0 endereços cadastrados"
          >
            0 endereços
          </span>
        </div>
        <div className="text-center py-12" role="status" aria-live="polite">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-50 flex items-center justify-center" aria-hidden="true">
            <div className="text-primary-500">{locationIcon}</div>
          </div>
          <p className="text-lg font-semibold text-gray-900 mb-2">
            Nenhum endereço cadastrado
          </p>
          <p className="text-sm text-gray-500 max-w-xs mx-auto">
            Comece adicionando seu primeiro endereço usando o formulário ao lado
          </p>
      </div>
    </div>
  );
  }

  return (
    <div className="card p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="text-primary-600" aria-hidden="true">{boxIcon}</div>
            <h2 className="text-2xl font-bold text-gray-900">
              Endereços Cadastrados
            </h2>
          </div>
          <span 
            className="px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-sm font-medium"
            aria-label={addressCountLabel}
          >
            {addresses.length} {addresses.length === 1 ? 'endereço' : 'endereços'}
          </span>
        </div>
      <div className="space-y-4">
        {addresses.map((address, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 card-hover hover:border-primary-300 transition-all duration-200 relative"
          >
            <button
              type="button"
              onClick={() => handleDeleteClick(index)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-600 focus-visible-ring transition-colors rounded"
              aria-label={`Excluir endereço ${index + 1}: ${address.logradouro}, ${address.numero}, ${address.cidade}`}
            >
              {trashIcon}
            </button>
            <div className="space-y-2 text-sm pr-10">
              <div>
                <span className="font-semibold text-gray-700">CEP:</span>{' '}
                <span className="text-gray-900">{formatCep(address.cep)}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Estado:</span>{' '}
                <span className="text-gray-900">{address.estado}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Cidade:</span>{' '}
                <span className="text-gray-900">{address.cidade}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">
                  Logradouro:
                </span>{' '}
                <span className="text-gray-900">{address.logradouro}</span>
                {address.numero && (
                  <span className="text-gray-900">, {address.numero}</span>
                )}
                {address.complemento && (
                  <span className="text-gray-600"> - {address.complemento}</span>
                )}
              </div>
              <div>
                <span className="font-semibold text-gray-700">Bairro:</span>{' '}
                <span className="text-gray-900">{address.bairro}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ConfirmDialog
        isOpen={deleteIndex !== null}
        title="Excluir Endereço"
        message="Tem certeza que deseja excluir este endereço? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}

const AddressListMemo = React.memo(AddressListComponent);
AddressListMemo.displayName = 'AddressList';
export const AddressList = AddressListMemo;

