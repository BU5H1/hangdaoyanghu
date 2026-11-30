<template>
  <div class="page-wrap hkf-page" v-loading="loading">
    <div class="hkf-head">
      <el-button link :icon="ArrowLeft" @click="cancel">返回列表</el-button>
      <span class="bar" />
      <h3>{{ isNew ? '新增隐患条目' : (readonly ? '查看隐患条目' : '修订隐患条目') }}</h3>
      <span class="code" v-if="!isNew">{{ form.hazardCode }}</span>
      <el-tag v-if="!isNew" size="small" :type="statusType(form.status)" effect="plain">{{ form.status }}</el-tag>
      <div class="head-right">
        <span class="dirty" v-if="dirty">未保存</span>
        <span class="user">{{ user.name }} · {{ user.dept }}</span>
      </div>
    </div>

    <div class="hkf-body">
      <!-- 左侧页内跳转 -->
      <nav class="form-nav panel">
        <div class="nav-title">编辑导航</div>
        <a
          v-for="s in sections"
          :key="s.key"
          class="nav-item"
          :class="{ active: activeSection === s.key }"
          @click="jumpTo(s.key)"
        >
          <span class="idx">{{ s.idx }}</span>
          <span class="t">{{ s.title }}</span>
          <el-icon v-if="sectionHasError(s.key)" class="err-dot"><WarningFilled /></el-icon>
        </a>
        <div class="nav-foot">
          <p>基础项与有效期必填；提交审核前会校验编号唯一、适用对象、有效期重叠与关键字段。</p>
          <p v-if="!perms.edit" class="ro-tip">当前账号只读，无法保存。</p>
        </div>
      </nav>

      <!-- 右侧双列表单 -->
      <section class="form-main">
        <div class="panel sec" id="sec-base" :ref="(el) => (els.base = el)">
          <div class="sec-head">
            <span class="sec-idx">1</span>
            <h4>基本信息</h4>
            <span class="sec-sub">编号、名称、分类与适用对象</span>
          </div>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="104px" class="two-col">
            <el-form-item label="隐患编号" prop="hazardCode" :error="errs.hazardCode">
              <el-input v-model="form.hazardCode" :disabled="readonly" placeholder="如 HZ010024" style="width: 100%" @input="onCodeInput" />
            </el-form-item>
            <el-form-item label="隐患名称" prop="hazardName" :error="errs.hazardName">
              <el-input v-model="form.hazardName" :disabled="readonly" maxlength="60" show-word-limit placeholder="一句话描述隐患现象" />
            </el-form-item>
            <el-form-item label="隐患分类" prop="hazardCategory" :error="errs.hazardCategory">
              <el-select v-model="form.hazardCategory" :disabled="readonly" style="width: 100%">
                <el-option v-for="c in CATEGORIES" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
            <el-form-item label="风险等级" prop="riskLevel" :error="errs.riskLevel">
              <el-select v-model="form.riskLevel" :disabled="readonly" style="width: 100%">
                <el-option v-for="r in RISK_LEVELS" :key="r" :label="r + '风险'" :value="r" />
              </el-select>
            </el-form-item>
            <el-form-item label="适用船型" prop="shipTypes" :error="errs.shipTypes" class="span-2">
              <el-select
                v-model="form.shipTypes"
                :disabled="readonly"
                multiple
                collapse-tags
                collapse-tags-tooltip
                placeholder="可多选；选择「全部船型」时不再区分船型"
                style="width: 100%"
                @change="onShipsChange"
              >
                <el-option v-for="s in SHIP_TYPE_OPTIONS" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
            <el-form-item label="设备类别" prop="devices" :error="errs.devices" class="span-2">
              <el-select v-model="form.devices" :disabled="readonly" multiple collapse-tags collapse-tags-tooltip placeholder="可多选" style="width: 100%">
                <el-option v-for="d in DEVICE_CATEGORIES" :key="d" :label="d" :value="d" />
              </el-select>
            </el-form-item>
            <el-form-item label="生效日期" prop="effectiveFrom" :error="errs.effectiveFrom">
              <el-date-picker
                v-model="form.effectiveFrom"
                :disabled="readonly"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="生效日期"
                style="width: 100%"
                @change="checkPeriod"
              />
            </el-form-item>
            <el-form-item label="失效日期" prop="effectiveTo" :error="errs.effectiveTo">
              <el-date-picker
                v-model="form.effectiveTo"
                :disabled="readonly"
                type="date"
                value-format="YYYY-MM-DD"
                :disabled-date="disableTo"
                placeholder="留空表示长期有效"
                style="width: 100%"
                @change="checkPeriod"
              />
            </el-form-item>
            <div class="span-2 period-tip" :class="{ bad: periodConflict }">
              <el-icon><InfoFilled /></el-icon>
              <span v-if="periodConflict">
                有效期与「{{ periodConflict.hazardName }}」（{{ periodConflict.effectiveFrom }} 起）在相同适用对象上重叠，发布前需要调整。
              </span>
              <span v-else>适用对象＝船型 × 设备类别；同一分类下有效期不宜与已发布条目重叠。</span>
            </div>
          </el-form>
        </div>

        <div class="panel sec" id="sec-judge" :ref="(el) => (els.judge = el)">
          <div class="sec-head">
            <span class="sec-idx">2</span>
            <h4>判定与整改</h4>
            <span class="sec-sub">检查端选中条目后回填这三项</span>
          </div>
          <el-form :model="form" label-width="104px" class="one-col">
            <el-form-item label="隐患描述">
              <el-input v-model="form.hazardDesc" :disabled="readonly" type="textarea" :rows="2" maxlength="200" show-word-limit placeholder="现象与部位（选填）" />
            </el-form-item>
            <el-form-item label="判定条件" prop="judgeCriteria" :error="errs.judgeCriteria">
              <el-input v-model="form.judgeCriteria" :disabled="readonly" type="textarea" :rows="4" maxlength="500" show-word-limit placeholder="满足哪些现象即可判定为该隐患" />
            </el-form-item>
            <el-form-item label="防范措施">
              <el-input v-model="form.prevention" :disabled="readonly" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="日常预防与操作要点（选填）" />
            </el-form-item>
            <el-form-item label="整改要求" prop="rectifyRequirement" :error="errs.rectifyRequirement">
              <el-input v-model="form.rectifyRequirement" :disabled="readonly" type="textarea" :rows="4" maxlength="500" show-word-limit placeholder="整改内容、责任岗位与完成时限" />
            </el-form-item>
          </el-form>
        </div>

        <div class="panel sec" id="sec-basis" :ref="(el) => (els.basis = el)">
          <div class="sec-head">
            <span class="sec-idx">3</span>
            <h4>依据与案例</h4>
            <span class="sec-sub">依据记录发布后随版本冻结</span>
          </div>
          <el-form :model="form" label-width="104px">
            <el-form-item label="依据名称">
              <el-input v-model="form.basis.name" :disabled="readonly" placeholder="如《内河船舶法定检验技术规则》" />
            </el-form-item>
            <div class="row-3">
              <el-form-item label="依据版本" label-width="104px">
                <el-input v-model="form.basis.version" :disabled="readonly" placeholder="如 2023" />
              </el-form-item>
              <el-form-item label="条款位置" label-width="86px">
                <el-input v-model="form.basis.clause" :disabled="readonly" placeholder="如 第 4 篇 第 3 章 3.2.1" />
              </el-form-item>
            </div>
            <el-form-item label="典型案例">
              <el-input v-model="form.typicalCase" :disabled="readonly" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="案例经过、后果与处置" />
            </el-form-item>
            <el-form-item label="案例图片">
              <div class="img-grid">
                <div v-for="(img, i) in form.caseImages" :key="i" class="img-item">
                  <img :src="img.url" :alt="img.name" />
                  <span class="img-name">{{ img.name }}</span>
                  <el-icon v-if="!readonly" class="img-del" @click="removeImage(i)"><CircleCloseFilled /></el-icon>
                </div>
                <div v-if="!readonly && form.caseImages.length < 3" class="img-add" @click="pickImage">
                  <el-icon><Plus /></el-icon>
                  <span>上传</span>
                </div>
              </div>
              <input ref="fileInput" type="file" accept="image/*" hidden @change="onFile" />
              <p class="img-tip">最多 3 张，演示环境只保存在浏览器本地（不写入后端）。</p>
            </el-form-item>
          </el-form>
        </div>

        <div class="sec-foot">
          <span class="foot-hint">
            {{ isNew ? '新建条目保存后为草稿，提交审核后由审核人发布生效。' : '当前版本 ' + form.version + '，发布时自动升位。' }}
          </span>
        </div>
      </section>
    </div>

    <div class="fixed-bar">
      <el-button @click="cancel">取消</el-button>
      <template v-if="perms.edit && !readonly">
        <el-button :loading="saving" @click="submit('保存草稿')">保存草稿</el-button>
        <el-button type="primary" :loading="saving" @click="submit('提交审核')">提交审核</el-button>
      </template>
      <el-button v-else-if="!readonly" type="primary" @click="goDetail">查看详情</el-button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, CircleCloseFilled, InfoFilled, Plus, WarningFilled } from '@element-plus/icons-vue'
import {
  ALL_SHIPS, CATEGORIES, DEVICE_CATEGORIES, RISK_LEVELS, SHIP_TYPES,
  conflictPeriod, currentUser, duplicateCode, ensureLoaded, permissions,
  rowById, saveRow, statusType, today
} from '../mock/hazard-kb'

const route = useRoute()
const router = useRouter()
const perms = permissions()
const user = currentUser()

const loading = ref(true)
const saving = ref(false)
const dirty = ref(false)
const initializing = ref(true)
const formRef = ref(null)
const fileInput = ref(null)
const els = reactive({ base: null, judge: null, basis: null })
const errs = reactive({})
const activeSection = ref('base')

const SHIP_TYPE_OPTIONS = [ALL_SHIPS].concat(SHIP_TYPES)

const form = reactive({
  id: null,
  hazardCode: '',
  hazardName: '',
  hazardCategory: '设备故障',
  riskLevel: '中',
  shipTypes: [],
  devices: [],
  effectiveFrom: '',
  effectiveTo: '',
  hazardDesc: '',
  judgeCriteria: '',
  prevention: '',
  rectifyRequirement: '',
  basis: { name: '', version: '', clause: '' },
  typicalCase: '',
  caseImages: [],
  version: 'v1.0',
  status: '草稿',
  legacyRemark: ''
})

const isNew = computed(() => !form.id)
const readonly = computed(() => !perms.edit || form.status === '待审核')

const sections = [
  { key: 'base', idx: '1', title: '基本信息' },
  { key: 'judge', idx: '2', title: '判定与整改' },
  { key: 'basis', idx: '3', title: '依据与案例' }
]

const sectionErrors = {
  base: ['hazardCode', 'hazardName', 'hazardCategory', 'shipTypes', 'devices', 'effectiveFrom', 'effectiveTo'],
  judge: ['judgeCriteria', 'rectifyRequirement'],
  basis: []
}

const rules = {
  hazardCode: [{ required: true, message: '请填写隐患编号', trigger: 'blur' }],
  hazardName: [{ required: true, message: '请填写隐患名称', trigger: 'blur' }],
  hazardCategory: [{ required: true, message: '请选择隐患分类', trigger: 'change' }],
  riskLevel: [{ required: true, message: '请选择风险等级', trigger: 'change' }],
  shipTypes: [{ type: 'array', required: true, message: '至少选择一个适用船型', trigger: 'change' }],
  devices: [{ type: 'array', required: true, message: '至少选择一个设备类别', trigger: 'change' }],
  effectiveFrom: [{ required: true, message: '请选择生效日期', trigger: 'change' }],
  judgeCriteria: [{ required: true, message: '请填写判定条件', trigger: 'blur' }],
  rectifyRequirement: [{ required: true, message: '请填写整改要求', trigger: 'blur' }]
}

const periodConflict = ref(null)

function sectionHasError(key) {
  return sectionErrors[key].some((k) => !!errs[k])
}

function targetsOf(shipTypes, devices) {
  const ships = (shipTypes || []).length ? shipTypes : [ALL_SHIPS]
  const devs = (devices || []).length ? devices : ['其他']
  const out = []
  ships.forEach((shipType) => devs.forEach((deviceCategory) => out.push({ shipType, deviceCategory })))
  return out
}

function onShipsChange(val) {
  if (val.length > 1 && val.indexOf(ALL_SHIPS) >= 0) {
    form.shipTypes = val.filter((v) => v !== ALL_SHIPS)
  }
  dirty.value = true
  checkPeriod()
}

function disableTo(d) {
  if (!form.effectiveFrom) return false
  return d.getTime() < new Date(form.effectiveFrom + 'T00:00:00').getTime()
}

function checkPeriod() {
  periodConflict.value = null
  delete errs.effectiveTo
  if (form.effectiveFrom && form.effectiveTo && form.effectiveTo < form.effectiveFrom) {
    errs.effectiveTo = '失效日期不能早于生效日期'
    return
  }
  if (form.effectiveFrom) {
    const payload = buildPayload()
    const hit = conflictPeriod(Object.assign({}, payload, { id: form.id }))
    if (hit) periodConflict.value = hit
  }
}

function buildPayload() {
  return {
    id: form.id,
    hazardCode: form.hazardCode,
    hazardName: form.hazardName,
    hazardCategory: form.hazardCategory,
    riskLevel: form.riskLevel,
    hazardDesc: form.hazardDesc,
    judgeCriteria: form.judgeCriteria,
    prevention: form.prevention,
    rectifyRequirement: form.rectifyRequirement,
    basis: { name: form.basis.name, version: form.basis.version, clause: form.basis.clause },
    typicalCase: form.typicalCase,
    caseImages: form.caseImages.slice(),
    effectiveFrom: form.effectiveFrom,
    effectiveTo: form.effectiveTo,
    targets: targetsOf(form.shipTypes, form.devices),
    version: form.version,
    status: form.status,
    legacyRemark: form.legacyRemark
  }
}

function onCodeInput() {
  form.hazardCode = String(form.hazardCode || '').toUpperCase()
  dirty.value = true
  if (errs.hazardCode) delete errs.hazardCode
}

function clearErrs() {
  Object.keys(errs).forEach((k) => delete errs[k])
}

async function validate(draftOnly) {
  clearErrs()
  if (!form.hazardCode) errs.hazardCode = '请填写隐患编号'
  else {
    const dup = duplicateCode(form.hazardCode, form.id)
    if (dup) errs.hazardCode = '编号已被「' + dup.hazardName + '」占用'
  }
  if (!form.hazardName) errs.hazardName = '请填写隐患名称'
  if (!form.hazardCategory) errs.hazardCategory = '请选择隐患分类'
  if (!form.shipTypes.length) errs.shipTypes = '至少选择一个适用船型'
  if (!form.devices.length) errs.devices = '至少选择一个设备类别'
  if (!draftOnly) {
    if (!form.effectiveFrom) errs.effectiveFrom = '请选择生效日期'
    if (form.effectiveFrom && form.effectiveTo && form.effectiveTo < form.effectiveFrom) errs.effectiveTo = '失效日期不能早于生效日期'
    if (!form.judgeCriteria) errs.judgeCriteria = '请填写判定条件'
    if (!form.rectifyRequirement) errs.rectifyRequirement = '请填写整改要求'
  } else if (!form.effectiveFrom) {
    errs.effectiveFrom = '请选择生效日期'
  }
  return Object.keys(errs).length === 0
}

function focusFirstErr() {
  const order = ['hazardCode', 'hazardName', 'hazardCategory', 'shipTypes', 'devices', 'effectiveFrom', 'effectiveTo', 'judgeCriteria', 'rectifyRequirement']
  const key = order.find((k) => errs[k])
  if (!key) return
  const id = sectionErrors.base.indexOf(key) >= 0 ? 'sec-base' : 'sec-judge'
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  nextTick(() => {
    const node = document.querySelector('.el-form-item.is-error input, .el-form-item.is-error textarea')
    if (node && node.focus) node.focus()
  })
}

async function submit(action) {
  if (!perms.edit || readonly.value) return
  const ok = await validate(action === '保存草稿')
  if (!ok) {
    focusFirstErr()
    ElMessage.warning('还有 ' + Object.keys(errs).length + ' 处需要补充，已定位到对应字段')
    return
  }
  saving.value = true
  try {
    const row = await saveRow(buildPayload(), action)
    dirty.value = false
    ElMessage.success(action === '提交审核' ? '已提交审核，等待审核人发布' : '已保存草稿')
    router.replace('/mro_hazard_kb/' + row.id)
  } catch (e) {
    ElMessage.error(e.message || '保存失败')
  } finally {
    saving.value = false
  }
}

function jumpTo(key) {
  const map = { base: els.base, judge: els.judge, basis: els.basis }
  const el = map[key]
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onScroll() {
  const tops = ['base', 'judge', 'basis'].map((k) => {
    const el = els[k]
    return { k, top: el ? Math.abs(el.getBoundingClientRect().top - 10) : 99999 }
  })
  tops.sort((a, b) => a.top - b.top)
  activeSection.value = tops[0].k
}

function pickImage() {
  if (fileInput.value) fileInput.value.click()
}

function onFile(e) {
  const file = e.target.files && e.target.files[0]
  e.target.value = ''
  if (!file) return
  if (file.size > 1024 * 1024) {
    ElMessage.warning('图片请控制在 1MB 以内')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.caseImages.push({ name: file.name, url: String(reader.result) })
    dirty.value = true
  }
  reader.readAsDataURL(file)
}

function removeImage(i) {
  form.caseImages.splice(i, 1)
  dirty.value = true
}

function goDetail() {
  router.push('/mro_hazard_kb/' + form.id)
}

async function cancel() {
  if (dirty.value) {
    try {
      await ElMessageBox.confirm('编辑内容尚未保存，确定离开吗？', '提示', {
        confirmButtonText: '离开', cancelButtonText: '继续编辑', type: 'warning'
      })
    } catch (e) {
      return
    }
  }
  router.push('/mro_hazard_kb')
}

onBeforeRouteLeave(async (to, from, next) => {
  if (!dirty.value) return next()
  try {
    await ElMessageBox.confirm('编辑内容尚未保存，确定离开吗？', '提示', {
      confirmButtonText: '离开', cancelButtonText: '继续编辑', type: 'warning'
    })
    dirty.value = false
    next()
  } catch (e) {
    next(false)
  }
})

onMounted(async () => {
  loading.value = true
  try {
    await ensureLoaded()
    const id = route.params.id
    if (id) {
      const row = rowById(id)
      if (!row) {
        ElMessage.error('条目不存在或已被移除')
        router.replace('/mro_hazard_kb')
        return
      }
      Object.assign(form, {
        id: row.id,
        hazardCode: row.hazardCode,
        hazardName: row.hazardName,
        hazardCategory: row.hazardCategory,
        riskLevel: row.riskLevel,
        shipTypes: uniq(row.targets, 'shipType'),
        devices: uniq(row.targets, 'deviceCategory'),
        effectiveFrom: row.effectiveFrom,
        effectiveTo: row.effectiveTo,
        hazardDesc: row.hazardDesc,
        judgeCriteria: row.judgeCriteria,
        prevention: row.prevention,
        rectifyRequirement: row.rectifyRequirement,
        basis: Object.assign({ name: '', version: '', clause: '' }, row.basis || {}),
        typicalCase: row.typicalCase,
        caseImages: (row.caseImages || []).slice(),
        version: row.version,
        status: row.status,
        legacyRemark: row.legacyRemark
      })
      checkPeriod()
    } else {
      form.effectiveFrom = today()
    }
  } finally {
    loading.value = false
    await nextTick()
    onScroll()
    initializing.value = false
    dirty.value = false
  }
})

function uniq(list, key) {
  const out = []
  ;(list || []).forEach((t) => { if (t[key] && out.indexOf(t[key]) < 0) out.push(t[key]) })
  return out
}

watch(form, () => { if (!initializing.value) dirty.value = true }, { deep: true })
watch(() => form.effectiveFrom, () => { if (!initializing.value) nextTick(checkPeriod) })
window.addEventListener('scroll', onScroll, true)
onUnmounted(() => window.removeEventListener('scroll', onScroll, true))
</script>

<style scoped>
.hkf-page { padding-bottom: 74px; }
.hkf-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.hkf-head .bar { width: 3px; height: 16px; background: var(--brand); border-radius: 2px; }
.hkf-head h3 { margin: 0; font-size: 16px; color: var(--brand-deep); font-weight: 700; }
.hkf-head .code { font-size: 12px; color: #6b7c93; background: #f2f6fc; border-radius: 4px; padding: 1px 8px; }
.hkf-head .head-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.hkf-head .dirty { font-size: 12px; color: #e6a23c; }
.hkf-head .user { font-size: 12px; color: #8a99ad; }

.hkf-body { display: flex; align-items: flex-start; gap: 12px; }
.form-nav {
  flex: 0 0 208px;
  width: 208px;
  padding: 12px 10px;
  position: sticky;
  top: 12px;
}
.nav-title { font-size: 13px; font-weight: 700; color: var(--brand-deep); padding: 0 6px 8px; }
.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 5px;
  font-size: 13px;
  color: #34495e;
  cursor: pointer;
  margin-bottom: 2px;
}
.nav-item:hover { background: #f3f7fd; }
.nav-item.active { background: #eaf3ff; color: var(--brand-deep); font-weight: 600; }
.nav-item .idx {
  width: 18px; height: 18px; line-height: 18px; text-align: center;
  border-radius: 50%; background: #e8eef7; color: #5b6b80; font-size: 11px;
}
.nav-item.active .idx { background: var(--brand); color: #fff; }
.nav-item .t { flex: 1; }
.nav-item .err-dot { color: #f56c6c; font-size: 13px; }
.nav-foot { margin-top: 10px; padding: 10px 6px 0; border-top: 1px dashed #eef2f8; font-size: 11px; color: #a3b1c6; line-height: 1.7; }
.nav-foot p { margin: 0 0 6px; }
.nav-foot .ro-tip { color: #e6a23c; }

.form-main { flex: 1; min-width: 0; }
.sec { margin-bottom: 12px; }
.sec-head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 14px; }
.sec-idx {
  width: 20px; height: 20px; line-height: 20px; text-align: center; border-radius: 4px;
  background: #eaf3ff; color: var(--brand); font-size: 12px; font-weight: 700;
}
.sec-head h4 { margin: 0; font-size: 14px; color: #1f2d3d; }
.sec-head .sec-sub { font-size: 12px; color: #98a6ba; }

.two-col { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }
.two-col .span-2 { grid-column: 1 / -1; }
.two-col :deep(.el-form-item) { margin-bottom: 16px; }
.one-col :deep(.el-form-item) { margin-bottom: 16px; }
.row-3 { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }
.period-tip {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #8a99ad;
  margin: -6px 0 4px;
  line-height: 1.6;
}
.period-tip.bad { color: #e6a23c; }

.img-grid { display: flex; gap: 10px; flex-wrap: wrap; }
.img-item, .img-add {
  width: 96px; height: 96px; border-radius: 6px; border: 1px solid #e3eaf3;
  position: relative; overflow: hidden; background: #f7fafd;
}
.img-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
.img-name {
  position: absolute; left: 0; right: 0; bottom: 0; font-size: 10px; color: #fff;
  background: rgba(16, 42, 82, 0.55); padding: 2px 4px; overflow: hidden;
  white-space: nowrap; text-overflow: ellipsis;
}
.img-del { position: absolute; top: 2px; right: 2px; color: #fff; font-size: 16px; cursor: pointer; }
.img-add {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 4px; color: #8a99ad; font-size: 12px; cursor: pointer; border-style: dashed;
}
.img-add:hover { border-color: var(--brand); color: var(--brand); }
.img-tip { margin: 8px 0 0; font-size: 11px; color: #a3b1c6; }

.sec-foot { padding: 4px 4px 0; }
.foot-hint { font-size: 12px; color: #98a6ba; }

.fixed-bar {
  position: fixed;
  left: 216px;
  right: 0;
  bottom: 0;
  height: 56px;
  background: #fff;
  border-top: 1px solid #e8eef7;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 24px;
  z-index: 9;
  box-shadow: 0 -2px 10px rgba(16, 68, 145, 0.05);
}
</style>
