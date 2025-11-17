import { Heading } from '@/components/ui/heading';
import { VStack } from '@/components/ui/vstack';
import { TOOLS_DATA } from '@/src/constants/ui';
import { FlatList } from 'react-native';
import { ToolCard } from './ToolCard';
import { icons, Plus } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { router } from 'expo-router';
import { FadeInCardY as FadeInCard } from '@/components/custom/motion';
import { memo, useCallback, useState } from 'react';
import { FlashList, ListRenderItemInfo } from '@shopify/flash-list';
import { motify } from 'moti';
import React from 'react';
import { Fab, FabIcon, FabLabel } from '@/components/ui/fab';
import { QuickDiagnosticModal } from './DiagnosticTools/next';

export const ToolList = () => {
  const [showFab, setShowFab] = useState(true)
  const [showQuickDiagnosticModal, setShowQuickDiagnosticModal] = useState<boolean>(false)
  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<typeof TOOLS_DATA[number]>) => {
    return <FadeInCard key={item.code} delayNumber={index + 1}>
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
  }, [])
  return (<>
    <VStack className="mt-4 flex-1 gap-4 px-4">
      <FlashList
        className="pt-4"
        contentContainerClassName='pb-8'
        onScrollBeginDrag={() => setShowFab(false)}
        onScrollEndDrag={() => setShowFab(true)}
        data={TOOLS_DATA}
        keyExtractor={(item) => item.code}
        renderItem={renderItem}
        ListEmptyComponent={() => (
          <VStack className="min-h-[72px] flex-1 items-center justify-center bg-background-primary px-8 py-4">
            <Text className="text-center font-body text-xs text-typography-primary_light">
              Aucun outil disponible pour le moment
            </Text>
          </VStack>
        )}
        ItemSeparatorComponent={() => <Box className={'h-v-3'} />}
        showsVerticalScrollIndicator={false}
      />
    </VStack>
    {showFab && <QuickDiagnosticMotiFab onPress={() => {
      setShowQuickDiagnosticModal(true)
    }} />}
    {showQuickDiagnosticModal && <QuickDiagnosticModal isVisible={showQuickDiagnosticModal} onClose={() => setShowQuickDiagnosticModal(false)} />}
  </>
  );
};

const QuickDiagnosticMotiFab = memo<{ onPress: () => void }>(({ onPress }) => {
  const MotiFab = motify(Fab)();

  return <React.Fragment>
    <MotiFab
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
      className="bg-primary-c_light h-v-10"
      onPress={onPress}
    ><FabIcon as={Plus} size='md' className='text-white' />
      <FabLabel className='font-h4 font-medium text-sm text-white'>
        Diagnostic
      </FabLabel>
    </MotiFab>
  </React.Fragment>
})
