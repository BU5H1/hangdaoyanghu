<template>
  <div class="page-wrap lg-page">
    <el-breadcrumb separator="/" class="crumb">
      <el-breadcrumb-item>航道养护尺度动态管理</el-breadcrumb-item>
      <el-breadcrumb-item>船舶智能机务管理</el-breadcrumb-item>
      <el-breadcrumb-item><a @click="back">船舶安全检查台账</a></el-breadcrumb-item>
      <el-breadcrumb-item>{{ isEdit ? '继续录入' : '登记检查' }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="page-head">
      <div class="ph-main">
        <h3>{{ isEdit ? '继续录入检查' : '登记检查' }}</h3>
        <div class="sub">
          {{ isEdit ? '检查单 ' + form.checkNo : '检查编号保存后自动生成' }} · 草稿可多次保存，提交后进入整改流程
        </div>
      </div>
      <div class="head-actions">
        <el-button :icon="Back" @click="back">返回台账</el-button>
      </div>
    </div>

    <div class="panel form-panel">
      <div class="sec-title">检查基本信息<span class="sec-hint">带 * 为必填；关联船舶后自动带出编码与责任单位</span></div>
      <el-form label-width="104px" class="two-col" @submit.prevent>
        <el-form-item label="船舶" required :error="errs.ship">
          <el-select v-model="form.shipId" filterable placeholder="选择被检查船舶" style="width: 100%" @change="onShip">
            <el-option v-for="s in shipOptions" :key="s.shipId" :label="s.shipName + ' · ' + (s.vesselNo || s.unitName || '')" :value="s.shipId" />
          </el-select>
          <div v-if="shipInfo" class="assoc">
            <span>船舶编码 <b>{{ shipInfo.vesselNo || '—' }}</b></span>
            <span>责任单位 <b>{{ shipInfo.unitName || '—' }}</b></span>
            <span>船型 <b>{{ shipInfo.vesselType || '—' }}</b></span>
          </div>
        </el-form-item>
        <el-form-item label="检查类型" required :error="errs.type">
          <el-select v-model="form.checkType" style="width: 100%">
            <el-option v-for="t in CHECK_TYPES" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查时间" required :error="errs.time">
          <el-date-picker v-model="form.checkTime" type="datetime" value-format="YYYY-MM-DD HH:mm" format="YYYY-MM-DD HH:mm" placeholder="选择日期与时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="检查地点" :error="errs.place">
          <el-input v-model="form.place" placeholder="如：琼州海峡北岸锚地 / 机舱与甲板" />
        </el-form-item>
        <el-form-item label="检查人员" required :error="errs.checkers">
          <el-input v-model="form.checkers" placeholder="多人用顿号分隔，如：陈海、李机务" />
        </el-form-item>
        <el-form-item label="依据或模板" required :error="errs.basis">
          <el-select v-model="form.basis" filterable allow-create default-first-option placeholder="选择依据标准，或输入自定义依据" style="width: 100%" @change="onBasis">
            <el-option v-for="b in BASIS_OPTIONS" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div class="panel form-panel">
      <div class="sec-title">
        检查项目
        <span class="sec-hint">按类别分组，逐项给出结果；不适用 / 未检须填说明，选「不符合」可登记隐患</span>
        <div class="sec-tools">
          <el-button size="small" @click="fillStandard">插入标准项</el-button>
          <el-button size="small" @click="markAllOk">全部标为符合</el-button>
          <el-button size="small" @click="addItem">添加检查项</el-button>
        </div>
      </div>

      <div v-if="!form.items.length" class="empty">尚未添加检查项目，可点「插入标准项」快速套用标准检查内容。</div>

      <el-collapse v-else v-model="openCats" class="cats">
        <el-collapse-item v-for="g in groups" :key="g.key" :name="g.key">
          <template #title>
            <span class="cat-title">{{ g.key }}</span>
            <span class="cat-count">{{ g.items.length }} 项 · 不符合 {{ badCount(g.items) }}</span>
          </template>
          <div class="items">
            <div v-for="it in g.items" :key="it.id" :id="'it-' + it.id" class="item" :class="{ bad: it.result === '不符合', warn: it.result === '不适用' || it.result === '未检' }">
              <div class="it-main">
                <el-input v-model="it.content" size="small" class="it-name" placeholder="检查内容" />
                <el-radio-group :model-value="it.result" size="small" @change="(v) => onResult(it, v)">
                  <el-radio-button v-for="r in ITEM_RESULTS" :key="r" :value="r">{{ r }}</el-radio-button>
                </el-radio-group>
                <el-button v-if="it.result === '不符合'" size="small" type="warning" plain @click="openHazard(it)">
                  {{ it.hazardId ? '编辑隐患' : '登记隐患' }}
                </el-button>
                <span v-if="hazardOf(it)" class="hz-link">隐患 {{ hazardOf(it).hazardNo }} · {{ hazardOf(it).status }}</span>
                <el-button link type="danger" class="it-del" @click="removeItem(it)">移除</el-button>
              </div>
              <div v-if="it._err" class="it-err">{{ it._err }}</div>
              <div class="it-extra">
                <el-input v-model="it.note" size="small" type="textarea" :rows="1" :autosize="{ minRows: 1, maxRows: 3 }" :placeholder="needNote(it) ? '该项为「' + it.result + '」，必须填写说明' : '说明（选填）'" />
                <div class="ev">
                  <span class="ev-label">证据</span>
                  <span v-for="(e, i) in it.evidence" :key="i" class="ev-item">
                    {{ e.name }}<i @click="it.evidence.splice(i, 1)">×</i>
                  </span>
                  <label class="ev-add">
                    <input type="file" multiple hidden @change="(e) => addEvidence(it, e)" />
                    + 添加证据
                  </label>
                </div>
              </div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>

    <div class="fixed-bar">
      <el-button @click="back">取消</el-button>
      <el-button :loading="saving" @click="save('保存草稿')">保存草稿</el-button>
      <el-button type="primary" :loading="saving" @click="save('提交检查')">提交检查</el-button>
    </div>

    <el-drawer v-model="drawerOpen" title="登记隐患" size="560px" :close-on-click-modal="false">
      <div v-if="hazardItem" class="hz-drawer">
        <div class="hz-src">检查项：<b>{{ hazardItem.content }}</b></div>
        <el-form label-width="84px" @submit.prevent>
          <el-form-item label="问题描述" required :error="hzErrs.content">
            <el-input v-model="hz.content" type="textarea" :rows="2" placeholder="写清现象、部位与判定理由" />
          </el-form-item>
          <el-form-item label="部位">
            <el-input v-model="hz.part" placeholder="如：主机冷却水管路" />
          </el-form-item>
          <el-form-item label="隐患等级" required>
            <el-radio-group v-model="hz.level">
              <el-radio-button v-for="l in HAZARD_LEVELS" :key="l" :value="l">{{ l }}</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="判定依据">
            <el-input v-model="hz.basis" type="textarea" :rows="2" placeholder="引用条款或标准" />
          </el-form-item>
          <el-form-item label="处置意见" required :error="hzErrs.advice">
            <el-input v-model="hz.advice" type="textarea" :rows="2" placeholder="整改要求与建议" />
          </el-form-item>
          <el-form-item label="责任人" required :error="hzErrs.owner">
            <el-input v-model="hz.owner" placeholder="如：轮机长 张伟" />
          </el-form-item>
          <el-form-item label="整改期限" required :error="hzErrs.due">
            <el-date-picker v-model="hz.dueDate" type="date" value-format="YYYY-MM-DD" placeholder="选择期限" style="width: 100%" />
          </el-form-item>
          <el-form-item label="附件">
            <label class="ev-add">
              <input type="file" multiple hidden @change="addHzFiles" />
              + 添加照片或记录
            </label>
            <span v-for="(f, i) in hz.attachments" :key="i" class="ev-item">{{ f.name }}<i @click="hz.attachments.splice(i, 1)">×</i></span>
          </el-form-item>
        </el-form>

        <div class="kb-ref">
          <el-button size="small" @click="pickerOpen = true">从隐患知识库取用参考</el-button>
          <span v-if="refPayload" class="kb-ref-on">已选参考：{{ refPayload.hazardCode }} {{ verText(refPayload.version) }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="drawerOpen = false">取消</el-button>
        <el-button type="primary" @click="saveHazard">保存隐患</el-button>
      </template>
    </el-drawer>

    <HazardKbPicker v-model="pickerOpen" @picked="onRefPicked" />

    <el-dialog v-model="refOpen" title="确认引用参考内容" width="520px" append-to-body>
      <div v-if="refPayload" class="ref-confirm">
        <p>知识库条目「{{ refPayload.hazardName }}」（{{ refPayload.hazardCode }} · {{ verText(refPayload.version) }}）可回填参考内容：</p>
        <ul>
          <li>建议等级：<b>{{ refPayload.riskLevel }}</b>（当前 {{ hz.level }}）</li>
          <li>判定依据：{{ refPayload.judgeCriteria }}</li>
          <li>整改要求：{{ refPayload.rectifyRequirement }}</li>
        </ul>
        <p class="tip">引用只影响本张隐患单的参考文案，不改变知识库条目；确认后才回填。</p>
      </div>
      <template #footer>
        <el-button @click="refOpen = false">不应用</el-button>
        <el-button type="primary" @click="applyRef">确认回填</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Back } from '@element-plus/icons-vue'
import HazardKbPicker from '../components/HazardKbPicker.vue'
import {
  CATEGORY_ORDER, CHECK_TYPES, HAZARD_LEVELS, ITEM_RESULTS,
  allChecks, checkById, ensureLoaded, saveCheck, shipsOf, today
} from '../mock/safety-ledger'

const route = useRoute()
const router = useRouter()

const BASIS_OPTIONS = [
  '《航道养护船舶安全检查规程》(2024)',
  '《企业机务管理细则（试行）》v2.3',
  '《琼州海峡航道养护船舶检查办法》',
  '专项检查通知与自查表'
]

const STANDARD_ITEMS = [
  { content: '主机运行工况', category: '主机系统' },
  { content: '辅机与电站', category: '辅机设备' },
  { content: '舵机与操舵装置', category: '辅机设备' },
  { content: '锚泊设备', category: '船体结构' },
  { content: '消防救生设备', category: '其他' },
  { content: '航行信号灯与号型', category: '导航设备' },
  { content: 'AIS 与北斗终端', category: '导航设备' },
  { content: '船体结构与水密', category: '船体结构' },
  { content: '防污染设备', category: '其他' },
  { content: '值班与记录', category: '其他' },
  { content: '应急演练落实', category: '其他' },
  { content: '证书与船员配备', category: '其他' }
]

const isEdit = computed(() => !!route.query.id)
const form = reactive({
  id: '',
  checkNo: '',
  shipId: '',
  shipName: '',
  vesselNo: '',
  vesselType: '',
  unitName: '',
  checkType: '日常检查',
  checkTime: today() + ' 09:30',
  place: '',
  checkers: '',
  basis: BASIS_OPTIONS[0],
  items: [],
  hazards: []
})
const errs = reactive({ ship: '', type: '', time: '', place: '', checkers: '', basis: '' })
const shipOptions = ref([])
const saving = ref(false)
const openCats = ref([])
const dirty = ref(false)

const shipInfo = computed(() => shipOptions.value.find((s) => String(s.shipId) === String(form.shipId)) || null)

const groups = computed(() => {
  const map = {}
  form.items.forEach((it) => {
    const key = CATEGORY_ORDER.includes(it.category) ? it.category : '其他'
    ;(map[key] = map[key] || []).push(it)
  })
  return CATEGORY_ORDER.filter((k) => map[k]).map((k) => ({ key: k, items: map[k] }))
})

function badCount(items) { return items.filter((x) => x.result === '不符合').length }
function hazardOf(it) { return form.hazards.find((h) => h.id === it.hazardId) || null }
function needNote(it) { return it.result === '不适用' || it.result === '未检' }

function newItem(content, category) {
  return {
    id: 'N' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    category: category || '其他',
    content: content || '',
    result: '',
    note: '',
    evidence: [],
    hazardId: '',
    _err: ''
  }
}

function markAllOk() {
  form.items.forEach((it) => { it.result = '符合'; it._err = '' })
}

function fillStandard() {
  const exists = new Set(form.items.map((x) => x.content))
  STANDARD_ITEMS.forEach((s) => {
    if (!exists.has(s.content)) form.items.push(newItem(s.content, s.category))
  })
  openCats.value = [...new Set(form.items.map((x) => x.category))]
  dirty.value = true
}

function addItem() {
  form.items.push(newItem(''))
  dirty.value = true
}

function removeItem(it) {
  const idx = form.items.findIndex((x) => x.id === it.id)
  if (idx < 0) return
  const hz = hazardOf(it)
  form.items.splice(idx, 1)
  if (hz) {
    form.hazards = form.hazards.filter((h) => h.id !== hz.id)
    ElMessage.info('已同时移除该检查项登记的隐患 ' + hz.hazardNo)
  }
  dirty.value = true
}

function onResult(it, v) {
  it.result = v
  it._err = ''
  if (v !== '不符合' && it.hazardId) {
    const hz = hazardOf(it)
    it.hazardId = ''
    if (hz) form.hazards = form.hazards.filter((h) => h.id !== hz.id)
  }
  dirty.value = true
}

function addEvidence(it, e) {
  const files = Array.from(e.target.files || [])
  files.forEach((f) => it.evidence.push({ name: f.name, size: f.size }))
  e.target.value = ''
  dirty.value = true
}

function addHzFiles(e) {
  const files = Array.from(e.target.files || [])
  files.forEach((f) => hz.attachments.push({ name: f.name, size: f.size }))
  e.target.value = ''
}

function onShip(id) {
  const s = shipOptions.value.find((x) => String(x.shipId) === String(id))
  form.shipName = s ? s.shipName : ''
  form.vesselNo = s ? s.vesselNo : ''
  form.vesselType = s ? s.vesselType : ''
  form.unitName = s ? s.unitName : ''
  errs.ship = ''
  dirty.value = true
}

function onBasis(v) {
  if (v && !form.items.length) fillStandard()
  dirty.value = true
}

/* ------------------------------------------------------ 隐患抽屉 */
const drawerOpen = ref(false)
const hazardItem = ref(null)
const hz = reactive({ content: '', part: '', level: '中', basis: '', advice: '', owner: '', dueDate: '', attachments: [] })
const hzErrs = reactive({ content: '', advice: '', owner: '', due: '' })
const pickerOpen = ref(false)
const refOpen = ref(false)
const refPayload = ref(null)

function openHazard(it) {
  hazardItem.value = it
  const exist = hazardOf(it)
  Object.assign(hz, {
    content: exist ? exist.content : '',
    part: exist ? exist.part : it.content,
    level: exist ? exist.level : '中',
    basis: exist ? exist.basis : form.basis,
    advice: exist ? exist.advice : '立即整改并留存整改前后照片与试验记录。',
    owner: exist ? exist.owner : '',
    dueDate: exist ? exist.dueDate : '',
    attachments: exist ? exist.attachments.slice() : []
  })
  Object.keys(hzErrs).forEach((k) => { hzErrs[k] = '' })
  refPayload.value = null
  drawerOpen.value = true
}

function saveHazard() {
  hzErrs.content = hz.content.trim() ? '' : '请填写问题描述'
  hzErrs.advice = hz.advice.trim() ? '' : '请填写处置意见'
  hzErrs.owner = hz.owner.trim() ? '' : '请填写责任人'
  hzErrs.due = hz.dueDate ? '' : '请选择整改期限'
  if (hzErrs.content || hzErrs.advice || hzErrs.owner || hzErrs.due) { ElMessage.warning('隐患还有必填项未完成，请补全后再保存'); return }
  const it = hazardItem.value
  if (!it) return
  it.result = '不符合'
  dirty.value = true
  const exist = hazardOf(it)
  if (exist) {
    Object.assign(exist, {
      content: hz.content, part: hz.part, level: hz.level, basis: hz.basis,
      advice: hz.advice, owner: hz.owner, dueDate: hz.dueDate,
      attachments: hz.attachments.slice()
    })
  } else {
    const temp = {
      id: 'N' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      hazardNo: '待提交 ' + (form.hazards.length + 1),
      itemId: it.id,
      content: hz.content,
      part: hz.part,
      level: hz.level,
      basis: hz.basis,
      advice: hz.advice,
      owner: hz.owner,
      dueDate: hz.dueDate,
      status: '待整改',
      attachments: hz.attachments.slice(),
      logs: []
    }
    form.hazards.push(temp)
    it.hazardId = temp.id
  }
  drawerOpen.value = false
  ElMessage.success('隐患已登记，提交检查后进入整改流程')
}

function onRefPicked(p) {
  refPayload.value = p
  pickerOpen.value = false
  refOpen.value = true
}

const verText = (v) => (!v ? '' : /^v/i.test(String(v)) ? String(v) : 'v' + v)

function applyRef() {
  const p = refPayload.value
  if (!p) return
  hz.level = p.riskLevel || hz.level
  hz.basis = (p.judgeCriteria || '') + '（引用 ' + p.hazardCode + ' ' + verText(p.version) + '）'
  hz.advice = p.rectifyRequirement || hz.advice
  refOpen.value = false
  ElMessage.success('已回填参考内容，可继续修改后再保存')
}

/* ------------------------------------------------------ 保存与校验 */
function collectErrors() {
  errs.ship = form.shipId ? '' : '请选择被检查船舶'
  errs.type = form.checkType ? '' : '请选择检查类型'
  errs.time = form.checkTime ? '' : '请选择检查时间'
  errs.checkers = form.checkers.trim() ? '' : '请填写检查人员'
  errs.basis = form.basis ? '' : '请选择或填写依据'
  const bad = []
  form.items.forEach((it) => {
    it._err = ''
    if (!it.content.trim()) { it._err = '检查内容不能为空'; bad.push(it); return }
    if (!it.result) { it._err = '请给出检查结果'; bad.push(it); return }
    if (needNote(it) && !it.note.trim()) { it._err = '该项为「' + it.result + '」，须填写说明'; bad.push(it); }
  })
  const headErr = Object.values(errs).filter(Boolean)
  return { headErr, itemErrors: bad }
}

function focusFirstProblem(itemErrors) {
  const headOrder = [['ship', errs.ship], ['type', errs.type], ['time', errs.time], ['checkers', errs.checkers], ['basis', errs.basis]]
  const firstHead = headOrder.find(([, msg]) => !!msg)
  if (firstHead && !itemErrors.length) {
    const el = document.querySelector('.form-panel')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  if (!itemErrors.length) return
  const it = itemErrors[0]
  openCats.value = [...new Set([...openCats.value, it.category])]
  setTimeout(() => {
    const el = document.getElementById('it-' + it.id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, 60)
}

function save(action) {
  if (saving.value) return
  if (action === '提交检查') {
    const { headErr, itemErrors } = collectErrors()
    if (headErr.length || itemErrors.length) {
      focusFirstProblem(itemErrors)
      ElMessage.warning('还有 ' + (headErr.length + itemErrors.length) + ' 处未填写，已定位到首个问题项')
      return
    }
    const noHazard = form.items.filter((x) => x.result === '不符合' && !x.hazardId)
    if (noHazard.length) {
      noHazard[0]._err = '不符合项需登记隐患'
      focusFirstProblem([noHazard[0]])
      ElMessage.warning('有 ' + noHazard.length + ' 个不符合项尚未登记隐患')
      return
    }
  }
  saving.value = true
  try {
    const payload = {
      ...JSON.parse(JSON.stringify(form)),
      items: form.items.map((it) => ({ ...it })),
      hazards: form.hazards.map((h) => ({ ...h })),
      action
    }
    // saveCheck 内部会把编制页新登记的隐患（临时 id N…）统一编号并回写检查项关联
    const check = saveCheck(payload)
    dirty.value = false
    ElMessage.success(action === '保存草稿' ? '已保存草稿 ' + check.checkNo : '检查已提交，进入整改流程')
    router.replace('/mro_safety_ledger/' + check.id)
  } catch (e) {
    ElMessage.error('保存失败：' + (e && e.message ? e.message : e))
  } finally {
    saving.value = false
  }
}

function back() {
  if (!dirty.value) { router.push('/mro_safety_ledger'); return }
  ElMessageBox.confirm('还有未保存的内容，确定离开？', '离开确认', { type: 'warning', confirmButtonText: '离开', cancelButtonText: '继续编辑' })
    .then(() => router.push('/mro_safety_ledger'))
    .catch(() => {})
}

onBeforeRouteLeave((to, from, next) => {
  if (!dirty.value) { next(); return }
  ElMessageBox.confirm('还有未保存的内容，确定离开？', '离开确认', { type: 'warning', confirmButtonText: '离开', cancelButtonText: '继续编辑' })
    .then(() => next())
    .catch(() => next(false))
})

onMounted(async () => {
  await ensureLoaded()
  shipOptions.value = shipsOf(allChecks())
  if (isEdit.value) {
    const row = checkById(route.query.id)
    if (!row) { ElMessage.warning('检查单不存在或已归档'); router.replace('/mro_safety_ledger'); return }
    if (row.status !== '草稿') {
      ElMessage.info('该检查单已提交，转入详情页查看')
      router.replace('/mro_safety_ledger/' + row.id)
      return
    }
    Object.assign(form, {
      id: row.id, checkNo: row.checkNo, shipId: row.shipId, shipName: row.shipName,
      vesselNo: row.vesselNo, vesselType: row.vesselType, unitName: row.unitName,
      checkType: row.checkType, checkTime: row.checkTime, place: row.place,
      checkers: row.checkers, basis: row.basis || BASIS_OPTIONS[0],
      items: row.items.map((it) => ({ ...it, evidence: (it.evidence || []).slice(), _err: '' })),
      hazards: row.hazards.map((h) => ({ ...h }))
    })
    openCats.value = [...new Set(form.items.map((x) => x.category))]
  } else {
    fillStandard()
  }
  dirty.value = false
})
</script>

<style scoped>
.lg-page { padding-bottom: 72px; }
.crumb { font-size: 12px; color: #8a99ad; margin-bottom: 10px; }
.crumb :deep(.el-breadcrumb__inner) { color: #8a99ad; font-weight: 400; }
.crumb a { color: #8a99ad; cursor: pointer; }
.crumb :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--brand); }

.page-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; }
.page-head h3 { margin: 0; font-size: 18px; color: var(--brand-deep); font-weight: 700; }
.page-head .sub { margin-top: 4px; font-size: 12px; color: #7a8798; }

.form-panel { padding: 12px 16px 6px; margin-bottom: 10px; }
.sec-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #24374f; margin-bottom: 12px; }
.sec-hint { font-size: 12px; font-weight: 400; color: #9aa7ba; }
.sec-tools { margin-left: auto; display: flex; gap: 8px; }
.two-col { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }
.two-col :deep(.el-form-item) { margin-bottom: 24px; }
.assoc { display: flex; gap: 14px; font-size: 12px; color: #7a8798; margin-top: 2px; }
.assoc b { color: #33465e; font-weight: 600; }

.cats { border-top: 1px solid #eef2f8; }
.cats :deep(.el-collapse-item__header) { background: #fbfcfe; padding-left: 10px; border-radius: 4px; }
.cat-title { font-size: 13px; font-weight: 600; color: #2b3f57; }
.cat-count { margin-left: 10px; font-size: 12px; color: #9aa7ba; }
.items { padding: 4px 0 6px; }
.item { border-bottom: 1px dashed #eef1f6; padding: 8px 6px; }
.item:last-child { border-bottom: 0; }
.item.bad { background: #fffaf8; }
.it-main { display: flex; align-items: center; gap: 10px; }
.it-name { width: 230px; flex: 0 0 auto; }
.it-del { margin-left: 0; }
.hz-link { font-size: 12px; color: #b88230; background: #fdf6ec; border-radius: 3px; padding: 1px 6px; }
.it-extra { margin: 8px 0 0 0; }
.it-extra .el-textarea__inner { font-size: 12px; }
.ev { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: #5b6b81; margin-top: 6px; }
.ev-label { color: #9aa7ba; }
.ev-item { background: #f2f6fc; border-radius: 3px; padding: 2px 6px; display: inline-flex; gap: 6px; align-items: center; }
.ev-item i { cursor: pointer; color: #9aa7ba; font-style: normal; }
.ev-add { font-size: 12px; color: var(--brand); cursor: pointer; }
.it-err { margin-top: 6px; font-size: 12px; color: #c45656; }
.empty { padding: 22px 0; text-align: center; color: #9aa7ba; font-size: 13px; }

.fixed-bar {
  position: fixed; left: 208px; right: 0; bottom: 0; z-index: 5;
  background: #fff; border-top: 1px solid #e8eef7; box-shadow: 0 -2px 8px rgba(16, 68, 145, 0.06);
  padding: 10px 20px; display: flex; justify-content: flex-end; gap: 10px;
}

.hz-drawer { padding-bottom: 20px; }
.hz-src { font-size: 13px; color: #5b6b81; background: #f6f9ff; border-radius: 4px; padding: 8px 10px; margin-bottom: 14px; }
.kb-ref { display: flex; align-items: center; gap: 10px; padding: 6px 0 10px; border-top: 1px dashed #eef1f6; margin-top: 4px; }
.kb-ref-on { font-size: 12px; color: #34a06b; }
.ref-confirm { font-size: 13px; color: #43536b; line-height: 1.7; }
.ref-confirm ul { padding-left: 18px; margin: 6px 0; }
.ref-confirm .tip { color: #9aa7ba; font-size: 12px; }
</style>
