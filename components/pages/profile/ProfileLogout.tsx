import { Card } from '@/components/ui/card';
import { HStack } from '@/components/ui/hstack';
import { LogOut } from 'lucide-react-native';
import React from 'react';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';

export interface ProfileLogoutProps {
  onLogoutPress?: () => void;
  buttonText?: string;
}

export const ProfileLogout: React.FC<ProfileLogoutProps> = ({
  onLogoutPress,
  buttonText = 'Se déconnecter',
}) => {
  return (
    <Card className="rounded-xl bg-background-secondary p-4">
      <Button
        variant="link"
        className="w-full border-error-300"
        onPress={onLogoutPress}
      >
        <HStack space="sm" className="items-center">
          <ButtonIcon as={LogOut} className="text-error-500" />
          <ButtonText className="font-medium text-error-600">
            {buttonText}
          </ButtonText>
        </HStack>
      </Button>
    </Card>
  );
};
