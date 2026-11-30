<template>
  <div class="page-wrap lg-page">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶安全检查台账</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>船舶安全检查台账</h3>
        <div class="sub">
          共 {{ checks.length }} 次检查 · 隐患 {{ totals.total }} 条（未闭环 {{ totals.open }}）· 统计时点 {{ statAt }}
        </div>
      </div>
      <div class="head-actions">
        <el-button :icon="Download" :disabled="!perms.export" :title="perms.export ? '' : '当前账号无导出权限'" @click="openExport">导出</el-button>
        <el-button v-if="perms.create" type="primary" :icon="Plus" @click="goCreate">登记检查</el-button>
      </div>
    </div>

    <div class="panel tab-panel">
      <button v-for="t in TABS" :key="t.key" class="seg" :class="{ on: tab === t.key }" @click="switchTab(t.key)">
        {{ t.label }}
        <span v-if="t.key === 'todos'" class="seg-n">{{ todos.length }}</span>
      </button>
      <span class="tab-tip">{{ tab === 'records' ? '按检查单汇总，点行进入详情' : '以隐患编号为行，按整改期限升序' }}</span>
    </div>

    <div class="panel filter-panel">
      <el-form :inline="true" class="f-form" @submit.prevent>
        <el-form-item label="船舶">
          <el-select v-model="draft.shipId" clearable placeholder="全部" style="width: 150px">
            <el-option v-for="s in shipOptions" :key="s.shipId" :label="s.shipName" :value="s.shipId" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查类型">
          <el-select v-model="draft.checkType" clearable placeholder="全部" style="width: 116px">
            <el-option v-for="t in CHECK_TYPES" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查日期">
          <el-date-picker
            v-model="draft.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="起"
            end-placeholder="止"
            style="width: 216px"
          />
        </el-form-item>
        <el-form-item label="检查状态">
          <el-select v-model="draft.status" clearable placeholder="全部" style="width: 108px">
            <el-option v-for="s in CHECK_STATUS" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任单位">
          <el-select v-model="draft.unitName" clearable filterable placeholder="全部" style="width: 168px">
            <el-option v-for="u in unitOptions" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <template v-if="tab === 'todos'">
          <el-form-item label="隐患等级">
            <el-select v-model="draft.level" clearable placeholder="全部" style="width: 92px">
              <el-option v-for="l in HAZARD_LEVELS" :key="l" :label="l" :value="l" />
            </el-select>
          </el-form-item>
          <el-form-item label="责任人">
            <el-select v-model="draft.owner" clearable filterable placeholder="全部" style="width: 132px">
              <el-option v-for="o in ownerOptions" :key="o" :label="o" :value="o" />
            </el-select>
          </el-form-item>
          <el-form-item label="整改期限">
            <el-date-picker
              v-model="draft.dueRange"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="起"
              end-placeholder="止"
              style="width: 216px"
            />
          </el-form-item>
          <el-form-item label="仅看逾期" class="wide-item">
            <el-switch v-model="draft.onlyOverdue" size="small" @change="apply" />
          </el-form-item>
        </template>
        <div class="f-actions">
          <el-button type="primary" :icon="Search" @click="apply">查询</el-button>
          <el-button :icon="RefreshLeft" @click="reset">重置</el-button>
        </div>
      </el-form>
    </div>

    <div class="panel list-panel">
      <div class="board">
        <div
          v-for="c in chipList"
          :key="c.key"
          class="board-chip"
          :class="[c.tone, { on: quick === c.key }]"
          :title="'点击按「' + c.label + '」筛选，再点一次取消'"
          @click="toggleQuick(c.key)"
        >
          <span class="n">{{ c.n }}</span>
          <span class="t">{{ c.label }}</span>
        </div>
        <div class="board-meta">当前筛选命中 {{ rows.length }} 次检查 · {{ todos.length }} 条待办</div>
      </div>

      <el-table v-if="tab === 'records'" :data="pageRows" class="ledger-table" :empty-text="'暂无检查记录'">
        <el-table-column prop="checkNo" label="检查编号" width="196">
          <template #default="{ row }">
            <el-button link type="primary" class="code-link" @click="openDetail(row)">{{ row.checkNo }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="shipName" label="船舶" width="158" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.shipName }}
          </template>
        </el-table-column>
        <el-table-column prop="checkType" label="类型" width="88" />
        <el-table-column prop="checkDate" label="检查日期" width="104" />
        <el-table-column prop="checkers" label="检查人" width="140" show-overflow-tooltip />
        <el-table-column label="隐患数" width="76" align="center">
          <template #default="{ row }">{{ (row.hazards || []).length }}</template>
        </el-table-column>
        <el-table-column label="未闭环数" width="90" align="center">
          <template #default="{ row }">
            <span :class="{ 'num-bad': openCount(row) > 0 }">{{ openCount(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="92">
          <template #default="{ row }">
            <span class="st" :class="'st-' + statusClass(row.status)">{{ row.status }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="148" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看</el-button>
            <el-button v-if="row.status === '草稿' && perms.edit" link type="primary" @click="editDraft(row)">继续录入</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-table v-else :data="pageTodos" class="ledger-table" :empty-text="'当前条件下没有待办隐患'">
        <el-table-column prop="hazardNo" label="隐患编号" width="98">
          <template #default="{ row }">
            <el-button link type="primary" class="code-link" @click="openTodo(row)">{{ row.hazardNo }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="shipName" label="船舶" width="150" show-overflow-tooltip />
        <el-table-column prop="checkNo" label="检查编号" width="182" show-overflow-tooltip />
        <el-table-column prop="content" label="隐患内容" min-width="190" show-overflow-tooltip />
        <el-table-column label="等级" width="72" align="center">
          <template #default="{ row }">
            <span class="lv" :class="'lv-' + row.level">{{ row.level }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="owner" label="责任人" width="126" show-overflow-tooltip />
        <el-table-column label="整改期限" width="118">
          <template #default="{ row }">
            <span :class="{ 'due-bad': isOverdue(row) }">{{ row.dueDate || '—' }}</span>
            <span v-if="isOverdue(row)" class="overdue-tag">逾期</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="92">
          <template #default="{ row }">
            <span class="st" :class="'hz-' + hazardClass(row.status)">{{ row.status }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="84" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openTodo(row)">处理</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="tab === 'records' ? rows.length : todos.length"
          layout="total, sizes, prev, pager, next"
          background
          small
        />
      </div>
    </div>

    <el-dialog v-model="exportOpen" title="导出检查与整改记录" width="620px" append-to-body>
      <div class="exp">
        <div class="exp-row"><b>统计时点</b><span>{{ statAt }}（导出的统计范围以此为准）</span></div>
        <div class="exp-row"><b>筛选条件</b><span>{{ filterSummary }}</span></div>
        <div class="exp-row"><b>记录范围</b><span>{{ exportData.length }} 行（检查项目 × 隐患与复查结果）</span></div>
        <div class="exp-row"><b>字段</b><span>检查编号 / 船舶 / 类型 / 日期 / 检查人 / 类别 / 检查内容 / 结果 / 隐患编号 / 等级 / 责任人 / 期限 / 整改措施 / 完成时间 / 复查结论 / 复查人 / 复查时间</span></div>
        <div class="exp-row"><b>权限</b><span>当前账号「{{ user.name }}」具备导出授权；导出记录会写明筛选与统计时点。</span></div>
      </div>
      <template #footer>
        <el-button @click="exportOpen = false">取消</el-button>
        <el-button type="primary" :disabled="!exportData.length" @click="doExport">下载 CSV</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download, Plus, Search, RefreshLeft } from '@element-plus/icons-vue'
import {
  CHECK_STATUS, CHECK_TYPES, HAZARD_LEVELS,
  allChecks, ensureLoaded, boardStats, currentUser, exportRows,
  filterChecks, hazardStats, permissions, shipsOf, todoRows, today, unitsOf, ownersOf
} from '../mock/safety-ledger'

const router = useRouter()
const TABS = [
  { key: 'records', label: '检查记录' },
  { key: 'todos', label: '整改待办' }
]

const tab = ref('records')
const quick = ref('')
const page = ref(1)
const pageSize = ref(10)
const exportOpen = ref(false)
const statAt = ref('')
const perms = permissions()
const user = currentUser()
const checks = ref([])

const shipOptions = computed(() => shipsOf(checks.value))
const unitOptions = computed(() => unitsOf(checks.value))
const ownerOptions = computed(() => ownersOf(checks.value))

const emptyDraft = () => ({
  shipId: '',
  checkType: '',
  dateRange: [],
  status: '',
  unitName: '',
  level: '',
  owner: '',
  dueRange: [],
  onlyOverdue: false
})
const draft = reactive(emptyDraft())
const applied = reactive(emptyDraft())

function condOf(src) {
  return {
    tab: tab.value,
    quick: quick.value,
    shipId: src.shipId,
    checkType: src.checkType,
    status: src.status,
    unitName: src.unitName,
    dateFrom: (src.dateRange || [])[0] || '',
    dateTo: (src.dateRange || [])[1] || '',
    level: src.level,
    owner: src.owner,
    dueFrom: (src.dueRange || [])[0] || '',
    dueTo: (src.dueRange || [])[1] || '',
    onlyOverdue: !!src.onlyOverdue
  }
}

const rows = computed(() => {
  void checks.value.length
  return filterChecks(condOf(applied))
})
const todos = computed(() => {
  void checks.value.length
  return todoRows(condOf(applied))
})
const board = computed(() => {
  void checks.value.length
  return boardStats(condOf(applied))
})
const totals = computed(() => hazardStats(checks.value.flatMap((c) => c.hazards || [])))

const chipList = computed(() => [
  { key: '待整改', label: '待整改', n: board.value.fixing, tone: 'warn' },
  { key: '待复查', label: '待复查', n: board.value.rechecking, tone: 'info' },
  { key: '已逾期', label: '已逾期', n: board.value.overdue, tone: 'bad' },
  { key: '已闭环', label: '已闭环', n: board.value.closed, tone: 'ok' }
])

const pageRows = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
const pageTodos = computed(() => todos.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))

const filterSummary = computed(() => {
  const out = []
  if (applied.shipId) {
    const s = shipOptions.value.find((x) => String(x.shipId) === String(applied.shipId))
    out.push('船舶=' + (s ? s.shipName : applied.shipId))
  }
  if (applied.checkType) out.push('检查类型=' + applied.checkType)
  if ((applied.dateRange || []).length) out.push('检查日期=' + applied.dateRange.join('~'))
  if (applied.status) out.push('检查状态=' + applied.status)
  if (applied.unitName) out.push('责任单位=' + applied.unitName)
  if (tab.value === 'todos') {
    if (applied.level) out.push('隐患等级=' + applied.level)
    if (applied.owner) out.push('责任人=' + applied.owner)
    if ((applied.dueRange || []).length) out.push('整改期限=' + applied.dueRange.join('~'))
    if (applied.onlyOverdue) out.push('仅看逾期')
  }
  if (quick.value) out.push('统计口径=' + quick.value)
  return out.length ? out.join('；') : '全部（未加筛选）'
})

const exportData = computed(() => exportRows(Object.assign({}, condOf(applied), { tab: 'records', quick: quick.value })))

async function load() {
  await ensureLoaded()
  checks.value = allChecks()
  statAt.value = today() + ' 09:00'
}

function switchTab(key) {
  if (tab.value === key) return
  tab.value = key
  page.value = 1
}

function apply() {
  Object.assign(applied, JSON.parse(JSON.stringify(draft)))
  quick.value = ''
  page.value = 1
}

function reset() {
  Object.assign(draft, emptyDraft())
  Object.assign(applied, emptyDraft())
  quick.value = ''
  page.value = 1
}

function toggleQuick(key) {
  quick.value = quick.value === key ? '' : key
  page.value = 1
}

function openCount(row) {
  return (row.hazards || []).filter((h) => h.status !== '已销号').length
}

function isOverdue(h) {
  return h.status !== '已销号' && !!h.dueDate && h.dueDate < today()
}

function statusClass(s) {
  return { 草稿: 'draft', 整改中: 'fix', 复查中: 'recheck', 已闭环: 'ok', 已归档: 'arch' }[s] || 'draft'
}

function hazardClass(s) {
  return { 待整改: 'fix', 待复查: 'recheck', 整改退回: 'back', 已销号: 'ok' }[s] || 'fix'
}

function goCreate() { router.push('/mro_safety_ledger/new') }
function editDraft(row) { router.push('/mro_safety_ledger/new?id=' + row.id) }
function openDetail(row) { router.push('/mro_safety_ledger/' + row.id) }
function openTodo(row) { router.push('/mro_safety_ledger/' + row.checkId + '?hazard=' + row.id + '&tab=hazards') }

function openExport() {
  if (!perms.export) { ElMessage.warning('当前账号没有导出权限'); return }
  exportOpen.value = true
}

function doExport() {
  const data = exportData.value
  const cols = Object.keys(data[0] || {})
  const head = [
    ['报表', '船舶安全检查台账 · 检查项目 / 整改结果 / 复查结论'],
    ['统计时点', statAt.value],
    ['筛选条件', filterSummary.value],
    ['记录数', String(data.length)]
  ]
  const csv = [].concat(
    head.map((r) => r.map(cell).join(',')),
    [],
    [cols.map(cell).join(',')],
    data.map((row) => cols.map((c) => cell(row[c])).join(','))
  ).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '安全检查台账_' + today() + '.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('已生成 CSV（' + data.length + ' 行）')
  exportOpen.value = false
}

function cell(v) {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

watch([rows, todos], () => {
  const total = tab.value === 'records' ? rows.value.length : todos.value.length
  const maxPage = Math.max(1, Math.ceil(total / pageSize.value))
  if (page.value > maxPage) page.value = maxPage
})

onMounted(load)
</script>

<style scoped>
.lg-page { padding-bottom: 22px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); }

.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.page-head .sub { margin-top: 4px; font-size: 12px; color: #7a8798; }
.head-actions { display: flex; gap: 8px; }

.tab-panel { display: flex; align-items: center; gap: 8px; padding: 8px 12px; margin-bottom: 10px; }
.seg {
  border: 1px solid #dbe4f0; background: #fff; color: #43536b; border-radius: 4px;
  padding: 6px 14px; font-size: 13px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
}
.seg.on { background: var(--brand); border-color: var(--brand); color: #fff; }
.seg-n { font-size: 11px; background: rgba(255, 255, 255, 0.25); border-radius: 8px; padding: 0 6px; }
.seg:not(.on) .seg-n { background: #eef3fb; color: #4b89ff; }
.tab-tip { margin-left: auto; font-size: 12px; color: #9aa7ba; }

.filter-panel { padding: 12px 14px 2px; margin-bottom: 10px; }
.f-form { display: flex; flex-wrap: wrap; align-items: flex-start; }
.f-form :deep(.el-form-item) { margin-right: 10px; margin-bottom: 10px; }
.f-form :deep(.el-form-item__label) { padding-right: 6px; font-size: 12px; color: #5b6b81; }
.f-actions { margin-left: auto; display: flex; gap: 8px; }

.list-panel { padding: 12px 14px 8px; }
.board { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.board-chip {
  display: flex; align-items: baseline; gap: 6px; padding: 6px 12px; border-radius: 5px;
  border: 1px solid #e3e8f0; background: #fafbfe; cursor: pointer; user-select: none;
}
.board-chip .n { font-size: 18px; font-weight: 700; line-height: 1; }
.board-chip .t { font-size: 12px; color: #5b6b81; }
.board-chip.warn .n { color: #d9902a; }
.board-chip.info .n { color: #4b89ff; }
.board-chip.bad .n { color: #c45656; }
.board-chip.ok .n { color: #34a06b; }
.board-chip.on { border-color: var(--brand); background: #eef5ff; box-shadow: 0 0 0 1px rgba(0, 111, 255, 0.12) inset; }
.board-chip:hover { border-color: #b9cdea; }
.board-meta { margin-left: auto; font-size: 12px; color: #8a99ad; }

.ledger-table :deep(th.el-table__cell) { background: #f5f9ff; color: #3f5670; font-weight: 600; }
.ledger-table :deep(.el-table__cell) { padding: 8px 0; }
.code-link { font-size: 12px; }
.muted { color: #9aa7ba; }
.mono { font-size: 11px; margin-left: 3px; }
.num-bad { color: #c45656; font-weight: 600; }

.st { font-size: 11px; line-height: 18px; padding: 0 6px; border-radius: 3px; border: 1px solid transparent; white-space: nowrap; }
.st-draft { color: #6b7c93; background: #f4f6fa; border-color: #e3e8f0; }
.st-fix { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.st-recheck { color: #3f7ad6; background: #eef5ff; border-color: #c5daf7; }
.st-ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }
.st-arch { color: #7a8290; background: #f4f4f5; border-color: #e2e3e6; }
.hz-fix { color: #b88230; background: #fdf6ec; border-color: #f3d19e; }
.hz-recheck { color: #3f7ad6; background: #eef5ff; border-color: #c5daf7; }
.hz-back { color: #c45656; background: #fef0f0; border-color: #f6c6c6; }
.hz-ok { color: #34a06b; background: #eefaf3; border-color: #c9ecd8; }

.lv { font-size: 11px; padding: 0 6px; border-radius: 3px; }
.lv-高 { color: #c45656; background: #fef0f0; }
.lv-中 { color: #b88230; background: #fdf6ec; }
.lv-低 { color: #34a06b; background: #eefaf3; }
.due-bad { color: #c45656; }
.overdue-tag { margin-left: 4px; font-size: 10px; color: #c45656; background: #fef0f0; border-radius: 2px; padding: 0 3px; }

.pager { display: flex; justify-content: flex-end; padding: 10px 0 4px; }
.exp { font-size: 13px; color: #43536b; }
.exp-row { display: flex; gap: 10px; padding: 5px 0; border-bottom: 1px dashed #eef1f6; }
.exp-row b { flex: 0 0 72px; color: #7a8798; font-weight: 500; }
</style>
