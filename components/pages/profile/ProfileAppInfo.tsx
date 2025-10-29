import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { CORE_CONFIG, version } from '@/adapter/config/core';
import { AppConstants } from '@/src/constants';
import React from 'react';

export interface ProfileAppInfoProps {
  lastUpdate?: string;
  license?: string;
}

export const ProfileAppInfo: React.FC<ProfileAppInfoProps> = ({
  lastUpdate = '20/09/2025',
  license = 'Professionnel',
}) => {
  const appInfo = [
    {
      label: 'Version',
      value: version,
    },
    {
      label: 'Dernière mise à jour',
      value: lastUpdate,
    },
    {
      label: 'Licence',
      value: license,
    },
  ];

  return (
    <Card className="rounded-xl bg-background-secondary p-4">
      <VStack space="sm">
        <Heading size="md" className="text-typography-primary">
          À propos de {AppConstants.app_name}
        </Heading>

        <VStack space="sm">
          {appInfo.map((info, index) => (
            <HStack key={index} className="justify-between">
              <Text className="text-typography-primary_light">
                {info.label}
              </Text>
              <Text className="font-medium text-typography-primary">
                {info.value}
              </Text>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </Card>
  );
};
