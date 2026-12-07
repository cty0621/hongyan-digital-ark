<template>
  <div class="page-container">
    <SectionTitle title="狱中八条 · 全息手稿" subtitle="拖动旋转、滚轮缩放，点击任一条目查看背景与来源" />
    <div class="manuscript-stage linen-card" ref="stageRef"></div>
    <p class="manuscript-tip">👆 悬停条目高亮，点击打开讲解弹窗</p>

    <el-dialog v-model="dialogVisible" :title="`第 ${picked + 1} 条 · ${CLAUSES[picked]?.name || ''}`" width="560px">
      <p class="clause-story">{{ CLAUSES[picked]?.story }}</p>
      <SourceCite :source="CLAUSES[picked]?.source" />
      <template #footer>
        <router-link to="/ai-dream/qa">
          <button class="btn btn-primary">去知识库深入追问</button>
        </router-link>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { createManuscriptScene } from '@/three/manuscriptScene'
import SectionTitle from '@/components/common/SectionTitle.vue'
import SourceCite from '@/components/common/SourceCite.vue'

const stageRef = ref(null)
const dialogVisible = ref(false)
const picked = ref(0)
const scene = shallowRef(null)

// 八条背景故事（史实表述保守，来源一致标注红岩革命历史博物馆）
const CLAUSES = [
  { name: '防止领导成员腐化', story: '狱中同志们痛切认识到，革命队伍内部的蜕化变质是惨痛教训之一，必须警惕权力腐化。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '加强党内教育', story: '狱中斗争让同志们体会到，思想教育一刻不能放松，理论学习是坚定信仰的根基。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '重视党员特别是领导干部的生活作风', story: '生活作风无小事，狱中总结特别指出领导干部要严于律己、以身作则。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '注意工作作风，克服骄傲情绪', story: '胜利在望时更要谦虚谨慎，骄傲情绪曾带来沉痛损失。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '严格组织纪律', story: '铁的纪律是党组织战斗力的保证，狱中斗争尤其考验纪律性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '提高警惕，严防奸细', story: '叛徒出卖导致组织破坏的教训极为深刻，狱中同志反复强调警惕性。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '团结一致，共同对敌', story: '狱中难友守望相助，团结是斗争胜利的重要法宝。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } },
  { name: '坚定革命信念，不怕牺牲', story: '「在烈火与热血中得到永生」——信念是狱中同志们坚持到底的力量。', source: { title: '红岩革命历史博物馆「狱中八条」专题', url: 'https://www.hongyan.info/' } }
]

onMounted(() => {
  scene.value = createManuscriptScene(stageRef.value, { onPick: (i) => { picked.value = i; dialogVisible.value = true } })
})
onBeforeUnmount(() => scene.value && scene.value.dispose())
</script>

<style scoped>
.manuscript-stage { height: 560px; overflow: hidden; position: relative; padding: 0; }
.manuscript-tip { text-align: center; color: var(--ink-secondary); font-size: var(--fs-small); }
.clause-story { margin-bottom: 1rem; line-height: 1.9; }
@media (max-width: 768px) { .manuscript-stage { height: 420px; } }
</style>
