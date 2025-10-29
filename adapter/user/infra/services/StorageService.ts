import AsyncStorage from '@react-native-async-storage/async-storage';
import { IStorageService } from '@core/user';
import { Result } from '@shared';

export class StorageServiceExpoImpl implements IStorageService {
  private readonly USER_DATA_PREFIX = '@user_data_';

  async setUserItem(
    userId: string,
    key: string,
    value: string
  ): Promise<Result<void>> {
    try {
      const storageKey = `${this.USER_DATA_PREFIX}${userId}_${key}`;
      await AsyncStorage.setItem(storageKey, value);
      return Result.ok(undefined);
    } catch (error) {
      return Result.fail(`Failed to save user item: ${error}`);
    }
  }

  async getUserItem(
    userId: string,
    key: string
  ): Promise<Result<string | null>> {
    try {
      const storageKey = `${this.USER_DATA_PREFIX}${userId}_${key}`;
      const value = await AsyncStorage.getItem(storageKey);
      return Result.ok(value);
    } catch (error) {
      return Result.fail(`Failed to get user item: ${error}`);
    }
  }

  async removeUserItem(userId: string, key: string): Promise<Result<void>> {
    try {
      const storageKey = `${this.USER_DATA_PREFIX}${userId}_${key}`;
      await AsyncStorage.removeItem(storageKey);
      return Result.ok(undefined);
    } catch (error) {
      return Result.fail(`Failed to remove user item: ${error}`);
    }
  }

  async clearUserData(userId: string): Promise<Result<void>> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const userKeys = keys.filter(key =>
        key.startsWith(`${this.USER_DATA_PREFIX}${userId}_`)
      );
      await AsyncStorage.multiRemove(userKeys);
      return Result.ok(undefined);
    } catch (error) {
      return Result.fail(`Failed to clear user data: ${error}`);
    }
  }
}
