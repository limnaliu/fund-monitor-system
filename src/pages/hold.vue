<template>
  <div class="hold-page">
    <div class="search-bar">
      <van-search v-model="searchKeyword" placeholder="搜索基金代码/名称" shape="round" />
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="hold-list">
        <div v-for="item in filterHoldList" :key="item.code" class="hold-item-wrapper">
          <van-swipe-cell>
            <FundCard :fundInfo="item" @click="goToDetail(item.code)" />
            <template #right>
              <van-button square type="warning" text="修改" @click="onEdit(item)" />
              <van-button square type="danger" text="删除" @click="onDelete(item.code)" />
            </template>
          </van-swipe-cell>
        </div>
        <van-empty v-if="filterHoldList.length === 0" description="暂无持仓数据" />
      </div>
    </van-pull-refresh>

    <van-popup v-model:show="showDetailPopup" position="right" :style="{ width: '100%', height: '100%' }">
      <div class="detail-page" v-if="currentFund">
        <div class="detail-header">
          <van-icon name="arrow-left" size="20" @click="showDetailPopup = false" />
          <div class="fund-title">
            <span class="name">{{ currentFund.name }}</span>
            <span class="code">{{ currentFund.code }}</span>
          </div>
          <van-icon name="edit" size="20" @click="onEdit(currentFund)" />
        </div>

        <div class="detail-asset">
          <div class="asset-item">
            <span class="label">持仓市值</span>
            <span class="value">{{ marketValue.toFixed(2) }}</span>
          </div>
          <div class="asset-item">
            <span class="label">持仓盈亏</span>
            <span class="value" :class="profit >= 0 ? 'text-up' : 'text-down'">
              {{ profit >= 0 ? '+' : '' }}{{ profit.toFixed(2) }}
            </span>
          </div>
          <div class="asset-item">
            <span class="label">盈亏比例</span>
            <span class="value" :class="profitRate >= 0 ? 'text-up' : 'text-down'">
              {{ profitRate >= 0 ? '+' : '' }}{{ profitRate.toFixed(2) }}%
            </span>
          </div>
          <div class="asset-item">
            <span class="label">今日涨跌幅</span>
            <span class="value" :class="todayChange >= 0 ? 'text-up' : 'text-down'">
              {{ todayChange >= 0 ? '+' : '' }}{{ todayChange.toFixed(2) }}%
            </span>
          </div>
        </div>

        <div class="detail-info">
          <div class="info-row">
            <span class="label">持仓份额</span>
            <span class="value">{{ currentFund.share }}</span>
          </div>
          <div class="info-row">
            <span class="label">持仓成本价</span>
            <span class="value">{{ currentFund.costPrice.toFixed(4) }}</span>
          </div>
          <div class="info-row">
            <span class="label">当前净值</span>
            <span class="value">{{ currentPrice.toFixed(4) }}</span>
          </div>
          <div class="info-row">
            <span class="label">昨日净值</span>
            <span class="value">{{ yesterdayPrice.toFixed(4) }}</span>
          </div>
        </div>
      </div>
    </van-popup>

    <van-popup v-model:show="showEditPopup" position="bottom" :style="{ width: '100%', padding: '20px' }">
      <div class="popup-title">修改持仓</div>
      <div class="form-item">
        <label>基金代码</label>
        <van-field v-model="editForm.code" readonly />
      </div>
      <div class="form-item">
        <label>基金名称</label>
        <van-field v-model="editForm.name" />
      </div>
      <div class="form-item">
        <label>持仓份额</label>
        <van-field v-model="editForm.share" type="digit" />
      </div>
      <div class="form-item">
        <label>持仓成本价</label>
        <van-field v-model="editForm.costPrice" type="digit" />
      </div>
      <van-button type="primary" block @click="onSaveEdit">确认修改</van-button>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useFundStore } from '../store/fundStore'
import FundCard from '../components/FundCard.vue'
import { showToast, showConfirmDialog } from 'vant'

const fundStore = useFundStore()
const searchKeyword = ref('')
const refreshing = ref(false)
const showDetailPopup = ref(false)
const showEditPopup = ref(false)
const currentFund = ref(null)

const editForm = ref({
  code: '',
  name: '',
  share: '',
  costPrice: ''
})

const filterHoldList = computed(() => {
  if (!searchKeyword.value) return fundStore.holdList
  const keyword = searchKeyword.value.toLowerCase()
  return fundStore.holdList.filter(
    item => item.code.includes(keyword) || item.name.toLowerCase().includes(keyword)
  )
})

const valuation = computed(() => currentFund.value ? fundStore.valuationMap[currentFund.value.code] : null)
const currentPrice = computed(() => valuation.value?.gsz || currentFund.value?.costPrice || 0)
const yesterdayPrice = computed(() => valuation.value?.dwjz || currentPrice.value)
const todayChange = computed(() => valuation.value?.gszzl || 0)
const marketValue = computed(() => currentFund.value ? currentFund.value.share * currentPrice.value : 0)
const profit = computed(() => currentFund.value ? (currentPrice.value - currentFund.value.costPrice) * currentFund.value.share : 0)
const profitRate = computed(() => {
  if (!currentFund.value || currentFund.value.costPrice === 0) return 0
  return ((currentPrice.value - currentFund.value.costPrice) / currentFund.value.costPrice) * 100
})

const onRefresh = async () => {
  await fundStore.refreshAllValuation()
  refreshing.value = false
  showToast('刷新成功')
}

const onEdit = (item) => {
  editForm.value = { ...item }
  showEditPopup.value = true
  showDetailPopup.value = false
}

const onSaveEdit = () => {
  if (!editForm.value.share || !editForm.value.costPrice) {
    showToast('请填写完整信息')
    return
  }
  fundStore.updateHoldItem({
    ...editForm.value,
    share: Number(editForm.value.share),
    costPrice: Number(editForm.value.costPrice)
  })
  showEditPopup.value = false
  showToast('修改成功')
}

const onDelete = (code) => {
  showConfirmDialog({
    title: '确认删除',
    message: '删除后持仓数据将无法恢复，是否确认删除？'
  })
    .then(() => {
      fundStore.deleteHoldItem(code)
      showToast('删除成功')
    })
    .catch(() => {})
}

const goToDetail = (code) => {
  const fund = fundStore.holdList.find(item => item.code === code)
  if (fund) {
    currentFund.value = fund
    showDetailPopup.value = true
  }
}

onMounted(() => {
  fundStore.refreshAllValuation()
})
</script>

<style lang="less" scoped>
.hold-page {
  width: 100%;
  min-height: 100%;
  background: #f5f5f5;
}
.search-bar {
  padding: 12px 16px;
  background: #fff;
}
.hold-list {
  padding: 0 16px 16px;
}
.hold-item-wrapper {
  margin-bottom: 12px;
}
.detail-page {
  width: 100%;
  height: 100%;
  background: #f5f5f5;
  overflow-y: auto;
}
.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #fff;
  .fund-title {
    display: flex;
    flex-direction: column;
    align-items: center;
    .name {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }
    .code {
      font-size: 12px;
      color: #999;
    }
  }
}
.detail-asset {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px;
  background: #fff;
  margin-bottom: 12px;
  .asset-item {
    display: flex;
    flex-direction: column;
    .label {
      font-size: 12px;
      color: #999;
      margin-bottom: 4px;
    }
    .value {
      font-size: 18px;
      font-weight: 600;
      color: #333;
    }
  }
}
.detail-info {
  padding: 0 16px;
  background: #fff;
  margin-bottom: 12px;
  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #f5f5f5;
    &:last-child { border-bottom: none; }
    .label {
      font-size: 14px;
      color: #666;
    }
    .value {
      font-size: 14px;
      font-weight: 500;
      color: #333;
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
.text-up { color: #f53f3f; }
.text-down { color: #00b42a; }
</style>
