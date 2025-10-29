import * as React from 'react';
import { useWindowDimensions, BackHandler } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { ClinicalEvaluationPanel } from './ClinicalEvaluationPanel';
import { ClinicalEvaluationHistory } from './ClinicalEvaluationHistory';

import { router } from 'expo-router';
import { TabBarItem } from '@/components/pages/shared/TopTabBarItem';

const renderScene = SceneMap({
  first: ClinicalEvaluationPanel,
  second: ClinicalEvaluationHistory,
});

const routes = [
  { key: 'first', title: 'Évaluation' },
  { key: 'second', title: 'Historique' },
];

function ClinicalEvaluationScreenComponent() {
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
  return (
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
  );
}

export const ClinicalEvaluationScreen = React.memo(
  ClinicalEvaluationScreenComponent
);
