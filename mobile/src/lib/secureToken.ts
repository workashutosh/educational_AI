import * as SecureStore from "expo-secure-store"

const KEY = "classkit_token"

/** Android Keystore / iOS Keychain storage for the API token. */
export const secureToken = {
  get: () => SecureStore.getItemAsync(KEY),
  set: (token: string) => SecureStore.setItemAsync(KEY, token),
  clear: () => SecureStore.deleteItemAsync(KEY),
}
