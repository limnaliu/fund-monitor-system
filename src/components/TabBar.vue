<template>
  <van-tabbar v-model="activeTab" fixed placeholder @change="onTabChange">
    <van-tabbar-item icon="home-o" to="/">首页</van-tabbar-item>
    <van-tabbar-item icon="apps-o" to="/hold">持仓</van-tabbar-item>
    <van-tabbar-item icon="chart-o" to="/analysis">分析</van-tabbar-item>
    <van-tabbar-item icon="user-o" to="/profile">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const activeTab = ref(0)

const tabRouteMap = ['/', '/hold', '/analysis', '/profile']

watch(
  () => route.path,
  (newPath) => {
    const index = tabRouteMap.findIndex(path => newPath.startsWith(path))
    activeTab.value = index > -1 ? index : 0
  },
  { immediate: true }
)

const onTabChange = (index) => {
  router.push(tabRouteMap[index])
}
</script>

<style lang="less" scoped>
.van-tabbar {
  z-index: 999;
}
</style>
