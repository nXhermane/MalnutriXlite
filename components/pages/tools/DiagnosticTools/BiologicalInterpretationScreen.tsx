import { Loading } from '@/components/custom';
import { VStack } from '@/components/ui/vstack';
import { useBiochemicalReference } from '@/src/hooks';
import { BiologicalInterpretationPanel } from './BiologicalInterpretationPanel';
import { BiologicalInterpretationHistory } from './next/BiologicalInterpretationHistory';
import React from 'react';
import { useWindowDimensions, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { TabBarItem } from '../../shared';
import { router } from 'expo-router';

const renderScene = SceneMap({
  first: () => <BiologicalInterpretationPanel />,
  second: BiologicalInterpretationHistory,
});

const routes = [
  { key: 'first', title: 'Calcul' },
  { key: 'second', title: 'Historique' },
];

export function BiologicalInterpretationScreen() {
  const { data, error, onLoading } = useBiochemicalReference();
  const layout = useWindowDimensions();
  const [index, setIndex] = React.useState(0);
  const navigation = useNavigation();

  React.useEffect(() => {
    const backAction = () => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        router.back();
      }
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [navigation]);

  if (onLoading) return <Loading> Chargement... </Loading>;

  const renderScene = SceneMap({
    first: () => <BiologicalInterpretationPanel />,
    second: BiologicalInterpretationHistory,
  });

  return (
    <React.Fragment>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        renderTabBar={tabBarProps => (
          <TabBar
            {...tabBarProps}
            renderTabBarItem={({ key, ...otherProps }) => (
              <TabBarItem {...otherProps} key={key} />
            )}
          />
        )}
      />
    </React.Fragment>
  );
}
