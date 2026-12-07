<template>
  <div class="page-container">
    <SectionTitle title="非遗 + 红色打卡地图" subtitle="点开点位看地址与简介，支持研学活动联动高亮" />
    <div class="map-stage linen-card">
      <div ref="mapRef" class="map-canvas"></div>
    </div>
    <el-dialog v-model="dialogVisible" :title="selected?.name || ''" width="min(520px, 92vw)" append-to-body>
      <template v-if="selected">
        <p class="point-desc">{{ selected.desc }}</p>
        <p class="point-addr">📍 {{ selected.address }}</p>
        <p class="point-tip">打开地图 App 搜索「{{ selected.name }}」即可导航前往</p>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import echarts from '@/utils/echarts'
import chongqingGeo from '@/assets/geo/chongqing.json'
import SectionTitle from '@/components/common/SectionTitle.vue'

const route = useRoute()
const dataStore = useDataStore()
const mapRef = ref(null)
const dialogVisible = ref(false)
const selected = ref(null)
const chart = shallowRef(null)

// 打卡点位（与 activities.json 的 point 字段同源，另加独立遗址点）
const SITES = [
  { name: '渣滓洞监狱旧址', lng: 106.4345, lat: 29.5630, address: '重庆市沙坪坝区歌乐山', desc: '全国重点文物保护单位，红岩精神重要载体。' },
  { name: '白公馆监狱旧址', lng: 106.4290, lat: 29.5585, address: '重庆市沙坪坝区歌乐山', desc: '小萝卜头一家曾被囚禁于此。' },
  { name: '红岩革命纪念馆', lng: 106.4990, lat: 29.5530, address: '重庆市渝中区红岩村', desc: '中共中央南方局暨八路军驻重庆办事处旧址所在地。' },
  { name: '綦江农民版画院', lng: 106.6510, lat: 29.0280, address: '重庆市綦江区', desc: '市级非遗綦江农民版画的传承展示基地。' },
  { name: '荣昌夏布小镇', lng: 105.5944, lat: 29.4047, address: '重庆市荣昌区', desc: '国家级非遗荣昌夏布织造技艺的展示与体验地。' },
  { name: '重庆市川剧院', lng: 106.5510, lat: 29.5635, address: '重庆市渝中区', desc: '国家级非遗川剧的演出与传承基地。' }
]

onMounted(async () => {
  await dataStore.loadAll()
  chart.value = echarts.init(mapRef.value)
  echarts.registerMap('chongqing', chongqingGeo)

  const activityPoints = dataStore.activities.map(a => ({
    name: a.point?.name || a.title, value: [a.point?.lng || 106.5, a.point?.lat || 29.5],
    address: a.address, desc: a.desc, highlight: true
  }))
  const sitePoints = SITES.map(s => ({ name: s.name, value: [s.lng, s.lat], address: s.address, desc: s.desc, highlight: false }))

  chart.value.setOption({
    tooltip: { formatter: p => p.name },
    geo: {
      map: 'chongqing', roam: true, itemStyle: { areaColor: '#F0E6D0', borderColor: '#8B0000' },
      emphasis: { itemStyle: { areaColor: '#E4D3B0' }, label: { show: false } }
    },
    series: [{
      type: 'scatter', coordinateSystem: 'geo',
      data: [...activityPoints, ...sitePoints],
      symbolSize: 16,
      itemStyle: { color: (p) => (p.data && p.data.highlight) ? '#C9A05E' : '#8B0000', shadowBlur: 8, shadowColor: 'rgba(139,0,0,0.4)' },
      label: { show: true, formatter: '{b}', position: 'right', color: '#2B2118', fontSize: 11 }
    }]
  })

  chart.value.on('click', (params) => {
    if (params.componentType === 'series') {
      selected.value = params.data
      dialogVisible.value = true
    }
  })

  // 活动日历联动：?point=名称 → 高亮并弹出
  const target = route.query.point
  if (target) {
    const p = activityPoints.find(x => x.name === target)
    if (p) { selected.value = p; dialogVisible.value = true }
  }
})

onBeforeUnmount(() => chart.value && chart.value.dispose())
</script>

<style scoped>
.map-stage { padding: 0.5rem; }
.map-canvas { height: 560px; }
.point-desc { margin-bottom: 0.5rem; }
.point-addr { color: var(--ink-secondary); font-size: var(--fs-small); }
.point-tip { color: var(--gold); font-size: var(--fs-small); margin-top: 0.5rem; }
@media (max-width: 768px) { .map-canvas { height: 400px; } }
</style>
