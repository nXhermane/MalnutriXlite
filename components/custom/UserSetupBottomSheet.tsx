import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { FirebaseUserInfo } from '@core/user';

// Hooks et contextes
import { useFirebaseAuth } from '@/src/context/FirebaseAuthContext';
import { usePediatricApp } from '@/adapter/react/context/usePediatricApp';
import { useToast } from '@/src/context/ToastContext';

// Composants UI
import { Center } from '@/components/ui/center';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
import { Input, InputField } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import {
  Avatar,
  AvatarImage,
  AvatarFallbackText,
} from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Camera } from 'lucide-react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useUI } from '@/src/context';
import colors from 'tailwindcss/colors';
import { BottomSheetDragIndicator } from '@/components/ui/bottomsheet';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

interface UserSetupBottomSheetProps {
  isVisible: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const UserSetupBottomSheet: React.FC<UserSetupBottomSheetProps> = ({
  isVisible,
  onClose,
  onSuccess,
}) => {
  const bottomSheetModalRef = React.useRef<BottomSheetModal>(null);

  const { colorMode } = useUI();
  // États du formulaire
  const [userName, setUserName] = useState('');
  const [userPhoto, setUserPhoto] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // États de validation
  const [nameError, setNameError] = useState('');

  // Hooks
  const {
    user: firebaseUser,
    updateProfile,
    updateProfileLoading,
  } = useFirebaseAuth();
  const {
    user: { service },
  } = usePediatricApp();
  const router = useRouter();
  const toast = useToast();

  // Gérer l'ouverture/fermeture du modal
  useEffect(() => {
    if (isVisible) {
      bottomSheetModalRef.current?.present();
    } else {
      bottomSheetModalRef.current?.close();
    }
  }, [isVisible]);

  // Initialisation - vérifier si user existe déjà
  useEffect(() => {
    const initializeModal = async () => {
      if (!firebaseUser) {
        setIsLoading(false);
        return;
      }

      try {
        // Vérifier si user existe déjà en local
        const result = await service.findByFirebaseId({
          firebaseId: firebaseUser.uid,
        });
        if ('data' in result) {
          // User existe : fermer le modal et continuer
          onSuccess?.();
          return;
        } else {
          // Nouveau user : pré-remplir avec données Google
          setUserName(firebaseUser.displayName || '');
          setUserPhoto(firebaseUser.photoURL || '');
          setIsLoading(false);
        }
      } catch (error) {
        console.error('User setup initialization error:', error);
        toast.show(
          'Error',
          'Impossible de vérifier le profil utilisateur. Veuillez réessayer.'
        );
        setIsLoading(false);
      }
    };

    if (isVisible) {
      initializeModal();
    }
  }, [firebaseUser, isVisible]);

  // Validation du formulaire
  const validateForm = (): boolean => {
    let isValid = true;
    setNameError('');

    if (!userName.trim()) {
      setNameError('Le nom est requis');
      isValid = false;
    } else if (userName.trim().length < 2) {
      setNameError('Le nom doit contenir au moins 2 caractères');
      isValid = false;
    }

    return isValid;
  };

  // Sélection de photo
  const pickImage = async () => {
    // Demander les permissions
    if (Platform.OS !== 'web') {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          "Nous avons besoin d'accès à votre bibliothèque photos pour changer votre photo de profil.",
          [{ text: 'OK' }]
        );
        return;
      }
    }

    // Ouvrir le sélecteur d'image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUserPhoto(result.assets[0].uri);
    }
  };

  // Création du nouvel utilisateur
  const createUser = async () => {
    const userData: FirebaseUserInfo = {
      uid: firebaseUser!.uid,
      email: firebaseUser!.email!,
      displayName: userName.trim(),
      photoURL: userPhoto || null,
    };

    await updateProfile({
      displayName: userName.trim(),
      photoURL: userPhoto,
    });

    // const result = await service.createUser({
    //   data: userData,
    // });
    // if ("data" in result) {
    //   // Success - result.data contains the user ID
    //   return result.data;
    // } else {
    //   // Error - result is a Message
    //   throw new Error("Échec de la création du profil");
    // }
  };

  // Soumission du formulaire
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await createUser();
      // onSuccess?.();
    } catch (error) {
      console.error('User creation error:', error);
      toast.show(
        'Error',
        'Impossible de créer votre profil. Veuillez réessayer.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form when closing
  const handleDismiss = () => {
    onClose?.();
    // Reset form state
    setUserName('');
    setUserPhoto('');
    setNameError('');
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      onDismiss={handleDismiss}
      snapPoints={['70%']}
      $modal={true}
      handleIndicatorStyle={{
        backgroundColor:
          colorMode === 'light' ? colors.gray['300'] : colors.gray['500'],
      }}
      handleComponent={props => <BottomSheetDragIndicator {...props} />}
      backgroundComponent={props => {
        return (
          <VStack {...props} className="rounded-3xl bg-background-secondary" />
        );
      }}
      backdropComponent={props => (
        <BottomSheetBackdrop
          {...props}
          opacity={0.2} // Changez cette valeur (0 à 1)
          appearsOnIndex={0}
          disappearsOnIndex={-1}
        />
      )}
      enablePanDownToClose={false}
      enableDynamicSizing={false}
      enableContentPanningGesture={false}
      detached={false}
      bottomInset={0}
    >
      <BottomSheetView className="h-full flex-1">
        <KeyboardAwareScrollView>
          <Center className="flex-1 p-6">
            <VStack space="lg" className="w-full max-w-md">
              {/* Titre et description */}
              <VStack space="md" className="items-center">
                <Text className="font-h2 text-3xl font-bold text-typography-primary">
                  Bienvenue !
                </Text>
                <Text className="px-4 text-center font-body">
                  Complétez votre profil pour continuer votre expérience
                </Text>
              </VStack>

              {/* Photo de profil avec possibilité de changement */}
              <VStack space="md" className="items-center">
                <TouchableOpacity onPress={pickImage} disabled={isSubmitting}>
                  <View className="relative">
                    <Avatar
                      size="xl"
                      className="border-2 border-primary-c_light"
                    >
                      {userPhoto ? (
                        <AvatarImage source={{ uri: userPhoto }} />
                      ) : (
                        <AvatarFallbackText className="bg-primary-c_light text-2xl">
                          {userName ? userName.charAt(0).toUpperCase() : '?'}
                        </AvatarFallbackText>
                      )}
                    </Avatar>
                    {/* Bouton caméra pour changer la photo */}
                    <View className="absolute bottom-0 right-0 rounded-full border border-white bg-primary-c_light p-2">
                      <Icon as={Camera} size="sm" className="text-white" />
                    </View>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={pickImage} disabled={isSubmitting}>
                  <Text className="font-body font-normal text-primary-c_light">
                    {userPhoto ? 'Changer la photo' : 'Ajouter une photo'}
                  </Text>
                </TouchableOpacity>
              </VStack>

              {/* Champ nom */}
              <VStack space="sm">
                <Text className="font-h3 font-semibold text-typography-primary">
                  Nom d'affichage
                </Text>
                <Input className={nameError ? 'border-error' : ''}>
                  <InputField
                    className="font-body font-normal text-typography-primary"
                    value={userName}
                    onChangeText={text => {
                      setUserName(text);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Votre nom complet"
                    editable={!isSubmitting}
                  />
                </Input>
                {nameError && (
                  <Text className="text-error text-sm">{nameError}</Text>
                )}
              </VStack>

              {/* Bouton continuer */}
              <Button
                onPress={handleSubmit}
                disabled={isSubmitting || !userName.trim()}
                className="h-v-10 w-full items-center justify-center rounded-xl bg-primary-c_light data-[active=true]:bg-white"
              >
                {isSubmitting ? (
                  <HStack space="sm">
                    <ButtonSpinner />
                    <Text className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
                      Création du profil...
                    </Text>
                  </HStack>
                ) : (
                  <ButtonText className="font-h4 font-medium text-white data-[active=true]:text-primary-c_light">
                    Continuer
                  </ButtonText>
                )}
              </Button>
            </VStack>
          </Center>
        </KeyboardAwareScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};
