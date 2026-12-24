import * as SecureStore from 'expo-secure-store';

const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const chunkLength = 500;

async function count(key: string) {
  return Number((await SecureStore.getItemAsync(key, options)) ?? 0);
}

export const sessionStorage = {
  async getItem(key: string) {
    const length = await count(key);
    if (!length) return null;
    const parts = await Promise.all(
      Array.from({ length }, (_, index) => SecureStore.getItemAsync(key + '.' + index, options)),
    );
    return parts.includes(null) ? null : parts.join('');
  },
  async setItem(key: string, value: string) {
    const previous = await count(key);
    const length = Math.ceil(value.length / chunkLength);
    // Invalida a versão anterior antes de sobrescrever os fragmentos.
    await SecureStore.setItemAsync(key, '0', options);
    for (let index = 0; index < length; index++) {
      await SecureStore.setItemAsync(
        key + '.' + index,
        value.slice(index * chunkLength, (index + 1) * chunkLength),
        options,
      );
    }
    for (let index = length; index < previous; index++) {
      await SecureStore.deleteItemAsync(key + '.' + index, options);
    }
    await SecureStore.setItemAsync(key, String(length), options);
  },
  async removeItem(key: string) {
    const length = await count(key);
    await SecureStore.deleteItemAsync(key, options);
    for (let index = 0; index < length; index++) {
      await SecureStore.deleteItemAsync(key + '.' + index, options);
    }
  },
};
