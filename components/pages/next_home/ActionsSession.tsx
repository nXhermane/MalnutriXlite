import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import React, { memo, useState } from 'react';
import {
  BellPlus,
  icons,
  LucideIcon,
  UserPlus,
  Weight,
} from 'lucide-react-native';
import { Center } from '@/components/ui/center';
import { Icon } from '@/components/ui/icon';
import { motify } from 'moti';
import { Pressable } from '@/components/ui/pressable';
import { AddPatientModal } from '../next_patient';
import { FadeInCardX } from '@/components/custom/motion';
import { QuickDiagnosticModal } from '../tools/DiagnosticTools/next';

export const QuickActionSession: React.NamedExoticComponent = memo(() => {
  const [showAddPatientModal, setShowAddPatientModal] =
    useState<boolean>(false);
  const [showQuickDiagnosticModal, setShowQuickDiagnosticModal] =
    useState<boolean>(false);

  return (
    <React.Fragment>
      <VStack className="w-full flex-1">
        <HStack className="items-center px-4">
          <Text className="font-h4 text-base font-medium">Actions rapides</Text>
        </HStack>

        <HStack className="justify-between gap-2 px-4 py-2">
          <QuickActionItem
            label="Nouveau patient"
            icon={UserPlus}
            onPress={() => setShowAddPatientModal(true)}
          />
          <QuickActionItem label="Nouveau rappel" icon={BellPlus} />
          <QuickActionItem
            label="Diagnostic"
            icon={Weight}
            onPress={() => setShowQuickDiagnosticModal(true)}
          />
        </HStack>
      </VStack>
      <AddPatientModal
        isVisible={showAddPatientModal}
        onClose={() => {
          setShowAddPatientModal(false);
        }}
      />
      <QuickDiagnosticModal
        isVisible={showQuickDiagnosticModal}
        onClose={() => setShowQuickDiagnosticModal(false)}
      />
    </React.Fragment>
  );
});

interface QuickActionItemProps {
  label: string;
  icon: LucideIcon;
  onPress?: () => void;
}

const QuickActionItem: React.NamedExoticComponent<QuickActionItemProps> = memo(
  ({ icon, label, onPress }) => {
    const [pressed, setPressed] = useState<boolean>(false);
    const MotiVStack = motify(VStack)();
    return (
      <React.Fragment>
        <MotiVStack
          from={{
            scale: 1,
          }}
          animate={{
            scale: pressed ? 0.8 : 1,
          }}
          transition={{
            type: 'timing',
            delay: 300,
          }}
          className="flex-1 items-center rounded-lg bg-background-secondary px-3 py-4"
        >
          <Pressable
            className="flex-1 items-center justify-center gap-[3px]"
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            onPress={() => {
              onPress && onPress();
            }}
          >
            <Center className="rounded-base bg-primary-c_light/10 px-3 py-3">
              <Icon as={icon} className="text-primary-c_light" size={'md'} />
            </Center>
            <Text
              numberOfLines={1}
              className="font-light text-xs text-typography-primary"
            >
              {label}
            </Text>
          </Pressable>
        </MotiVStack>
      </React.Fragment>
    );
  }
);
