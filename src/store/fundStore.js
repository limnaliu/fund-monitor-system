import { defineStore } from 'pinia'
import { setStorage, getStorage, STORAGE_KEYS, clearStorage } from '../utils/storage'
import { getFundRealtimeValuation } from '../api/fundApi'

export const useFundStore = defineStore('fund', {
  state: () => ({
    holdList: [],
    valuationMap: {},
    loading: false,
    userSettings: {
      upColor: 'red',
      downColor: 'green',
      refreshInterval: 60000,
      lockEnable: false
    }
  }),

  getters: {
    totalAsset: (state) => {
      return state.holdList.reduce((total, item) => {
        const currentPrice = state.valuationMap[item.code]?.gsz || item.costPrice
        return total + item.share * currentPrice
      }, 0)
    },
    todayProfit: (state) => {
      return state.holdList.reduce((total, item) => {
        const valuation = state.valuationMap[item.code]
        if (!valuation) return total
        return total + item.share * (valuation.gsz - valuation.dwjz)
      }, 0)
    },
    todayProfitRate: (state) => {
      const yesterdayTotal = state.holdList.reduce((total, item) => {
        const valuation = state.valuationMap[item.code]
        if (!valuation) return total
        return total + item.share * valuation.dwjz
      }, 0)
      return yesterdayTotal === 0 ? 0 : (state.todayProfit / yesterdayTotal) * 100
    },
    totalProfit: (state) => {
      return state.holdList.reduce((total, item) => {
        const currentPrice = state.valuationMap[item.code]?.gsz || item.costPrice
        return total + (currentPrice - item.costPrice) * item.share
      }, 0)
    },
    totalProfitRate: (state) => {
      const costTotal = state.holdList.reduce((total, item) => {
        return total + item.costPrice * item.share
      }, 0)
      return costTotal === 0 ? 0 : (state.totalProfit / costTotal) * 100
    }
  },

  actions: {
    loadHoldData() {
      const holdList = getStorage(STORAGE_KEYS.FUND_HOLD_LIST)
      const userSettings = getStorage(STORAGE_KEYS.USER_SETTINGS)
      if (holdList) this.holdList = holdList
      if (userSettings) this.userSettings = { ...this.userSettings, ...userSettings }
    },
    updateHoldItem(item) {
      const index = this.holdList.findIndex(hold => hold.code === item.code)
      if (index > -1) {
        this.holdList[index] = { ...this.holdList[index], ...item }
      } else {
        this.holdList.unshift(item)
      }
      setStorage(STORAGE_KEYS.FUND_HOLD_LIST, this.holdList)
      this.refreshAllValuation()
    },
    deleteHoldItem(code) {
      this.holdList = this.holdList.filter(item => item.code !== code)
      delete this.valuationMap[code]
      setStorage(STORAGE_KEYS.FUND_HOLD_LIST, this.holdList)
    },
    batchImportHoldList(list) {
      this.holdList = list
      setStorage(STORAGE_KEYS.FUND_HOLD_LIST, this.holdList)
      this.refreshAllValuation()
    },
    async refreshAllValuation() {
      if (this.holdList.length === 0) return
      this.loading = true
      try {
        const promiseList = this.holdList.map(item => getFundRealtimeValuation(item.code))
        const resultList = await Promise.allSettled(promiseList)
        resultList.forEach((result, index) => {
          if (result.status === 'fulfilled' && result.value) {
            const code = this.holdList[index].code
            this.valuationMap[code] = result.value
          }
        })
      } catch (e) {
        console.error('刷新估值失败', e)
      } finally {
        this.loading = false
      }
    },
    updateUserSettings(settings) {
      this.userSettings = { ...this.userSettings, ...settings }
      setStorage(STORAGE_KEYS.USER_SETTINGS, this.userSettings)
    },
    clearAllData() {
      this.holdList = []
      this.valuationMap = {}
      clearStorage()
    }
  }
})
