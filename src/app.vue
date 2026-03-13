<template>
  <div class="app-container">
    <router-view class="page-content" />
    <TabBar />
  </div>
</template>

<script setup>
import TabBar from './components/TabBar.vue'
import { onMounted } from 'vue'
import { useFundStore } from './store/fundStore'

const fundStore = useFundStore()

onMounted(() => {
  fundStore.loadHoldData()
})
</script>

<style lang="less">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html, body {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
}
.app-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 50px;
}
.page-content {
  width: 100%;
  min-height: calc(100vh - 50px);
}
</style>
