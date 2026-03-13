<template>
  <div class="fund-card">
    <div class="fund-base">
      <div class="fund-name">
        <span class="name">{{ fundInfo.name }}</span>
        <span class="code">{{ fundInfo.code }}</span>
      </div>
      <div class="fund-change" :class="todayChange >= 0 ? 'text-up' : 'text-down'">
        <span class="change-value">{{ todayChange >= 0 ? '+' : '' }}{{ todayChange.toFixed(2) }}%</span>
      </div>
    </div>
    <div class="hold-info">
      <div class="info-item">
        <span class="label">持仓市值</span>
        <span class="value">{{ marketValue.toFixed(2) }}</span>
      </div>
      <div class="info-item">
        <span class="label">持仓盈亏</span>
        <span class="value" :class="profit >= 0 ? 'text-up' : 'text-down'">
          {{ profit >= 0 ? '+' : '' }}{{ profit.toFixed(2) }}
        </span>
      </div>
      <div class="info-item">
        <span class="label">成本价</span>
        <span class="value">{{ fundInfo.costPrice.toFixed(4) }}</span>
      </div>
      <div class="info-item">
        <span class="label">当前价</span>
        <span class="value">{{ currentPrice.toFixed(4) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useFundStore } from '../store/fundStore'

const props = defineProps({
  fundInfo: {
    type: Object,
    required: true
  }
})

const fundStore = useFundStore()

const valuation = computed(() => fundStore.valuationMap[props.fundInfo.code])
const currentPrice = computed(() => valuation.value?.gsz || props.fundInfo.costPrice)
const todayChange = computed(() => valuation.value?.gszzl || 0)
const marketValue = computed(() => props.fundInfo.share * currentPrice.value)
const profit = computed(() => (currentPrice.value - props.fundInfo.costPrice) * props.fundInfo.share)
</script>

<style lang="less" scoped>
.fund-card {
  width: 100%;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  margin-bottom: 12px;
}
.fund-base {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.fund-name {
  display: flex;
  flex-direction: column;
  .name {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 4px;
  }
  .code {
    font-size: 12px;
    color: #999;
  }
}
.fund-change {
  .change-value {
    font-size: 20px;
    font-weight: 600;
  }
}
.hold-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 0;
  .info-item {
    display: flex;
    flex-direction: column;
    .label {
      font-size: 12px;
      color: #999;
      margin-bottom: 4px;
    }
    .value {
      font-size: 14px;
      font-weight: 500;
      color: #333;
    }
  }
}
.text-up {
  color: #f53f3f;
}
.text-down {
  color: #00b42a;
}
</style>
