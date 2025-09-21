import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { LogOut } from "lucide-react-native";
import React from "react";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";

export interface ProfileLogoutProps {
  onLogoutPress?: () => void;
  buttonText?: string;
}

export const ProfileLogout: React.FC<ProfileLogoutProps> = ({
  onLogoutPress,
  buttonText = "Se déconnecter",
}) => {
  return (
    <Card className="p-4 bg-background-secondary rounded-xl">
      <Button
        variant="link"
        className="w-full border-error-300 "
        onPress={onLogoutPress}
      >
        <HStack space="sm" className="items-center">
          <ButtonIcon as={LogOut}  className="text-error-500" />
          <ButtonText className="text-error-600 font-medium">
            {buttonText}
          </ButtonText>
        </HStack>
      </Button>
    </Card>
  );
};
