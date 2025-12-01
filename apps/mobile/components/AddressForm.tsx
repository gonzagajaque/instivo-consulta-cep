import React, { useRef, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Toast from 'react-native-toast-message';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  addressSchema,
  type AddressFormData,
  viaCepService,
  normalizeCep,
} from '@cep-address-form/core';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { storageService } from '@/services/storage';

const SearchIcon = React.memo(({ size = 20, color = '#9ca3af' }: { size?: number; color?: string }) => (
  <MaterialIcons name="search" size={size} color={color} />
));
SearchIcon.displayName = 'SearchIcon';

function AddressFormComponent() {
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cepInputRef = useRef<TextInput>(null);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
    setError,
    clearErrors,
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

  const handleCepBlur = useCallback(async () => {
    const cep = normalizeCep(cepValue || '');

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
        Toast.show({
          type: 'success',
          text1: 'Endereço encontrado!',
        });
      } else {
        setError('cep', {
          type: 'manual',
          message: 'CEP não encontrado. Verifique e tente novamente.',
        });
        Toast.show({
          type: 'error',
          text1: 'CEP não encontrado',
        });
      }
      } catch {
        setError('cep', {
          type: 'manual',
          message: 'Erro ao buscar CEP. Tente novamente.',
        });
        Toast.show({
          type: 'error',
          text1: 'Erro ao buscar CEP',
        });
      } finally {
      setIsLoadingCep(false);
    }
  }, [cepValue, setValue, setError, clearErrors]);

  const handleClear = useCallback(() => {
    reset();
    clearErrors();
    cepInputRef.current?.focus();
    Toast.show({
      type: 'info',
      text1: 'Formulário limpo',
    });
  }, [reset, clearErrors]);

  const onSubmit = useCallback(async (data: AddressFormData) => {
    setIsSaving(true);

    try {
      await storageService.save(data);
      Toast.show({
        type: 'success',
        text1: 'Endereço salvo!',
        text2: 'Verifique em Endereços',
      });
      reset();
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Erro ao salvar endereço. Tente novamente.',
      });
    } finally {
      setIsSaving(false);
    }
  }, [reset]);

  const handleFormSubmit = useMemo(
    () =>
      handleSubmit(onSubmit, () => {
    Toast.show({
      type: 'error',
      text1: 'Por favor, corrija os erros no formulário',
    });
      }),
    [handleSubmit, onSubmit]
  );

  return (
    <View style={[styles.card, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Novo Endereço</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <Controller
            name="cep"
            control={control}
            render={({ field: { onChange, onBlur, value } }) => (
              <View>
                <Input
                  ref={cepInputRef}
                  label="CEP"
                  mask="99999-999"
                  maskChar={null}
                  placeholder="00000-000"
                  value={value || ''}
                  onChangeText={onChange}
                  error={errors.cep?.message}
                  required
                  onBlur={() => {
                    onBlur();
                    handleCepBlur();
                  }}
                  editable={!isLoadingCep}
                  rightIcon={<SearchIcon size={20} color={colors.gray[400]} />}
                />
                {isLoadingCep && (
                  <Text style={[styles.loadingText, { color: colors.primary[600] }]}>
                    Buscando endereço...
                  </Text>
                )}
              </View>
            )}
          />
        </View>

        <Controller
          name="logradouro"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Logradouro"
              placeholder="Rua, Avenida, etc."
              value={value || ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.logradouro?.message}
              required
            />
          )}
        />

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Controller
              name="numero"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Número"
                  placeholder="123"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.numero?.message}
                  required
                />
              )}
            />
          </View>
          <View style={styles.halfWidth}>
            <Controller
              name="complemento"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Complemento"
                  placeholder="Apartamento, Bloco, etc. (opcional)"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.complemento?.message}
                />
              )}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Controller
              name="bairro"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Bairro"
                  placeholder="Nome do bairro"
                  value={value || ''}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.bairro?.message}
                  required
                />
              )}
            />
          </View>
          <View style={styles.halfWidth}>
            <Controller
              name="estado"
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Estado"
                  placeholder="UF"
                  value={value || ''}
                  onChangeText={(text) => {
                    const normalized = text.toUpperCase().replace(/[^A-Z]/g, '');
                    onChange(normalized);
                    setValue('estado', normalized, { shouldValidate: true });
                  }}
                  onBlur={onBlur}
                  error={errors.estado?.message}
                  required
                  maxLength={2}
                  autoCapitalize="characters"
                />
              )}
            />
          </View>
        </View>

        <Controller
          name="cidade"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Cidade"
              placeholder="Nome da cidade"
              value={value || ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.cidade?.message}
              required
            />
          )}
        />

        <View style={styles.buttonsContainer}>
          <View style={styles.buttonWrapper}>
            <Button
              variant="secondary"
              onPress={handleClear}
              style={styles.button}
            >
              Limpar
            </Button>
          </View>
          <View style={styles.buttonWrapper}>
            <Button
              variant="primary"
              onPress={handleFormSubmit}
              isLoading={isSaving}
              style={styles.button}
            >
              Salvar
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export const AddressForm = React.memo(AddressFormComponent);
AddressForm.displayName = 'AddressForm';

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  loadingText: {
    fontSize: 14,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  buttonWrapper: {
    flex: 1,
  },
  button: {
    width: '100%',
  },
});

