import * as React from "react";
import { useWindowDimensions, BackHandler } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import { AppetiteTestPanel } from "./AppetiteTestPanel";
import { AppetiteTestHistory } from "./AppetiteTestHistory";
import { TabBarItem } from "../../../shared";
import { router } from "expo-router";

const renderScene = SceneMap({
  first: AppetiteTestPanel,
  second: AppetiteTestHistory,
});

const routes = [
  { key: "first", title: "Test" },
  { key: "second", title: "Historique" },
];

function AppetiteTestToolNextComponent() {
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
      "hardwareBackPress",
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

export const AppetiteTestToolNext = React.memo(
  AppetiteTestToolNextComponent
);