import React from 'react';
import { Button, ButtonText, ButtonSpinner } from '@/components/ui/button';
import { VStack } from '@/components/ui/vstack';
import { Text } from '@/components/ui/text';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { HStack } from '@/components/ui/hstack';
import { Cloud, CheckCircle, XCircle, RotateCcw } from 'lucide-react-native';
import { useSync } from '@/src/hooks/useSync';

export interface SyncButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  showLastSync?: boolean;
  onSyncComplete?: (result: any) => void;
}

export const SyncButton: React.FC<SyncButtonProps> = ({
  variant = 'primary',
  size = 'md',
  showProgress = true,
  showLastSync = true,
  onSyncComplete,
}) => {
  const {
    isSyncing,
    progress,
    currentEntity,
    message,
    lastSyncResult,
    lastSyncTime,
    syncAll,
    abort,
  } = useSync();

  const handleSync = async () => {
    try {
      const result = await syncAll();
      onSyncComplete?.(result);
    } catch (error) {
      console.error('Sync failed:', error);
    }
  };

  const handleAbort = () => {
    abort();
  };

  // État du bouton selon le statut de sync
  const getButtonState = () => {
    if (isSyncing) {
      return {
        text: 'Syncing...',
        icon: ButtonSpinner,
        variant: 'secondary' as const,
        onPress: handleAbort,
      };
    }

    if (lastSyncResult?.success) {
      return {
        text: 'Synced',
        icon: CheckCircle,
        variant: 'outline' as const,
        onPress: handleSync,
      };
    }

    if (lastSyncResult && !lastSyncResult.success) {
      return {
        text: 'Retry Sync',
        icon: RotateCcw,
        variant: 'primary' as const,
        onPress: handleSync,
      };
    }

    return {
      text: 'Sync Now',
      icon: Cloud,
      variant,
      onPress: handleSync,
    };
  };

  const buttonState = getButtonState();
  const IconComponent = buttonState.icon;

  return (
    <VStack space="sm" className="w-full">
      {/* Bouton principal */}
      <Button
        variant={buttonState.variant}
        size={size}
        onPress={buttonState.onPress}
        disabled={false} // Le bouton est toujours cliquable
        className="w-full"
      >
        <IconComponent
          size={size === 'sm' ? 16 : size === 'md' ? 18 : 20}
          color={buttonState.variant === 'primary' ? 'white' : 'currentColor'}
        />
        <ButtonText>{buttonState.text}</ButtonText>
      </Button>

      {/* Barre de progression */}
      {showProgress && isSyncing && (
        <VStack space="xs">
          <Progress value={progress} className="w-full">
            <ProgressFilledTrack />
          </Progress>
          <HStack className="items-center justify-between">
            <Text size="sm" className="text-muted-foreground">
              {progress.toFixed(0)}%
            </Text>
            {currentEntity && (
              <Text size="sm" className="text-muted-foreground">
                {currentEntity.replace(/_/g, ' ')}
              </Text>
            )}
          </HStack>
        </VStack>
      )}

      {/* Message de statut */}
      {message && (
        <Text size="sm" className="text-muted-foreground text-center">
          {message}
        </Text>
      )}

      {/* Dernière synchronisation */}
      {showLastSync && lastSyncTime && !isSyncing && (
        <Text size="xs" className="text-muted-foreground text-center">
          Last sync: {lastSyncTime.toLocaleTimeString()}
        </Text>
      )}

      {/* Résumé des erreurs */}
      {lastSyncResult && !lastSyncResult.success && !isSyncing && (
        <VStack
          space="xs"
          className="rounded-lg bg-red-50 p-3 dark:bg-red-900/20"
        >
          <HStack space="xs" className="items-center">
            <XCircle size={16} color="#ef4444" />
            <Text
              size="sm"
              className="font-medium text-red-600 dark:text-red-400"
            >
              Sync Failed
            </Text>
          </HStack>
          <Text size="xs" className="text-red-600 dark:text-red-400">
            {lastSyncResult.details.filter(d => d.status === 'error').length}{' '}
            errors occurred
          </Text>
        </VStack>
      )}

      {/* Résumé de succès */}
      {lastSyncResult?.success && !isSyncing && (
        <VStack
          space="xs"
          className="rounded-lg bg-green-50 p-3 dark:bg-green-900/20"
        >
          <HStack space="xs" className="items-center">
            <CheckCircle size={16} color="#22c55e" />
            <Text
              size="sm"
              className="font-medium text-green-600 dark:text-green-400"
            >
              Sync Complete
            </Text>
          </HStack>
          <Text size="xs" className="text-green-600 dark:text-green-400">
            {lastSyncResult.details.filter(d => d.status === 'success').length}{' '}
            entities synchronized
          </Text>
        </VStack>
      )}
    </VStack>
  );
};
