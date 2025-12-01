'use client';

import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  addressSchema,
  type AddressFormData,
  viaCepService,
  normalizeCep,
} from '@cep-address-form/core';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

interface AddressFormProps {
  onSaveSuccess?: () => void;
}

function AddressFormComponent({ onSaveSuccess }: AddressFormProps) {
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cepInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
    setError,
    clearErrors,
    trigger,
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    mode: 'onBlur',
    defaultValues: {
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
    },
  });

  const cepValue = watch('cep');

  const fetchAddressByCep = useCallback(async (cep: string) => {
    if (cep.length !== 8) {
      return;
    }

    setIsLoadingCep(true);
    clearErrors('cep');

    try {
      const address = await viaCepService.fetchAddressByCep(cep);

      if (address) {
        setValue('logradouro', address.logradouro, { shouldValidate: true });
        setValue('numero', address.numero || '', { shouldValidate: true });
        setValue('complemento', address.complemento || '', {
          shouldValidate: true,
        });
        setValue('bairro', address.bairro, { shouldValidate: true });
        setValue('cidade', address.cidade, { shouldValidate: true });
        setValue('estado', address.estado.toUpperCase(), {
          shouldValidate: true,
        });
        toast.success('Endereço encontrado!');
      } else {
        setError('cep', {
          type: 'manual',
          message: 'CEP não encontrado. Verifique e tente novamente.',
        });
        toast.error('CEP não encontrado');
      }
    } catch (error) {
      setError('cep', {
        type: 'manual',
        message: 'Erro ao buscar CEP. Tente novamente.',
      });
      toast.error('Erro ao buscar CEP');
    } finally {
      setIsLoadingCep(false);
    }
  }, [setValue, setError, clearErrors]);

  useEffect(() => {
    const cep = normalizeCep(cepValue || '');
    if (cep.length === 8 && !isLoadingCep) {
      const timeoutId = setTimeout(() => {
        fetchAddressByCep(cep);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [cepValue, isLoadingCep, fetchAddressByCep]);

  const handleCepBlur = useCallback(async () => {
    const cep = normalizeCep(cepValue || '');
    if (cep.length === 8 && !isLoadingCep) {
      await fetchAddressByCep(cep);
    }
  }, [cepValue, isLoadingCep, fetchAddressByCep]);

  const handleClear = useCallback(() => {
    reset();
    clearErrors();
    cepInputRef.current?.focus();
    toast.info('Formulário limpo');
  }, [reset, clearErrors]);

  const onSubmit = useCallback(async (data: AddressFormData) => {
    setIsSaving(true);

    try {
      const response = await fetch('/api/address', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Erro ao salvar endereço');
      }

      toast.success('Endereço salvo com sucesso!');
      reset();
      onSaveSuccess?.();
    } catch (error) {
      toast.error('Erro ao salvar endereço. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }, [reset, onSaveSuccess]);

  const handleFormSubmit = useMemo(
    () =>
      handleSubmit(onSubmit, (errors) => {
    const firstErrorField = Object.keys(errors)[0] as keyof AddressFormData;
    const firstErrorElement = document.querySelector(
      `[name="${firstErrorField}"]`
    ) as HTMLInputElement;
    firstErrorElement?.focus();
    toast.error('Por favor, corrija os erros no formulário');
      }),
    [handleSubmit, onSubmit]
  );

  const searchIcon = useMemo(
    () => (
    <svg
      className="w-5 h-5 text-gray-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
    ),
    []
  );

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="card p-6 sm:p-8"
    >
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Novo Endereço
        </h2>
      </div>

      <div>
        {/* @ts-expect-error */}
        <Controller
          name="cep"
          control={control}
          render={({ field }) => {
            const { onChange, onBlur, value, name, ref } = field;
            return (
              <div className="relative">
                <Input
                  name={name}
                  value={value || ''}
                  onChange={onChange}
                  ref={(e) => {
                    if (typeof ref === 'function') {
                      ref(e);
                    }
                    if (e) {
                      (cepInputRef as React.MutableRefObject<HTMLInputElement | null>).current = e;
                    }
                  }}
                  label="CEP"
                  mask="99999-999"
                  maskChar={null}
                  placeholder="00000-000"
                  error={errors.cep?.message}
                  required
                  onBlur={(e) => {
                    onBlur();
                    handleCepBlur();
                  }}
                  disabled={isLoadingCep}
                  aria-describedby={errors.cep ? 'cep-error' : undefined}
                  className="pr-10"
                />
                <div 
                  className="absolute right-3 top-[38px] pointer-events-none"
                  aria-hidden="true"
                >
                  {searchIcon}
                </div>
              </div>
            );
          }}
        />
        {isLoadingCep && (
          <p className="text-sm text-primary-600 mt-1" aria-live="polite">
            Buscando endereço...
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 mt-4">
          <Input
            {...register('logradouro')}
            label="Logradouro"
            placeholder="Rua, Avenida, etc."
            error={errors.logradouro?.message}
            required
          />
        </div>

        <Input
          {...register('numero')}
          label="Número"
          placeholder="123"
          error={errors.numero?.message}
          required
        />

        <div className="md:col-span-2">
          <Input
            {...register('complemento')}
            label="Complemento"
            placeholder="Apartamento, Bloco, etc. (opcional)"
            error={errors.complemento?.message}
          />
        </div>

        <Input
          {...register('bairro')}
          label="Bairro"
          placeholder="Nome do bairro"
          error={errors.bairro?.message}
          required
        />

        <Input
          {...register('estado')}
          label="Estado"
          placeholder="UF"
          error={errors.estado?.message}
          required
          maxLength={2}
          style={{ textTransform: 'uppercase' }}
          onChange={(e) => {
            const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
            setValue('estado', value, { shouldValidate: true });
          }}
        />

        <div className="md:col-span-2">
          <Input
            {...register('cidade')}
            label="Cidade"
            placeholder="Nome da cidade"
            error={errors.cidade?.message}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={handleClear}
          className="w-full"
          aria-label="Limpar formulário"
        >
          Limpar
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSaving}
          className="w-full"
          aria-label={isSaving ? 'Salvando endereço...' : 'Salvar endereço'}
        >
          Salvar
        </Button>
      </div>
    </form>
  );
}

export const AddressForm = React.memo(AddressFormComponent);

