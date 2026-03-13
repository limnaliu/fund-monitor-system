import CryptoJS from 'crypto-js'

const SECRET_KEY = import.meta.env.VITE_STORAGE_SECRET_KEY

// AES加密
export const encryptData = (data) => {
  try {
    const dataStr = JSON.stringify(data)
    return CryptoJS.AES.encrypt(dataStr, SECRET_KEY).toString()
  } catch (e) {
    console.error('加密失败', e)
    return null
  }
}

// AES解密
export const decryptData = (ciphertext) => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY)
    const originalText = bytes.toString(CryptoJS.enc.Utf8)
    return JSON.parse(originalText)
  } catch (e) {
    console.error('解密失败', e)
    return null
  }
}
