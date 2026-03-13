<template>
  <v-chart :option="chartData" :autoresize="true" style="width: 100%; height: 100%" />
</template>

<script setup>
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent])

defineProps({
  chartData: {
    type: Object,
    required: true
  }
})
</script>
