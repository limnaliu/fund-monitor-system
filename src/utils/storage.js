import { encryptData, decryptData } from './encrypt'

const STORAGE_KEYS = {
  FUND_HOLD_LIST: 'fund_hold_list',
  USER_SETTINGS: 'user_settings',
  LOCK_PASSWORD: 'lock_password'
}

export const setStorage = (key, value) => {
  const encryptedValue = encryptData(value)
  if (encryptedValue) {
    localStorage.setItem(key, encryptedValue)
    return true
  }
  return false
}

export const getStorage = (key) => {
  const ciphertext = localStorage.getItem(key)
  if (!ciphertext) return null
  return decryptData(ciphertext)
}

export const removeStorage = (key) => {
  localStorage.removeItem(key)
  return true
}

export const clearStorage = () => {
  localStorage.clear()
  return true
}

export { STORAGE_KEYS }
