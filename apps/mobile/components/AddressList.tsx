import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { type Address, formatCep } from '@cep-address-form/core';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { storageService } from '@/services/storage';
import { ConfirmDialog } from './ui/ConfirmDialog';
import Toast from 'react-native-toast-message';

interface AddressListProps {
  refreshTrigger?: number;
}

const LocationIcon = React.memo(({ size = 24, color = '#9333ea' }: { size?: number; color?: string }) => (
  <MaterialIcons name="location-on" size={size} color={color} />
));
LocationIcon.displayName = 'LocationIcon';

const TrashIcon = React.memo(({ size = 20, color = '#9ca3af' }: { size?: number; color?: string }) => (
  <MaterialIcons name="delete-outline" size={size} color={color} />
));
TrashIcon.displayName = 'TrashIcon';

function AddressListComponent({ refreshTrigger }: AddressListProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const fetchAddresses = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await storageService.getAll();
      setAddresses(data);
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
      await storageService.delete(deleteIndex);
      Toast.show({
        type: 'success',
        text1: 'Endereço excluído com sucesso!',
      });
      setDeleteIndex(null);
      fetchAddresses();
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Erro ao excluir endereço. Tente novamente.',
      });
    }
  }, [deleteIndex, fetchAddresses]);

  const handleCancelDelete = useCallback(() => {
    setDeleteIndex(null);
  }, []);

  const addressCountLabel = useMemo(
    () => `${addresses.length} ${addresses.length === 1 ? 'endereço' : 'endereços'}`,
    [addresses.length]
  );

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary[600]} />
          <Text style={[styles.loadingText, { color: colors.gray[500] }]}>
            Carregando...
          </Text>
        </View>
      </View>
    );
  }

  if (addresses.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.primary[50] }]}>
            <LocationIcon size={40} color={colors.primary[500]} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Nenhum endereço cadastrado
          </Text>
          <Text style={[styles.emptyText, { color: colors.gray[500] }]}>
            Comece adicionando seu primeiro endereço na aba Home
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.badgeContainer}>
        <View style={[styles.badge, { backgroundColor: colors.primary[100] }]}>
          <Text style={[styles.badgeText, { color: colors.primary[700] }]}>
            {addressCountLabel}
          </Text>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        <View style={styles.list}>
          {addresses.map((address, index) => (
            <View
              key={index}
              style={[
                styles.addressCard,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.gray[200],
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => handleDeleteClick(index)}
                style={styles.deleteButton}
                accessibilityLabel="Excluir endereço"
              >
                <TrashIcon size={20} color={colors.gray[400]} />
              </TouchableOpacity>
              <View style={styles.addressRow}>
                <Text style={[styles.addressLabel, { color: colors.gray[700] }]}>
                  CEP:
                </Text>
                <Text style={[styles.addressValue, { color: colors.text }]}>
                  {formatCep(address.cep)}
                </Text>
              </View>
              <View style={styles.addressRow}>
                <Text style={[styles.addressLabel, { color: colors.gray[700] }]}>
                  Estado:
                </Text>
                <Text style={[styles.addressValue, { color: colors.text }]}>
                  {address.estado}
                </Text>
              </View>
              <View style={styles.addressRow}>
                <Text style={[styles.addressLabel, { color: colors.gray[700] }]}>
                  Cidade:
                </Text>
                <Text style={[styles.addressValue, { color: colors.text }]}>
                  {address.cidade}
                </Text>
              </View>
              <View style={styles.addressRow}>
                <Text style={[styles.addressLabel, { color: colors.gray[700] }]}>
                  Logradouro:
                </Text>
                <Text style={[styles.addressValue, { color: colors.text }]}>
                  {address.logradouro}
                  {address.numero && (
                    <Text style={{ color: colors.text }}>
                      , {address.numero}
                    </Text>
                  )}
                  {address.complemento && (
                    <Text style={{ color: colors.gray[600] }}>
                      {' '}- {address.complemento}
                    </Text>
                  )}
                </Text>
              </View>
              <View style={styles.addressRow}>
                <Text style={[styles.addressLabel, { color: colors.gray[700] }]}>
                  Bairro:
                </Text>
                <Text style={[styles.addressValue, { color: colors.text }]}>
                  {address.bairro}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <ConfirmDialog
        isOpen={deleteIndex !== null}
        title="Excluir Endereço"
        message="Tem certeza que deseja excluir este endereço? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </View>
  );
}

export const AddressList = React.memo(AddressListComponent);
AddressList.displayName = 'AddressList';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  scrollView: {
    flex: 1,
  },
  badgeContainer: {
    paddingHorizontal: 4,
    paddingBottom: 16,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-end',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
  },
  list: {
    gap: 16,
  },
  addressCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    gap: 8,
    position: 'relative',
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    zIndex: 1,
  },
  addressRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  addressValue: {
    fontSize: 14,
  },
});

