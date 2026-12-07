### Task 10: 数字红岩（文物列表 + 详情）

**Files:**
- Create: `web/src/views/digital-red/DigitalRedView.vue`（重写占位）、`web/src/views/digital-red/RelicDetailView.vue`（重写占位）

**Interfaces:**
- Consumes: `useDataStore`（relics）、`img()`、`SourceCite`、`StateViews`、`SectionTitle`
- Produces: 文物详情页 URL `/digital-red/relic/:id`（共创广场、资讯页跳转使用）

- [ ] **Step 1: 重写 DigitalRedView.vue**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="数字红岩｜历史重构" subtitle="把渣滓洞、白公馆的文物与史实，从纸面搬到可交互的网页" />

    <!-- 三态：加载/错误/空 -->
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <StateViews v-else-if="!dataStore.relics.length" type="empty" text="文物数据还在整理中。" />
    <template v-else>
      <div class="relic-grid">
        <router-link v-for="r in dataStore.relics" :key="r.id" :to="`/digital-red/relic/${r.id}`"
                     class="relic-card linen-card">
          <div class="relic-cover"><img :src="img(r.cover)" :alt="r.name" loading="lazy" /></div>
          <h3 class="relic-name">{{ r.name }}</h3>
          <p class="relic-desc">{{ r.desc }}</p>
          <div class="relic-meta">
            <span class="badge badge-red">浏览量 {{ r.view_count }}</span>
            <span class="relic-more">进入详情 →</span>
          </div>
        </router-link>
      </div>

      <div class="stone-divider"></div>

      <div class="feature-entries">
        <router-link to="/digital-red/manuscript" class="feature-card linen-card">
          <h3>📜 狱中八条 · 全息手稿</h3>
          <p>悬浮旋转、点击条目，逐条读懂八条意见的背景与来源</p>
        </router-link>
        <router-link to="/digital-red/photo-restore" class="feature-card linen-card">
          <h3>🖼️ AI 老照片修复</h3>
          <p>上传模糊历史照片，见证修复前后对比</p>
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const dataStore = useDataStore()
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap-grid); }
.relic-card { transition: transform var(--dur-mid) var(--ease-out), box-shadow var(--dur-mid) var(--ease-out); }
.relic-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-float); }
.relic-cover { border-radius: 6px; overflow: hidden; margin-bottom: 0.75rem; }
.relic-cover img { aspect-ratio: 4 / 3; object-fit: cover; width: 100%; }
.relic-name { color: var(--ink); margin-bottom: 0.35rem; }
.relic-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 0.6rem; }
.relic-meta { display: flex; justify-content: space-between; align-items: center; font-size: var(--fs-tiny); color: var(--ink-secondary); }
.relic-more { color: var(--red-primary); }
.feature-entries { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap-grid); }
.feature-card h3 { margin-bottom: 0.4rem; }
.feature-card p { font-size: var(--fs-small); color: var(--ink-secondary); }
@media (max-width: 768px) { .relic-grid { grid-template-columns: repeat(2, 1fr); } .feature-entries { grid-template-columns: 1fr; } }
@media (max-width: 375px) { .relic-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 2: 重写 RelicDetailView.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="!relic" class="relic-empty">
      <StateViews type="empty" text="这件文物还没有入库。" />
      <router-link to="/digital-red"><button class="btn btn-outline">返回数字红岩</button></router-link>
    </div>
    <template v-else>
      <div class="relic-detail-grid">
        <div class="relic-image linen-card">
          <img :src="img(relic.cover)" :alt="relic.name" />
        </div>
        <div class="relic-info">
          <h1>{{ relic.name }}</h1>
          <div class="relic-stats">
            <span class="badge badge-red">浏览量 {{ relic.view_count }}</span>
            <span class="badge badge-gold">数字化文物</span>
          </div>
          <p class="relic-desc">{{ relic.desc }}</p>
          <SourceCite :source="relic.source" />
          <div class="relic-actions">
            <router-link to="/ai-dream/qa">
              <button class="btn btn-primary">去知识库追问这件文物</button>
            </router-link>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import { img } from '@/utils/assets'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const relic = computed(() => dataStore.relicById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.relic-empty { text-align: center; padding: 3rem 0; }
.relic-detail-grid { display: grid; grid-template-columns: 5fr 7fr; gap: 2rem; align-items: start; }
.relic-image img { border-radius: var(--radius-card); }
.relic-info h1 { margin-bottom: 0.75rem; }
.relic-stats { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.relic-desc { margin-bottom: 1.25rem; }
.relic-actions { margin-top: 1.25rem; }
@media (max-width: 768px) { .relic-detail-grid { grid-template-columns: 1fr; } }
</style>
```

- [ ] **Step 3: 验证与提交（须先向用户确认）**

访问 `/digital-red` 与 `/digital-red/relic/r01`：列表三态正常、详情史料来源可见。截图 `docs/collab/screenshots/T10-数字红岩.png`。

```bash
git add web/src/views/digital-red && git commit -m "feat: 数字红岩（文物列表/详情/溯源）"
```

