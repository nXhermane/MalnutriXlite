import { ScrollView } from "@/components/ui/scroll-view";
import { VStack } from "@/components/ui/vstack";
import {
  ProfileHeader,
  ProfileStats,
  ProfileMenu,
  ProfileAppInfo,
  ProfileLogout,
} from "@/components/pages/profile";
import { TabHeader } from "@/components/pages/shared";
import { useGoogleAuth, useUI } from "@/src/context";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import {
  Edit,
  Settings,
  Bell,
  Shield,
  FileText,
  HelpCircle,
  Moon,
  Sun,
} from "lucide-react-native";
import { Center } from "@/components/ui/center";

export default function ProfileTab() {
  const { logout } = useGoogleAuth();
  const { handleColorMode, colorMode } = useUI();

  const handleMenuPress = (action: string) => {
    // TODO: Implement navigation to different screens based on action
    console.log("Menu action:", action);
  };

  const menuItems = [
    {
      icon: Edit,
      title: "Modifier le profil",
      subtitle: "Informations personnelles",
      action: "edit",
      onPress: () => handleMenuPress("edit"),
    },
    {
      icon: Settings,
      title: "Paramètres",
      subtitle: "Préférences et configuration",
      action: "settings",
      onPress: () => handleMenuPress("settings"),
    },
    {
      icon: Bell,
      title: "Notifications",
      subtitle: "Gérer les alertes",
      action: "notifications",
      onPress: () => handleMenuPress("notifications"),
    },
    {
      icon: Shield,
      title: "Confidentialité",
      subtitle: "Sécurité et données",
      action: "privacy",
      onPress: () => handleMenuPress("privacy"),
    },
    {
      icon: FileText,
      title: "Rapports",
      subtitle: "Historique et statistiques",
      action: "reports",
      onPress: () => handleMenuPress("reports"),
    },
    {
      icon: HelpCircle,
      title: "Aide & Support",
      subtitle: "FAQ et contact",
      action: "help",
      onPress: () => handleMenuPress("help"),
    },
  ];

  return (
    <VStack className="flex-1 bg-background-primary">
      <TabHeader
        name="Profil"
        headerRight={
          <Center className="flex-1 ">
            <Pressable onPress={() => handleColorMode()}>
              <Icon
                as={colorMode === "dark" ? Sun : Moon}
                className="h-6 w-6"
              />
            </Pressable>
          </Center>
        }
      />
      <ScrollView className="flex-1">
        <VStack space="md" className="p-4">
          <ProfileHeader
            title="Pédiatre - Hôpital Saint-Joseph"
            memberSince="2018"
            onEditPress={() => handleMenuPress("edit")}
          />

          <ProfileStats
            patientsCount={156} // TODO: Get from services - count patients in database
            consultationsCount={2340} // TODO: Get from services - count consultations
            reportsCount={89} // TODO: Get from services - count reports
          />

          <ProfileMenu title="Paramètres du compte" menuItems={menuItems} />

          <ProfileAppInfo lastUpdate="20/09/2025" license="Professionnel" />

          <ProfileLogout buttonText="Se déconnecter" onLogoutPress={logout} />
        </VStack>
      </ScrollView>
    </VStack>
  );
}
