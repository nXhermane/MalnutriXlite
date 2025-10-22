import { AppLogo, Loading } from '@/components/custom';
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from '@/components/ui/avatar';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useFirebaseAuth } from '@/src/context';
import { usePatients } from '@/src/hooks/app/next';
import { uiBus } from '@/uiBus';
import { getGreetingWithName } from '@/utils';
import { LinearGradient } from 'expo-linear-gradient';
import { TriangleAlert, Users } from 'lucide-react-native';
import React, { memo, useEffect } from 'react';

export const HomeHeader: React.NamedExoticComponent = memo(() => {
  const { user } = useFirebaseAuth();
  return (
    <React.Fragment>
      <VStack>
        <LinearGradient
          colors={['#48bb78', '#38a169']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 10,
          }}
        >
          <VStack className="pt-safe h-v-32 rounded-sm">
            <HStack
              className={
                'items-center justify-between border-b-[0.4px] border-white/10 px-4 pb-2'
              }
            >
              <Box>
                <HStack className="items-center">
                  {/* <AppLogo className="h-6 w-6" mode="dark" /> */}
                  <Text className="font-logo text-xl font-bold text-white">
                    Malnutrix
                  </Text>
                </HStack>
              </Box>
              <Box className="">
                <Pressable>
                  <Avatar className="h-8 w-8 border-[1px] border-white">
                    <AvatarImage source={{ uri: user?.photoURL! }} />
                    <AvatarFallbackText> </AvatarFallbackText>
                  </Avatar>
                </Pressable>
              </Box>
            </HStack>
            <HStack className="px-4">
              <VStack>
                <Text className="font-h3 text-xl font-semibold text-white">
                  {getGreetingWithName(user?.displayName!)}
                </Text>
                <Text className="font-light text-sm capitalize text-typography-white">
                  {new Date().toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                  })}
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </LinearGradient>
        <HStack className="-top-4 px-4">
          <HeaderStats />
        </HStack>
      </VStack>
    </React.Fragment>
  );
});

export const HeaderStats: React.NamedExoticComponent = memo(() => {
  const { data, refetch, isLoading } = usePatients();

  useEffect(() => {
    const handleUpdate = async () => refetch({ cancelRefetch: false });
    uiBus.on('patient:list:update', handleUpdate);
    return () => uiBus.off('patient:list:update', handleUpdate);
  }, [refetch]);

  return (
    <React.Fragment>
      <HStack className="items-center justify-between rounded-xl border-[1px] border-primary-border/5 bg-background-secondary px-4 py-4">
        <HStack className="w-[50%] items-center gap-3">
          <Center className="h-10 w-10 rounded-base bg-primary-c_light/10">
            <Icon as={Users} className="text-primary-c_light" size={'md'} />
          </Center>
          <VStack>
            {isLoading ? (
              <Loading />
            ) : (
              <Text className="font-h2 text-xl font-bold text-typography-primary">
                {data?.length}
              </Text>
            )}
            <Text className="font-light text-2xs text-typography-primary">
              Patients actifs
            </Text>
          </VStack>
        </HStack>
        <HStack className="w-[50%] items-center gap-3">
          <Center className="h-10 w-10 rounded-base bg-red-500/10">
            <Icon as={TriangleAlert} className="text-red-500" size={'md'} />
          </Center>
          <VStack>
            <Text className="font-h2 text-xl font-bold text-typography-primary">
              3
            </Text>
            <Text className="font-light text-2xs text-typography-primary">
              Alerts
            </Text>
          </VStack>
        </HStack>
      </HStack>
    </React.Fragment>
  );
});
