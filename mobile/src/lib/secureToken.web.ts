import AsyncStorage from "@react-native-async-storage/async-storage"

const KEY = "classkit_token"

/** Browser preview only: SecureStore has no web implementation. */
export const secureToken = {
  get: () => AsyncStorage.getItem(KEY),
  set: (token: string) => AsyncStorage.setItem(KEY, token),
  clear: () => AsyncStorage.removeItem(KEY),
}
