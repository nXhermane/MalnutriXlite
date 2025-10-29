import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from '@/components/ui/avatar';
import { Badge, BadgeText } from '@/components/ui/badge';
import { Button, ButtonText } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { useFirebaseAuth, useGoogleAuth } from '@/src/context';
import { Edit } from 'lucide-react-native';
import React from 'react';

export interface ProfileHeaderProps {
  title?: string;
  memberSince?: string;
  onEditPress?: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  title = 'Pédiatre - Hôpital Saint-Joseph',
  memberSince = '2018',
  onEditPress,
}) => {
  const { user } = useFirebaseAuth();

  // Retourner le nom complet pour l'avatar
  const getDisplayName = (name: string | null | undefined) => {
    if (!name) return 'Utilisateur';
    return name;
  };

  return (
    <Card className="rounded-xl bg-background-secondary p-6">
      <VStack space="md" className="items-center">
        <Avatar size="lg" className="bg-primary-c_light">
          <AvatarFallbackText className="text-center text-sm font-semibold text-white">
            {getDisplayName(user?.displayName)}
          </AvatarFallbackText>
          {user?.photoURL && (
            <AvatarImage
              source={{
                uri: user.photoURL,
              }}
            />
          )}
        </Avatar>

        <VStack space="sm" className="items-center">
          <Heading size="lg" className="text-center text-typography-primary">
            {user?.displayName || 'Utilisateur'}
          </Heading>
          <Heading
            size="sm"
            className="text-center text-typography-primary_light"
          >
            {title}
          </Heading>
          <Badge className="mt-2 bg-primary-c_light/20" size="sm">
            <BadgeText className="text-primary-c_light">
              Membre depuis {memberSince}
            </BadgeText>
          </Badge>
        </VStack>

        <Button
          variant="outline"
          className="mt-4 w-full border-primary-c_light"
          onPress={onEditPress}
        >
          <ButtonText className="text-primary-c_light">
            <Edit size={16} className="mr-2" />
            Modifier le profil
          </ButtonText>
        </Button>
      </VStack>
    </Card>
  );
};
