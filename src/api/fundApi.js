import axios from 'axios'

const isProd = import.meta.env.PROD
const FUND_API_BASE = isProd ? import.meta.env.VITE_PROD_FUND_API_BASE : import.meta.env.VITE_FUND_API_BASE
const FUND_DETAIL_BASE = isProd ? import.meta.env.VITE_PROD_FUND_DETAIL_BASE : import.meta.env.VITE_FUND_DETAIL_BASE

const request = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('接口请求失败', error)
    return Promise.reject(error)
  }
)

export const getFundRealtimeValuation = (fundCode) => {
  return request({
    url: `${FUND_API_BASE}/${fundCode}.js`,
    method: 'GET',
    transformResponse: (data) => {
      try {
        const jsonStr = data.replace('jsonpgz(', '').replace(');', '')
        return JSON.parse(jsonStr)
      } catch (e) {
        return null
      }
    }
  })
}

export const getFundDetail = (fundCode) => {
  return request({
    url: `${FUND_DETAIL_BASE}/f10/F10DataApi.aspx`,
    method: 'GET',
    params: {
      type: 'lsjz',
      code: fundCode,
      page: 1,
      per: 100
    },
    transformResponse: (data) => {
      try {
        const content = data.match(/var content=({.*?});/)[1]
        return JSON.parse(content)
      } catch (e) {
        return null
      }
    }
  })
}

export const searchFund = (keyword) => {
  return request({
    url: `https://fundsuggest.eastmoney.com/FundSearch/api/FundSearchAPI.ashx`,
    method: 'GET',
    params: {
      m: 1,
      key: keyword
    }
  })
}
