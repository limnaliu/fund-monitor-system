<template>
  <div class="index-page">
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="asset-card">
        <div class="asset-total">
          <span class="label">总资产(元)</span>
          <span class="value">{{ totalAsset.toFixed(2) }}</span>
        </div>
        <div class="profit-info">
          <div class="profit-item">
            <span class="label">今日收益</span>
            <span class="value" :class="todayProfit >= 0 ? 'text-up' : 'text-down'">
              {{ todayProfit >= 0 ? '+' : '' }}{{ todayProfit.toFixed(2) }}
              <span class="rate">({{ todayProfitRate >= 0 ? '+' : '' }}{{ todayProfitRate.toFixed(2) }}%)</span>
            </span>
          </div>
          <div class="profit-item">
            <span class="label">累计收益</span>
            <span class="value" :class="totalProfit >= 0 ? 'text-up' : 'text-down'">
              {{ totalProfit >= 0 ? '+' : '' }}{{ totalProfit.toFixed(2) }}
              <span class="rate">({{ totalProfitRate >= 0 ? '+' : '' }}{{ totalProfitRate.toFixed(2) }}%)</span>
            </span>
          </div>
        </div>
      </div>

      <div class="quick-actions">
        <div class="action-item" @click="onRefresh">
          <van-icon name="refresh" size="24" />
          <span>刷新估值</span>
        </div>
        <div class="action-item" @click="showAddPopup = true">
          <van-icon name="add" size="24" />
          <span>新增持仓</span>
        </div>
        <div class="action-item" @click="showImportPopup = true">
          <van-icon name="upgrade" size="24" />
          <span>批量导入</span>
        </div>
      </div>

      <div class="chart-card" v-if="holdList.length > 0">
        <div class="card-title">收益走势</div>
        <LineChart :chartData="profitChartData" style="width: 100%; height: 200px" />
      </div>

      <div class="rank-card" v-if="holdList.length > 0">
        <div class="card-title">持仓涨跌榜</div>
        <div class="rank-list">
          <div class="rank-item">
            <span class="rank-label">涨幅Top3</span>
            <div class="rank-content">
              <span v-for="item in upRankList" :key="item.code" class="rank-name">
                {{ item.name }} <span class="text-up">+{{ item.change.toFixed(2) }}%</span>
              </span>
            </div>
          </div>
          <div class="rank-item">
            <span class="rank-label">跌幅Top3</span>
            <div class="rank-content">
              <span v-for="item in downRankList" :key="item.code" class="rank-name">
                {{ item.name }} <span class="text-down">{{ item.change.toFixed(2) }}%</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <van-empty v-if="holdList.length === 0" description="暂无持仓，请添加或导入" />
    </van-pull-refresh>

    <van-popup v-model:show="showAddPopup" position="bottom" :style="{ width: '100%', padding: '20px' }">
      <div class="popup-title">新增持仓</div>
      <van-search v-model="searchKeyword" placeholder="请输入基金代码/名称" @search="onSearchFund" />
      <div class="form-item">
        <label>基金代码</label>
        <van-field v-model="addForm.code" placeholder="请输入基金代码" />
      </div>
      <div class="form-item">
        <label>基金名称</label>
        <van-field v-model="addForm.name" placeholder="请输入基金名称" readonly />
      </div>
      <div class="form-item">
        <label>持仓份额</label>
        <van-field v-model="addForm.share" type="digit" placeholder="请输入持仓份额" />
      </div>
      <div class="form-item">
        <label>持仓成本价</label>
        <van-field v-model="addForm.costPrice" type="digit" placeholder="请输入持仓成本价" />
      </div>
      <van-button type="primary" block @click="onAddHold" :disabled="!addForm.code || !addForm.share || !addForm.costPrice">
        确认添加
      </van-button>
    </van-popup>

    <van-popup v-model:show="showImportPopup" position="bottom" :style="{ width: '100%', padding: '20px' }">
      <div class="popup-title">批量导入持仓</div>
      <div class="import-tips">
        <p>请上传Excel文件，需包含以下列：基金代码、持仓份额、持仓成本价</p>
      </div>
      <van-uploader :after-read="onImportExcel" accept=".xlsx,.xls" max-count="1" />
      <van-button type="primary" block style="margin-top: 16px" @click="showImportPopup = false">
        关闭
      </van-button>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useFundStore } from '../store/fundStore'
import { searchFund } from '../api/fundApi'
import * as XLSX from 'xlsx'
import LineChart from '../components/LineChart.vue'
import { showToast } from 'vant'

const fundStore = useFundStore()
const refreshing = ref(false)
const showAddPopup = ref(false)
const showImportPopup = ref(false)
const searchKeyword = ref('')

const addForm = ref({
  code: '',
  name: '',
  share: '',
  costPrice: ''
})

const holdList = computed(() => fundStore.holdList)
const totalAsset = computed(() => fundStore.totalAsset)
const todayProfit = computed(() => fundStore.todayProfit)
const todayProfitRate = computed(() => fundStore.todayProfitRate)
const totalProfit = computed(() => fundStore.totalProfit)
const totalProfitRate = computed(() => fundStore.totalProfitRate)

const upRankList = computed(() => {
  const list = fundStore.holdList.map(item => {
    const change = fundStore.valuationMap[item.code]?.gszzl || 0
    return { ...item, change }
  })
  return list.sort((a, b) => b.change - a.change).slice(0, 3)
})

const downRankList = computed(() => {
  const list = fundStore.holdList.map(item => {
    const change = fundStore.valuationMap[item.code]?.gszzl || 0
    return { ...item, change }
  })
  return list.sort((a, b) => a.change - b.change).slice(0, 3)
})

const profitChartData = computed(() => {
  const dateList = []
  const profitList = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    dateList.push(`${date.getMonth() + 1}/${date.getDate()}`)
    profitList.push((Math.random() - 0.5) * 1000)
  }
  return {
    xAxis: { type: 'category', data: dateList },
    yAxis: { type: 'value' },
    series: [{
      data: profitList,
      type: 'line',
      smooth: true,
      lineStyle: { width: 2, color: '#1989fa' },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(25, 137, 250, 0.2)' },
            { offset: 1, color: 'rgba(25, 137, 250, 0)' }
          ]
        }
      }
    }],
    tooltip: { trigger: 'axis' },
    grid: { left: 10, right: 10, bottom: 10, containLabel: true }
  }
})

const onRefresh = async () => {
  await fundStore.refreshAllValuation()
  refreshing.value = false
  showToast('刷新成功')
}

const onSearchFund = async () => {
  if (!searchKeyword.value) return
  const res = await searchFund(searchKeyword.value)
  if (res && res.Datas && res.Datas.length > 0) {
    const fund = res.Datas[0]
    addForm.value.code = fund.CODE
    addForm.value.name = fund.NAME
  }
}

const onAddHold = () => {
  if (!addForm.value.code || !addForm.value.share || !addForm.value.costPrice) {
    showToast('请填写完整信息')
    return
  }
  fundStore.updateHoldItem({
    code: addForm.value.code,
    name: addForm.value.name || addForm.value.code,
    share: Number(addForm.value.share),
    costPrice: Number(addForm.value.costPrice)
  })
  showAddPopup.value = false
  addForm.value = { code: '', name: '', share: '', costPrice: '' }
  showToast('添加成功')
}

const onImportExcel = (file) => {
  const workbook = XLSX.read(file.content, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet)
  const holdList = data.map(item => ({
    code: String(item['基金代码'] || item['代码'] || item['code']),
    name: String(item['基金名称'] || item['名称'] || item['name'] || item['基金代码']),
    share: Number(item['持仓份额'] || item['份额'] || item['share'] || 0),
    costPrice: Number(item['持仓成本价'] || item['成本价'] || item['costPrice'] || 0)
  })).filter(item => item.code && item.share > 0 && item.costPrice > 0)
  if (holdList.length === 0) {
    showToast('未识别到有效持仓数据')
    return
  }
  fundStore.batchImportHoldList(holdList)
  showImportPopup.value = false
  showToast(`成功导入${holdList.length}条持仓数据`)
}

onMounted(() => {
  fundStore.loadHoldData()
  fundStore.refreshAllValuation()
})
</script>

<style lang="less" scoped>
.index-page {
  width: 100%;
  min-height: 100%;
  padding: 16px;
  padding-bottom: 60px;
}
.asset-card {
  width: 100%;
  padding: 20px;
  background: linear-gradient(135deg, #1989fa 0%, #007dff 100%);
  border-radius: 16px;
  color: #fff;
  margin-bottom: 16px;
}
.asset-total {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
  .label {
    font-size: 14px;
    opacity: 0.8;
    margin-bottom: 8px;
  }
  .value {
    font-size: 32px;
    font-weight: 700;
  }
}
.profit-info {
  display: flex;
  justify-content: space-between;
  .profit-item {
    display: flex;
    flex-direction: column;
    .label {
      font-size: 12px;
      opacity: 0.8;
      margin-bottom: 4px;
    }
    .value {
      font-size: 16px;
      font-weight: 600;
      .rate {
        font-size: 12px;
        margin-left: 4px;
      }
    }
  }
}
.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 0;
    background: #fff;
    border-radius: 12px;
    font-size: 12px;
    color: #333;
    .van-icon {
      margin-bottom: 8px;
      color: #1989fa;
    }
  }
}
.chart-card, .rank-card {
  width: 100%;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  margin-bottom: 16px;
}
.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}
.rank-list {
  .rank-item {
    margin-bottom: 12px;
    &:last-child { margin-bottom: 0; }
    .rank-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
      display: block;
    }
    .rank-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      .rank-name {
        font-size: 13px;
        color: #333;
        display: flex;
        justify-content: space-between;
      }
    }
  }
}
.popup-title {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 16px;
}
.form-item {
  margin-bottom: 12px;
  label {
    font-size: 14px;
    color: #333;
    margin-bottom: 8px;
    display: block;
  }
}
.import-tips {
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  margin-bottom: 16px;
  p {
    font-size: 13px;
    color: #666;
    line-height: 1.5;
  }
}
.text-up { color: #f53f3f; }
.text-down { color: #00b42a; }
</style>
