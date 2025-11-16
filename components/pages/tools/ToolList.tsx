import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { TOOLS_DATA } from '@/src/constants/ui';
import { FlatList } from 'react-native';
import { ToolCard } from './ToolCard';
import { icons } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { router } from 'expo-router';
import { FadeInCardY as FadeInCard } from '@/components/custom/motion';

export const ToolList = () => {
  return (
    <VStack className="mt-4 flex-1 gap-4 px-4">
      {/* <VStack>
        <Text className='font-h3 font-bold text-lg text-typography-primary'>
          Boîte à outils
        </Text>
        <Text className='font-body text-xs text-typography-primary_light'>
          Sélectionnez un outil pour commencer
        </Text>
      </VStack> */}
      <FlatList
        className="pt-4"
        contentContainerClassName='pb-8'
        initialNumToRender={10}
        data={TOOLS_DATA}
        keyExtractor={(item, index) => item.code}
        renderItem={({ item, index }) => (
          <FadeInCard key={item.code} delayNumber={index + 1}>
            <ToolCard
              name={item.name}
              desc={item.desc}
              iconName={item.iconName as keyof typeof icons}
              onPress={() => {
                router.navigate({
                  pathname: '/tools/[tool]',
                  params: {
                    tool: item.code,
                  },
                });
              }}
            />
          </FadeInCard>
        )}
        ListEmptyComponent={() => (
          <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
            <Text className="text-center font-body text-xs text-typography-primary_light">
              Aucun outils n'est disponible
            </Text>
          </VStack>
        )}
        ItemSeparatorComponent={() => <Box className={'h-v-3'} />}
        showsVerticalScrollIndicator={false}
      />
    </VStack>
  );
};
