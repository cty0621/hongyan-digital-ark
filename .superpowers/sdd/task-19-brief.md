### Task 19: 档案资讯库 + 后台审核

**Files:**
- Create: 重写 `web/src/views/archive/ArchiveView.vue`、`ArticleDetailView.vue`、`web/src/views/admin/AdminView.vue`

**Interfaces:**
- Consumes: `useDataStore.articles`、`useWorksStore`（pending/auditLog/approve/reject）、`SourceCite/StateViews/SectionTitle`
- Produces: `/admin` 演示口令登录（口令 `hongyan2026`，登录态 sessionStorage `hongyan-admin`）

- [ ] **Step 1: 重写 ArchiveView.vue（时间线）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="红岩档案资讯库" subtitle="权威资讯时间线归档——每条标注发布机构与原文链接" />
    <div class="category-chips">
      <button v-for="c in CATEGORIES" :key="c" class="btn" :class="{ 'btn-primary': c === category, 'btn-outline': c !== category }" @click="category = c">{{ c }}</button>
    </div>
    <StateViews v-if="dataStore.loading" type="loading" />
    <StateViews v-else-if="dataStore.error" type="error" :text="dataStore.error" @retry="dataStore.loadAll()" />
    <div v-else class="timeline">
      <div v-for="a in filtered" :key="a.id" class="timeline-item">
        <div class="timeline-dot"></div>
        <router-link :to="`/archive/article/${a.id}`" class="timeline-card linen-card">
          <div class="article-head">
            <span class="badge badge-red">{{ a.category }}</span>
            <span class="article-date">{{ a.publish_time }}</span>
          </div>
          <h3>{{ a.title }}</h3>
          <p class="article-desc">{{ a.content }}</p>
          <p class="article-source">发布机构：{{ a.source }}</p>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDataStore } from '@/stores/data'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const CATEGORIES = ['全部', '文物数字化动态', '非遗展览', '红色研学政策', '红岩研究资讯']
const dataStore = useDataStore()
const category = ref('全部')
const filtered = computed(() =>
  category.value === '全部'
    ? dataStore.articles
    : dataStore.articles.filter(a => a.category === category.value))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.category-chips { display: flex; gap: 0.5rem; flex-wrap: wrap; justify-content: center; margin-bottom: 2rem; }
.timeline { position: relative; padding-left: 1.5rem; }
.timeline::before { content: ''; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 2px; background: linear-gradient(var(--red-primary), var(--gold)); }
.timeline-item { position: relative; margin-bottom: 1.25rem; }
.timeline-dot { position: absolute; left: -1.5rem; top: 1.4rem; width: 12px; height: 12px; border-radius: 50%; background: var(--red-primary); border: 2px solid var(--linen-bg); }
.timeline-card { display: block; }
.article-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.timeline-card h3 { color: var(--ink); margin-bottom: 0.35rem; font-size: var(--fs-h3); }
.article-desc { font-size: var(--fs-small); color: var(--ink-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.article-source { font-size: var(--fs-tiny); color: var(--gold); margin-top: 0.4rem; }
</style>
```

- [ ] **Step 2: 重写 ArticleDetailView.vue**

```vue
<template>
  <div class="page-container">
    <div v-if="!article" class="empty">
      <StateViews type="empty" text="这篇资讯不存在。" />
      <router-link to="/archive"><button class="btn btn-outline">返回资讯库</button></router-link>
    </div>
    <article v-else class="article linen-card">
      <div class="article-head">
        <span class="badge badge-red">{{ article.category }}</span>
        <span class="article-date">{{ article.publish_time }}</span>
      </div>
      <h1>{{ article.title }}</h1>
      <p class="article-content">{{ article.content }}</p>
      <SourceCite :source="{ title: article.source, url: article.url }" />
      <p class="article-tip">本站收录的资讯仅作研学参考，请以发布机构原文为准。</p>
    </article>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '@/stores/data'
import SourceCite from '@/components/common/SourceCite.vue'
import StateViews from '@/components/common/StateViews.vue'

const route = useRoute()
const dataStore = useDataStore()
const article = computed(() => dataStore.articleById(route.params.id))
onMounted(() => dataStore.loadAll())
</script>

<style scoped>
.empty { text-align: center; padding: 3rem 0; }
.article { max-width: 800px; margin: 0 auto; }
.article-head { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
.article-date { font-size: var(--fs-tiny); color: var(--ink-secondary); }
.article h1 { margin-bottom: 1rem; }
.article-content { margin-bottom: 1.25rem; line-height: 2; }
.article-tip { font-size: var(--fs-tiny); color: var(--ink-secondary); margin-top: 0.5rem; }
</style>
```

- [ ] **Step 3: 重写 AdminView.vue（审核后台）**

```vue
<template>
  <div class="page-container">
    <SectionTitle title="后台审核（演示）" subtitle="审核用户提交的作品，驳回须填写理由" />
    <!-- 口令登录 -->
    <div v-if="!authed" class="login-box linen-card">
      <el-input v-model="pwd" type="password" placeholder="请输入演示口令" show-password @keyup.enter="login" />
      <button class="btn btn-primary" @click="login">进入后台</button>
      <p class="login-tip">演示口令：hongyan2026（仅毕设演示用途）</p>
    </div>
    <template v-else>
      <el-tabs v-model="tab">
        <el-tab-pane :label="`待审核（${worksStore.pendingCount}）`" name="pending">
          <StateViews v-if="!worksStore.pending.length" type="empty" text="没有待审核的作品。" />
          <div v-else class="audit-list">
            <div v-for="w in worksStore.pending" :key="w.id" class="audit-card linen-card">
              <img :src="w.cover" :alt="w.title" class="audit-cover" />
              <div class="audit-body">
                <h3>{{ w.title }}</h3>
                <p class="audit-meta">{{ typeLabel(w.type) }} · {{ w.category || '未标注品类' }} · {{ w.theme || '未标注主题' }} · {{ w.author }}</p>
                <p class="audit-desc">{{ w.inspiration || w.desc || '（无灵感描述）' }}</p>
                <div class="audit-actions">
                  <button class="btn btn-primary" @click="approve(w)">通过</button>
                  <button class="btn btn-outline" @click="openReject(w)">驳回</button>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="审核记录" name="log">
          <el-table :data="worksStore.auditLog" empty-text="暂无审核记录">
            <el-table-column prop="workId" label="作品 ID" width="140" />
            <el-table-column label="结果" width="100">
              <template #default="{ row }">
                <span class="badge" :class="row.result === 'approved' ? 'badge-green' : 'badge-red'">{{ row.result === 'approved' ? '通过' : '驳回' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="驳回理由" />
            <el-table-column label="时间" width="180">
              <template #default="{ row }">{{ new Date(row.time).toLocaleString('zh-CN') }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </template>

    <el-dialog v-model="rejectVisible" title="驳回作品" width="440px">
      <el-input v-model="rejectReason" type="textarea" :rows="3" placeholder="请填写驳回理由（如：题材与红岩主题无关）" />
      <template #footer>
        <button class="btn btn-outline" @click="rejectVisible = false">取消</button>
        <button class="btn btn-primary" :disabled="!rejectReason.trim()" @click="confirmReject">确认驳回</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useWorksStore } from '@/stores/works'
import SectionTitle from '@/components/common/SectionTitle.vue'
import StateViews from '@/components/common/StateViews.vue'

const DEMO_PASSWORD = 'hongyan2026'
const worksStore = useWorksStore()
const authed = ref(sessionStorage.getItem('hongyan-admin') === '1')
const pwd = ref('')
const tab = ref('pending')
const rejectVisible = ref(false)
const rejectReason = ref('')
const rejectTarget = ref(null)

const typeLabel = (t) => ({ '传承人': '匠心标杆', 'AI': 'AI 星火', '手工': '指尖薪火' })[t] || t

function login() {
  if (pwd.value === DEMO_PASSWORD) {
    sessionStorage.setItem('hongyan-admin', '1')
    authed.value = true
  } else {
    ElMessage.error('口令不对')
  }
}

function approve(w) {
  worksStore.approve(w.id)
  ElMessage.success(`「${w.title}」已通过审核，进入广场展示`)
}

function openReject(w) { rejectTarget.value = w; rejectReason.value = ''; rejectVisible.value = true }
function confirmReject() {
  worksStore.reject(rejectTarget.value.id, rejectReason.value.trim())
  rejectVisible.value = false
  ElMessage.success('已驳回并记录理由')
}
</script>

<style scoped>
.login-box { max-width: 360px; margin: 2rem auto; display: flex; flex-direction: column; gap: 1rem; }
.login-tip { font-size: var(--fs-tiny); color: var(--ink-secondary); text-align: center; }
.audit-list { display: flex; flex-direction: column; gap: 1rem; }
.audit-card { display: grid; grid-template-columns: 160px 1fr; gap: 1rem; }
.audit-cover { width: 160px; border-radius: 6px; aspect-ratio: 4 / 3; object-fit: cover; }
.audit-body h3 { color: var(--ink); margin-bottom: 0.3rem; font-size: var(--fs-h3); }
.audit-meta { font-size: var(--fs-tiny); color: var(--gold); margin-bottom: 0.4rem; }
.audit-desc { font-size: var(--fs-small); color: var(--ink-secondary); margin-bottom: 0.75rem; }
.audit-actions { display: flex; gap: 0.5rem; }
@media (max-width: 768px) { .audit-card { grid-template-columns: 1fr; } .audit-cover { width: 100%; } }
</style>
```

- [ ] **Step 4: 验证与提交（须先向用户确认）**

访问 `/archive`（分类筛选、时间线、详情溯源）、`/admin`（口令登录；先在 `/plaza` 提交一件作品 → 待审核可见 → 通过 → 广场出现 → 再提交一件 → 驳回 → 审核记录含理由）。截图 `docs/collab/screenshots/T19-资讯与后台.png`。

```bash
git add web/src/views/archive web/src/views/admin && git commit -m "feat: 资讯库与后台审核（口令登录/通过/驳回）"
```

