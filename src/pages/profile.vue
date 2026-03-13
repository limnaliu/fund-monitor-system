<template>
  <div class="profile-page">
    <div class="profile-card">
      <div class="profile-info">
        <van-icon name="user-circle-o" size="48" color="#1989fa" />
        <div class="info-text">
          <span class="name">我的基金监控</span>
          <span class="desc">持仓基金 {{ fundCount }} 只</span>
        </div>
      </div>
    </div>

    <div class="function-list">
      <div class="function-item" @click="showExportPopup = true">
        <van-icon name="download" size="20" color="#1989fa" />
        <span class="item-name">数据导出</span>
        <van-icon name="arrow" size="16" color="#999" />
      </div>
      <div class="function-item" @click="showClearDialog">
        <van-icon name="delete" size="20" color="#f5a623" />
        <span class="item-name">清空数据</span>
        <van-icon name="arrow" size="16" color="#999" />
      </div>
    </div>

    <van-popup v-model:show="showExportPopup" position="bottom" :style="{ width: '100%', padding: '20px' }">
      <div class="popup-title">数据导出</div>
      <van-button type="primary" block @click="onExportExcel">导出为Excel</van-button>
      <van-button block style="margin-top: 12px" @click="showExportPopup = false">关闭</van-button>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useFundStore } from '../store/fundStore'
import * as XLSX from 'xlsx'
import { showToast, showConfirmDialog } from 'vant'

const fundStore = useFundStore()
const showExportPopup = ref(false)

const fundCount = computed(() => fundStore.holdList.length)

const onExportExcel = () => {
  if (fundStore.holdList.length === 0) {
    showToast('暂无数据可导出')
    return
  }
  const data = fundStore.holdList.map(item => ({
    '基金代码': item.code,
    '基金名称': item.name,
    '持仓份额': item.share,
    '持仓成本价': item.costPrice,
    '当前估值': fundStore.valuationMap[item.code]?.gsz || item.costPrice
  }))
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '持仓数据')
  XLSX.writeFile(workbook, `基金持仓_${new Date().toISOString().slice(0, 10)}.xlsx`)
  showExportPopup.value = false
  showToast('导出成功')
}

const showClearDialog = () => {
  showConfirmDialog({
    title: '确认清空',
    message: '清空后所有持仓数据将无法恢复，是否确认？'
  })
    .then(() => {
      fundStore.clearAllData()
      showToast('清空成功')
    })
    .catch(() => {})
}
</script>

<style lang="less" scoped>
.profile-page {
  width: 100%;
  min-height: 100%;
  padding: 16px;
  padding-bottom: 60px;
}
.profile-card {
  width: 100%;
  padding: 24px;
  background: linear-gradient(135deg, #1989fa 0%, #007dff 100%);
  border-radius: 16px;
  color: #fff;
  margin-bottom: 16px;
}
.profile-info {
  display: flex;
  align-items: center;
  gap: 16px;
  .info-text {
    display: flex;
    flex-direction: column;
    .name {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .desc {
      font-size: 13px;
      opacity: 0.8;
    }
  }
}
.function-list {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}
.function-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f5f5f5;
  &:last-child { border-bottom: none; }
  .item-name {
    flex: 1;
    margin-left: 12px;
    font-size: 15px;
    color: #333;
  }
}
.popup-title {
  font-size: 18px;
  font-weight: 600;
  text-align: center;
  margin-bottom: 16px;
}
</style>
