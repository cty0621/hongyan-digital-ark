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

    <el-dialog v-model="rejectVisible" title="驳回作品" width="min(440px, 92vw)" append-to-body>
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
