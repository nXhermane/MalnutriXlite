import { VStack } from '@/components/ui/vstack';
import React, { memo, useState } from 'react';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { icons } from 'lucide-react-native';
import { MotiView } from 'moti';
import {
  usePatientsPageSelectors,
  usePatientsPageActions,
  usePatientsPageState,
} from './PatientsPageContext';
import { Alert } from 'react-native';
import { DeletePatientModal } from './DeletePatientModal';

export const PatientSelectionAction: React.NamedExoticComponent = memo(() => {
  const { selectedCount, selectedPatients } = usePatientsPageSelectors();
  const { selectedPatientIds } = usePatientsPageState();
  const { clearSelection, setError, setLoading } = usePatientsPageActions();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Fonctions d'actions asynchrones avec gestion d'état de chargement
  const handleView = async () => {
    if (selectedPatients.length === 0) return;

    try {
      setLoadingAction('view');
      console.log('Navigation vers le patient:', selectedPatients[0].id);
      clearSelection();
    } catch (error) {
      Alert.alert('Erreur', "Impossible d'afficher le patient sélectionné");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleShare = async () => {
    if (selectedPatients.length === 0) return;

    try {
      setLoadingAction('share');
      // Logique de partage - à implémenter selon les besoins
      const patientNames = selectedPatients.map(p => p.name).join(', ');
      Alert.alert('Partage', `Partage des patients: ${patientNames}`);
      clearSelection();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager les patients sélectionnés');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = async () => {
    if (selectedPatients.length === 0) return;
    setLoadingAction('delete');
  };

  if (selectedCount === 0) return null;
  return (
    <React.Fragment>
      <MotiView
        from={{
          translateY: 50,
          opacity: 0.1,
        }}
        animate={{
          translateY: 0,
          opacity: 1,
        }}
        transition={{
          type: 'spring',
          duration: 500,
        }}
        exit={{ translateY: -50 }}
        exitTransition={{
          type: 'timing',
          delay: 300,
        }}
        className={
          'elevation-2xl bottom-0 h-v-14 w-full rounded-s-xl bg-background-secondary'
        }
      >
        <VStack className="w-full flex-1">
          <HStack className="flex-1 items-center justify-between px-4 py-3">
            <ActionBtn
              iconName={'Share2'}
              label="Partager"
              bgClassName="bg-violet-500"
              onPress={handleShare}
              isLoading={loadingAction === 'share'}
            />
            <ActionBtn
              iconName="ScanEye"
              label="Voir"
              bgClassName="bg-blue-500"
              onPress={handleView}
              isLoading={loadingAction === 'view'}
            />
            <ActionBtn
              iconName="Trash2"
              label="Supprimer"
              bgClassName="bg-red-500"
              onPress={handleDelete}
              isLoading={loadingAction === 'delete'}
            />
          </HStack>
        </VStack>
      </MotiView>
      <DeletePatientModal
        isVisible={loadingAction === 'delete'}
        onClose={() => {
          setLoadingAction(null);
          clearSelection();
        }}
        selectedPatientIds={selectedPatientIds}
      />
    </React.Fragment>
  );
});

interface ActionBtnProps {
  label: string;
  iconName: keyof typeof icons;
  bgClassName: string;
  onPress?: () => void;
  isLoading?: boolean;
}
const ActionBtn: React.FC<ActionBtnProps> = ({
  label,
  iconName,
  bgClassName,
  onPress,
  isLoading = false,
}) => {
  const LucideIcon = icons[iconName];
  return (
    <React.Fragment>
      <Button
        className={`rounded-xl py-1 ${bgClassName}`}
        onPress={onPress}
        disabled={isLoading}
      >
        <ButtonIcon as={LucideIcon} className="h-3 w-3 text-white" />
        <ButtonText className="py-0 font-h4 text-xs font-medium text-white">
          {isLoading ? 'Chargement...' : label}
        </ButtonText>
      </Button>
    </React.Fragment>
  );
};
