import { CardPressEffect } from "@/components/custom/motion";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  Bell,
  Edit,
  FileText,
  HelpCircle,
  Settings,
  Shield,
} from "lucide-react-native";
import React from "react";

export interface ProfileMenuItem {
  icon: React.ComponentType<any>;
  title: string;
  subtitle: string;
  action: string;
  onPress?: () => void;
}

export interface ProfileMenuProps {
  menuItems?: ProfileMenuItem[];
  title?: string;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  title = "Paramètres du compte",
  menuItems = [
    {
      icon: Edit,
      title: "Modifier le profil",
      subtitle: "Informations personnelles",
      action: "edit",
    },
    {
      icon: Settings,
      title: "Paramètres",
      subtitle: "Préférences et configuration",
      action: "settings",
    },
    {
      icon: Bell,
      title: "Notifications",
      subtitle: "Gérer les alertes",
      action: "notifications",
    },
    {
      icon: Shield,
      title: "Confidentialité",
      subtitle: "Sécurité et données",
      action: "privacy",
    },
    {
      icon: FileText,
      title: "Rapports",
      subtitle: "Historique et statistiques",
      action: "reports",
    },
    {
      icon: HelpCircle,
      title: "Aide & Support",
      subtitle: "FAQ et contact",
      action: "help",
    },
  ],
}) => {
  return (
    <Card className="p-4 bg-background-secondary rounded-xl">
      <VStack space="sm">
        <Heading size="md" className="text-typography-primary mb-2">
          {title}
        </Heading>

        {menuItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <Box key={item.action}>
              <CardPressEffect
                onPress={item.onPress || (() => {})}
                className="rounded-lg"
              >
                <HStack
                  space="md"
                  className="items-center p-3 rounded-lg active:bg-background-primary"
                >
                  <Box className="p-2 bg-primary-c_light/10 rounded-lg">
                    <IconComponent size={20} className="text-primary-c_light" />
                  </Box>

                  <VStack className="flex-1">
                    <Text className="font-medium text-typography-primary">
                      {item.title}
                    </Text>
                    <Text className="text-sm text-typography-primary_light">
                      {item.subtitle}
                    </Text>
                  </VStack>
                </HStack>
              </CardPressEffect>

              {index < menuItems.length - 1 && (
                <Divider className="my-2 h-[1px] w-full bg-outline-200" />
              )}
            </Box>
          );
        })}
      </VStack>
    </Card>
  );
};
