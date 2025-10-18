import React, { memo } from "react";
import { Modal, ScrollView } from "react-native";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Checkbox, CheckboxIndicator, CheckboxIcon, CheckboxLabel } from "@/components/ui/checkbox";
import { CheckIcon } from "lucide-react-native";
import { useUI } from "@/src/context";

interface AppetiteTestIntroModalProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  onDontShowAgain: (dontShow: boolean) => void;
}

export const AppetiteTestIntroModal: React.NamedExoticComponent<AppetiteTestIntroModalProps> = memo(
  ({ isVisible, onClose, title, description, onDontShowAgain }) => {
    const { colorMode } = useUI();
    const [dontShowAgain, setDontShowAgain] = React.useState(false);

    const handleClose = () => {
      onDontShowAgain(dontShowAgain);
      onClose();
    };

    return (
      <Modal
        visible={isVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleClose}
      >
        <VStack className="flex-1 justify-center items-center bg-black/50 p-4">
          <VStack className="bg-background-primary rounded-xl p-6 w-full max-w-md max-h-[80%]">
            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack className="gap-4">
                <Text className="font-h3 text-lg font-semibold text-typography-primary text-center">
                  {title}
                </Text>

                <Text className="font-body text-sm text-typography-primary_light leading-5">
                  {description}
                </Text>

                <VStack className="gap-3 mt-4">
                  <Checkbox
                    value={dontShowAgain ? "checked" : "unchecked"}
                    onChange={setDontShowAgain}
                    className="flex-row items-center"
                  >
                    <CheckboxIndicator className="border border-primary-c_light rounded mr-2">
                      <CheckboxIcon as={CheckIcon} className="text-primary-c_light" />
                    </CheckboxIndicator>
                    <CheckboxLabel className="font-body text-xs text-typography-primary_light">
                      Ne plus afficher ce message
                    </CheckboxLabel>
                  </Checkbox>
                </VStack>
              </VStack>
            </ScrollView>

            <HStack className="gap-3 mt-6">
              <Button
                className="flex-1 bg-primary-c_light rounded-xl"
                onPress={handleClose}
              >
                <ButtonText className="font-h4 text-sm font-medium text-white">
                  Commencer
                </ButtonText>
              </Button>
            </HStack>
          </VStack>
        </VStack>
      </Modal>
    );
  }
);