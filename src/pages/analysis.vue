<template>
  <div class="analysis-page">
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="indicator-card">
        <div class="card-title">核心收益指标</div>
        <div class="indicator-grid">
          <div class="indicator-item">
            <span class="label">累计收益率</span>
            <span class="value" :class="totalProfitRate >= 0 ? 'text-up' : 'text-down'">
              {{ totalProfitRate >= 0 ? '+' : '' }}{{ totalProfitRate.toFixed(2) }}%
            </span>
          </div>
          <div class="indicator-item">
            <span class="label">持仓基金数</span>
            <span class="value">{{ fundCount }}</span>
          </div>
        </div>
      </div>

      <div class="chart-card" v-if="holdList.length > 0">
        <div class="card-title">资产配置</div>
        <PieChart :chartData="assetTypeChartData" style="width: 100%; height: 250px" />
      </div>

      <div class="rank-card" v-if="holdList.length > 0">
        <div class="card-title">收益贡献排行</div>
        <div class="rank-list">
          <div v-for="item in profitRankList" :key="item.code" class="rank-item">
            <div class="rank-left">
              <span class="name">{{ item.name }}</span>
              <span class="code">{{ item.code }}</span>
            </div>
            <div class="rank-right">
              <span class="profit" :class="item.profit >= 0 ? 'text-up' : 'text-down'">
                {{ item.profit >= 0 ? '+' : '' }}{{ item.profit.toFixed(2) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <van-empty v-if="holdList.length === 0" description="暂无持仓数据" />
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useFundStore } from '../store/fundStore'
import PieChart from '../components/PieChart.vue'
import { showToast } from 'vant'

const fundStore = useFundStore()
const refreshing = ref(false)

const totalProfitRate = computed(() => fundStore.totalProfitRate)
const fundCount = computed(() => fundStore.holdList.length)
const holdList = computed(() => fundStore.holdList)

const assetTypeChartData = computed(() => {
  const typeMap = { 股票型: 0, 混合型: 0, 债券型: 0, QDII: 0, 指数型: 0, 其他: 0 }
  fundStore.holdList.forEach(item => {
    const type = item.type || '其他'
    const marketValue = item.share * (fundStore.valuationMap[item.code]?.gsz || item.costPrice)
    if (typeMap[type] !== undefined) {
      typeMap[type] += marketValue
    } else {
      typeMap.其他 += marketValue
    }
  })
  const data = Object.entries(typeMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }))
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'horizontal', bottom: 0 },
    series: [{
      name: '资产配置',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}: {d}%' },
      data: data
    }]
  }
})

const profitRankList = computed(() => {
  const totalProfit = fundStore.totalProfit
  const list = fundStore.holdList.map(item => {
    const currentPrice = fundStore.valuationMap[item.code]?.gsz || item.costPrice
    const profit = (currentPrice - item.costPrice) * item.share
    return { ...item, profit }
  })
  return list.sort((a, b) => b.profit - a.profit)
})

const onRefresh = async () => {
  await fundStore.refreshAllValuation()
  refreshing.value = false
  showToast('刷新成功')
}

onMounted(() => {
  fundStore.refreshAllValuation()
})
</script>

<style lang="less" scoped>
.analysis-page {
  width: 100%;
  min-height: 100%;
  padding: 16px;
  padding-bottom: 60px;
  background: #f5f5f5;
}
.indicator-card, .chart-card, .rank-card {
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
.indicator-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  .indicator-item {
    display: flex;
    flex-direction: column;
    .label {
      font-size: 12px;
      color: #999;
      margin-bottom: 4px;
    }
    .value {
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }
  }
}
.rank-list {
  .rank-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #f5f5f5;
    &:last-child { border-bottom: none; }
    .rank-left {
      display: flex;
      flex-direction: column;
      .name {
        font-size: 14px;
        font-weight: 500;
        color: #333;
        margin-bottom: 4px;
      }
      .code {
        font-size: 12px;
        color: #999;
      }
    }
    .rank-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      .profit {
        font-size: 16px;
        font-weight: 600;
      }
    }
  }
}
.text-up { color: #f53f3f; }
.text-down { color: #00b42a; }
</style>
