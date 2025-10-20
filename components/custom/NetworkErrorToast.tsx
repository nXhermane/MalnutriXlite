import { WifiOff, Settings, X } from "lucide-react-native";
import { HStack } from "../ui/hstack";
import { Toast, ToastTitle, ToastDescription, useToast } from "../ui/toast";
import { VStack } from "../ui/vstack";
import { Icon } from "../ui/icon";
import { Button, ButtonText } from "../ui/button";
import * as Linking from "expo-linking";
import * as IntentLauncher from "expo-intent-launcher";
import { Platform } from "react-native";
import { Pressable } from "../ui/pressable";

export interface NetworkErrorToastProps {
  id: string;
  title?: string;
  desc?: string;
  showSettingsButton?: boolean;
}

export const NetworkErrorToast: React.FC<NetworkErrorToastProps> = ({
  id,
  title = "Problème de connexion",
  desc = "Vérifiez votre connexion internet",
  showSettingsButton = true,
}) => {
  const toastId = id;
  const toast = useToast()
  const openNetworkSettings = async () => {
    try {
      if (Platform.OS === "android") {
        await IntentLauncher.startActivityAsync(
          IntentLauncher.ActivityAction.PANEL_INTERNET_CONNECTIVITY
        );
      } else {
        Linking.openSettings();
      }
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <Toast
      nativeID={toastId}
      style={{
        alignSelf: "center",
       
      }}
      className={
        "elevation-sm w-[95%] overflow-hidden rounded-2xl border border-primary-border/5 bg-background-secondary p-4"
      }
    >
        <Pressable
        onPress={() => {
          toast.closeAll();
        }}
        className={'absolute right-3 top-3'}
      >
        <Icon as={X} size={'md'} className={''} />
      </Pressable>
      <VStack className="gap-3">
        <HStack className="gap-3">
          <Icon
            as={WifiOff}
            className={
              "h-6 w-6 items-center justify-center rounded-full bg-orange-700 text-white dark:bg-orange-500"
            }
          />

          <VStack className="flex-1">
            {title && (
              <ToastTitle
                className={
                  "text-base font-semibold text-orange-700 dark:text-orange-400"
                }
              >
                {title}
              </ToastTitle>
            )}
            {desc && (
              <ToastDescription
                className={
                  "mt-1 text-sm text-typography-primary_light dark:text-gray-300"
                }
              >
                {desc}
              </ToastDescription>
            )}
          </VStack>
        </HStack>

        {showSettingsButton && (
          <Button
            size="sm"
            variant="outline"
            className="self-end"
            onPress={openNetworkSettings}
          >
            <Icon as={Settings} className="h-4 w-4 mr-2" />
            <ButtonText size="sm">Paramètres réseau</ButtonText>
          </Button>
        )}
      </VStack>
    </Toast>
  );
};
