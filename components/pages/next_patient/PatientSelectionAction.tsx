import { VStack } from '@/components/ui/vstack';
import React, { memo } from 'react';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { icons } from 'lucide-react-native';
import { MotiView } from 'moti';
import { usePatientsPageSelectors } from './PatientsPageContext';

export const PatientSelectionAction: React.NamedExoticComponent = memo(() => {
  const { selectedCount } = usePatientsPageSelectors();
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
        className={'bsolute bottom-0 h-v-14 w-full bg-background-secondary'}
      >
        <VStack className="w-full flex-1">
          <HStack className="flex-1 items-center justify-between px-4 py-3">
            <ActionBtn
              iconName={'Share2'}
              label="Partager"
              bgClassName="bg-violet-500"
            />
            <ActionBtn
              iconName="ScanEye"
              label="Voir"
              bgClassName="bg-blue-500"
            />
            <ActionBtn
              iconName="Trash2"
              label="Supprimer"
              bgClassName="bg-red-500"
            />
          </HStack>
        </VStack>
      </MotiView>
    </React.Fragment>
  );
});

interface ActionBtnProps {
  label: string;
  iconName: keyof typeof icons;
  bgClassName: string;
}
const ActionBtn: React.FC<ActionBtnProps> = ({
  label,
  iconName,
  bgClassName,
}) => {
  const LucideIcon = icons[iconName];
  return (
    <React.Fragment>
      <Button className={`rounded-xl py-1 ${bgClassName}`}>
        <ButtonIcon as={LucideIcon} className="h-3 w-3" />
        <ButtonText className="py-0 font-h4 text-xs font-medium">
          {label}
        </ButtonText>
      </Button>
    </React.Fragment>
  );
};
