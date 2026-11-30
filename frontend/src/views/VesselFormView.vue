<template>
  <div class="page-wrap archive-form-page">
    <div class="form-head">
      <el-button link :icon="ArrowLeft" @click="cancel">返回列表</el-button>
      <span class="divider" />
      <h3>{{ isEdit ? '编辑船舶档案' : '新建船舶档案' }}</h3>
      <el-tag v-if="isEdit" size="small" type="info" effect="plain">{{ form.vesselNo }}</el-tag>
      <span v-if="isEdit" class="head-tip">编码保存后不可变更</span>
      <span v-else class="head-tip">带 <i>*</i> 为必填项，保存后编码不可变更</span>
    </div>

    <div v-if="loadError" class="panel load-fail">
      <el-icon><WarningFilled /></el-icon>
      <p>档案加载失败，请重试</p>
      <el-button type="primary" @click="load">重试</el-button>
    </div>

    <div v-else v-loading="loading" class="form-shell">
      <aside class="form-nav">
        <div
          v-for="s in sections"
          :key="s.key"
          class="nav-item"
          :class="{ active: activeSection === s.key }"
          @click="gotoSection(s.key)"
        >
          <span class="dot" />{{ s.label }}
        </div>
        <div class="nav-hint">
          <p>填写提示</p>
          保存时统一校验编码重复、数值单位、日期先后与附件可用性；保存失败会保留已填内容。
        </div>
      </aside>

      <div class="form-main">
        <section id="sec-basic" class="panel form-sec">
          <div class="sec-head"><span class="bar" /><h4>基本信息</h4><span class="sec-sub">档案主键与身份信息</span></div>
          <el-form :model="form" label-width="112px" class="two-col" @submit.prevent>
            <div class="grid">
              <el-form-item label="船舶编码" required>
                <el-input v-model="form.vesselNo" :disabled="isEdit" placeholder="如 QZCB0043" maxlength="32" />
                <div v-if="isEdit" class="field-tip">编码是档案主键，保存后禁止修改</div>
              </el-form-item>
              <el-form-item label="船名" required>
                <el-input v-model="form.name" placeholder="请输入船名" maxlength="60" />
              </el-form-item>
              <el-form-item label="船舶种类" required>
                <el-select v-model="form.vesselType" clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="o in dictOptions('vessel_type')" :key="o.value" :label="o.label" :value="o.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="船籍/登记标识">
                <el-input v-model="extra.registryMark" placeholder="如 琼港籍 / 登记号" maxlength="40" />
              </el-form-item>
              <el-form-item label="建造年月">
                <el-date-picker v-model="form.factoryDate" type="month" value-format="YYYY-MM" placeholder="选择年月" style="width: 100%" />
                <div v-if="factoryPrecision==='month'" class="field-tip">原始资料仅到月，按年月保留精度</div>
              </el-form-item>
              <el-form-item label="出厂厂家">
                <el-input v-model="form.buildUnit" maxlength="60" placeholder="建造单位（出厂厂家）" />
              </el-form-item>
              <el-form-item label="性质">
                <el-select v-model="extra.nature" clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="o in NATURES" :key="o" :label="o" :value="o" />
                </el-select>
              </el-form-item>
              <el-form-item label="用途">
                <el-select v-model="extra.purpose" clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="o in PURPOSES" :key="o" :label="o" :value="o" />
                </el-select>
              </el-form-item>
              <el-form-item label="照片" class="span-2">
                <div class="photo-box">
                  <div class="photo-preview">
                    <img v-if="photoPreview" :src="photoPreview" alt="船舶照片" />
                    <el-icon v-else><Picture /></el-icon>
                  </div>
                  <div class="photo-side">
                    <el-upload :auto-upload="false" :show-file-list="false" accept="image/*" :on-change="onPhoto">
                      <el-button :icon="Upload">选择照片</el-button>
                    </el-upload>
                    <p>{{ extra.photoName || '未选择照片' }}</p>
                    <span class="field-tip">演示环境仅记录文件名，不落盘存储</span>
                  </div>
                </div>
              </el-form-item>
            </div>
          </el-form>
        </section>

        <section id="sec-tech" class="panel form-sec">
          <div class="sec-head"><span class="bar" /><h4>技术与作业能力</h4><span class="sec-sub">数值带单位，作业能力字段随船型变化</span></div>
          <el-form label-width="112px" class="two-col" @submit.prevent>
            <div class="grid">
              <el-form-item label="船长">
                <el-input v-model="form.length" placeholder="0"><template #append>m</template></el-input>
              </el-form-item>
              <el-form-item label="船宽">
                <el-input v-model="form.width" placeholder="0"><template #append>m</template></el-input>
              </el-form-item>
              <el-form-item label="型深">
                <el-input v-model="form.depth" placeholder="0"><template #append>m</template></el-input>
              </el-form-item>
              <el-form-item label="吃水">
                <el-input v-model="form.draft" placeholder="0"><template #append>m</template></el-input>
              </el-form-item>
              <el-form-item label="吨位">
                <el-input v-model="form.grossTonnage" placeholder="0"><template #append>t</template></el-input>
              </el-form-item>
              <el-form-item label="吨位类别">
                <el-select v-model="extra.tonnageType" style="width: 100%">
                  <el-option label="总吨位" value="总吨位" />
                  <el-option label="净吨位" value="净吨位" />
                </el-select>
              </el-form-item>
              <el-form-item label="主机功率">
                <el-input v-model="form.enginePower" placeholder="0"><template #append>kW</template></el-input>
              </el-form-item>
              <el-form-item label="主机台数">
                <el-input v-model="form.engineCount" placeholder="0"><template #append>台</template></el-input>
              </el-form-item>
              <el-form-item label="主机型号">
                <el-input v-model="form.engineModel" maxlength="40" />
              </el-form-item>
              <el-form-item label="主机转速">
                <el-input v-model="form.engineSpeed" placeholder="0"><template #append>r/min</template></el-input>
              </el-form-item>
              <el-form-item label="航速">
                <el-input v-model="form.speed" placeholder="0"><template #append>kn</template></el-input>
              </el-form-item>
              <el-form-item label="定员">
                <el-input v-model="form.crew" placeholder="0"><template #append>人</template></el-input>
              </el-form-item>
              <el-form-item label="轴带发电机功率">
                <el-input v-model="form.shaftGeneratorPower" placeholder="0"><template #append>kW</template></el-input>
              </el-form-item>
              <el-form-item label="轴带发电机台数">
                <el-input v-model="form.shaftGeneratorCount" placeholder="0"><template #append>台</template></el-input>
              </el-form-item>
              <el-form-item label="常规作业能力" class="span-2">
                <el-input v-model="form.workCapacity" type="textarea" :rows="2" maxlength="200" placeholder="如 起吊 2 t、航标布设与巡检" />
              </el-form-item>
              <template v-if="abilityFields.length">
                <div class="ability-title span-2">
                  <span>{{ form.vesselType }} · 作业能力扩展（可配置字段）</span>
                </div>
                <el-form-item v-for="f in abilityFields" :key="f.key" :label="f.label">
                  <el-input v-model="extra.ability[f.key]" :placeholder="'请输入' + f.label">
                    <template v-if="f.unit" #append>{{ f.unit }}</template>
                  </el-input>
                </el-form-item>
              </template>
            </div>
          </el-form>
        </section>

        <section id="sec-manage" class="panel form-sec">
          <div class="sec-head"><span class="bar" /><h4>管理与停靠</h4><span class="sec-sub">管理关系与停靠基地</span></div>
          <el-form label-width="112px" class="two-col" @submit.prevent>
            <div class="grid">
              <el-form-item label="管理单位" required>
                <el-select v-model="form.unitName" filterable clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="u in units" :key="u" :label="u" :value="u" />
                </el-select>
              </el-form-item>
              <el-form-item label="权属单位">
                <el-select v-model="extra.ownerUnit" filterable clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="u in units" :key="u" :label="u" :value="u" />
                </el-select>
              </el-form-item>
              <el-form-item label="维护责任主体">
                <el-select v-model="form.maintainUnit" filterable clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="u in units" :key="u" :label="u" :value="u" />
                </el-select>
              </el-form-item>
              <el-form-item label="负责人">
                <el-input v-model="extra.principal" maxlength="20" placeholder="姓名" />
              </el-form-item>
              <el-form-item label="使用单位">
                <el-select v-model="form.useUnit" filterable clearable placeholder="请选择" style="width: 100%">
                  <el-option v-for="u in units" :key="u" :label="u" :value="u" />
                </el-select>
              </el-form-item>
              <el-form-item label="档案状态">
                <el-select v-model="form.status" style="width: 100%">
                  <el-option label="有效" value="0" />
                  <el-option label="已归档" value="1" />
                </el-select>
              </el-form-item>
              <el-form-item label="停靠基地" class="span-2">
                <el-select v-model="form.berthBase" filterable clearable placeholder="请选择停靠基地" style="width: 100%">
                  <el-option v-for="b in allBases" :key="b" :label="b" :value="b" />
                </el-select>
              </el-form-item>
              <el-form-item label="位置预览" class="span-2">
                <div class="map-preview">
                  <div ref="previewEl" class="preview-map" :class="{ empty: !previewBase }" />
                  <div v-if="!form.berthBase" class="preview-empty">未选择停靠基地</div>
                  <div v-else-if="!previewBase" class="preview-empty">
                    <el-icon><WarningFilled /></el-icon>
                    停靠基地暂无位置（未登记坐标），档案仍可正常保存与查看
                  </div>
                  <div v-else class="preview-cap">{{ previewBase.name }} · 经度 {{ previewBase.lng }} · 纬度 {{ previewBase.lat }}（只读预览）</div>
                </div>
              </el-form-item>
            </div>
          </el-form>
        </section>

        <section id="sec-cert" class="panel form-sec">
          <div class="sec-head">
            <span class="bar" /><h4>证书与资料</h4><span class="sec-sub">证书子表与来源资料</span>
            <el-button type="primary" plain size="small" :icon="Plus" class="sec-btn" @click="openCertDialog('add')">新增证书</el-button>
          </div>
          <el-table :data="certs" size="small" border class="cert-table" empty-text="暂无证书，点击「新增证书」登记">
            <el-table-column label="类别" min-width="130">
              <template #default="{ row }">{{ row.certType || '—' }}</template>
            </el-table-column>
            <el-table-column prop="certNo" label="证号" min-width="130" show-overflow-tooltip />
            <el-table-column prop="issueOrg" label="签发单位" min-width="150" show-overflow-tooltip />
            <el-table-column label="生效日期" width="108">
              <template #default="{ row }">{{ row.validFrom || '—' }}</template>
            </el-table-column>
            <el-table-column label="到期日期" width="118">
              <template #default="{ row }">
                <el-tag v-if="row.longTerm" size="small" type="success" effect="plain">长期有效</el-tag>
                <span v-else>{{ row.validTo || '—' }}</span>
              </template>
            </el-table-column>
            <el-table-column label="附件" width="118">
              <template #default="{ row }">
                <span v-if="row.attach && row.attach.length" class="att-num">{{ row.attach.length }} 个</span>
                <span v-else class="muted">—</span>
              </template>
            </el-table-column>
            <el-table-column label="当前版本" width="108">
              <template #default="{ row }">
                <el-tag v-if="row.status === '当前'" size="small" effect="plain">{{ 'v' + row.version }}</el-tag>
                <el-tag v-else size="small" type="info" effect="plain">{{ 'v' + row.version }} 历史</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="openCertDialog('edit', row, $index)">编辑</el-button>
                <el-button v-if="row.status === '当前'" link type="primary" @click="openCertDialog('renew', row, $index)">续期</el-button>
                <el-button link type="danger" @click="removeCert($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <p class="sec-note">「续期」会保留原证书为历史版本并生成一条新的当前版本；长期有效证书到期日期留空并单独标识。</p>

          <div class="sub-head">
            <h5>资料登记</h5>
            <el-button link type="primary" :icon="Plus" @click="addMaterial">新增资料</el-button>
          </div>
          <el-table :data="extra.materials" size="small" border class="mat-table" empty-text="暂无资料登记">
            <el-table-column label="资料来源名称 / 文号" min-width="240">
              <template #default="{ row }">
                <el-input v-model="row.name" size="small" maxlength="60" placeholder="如 船舶建造合同（琼航建〔2018〕12 号）" />
              </template>
            </el-table-column>
            <el-table-column label="核实日期" width="150">
              <template #default="{ row }">
                <el-date-picker v-model="row.verifiedDate" size="small" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" />
              </template>
            </el-table-column>
            <el-table-column label="附件" width="210">
              <template #default="{ row }">
                <div class="att-cell">
                  <span v-for="(a, i) in row.attach" :key="i" class="att-chip" :class="{ bad: a.ok === false }">
                    {{ a.name }}<i @click="row.attach.splice(i, 1)">×</i>
                  </span>
                  <el-upload :auto-upload="false" :show-file-list="false" :on-change="(f) => addAttach(row.attach, f)">
                    <el-button link type="primary" size="small">上传附件</el-button>
                  </el-upload>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="70" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="extra.materials.splice($index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </div>
    </div>

    <div class="form-foot">
      <span class="foot-tip">{{ footTip }}</span>
      <el-button @click="cancel">取消</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </div>

    <el-dialog v-model="certDialogVisible" :title="certDialogTitle" width="680px" top="8vh" :close-on-click-modal="false">
      <el-form label-width="96px" @submit.prevent>
        <div class="grid">
          <el-form-item label="证书类别" required>
            <el-select v-model="certForm.certType" style="width: 100%" placeholder="请选择">
              <el-option v-for="t in CERT_TYPES" :key="t" :label="t" :value="t" />
            </el-select>
          </el-form-item>
          <el-form-item label="证号" required>
            <el-input v-model="certForm.certNo" maxlength="40" placeholder="请输入证号" />
          </el-form-item>
          <el-form-item label="签发单位" required>
            <el-input v-model="certForm.issueOrg" maxlength="60" />
          </el-form-item>
          <el-form-item label="生效日期" required>
            <el-date-picker v-model="certForm.validFrom" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
          <el-form-item label="长期有效">
            <el-checkbox v-model="certForm.longTerm" @change="onLongTermChange">经确认长期有效</el-checkbox>
          </el-form-item>
          <el-form-item v-if="!certForm.longTerm" label="到期日期" required>
            <el-date-picker v-model="certForm.validTo" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
          <el-form-item label="附件" class="span-2">
            <div class="att-cell">
              <span v-for="(a, i) in certForm.attach" :key="i" class="att-chip" :class="{ bad: a.ok === false }">
                {{ a.name }}<i @click="certForm.attach.splice(i, 1)">×</i>
              </span>
              <el-upload :auto-upload="false" :show-file-list="false" :on-change="(f) => addAttach(certForm.attach, f)">
                <el-button size="small" plain>选择文件</el-button>
              </el-upload>
            </div>
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="certDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCert">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Picture, Plus, Upload, WarningFilled } from '@element-plus/icons-vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { dicts } from '../config/modules'
import { crud } from '../api'
import { VESSEL_BASES, baseHasCoords, getBase } from '../mock/vessel-bases'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const vesselId = computed(() => (route.params.id ? Number(route.params.id) : null))

const AMAP_STREET =
  'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
const NATURES = ['国有', '集体', '私营', '合资', '其他']
const PURPOSES = ['航道养护', '航标管理', '测量勘测', '疏浚施工', '应急抢险', '运输保障', '其他']
const CERT_TYPES = ['船舶检验证书', '船舶国籍证书', '船舶所有权登记证书', '最低安全配员证书', '吨位证书', '其他']

const ABILITY_FIELDS = {
  测量船: [
    { key: 'surveyDevice', label: '测量设备' },
    { key: 'surveyPrecision', label: '测量精度', unit: 'm' },
    { key: 'surveyDepth', label: '最大测深', unit: 'm' }
  ],
  疏浚船: [
    { key: 'dredgeCapacity', label: '疏浚能力', unit: 'm³/h' },
    { key: 'dredgeDepth', label: '最大挖深', unit: 'm' }
  ],
  应急抢险船: [
    { key: 'rescueCrew', label: '抢险人员', unit: '人' },
    { key: 'rescueGear', label: '抢险装备' }
  ],
  航标管理船: [
    { key: 'craneCapacity', label: '起吊能力', unit: 't' },
    { key: 'workDeck', label: '作业甲板面积', unit: 'm²' }
  ],
  航道维护船: [{ key: 'maintCapacity', label: '维护作业能力', unit: 'm²/h' }],
  工作保障艇: [{ key: 'supportRange', label: '保障续航', unit: 'nm' }]
}

const sections = [
  { key: 'basic', label: '基本信息' },
  { key: 'tech', label: '技术与作业能力' },
  { key: 'manage', label: '管理与停靠' },
  { key: 'cert', label: '证书与资料' }
]

const loading = ref(false)
const saving = ref(false)
const loadError = ref(false)
const units = ref([])
const baseRecord = ref(null)
const loadedUpdateTime = ref('')
let loadedSig = ''
const initialSnapshot = ref('')
const activeSection = ref('basic')
const factoryPrecision = ref('day')
const origFactoryDate = ref('')
const photoUrl = ref('')

const form = reactive(emptyVessel())
const extra = reactive(emptyExtra())
const certs = ref([])
const removedCertIds = []

const allBases = VESSEL_BASES.map((b) => b.name)
const previewEl = ref(null)
const previewBase = ref(null)
const certDialogVisible = ref(false)
const certDialogMode = ref('add')
const certForm = reactive(emptyCert())
let certEditIndex = -1
let previewMap = null

const abilityFields = computed(() => ABILITY_FIELDS[form.vesselType] || [])
const photoPreview = computed(() => photoUrl.value || baseRecord.value?.imageUrl || '')
const footTip = computed(() => {
  if (isEdit.value) return '保存前会校验编码、数值单位、日期先后与附件可用性'
  return '保存前会校验编码重复、数值单位、日期先后与附件可用性'
})
const certDialogTitle = computed(() => {
  if (certDialogMode.value === 'renew') return '证书续期'
  return certDialogMode.value === 'edit' ? '编辑证书' : '新增证书'
})

function emptyVessel() {
  return {
    vesselNo: '', name: '', vesselType: '', factoryDate: '', buildUnit: '',
    length: '', width: '', depth: '', draft: '', displacement: '', grossTonnage: '',
    enginePower: '', engineCount: '', engineModel: '', engineSpeed: '',
    shaftGeneratorPower: '', shaftGeneratorCount: '', speed: '', crew: '', workCapacity: '',
    unitName: '', maintainUnit: '', useUnit: '', berthBase: '', status: '0',
    certNo: '', certExpire: '', certStatus: ''
  }
}
function emptyExtra() {
  return {
    registryMark: '', nature: '', purpose: '', tonnageType: '总吨位', ownerUnit: '', principal: '',
    photoName: '', ability: {}, materials: [], certFiles: {}, certVersions: {}, factoryDatePrecision: 'day'
  }
}
function emptyCert() {
  return { id: null, certType: '', certNo: '', issueOrg: '', validFrom: '', validTo: '', longTerm: false, status: '当前', attach: [], version: 1, _new: true, _dirty: false }
}

function dictOptions(type) {
  const src = dicts[type] || []
  return src.map(([value, label]) => ({ value: String(value), label }))
}
function fmtDate(v) {
  return v ? String(v).slice(0, 10) : ''
}
function parseExtra(remark) {
  const out = emptyExtra()
  if (!remark) return out
  try {
    const obj = JSON.parse(remark)
    if (!obj || typeof obj !== 'object') return out
    Object.keys(out).forEach((k) => {
      if (obj[k] !== undefined && obj[k] !== null) {
        out[k] = obj[k]
      }
    })
    if (!Array.isArray(out.materials)) out.materials = []
    if (!out.ability || typeof out.ability !== 'object') out.ability = {}
    if (!out.certFiles || typeof out.certFiles !== 'object') out.certFiles = {}
    if (!out.certVersions || typeof out.certVersions !== 'object') out.certVersions = {}
  } catch (e) {
    /* 兼容旧备注文本，不当 JSON 处理 */
  }
  return out
}
function numField(v) {
  if (v === null || v === undefined || v === '') return ''
  return String(v)
}

function recordSig(r) {
  if (!r) return ''
  return JSON.stringify([r.name || '', r.unitName || '', r.status || '', r.berthBase || '', r.remark || '', r.updateTime || ''])
}

function fillFrom(row) {
  baseRecord.value = row
  loadedUpdateTime.value = row.updateTime || ''
  loadedSig = recordSig(row)
  const pars = parseExtra(row.remark)
  Object.assign(extra, pars)
  extra.materials = (pars.materials || []).map((m) => ({
    name: m.name || '', verifiedDate: fmtDate(m.verifiedDate), attach: Array.isArray(m.attach) ? m.attach.map((a) => ({ ...a })) : []
  }))
  extra.certFiles = { ...(pars.certFiles || {}) }
  extra.certVersions = { ...(pars.certVersions || {}) }
  Object.assign(form, emptyVessel(), {
    vesselNo: row.vesselNo || '',
    name: row.name || '',
    vesselType: row.vesselType || '',
    buildUnit: row.buildUnit || '',
    length: numField(row.length),
    width: numField(row.width),
    depth: numField(row.depth),
    draft: numField(row.draft),
    displacement: numField(row.displacement),
    grossTonnage: numField(row.grossTonnage),
    enginePower: numField(row.enginePower),
    engineCount: numField(row.engineCount),
    engineModel: row.engineModel || '',
    engineSpeed: numField(row.engineSpeed),
    shaftGeneratorPower: numField(row.shaftGeneratorPower),
    shaftGeneratorCount: numField(row.shaftGeneratorCount),
    speed: numField(row.speed),
    crew: numField(row.crew),
    workCapacity: row.workCapacity || '',
    unitName: row.unitName || '',
    maintainUnit: row.maintainUnit || '',
    useUnit: row.useUnit || '',
    berthBase: row.berthBase || '',
    status: row.status === '1' ? '1' : '0',
    certNo: row.certNo || '',
    certExpire: fmtDate(row.certExpire),
    certStatus: row.certStatus || ''
  })
  origFactoryDate.value = row.factoryDate ? String(row.factoryDate).slice(0, 10) : ''
  factoryPrecision.value = pars.factoryDatePrecision === 'month' ? 'month' : 'day'
  form.factoryDate = origFactoryDate.value.slice(0, 7)
  if (!form.berthBase) form.berthBase = ''
}

async function loadCerts(shipId) {
  try {
    const list = await crud.list('shp/certificate', { shipId })
    const rows = (list || []).map((c) => ({
      id: c.id,
      certType: c.certType || '',
      certNo: c.certNo || '',
      issueOrg: c.issueOrg || '',
      validFrom: fmtDate(c.validFrom),
      validTo: fmtDate(c.validTo),
      longTerm: !c.validTo,
      status: c.status === '历史' ? '历史' : '当前',
      attach: (extra.certFiles[c.id] || []).map((a) => ({ ...a })),
      version: extra.certVersions[c.id] || 1,
      _new: false,
      _dirty: false
    }))
    certs.value = rows
    refreshVersions()
  } catch (e) {
    certs.value = []
  }
}

function refreshVersions() {
  const groups = {}
  certs.value.forEach((c) => {
    const key = c.certType || '其他'
    if (!groups[key]) groups[key] = []
    groups[key].push(c)
  })
  Object.keys(groups).forEach((k) => {
    const list = groups[k].slice().sort((a, b) => {
      if (a.id && b.id) return a.id - b.id
      return 0
    })
    list.forEach((c, i) => {
      c.version = i + 1
    })
  })
}

async function loadUnits() {
  try {
    const list = await crud.list('base/vessel')
    const set = []
    ;(list || []).forEach((v) => {
      ;[v.unitName, v.useUnit, v.maintainUnit].forEach((u) => {
        if (u && set.indexOf(u) < 0) set.push(u)
      })
    })
    units.value = set
  } catch (e) {
    units.value = []
  }
}

async function load() {
  loadError.value = false
  if (!isEdit.value) {
    Object.assign(form, emptyVessel())
    Object.assign(extra, emptyExtra())
    certs.value = []
    removedCertIds.length = 0
    loadedUpdateTime.value = ''
    await loadUnits()
    initialSnapshot.value = snapshot()
    nextTick(() => initPreviewMap())
    return
  }
  loading.value = true
  try {
    const row = await crud.detail('base/vessel', vesselId.value)
    if (!row) throw new Error('empty')
    fillFrom(row)
    await Promise.all([loadUnits(), loadCerts(vesselId.value)])
    initialSnapshot.value = snapshot()
    nextTick(() => initPreviewMap())
  } catch (e) {
    loadError.value = true
  } finally {
    loading.value = false
  }
}

/* ---------- 位置预览（只读） ---------- */
function initPreviewMap() {
  const b = previewBase.value
  if (!b || !previewEl.value) return
  if (!previewMap) {
    previewMap = L.map(previewEl.value, { center: [b.lat, b.lng], zoom: 12, zoomControl: false, attributionControl: false, dragging: true, scrollWheelZoom: false })
    L.tileLayer(AMAP_STREET, { subdomains: '1234', maxZoom: 18 }).addTo(previewMap)
  }
  previewMap.setView([b.lat, b.lng], 12)
  L.circleMarker([b.lat, b.lng], { radius: 7, color: '#006fff', fillColor: '#006fff', fillOpacity: 0.9, weight: 2 }).addTo(previewMap)
  setTimeout(() => previewMap && previewMap.invalidateSize(), 60)
}
function disposePreviewMap() {
  if (previewMap) {
    previewMap.remove()
    previewMap = null
  }
}
function syncPreview() {
  const b = form.berthBase ? getBase(form.berthBase) : null
  previewBase.value = b && baseHasCoords(form.berthBase) ? b : null
  nextTick(() => {
    if (!previewBase.value) {
      disposePreviewMap()
      return
    }
    initPreviewMap()
  })
}
watch(() => form.berthBase, syncPreview)

/* ---------- 锚点导航 ---------- */
function gotoSection(key) {
  activeSection.value = key
  const el = document.getElementById('sec-' + key)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function onScroll() {
  const doc = document.scrollingElement || document.documentElement
  if (doc && doc.scrollTop + window.innerHeight >= doc.scrollHeight - 32) {
    activeSection.value = sections[sections.length - 1].key
    return
  }
  let active = sections[0].key
  sections.forEach((s) => {
    const el = document.getElementById('sec-' + s.key)
    if (el && el.getBoundingClientRect().top <= 160) active = s.key
  })
  activeSection.value = active
}

/* ---------- 照片与附件 ---------- */
function onPhoto(file) {
  if (!file || !file.raw) return
  if (!/^image\//.test(file.raw.type || '')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  if (photoUrl.value) URL.revokeObjectURL(photoUrl.value)
  photoUrl.value = URL.createObjectURL(file.raw)
  extra.photoName = file.name
}
function addAttach(target, file) {
  if (!file || !file.raw) return
  if (file.size > 20 * 1024 * 1024) {
    ElMessage.warning('附件不能超过 20 MB')
    return
  }
  target.push({ name: file.name, size: file.size || 0, ok: true })
}

/* ---------- 证书 ---------- */
function openCertDialog(mode, row, index) {
  certDialogMode.value = mode
  certEditIndex = index === undefined ? -1 : index
  const base = row ? JSON.parse(JSON.stringify(row)) : emptyCert()
  if (mode === 'renew') {
    Object.assign(certForm, emptyCert(), {
      certType: base.certType,
      certNo: '',
      issueOrg: base.issueOrg,
      validFrom: todayStr(),
      validTo: '',
      longTerm: false,
      status: '当前',
      attach: [],
      version: (base.version || 1) + 1,
      _new: true,
      _dirty: false,
      _renewOf: base.id
    })
  } else {
    Object.assign(certForm, emptyCert(), base)
    certForm.longTerm = !base.validTo || base.longTerm === true
    certForm._new = !base.id
  }
  certDialogVisible.value = true
}
function onLongTermChange(v) {
  if (v) certForm.validTo = ''
}
function confirmCert() {
  if (!certForm.certType) return ElMessage.warning('请选择证书类别')
  if (!certForm.certNo || !String(certForm.certNo).trim()) return ElMessage.warning('请输入证号')
  if (!certForm.issueOrg || !String(certForm.issueOrg).trim()) return ElMessage.warning('请输入签发单位')
  if (!certForm.validFrom) return ElMessage.warning('请选择生效日期')
  if (!certForm.longTerm && !certForm.validTo) return ElMessage.warning('请选择到期日期，或勾选“经确认长期有效”')
  if (!certForm.longTerm && certForm.validTo < certForm.validFrom) return ElMessage.warning('到期日期不能早于生效日期')
  const dup = certs.value.find((c, i) => i !== certEditIndex && c.certNo && c.certNo.trim() === certForm.certNo.trim())
  if (dup) return ElMessage.warning('证书证号已存在：' + certForm.certNo)

  const target = {
    id: certForm.id,
    certType: certForm.certType,
    certNo: String(certForm.certNo).trim(),
    issueOrg: String(certForm.issueOrg).trim(),
    validFrom: certForm.validFrom,
    validTo: certForm.longTerm ? '' : certForm.validTo,
    longTerm: !!certForm.longTerm,
    status: '当前',
    attach: certForm.attach.map((a) => ({ ...a })),
    version: certForm.version || 1,
    _new: !certForm.id,
    _dirty: true
  }
  if (certDialogMode.value === 'renew') {
    const old = certs.value[certEditIndex]
    if (old) {
      old.status = '历史'
      old._dirty = true
    }
    target._new = true
    target.id = null
    certs.value.push(target)
  } else if (certDialogMode.value === 'edit' && certEditIndex >= 0) {
    certs.value.splice(certEditIndex, 1, target)
  } else {
    certs.value.push(target)
  }
  refreshVersions()
  certDialogVisible.value = false
}
function removeCert(index) {
  const row = certs.value[index]
  if (row && row.id) removedCertIds.push(row.id)
  certs.value.splice(index, 1)
  refreshVersions()
}
function addMaterial() {
  extra.materials.push({ name: '', verifiedDate: todayStr(), attach: [] })
}

/* ---------- 校验 ---------- */
function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}
function isNumber(v) {
  return v === '' || v === null || v === undefined || !Number.isNaN(Number(v))
}
function validate() {
  const errs = []
  if (!String(form.vesselNo || '').trim()) errs.push('船舶编码不能为空')
  if (!String(form.name || '').trim()) errs.push('船名不能为空')
  if (!form.vesselType) errs.push('请选择船舶种类')
  if (!form.unitName) errs.push('请选择管理单位')
  const hasSource =
    !!String(extra.registryMark || '').trim() ||
    !!String(form.certNo || '').trim() ||
    certs.value.some((c) => c.certNo) ||
    (extra.materials || []).some((m) => String(m.name || '').trim())
  if (!hasSource) errs.push('请至少填写一项来源标识（船籍/登记标识、证书编号或资料来源文号）')

  const numRules = [
    ['length', '船长', true], ['width', '船宽', true], ['depth', '型深', true], ['draft', '吃水', true],
    ['grossTonnage', '吨位', true], ['displacement', '排水量', false], ['enginePower', '主机功率', true],
    ['engineSpeed', '主机转速', false], ['shaftGeneratorPower', '轴带发电机功率', false],
    ['speed', '航速', false], ['engineCount', '主机台数', false, 'int'], ['shaftGeneratorCount', '轴带发电机台数', false, 'int'], ['crew', '定员', false, 'int']
  ]
  numRules.forEach(([key, label, positive, kind]) => {
    const v = String(form[key] ?? '').trim()
    if (!v) return
    const n = Number(v)
    if (Number.isNaN(n)) {
      errs.push(label + '必须是数字')
      return
    }
    if (n < 0) errs.push(label + '不能为负数')
    if (positive && n <= 0) errs.push(label + '必须大于 0')
    if (kind === 'int' && !Number.isInteger(n)) errs.push(label + '必须是整数')
  })

  if (form.factoryDate) {
    const now = new Date()
    const cur = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')
    if (String(form.factoryDate) > cur) errs.push('建造年月不能晚于当前月份')
  }

  certs.value.forEach((c, i) => {
    const n = i + 1
    if (!c.certType) errs.push('第 ' + n + ' 行证书缺少类别')
    if (!c.certNo) errs.push('第 ' + n + ' 行证书缺少证号')
    if (!c.issueOrg) errs.push('第 ' + n + ' 行证书缺少签发单位')
    if (!c.validFrom) errs.push('第 ' + n + ' 行证书缺少生效日期')
    if (!c.longTerm && !c.validTo) errs.push('第 ' + n + ' 行证书缺少到期日期（长期有效请标记）')
    if (c.validFrom && c.validTo && c.validTo < c.validFrom) errs.push('第 ' + n + ' 行证书到期日期早于生效日期')
    if ((c.attach || []).some((a) => a.ok === false)) errs.push('第 ' + n + ' 行证书附件不可用')
  })

  ;(extra.materials || []).forEach((m, i) => {
    const n = i + 1
    if (!String(m.name || '').trim()) errs.push('第 ' + n + ' 条资料缺少名称或文号')
    if (!m.verifiedDate) errs.push('第 ' + n + ' 条资料缺少核实日期')
    if (m.verifiedDate && m.verifiedDate > todayStr()) errs.push('第 ' + n + ' 条资料核实日期不能晚于今天')
    if ((m.attach || []).some((a) => a.ok === false)) errs.push('第 ' + n + ' 条资料附件不可用')
  })
  return errs
}

/* ---------- 保存 ---------- */
async function findDuplicate() {
  try {
    const d = await crud.page('base/vessel', { pageNum: 1, pageSize: 10, vesselNo: String(form.vesselNo).trim() })
    return (d.records || []).find((r) => r.vesselNo === String(form.vesselNo).trim() && String(r.id) !== String(vesselId.value || ''))
  } catch (e) {
    return null
  }
}
function numeric(v) {
  if (v === '' || v === null || v === undefined) return null
  const n = Number(v)
  return Number.isNaN(n) ? null : n
}
function buildFactoryDate() {
  const v = form.factoryDate
  if (!v) return null
  if (factoryPrecision.value === 'day' && origFactoryDate.value && String(v) === origFactoryDate.value.slice(0, 7)) return origFactoryDate.value
  return String(v).length === 7 ? v + '-01' : String(v).slice(0, 10)
}
function certStatusOf(rows) {
  const current = rows.filter((c) => c.status === '当前')
  if (!current.length) return form.certStatus || ''
  const withExpire = current.filter((c) => c.validTo)
  if (!withExpire.length) return '有效'
  const today = todayStr()
  let worst = '有效'
  withExpire.forEach((c) => {
    if (c.validTo < today) worst = '已过期'
    else if (worst !== '已过期') {
      const diff = (new Date(c.validTo) - new Date(today)) / 86400000
      if (diff <= 90) worst = '即将到期'
      else if (worst === '有效') worst = '有效'
    }
  })
  return worst
}
function snapshot() {
  return JSON.stringify({ form, extra, certs: certs.value.map((c) => ({ ...c })) })
}
function isDirty() {
  return snapshot() !== initialSnapshot.value
}

function collectErrorsBox(errs) {
  return ElMessageBox.alert(errs.map((e) => '· ' + e).join('<br/>'), '保存前请先修正', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '知道了'
  }).catch(() => {})
}

async function save() {
  if (saving.value) return
  const errs = validate()
  if (errs.length) {
    await collectErrorsBox(errs)
    const first = errs[0]
    if (/证书/.test(first)) gotoSection('cert')
    else if (/资料/.test(first)) gotoSection('cert')
    else if (/船长|船宽|型深|吃水|吨位|主机|航速|定员/.test(first)) gotoSection('tech')
    else if (/管理单位|停靠/.test(first)) gotoSection('manage')
    else gotoSection('basic')
    return
  }

  saving.value = true
  try {
    const dup = await findDuplicate()
    if (dup) {
      saving.value = false
      try {
        await ElMessageBox.confirm(
          '编码「' + form.vesselNo + '」已被档案「' + (dup.name || '—') + '」使用，请更换编码。',
          '编码重复',
          { confirmButtonText: '查看已有档案', cancelButtonText: '修改编码', type: 'warning' }
        )
        router.push('/biz_vessel/' + dup.id + '/edit')
      } catch (e) {
        /* 留在当前页，保留输入 */
      }
      return
    }

    if (isEdit.value) {
      const fresh = await crud.detail('base/vessel', vesselId.value)
      if (fresh && recordSig(fresh) !== loadedSig) {
        saving.value = false
        try {
          await ElMessageBox.confirm('该档案已被他人更新，请刷新核对后再保存，避免覆盖他人修改。', '版本冲突', {
            confirmButtonText: '刷新核对',
            cancelButtonText: '稍后处理',
            type: 'warning'
          })
          await refreshFromServer()
        } catch (e) {
          /* 保留输入 */
        }
        return
      }
    }

    const payload = await doSave()
    if (!payload) return
    loadedSig = recordSig(payload)
    ElMessage.success('保存成功')
    initialSnapshot.value = snapshot()
    router.replace('/biz_vessel')
  } catch (e) {
    ElMessage.error('保存失败，请重试（已填内容已保留）')
  } finally {
    saving.value = false
  }
}

async function refreshFromServer() {
  loading.value = true
  try {
    const row = await crud.detail('base/vessel', vesselId.value)
    if (row) {
      fillFrom(row)
      await loadCerts(vesselId.value)
      initialSnapshot.value = snapshot()
      syncPreview()
    }
  } finally {
    loading.value = false
  }
}

async function doSave() {
  const currentCerts = certs.value.filter((c) => c.certType && c.certNo)
  const firstCurrent = currentCerts.find((c) => c.status === '当前') || currentCerts[0]
  extra.certFiles = {}
  extra.certVersions = {}
  extra.factoryDatePrecision = factoryPrecision.value === 'month' ? 'month' : 'day'

  const payload = {
    ...(baseRecord.value || {}),
    vesselNo: String(form.vesselNo).trim(),
    name: String(form.name).trim(),
    vesselType: form.vesselType,
    factoryDate: buildFactoryDate(),
    buildUnit: form.buildUnit || '',
    length: numeric(form.length),
    width: numeric(form.width),
    depth: numeric(form.depth),
    draft: numeric(form.draft),
    displacement: numeric(form.displacement),
    grossTonnage: numeric(form.grossTonnage),
    enginePower: numeric(form.enginePower),
    engineCount: numeric(form.engineCount),
    engineModel: form.engineModel || '',
    engineSpeed: numeric(form.engineSpeed),
    shaftGeneratorPower: numeric(form.shaftGeneratorPower),
    shaftGeneratorCount: numeric(form.shaftGeneratorCount),
    speed: numeric(form.speed),
    crew: numeric(form.crew),
    workCapacity: form.workCapacity || '',
    unitName: form.unitName,
    maintainUnit: form.maintainUnit || '',
    useUnit: form.useUnit || '',
    berthBase: form.berthBase || '',
    status: form.status,
    certNo: firstCurrent ? firstCurrent.certNo : form.certNo || '',
    certExpire: firstCurrent && firstCurrent.validTo ? firstCurrent.validTo : null,
    certStatus: certStatusOf(currentCerts)
  }
  delete payload.updateTime
  let shipId = vesselId.value
  if (isEdit.value) {
    payload.id = vesselId.value
    await crud.update('base/vessel', payload)
  } else {
    payload.remark = JSON.stringify(extra)
    const created = await crud.create('base/vessel', payload)
    shipId = created && (created.id || created)
    if (!shipId) throw new Error('create failed')
  }

  /* 证书同步：删除 → 新增 → 修改 */
  for (const id of removedCertIds) {
    try {
      await crud.remove('shp/certificate', id)
    } catch (e) {
      /* 已不存在则忽略 */
    }
  }
  for (const c of currentCerts) {
    const body = {
      shipId,
      certType: c.certType,
      certNo: c.certNo,
      issueOrg: c.issueOrg,
      issueDate: c.validFrom,
      validFrom: c.validFrom,
      validTo: c.longTerm ? '' : c.validTo,
      fileId: 0,
      status: c.status
    }
    if (!c.id) {
      const created = await crud.create('shp/certificate', body)
      const cid = created && (created.id || created)
      if (cid) c.id = cid
    } else if (c._dirty) {
      body.id = c.id
      await crud.update('shp/certificate', body)
    }
    const key = String(c.id || '')
    if (key) {
      extra.certFiles[key] = (c.attach || []).map((a) => ({ name: a.name, size: a.size, ok: a.ok !== false }))
      extra.certVersions[key] = c.version || 1
    }
  }
  /* 资料随档案备注落库（含附件文件名） */
  extra.materials = (extra.materials || []).map((m) => ({
    name: m.name, verifiedDate: m.verifiedDate, attach: (m.attach || []).map((a) => ({ name: a.name, size: a.size, ok: a.ok !== false }))
  }))
  payload.remark = JSON.stringify(extra)
  payload.id = shipId
  await crud.update('base/vessel', payload)
  removedCertIds.length = 0
  baseRecord.value = { ...payload }
  loadedUpdateTime.value = ''
  return payload
}

/* ---------- 离开确认 ---------- */
function cancel() {
  router.push('/biz_vessel')
}
onBeforeRouteLeave(async (to, from, next) => {
  if (!isDirty()) return next()
  try {
    await ElMessageBox.confirm('页面有未保存的内容，离开后将丢失。确认离开？', '未保存提示', {
      confirmButtonText: '离开',
      cancelButtonText: '继续编辑',
      type: 'warning'
    })
    next()
  } catch (e) {
    next(false)
  }
})
function beforeUnload(e) {
  if (!isDirty()) return
  e.preventDefault()
  e.returnValue = ''
}

onMounted(async () => {
  window.addEventListener('scroll', onScroll, true)
  window.addEventListener('beforeunload', beforeUnload)
  await load()
  if (isEdit.value) syncPreview()
  activeSection.value = 'basic'
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll, true)
  window.removeEventListener('beforeunload', beforeUnload)
  disposePreviewMap()
  if (photoUrl.value) URL.revokeObjectURL(photoUrl.value)
})
</script>

<style scoped>
.archive-form-page { padding-bottom: 84px; }
.form-head { display: flex; align-items: center; gap: 10px; padding: 4px 2px 12px; }
.form-head h3 { margin: 0; font-size: 19px; color: #1b2b45; }
.form-head .divider { width: 1px; height: 16px; background: #d7dfeb; }
.head-tip { font-size: 12px; color: #8a99ad; }
.head-tip i { color: #f56c6c; font-style: normal; }

.load-fail { padding: 48px; text-align: center; color: #6b7c96; }
.load-fail .el-icon { font-size: 34px; color: #f56c6c; }

.form-shell { display: grid; grid-template-columns: 176px minmax(0, 1fr); gap: 14px; align-items: start; }
.form-nav { position: sticky; top: 14px; background: #fff; border: 1px solid #e6edf8; border-radius: 8px; padding: 12px 10px; }
.nav-item { display: flex; align-items: center; gap: 8px; height: 38px; padding: 0 10px; border-radius: 6px; color: #52627a; font-size: 13px; cursor: pointer; transition: .15s; }
.nav-item:hover { background: #f3f7ff; color: #006fff; }
.nav-item.active { background: #eaf2ff; color: #006fff; font-weight: 600; }
.nav-item .dot { width: 6px; height: 6px; border-radius: 50%; background: #c2d2e8; }
.nav-item.active .dot { background: #006fff; }
.nav-hint { margin-top: 10px; padding: 10px; border-top: 1px dashed #e6edf8; font-size: 12px; color: #8a99ad; line-height: 1.7; }
.nav-hint p { margin: 0 0 4px; color: #52627a; font-weight: 600; }

.form-main { min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.form-sec { padding: 16px 18px 8px; scroll-margin-top: 12px; }
.sec-head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.sec-head .bar { width: 4px; height: 16px; border-radius: 2px; background: #006fff; }
.sec-head h4 { margin: 0; font-size: 15px; color: #1b2b45; }
.sec-sub { font-size: 12px; color: #95a3b8; }
.sec-btn { margin-left: auto; }

.grid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; }
.span-2 { grid-column: 1 / -1; }
.field-tip { font-size: 12px; color: #95a3b8; line-height: 1.5; margin-top: 2px; }
.ability-title { margin: 4px 0 12px; padding: 8px 10px; background: #f4f8ff; border: 1px dashed #cfe0ff; border-radius: 6px; font-size: 12px; color: #3b6bc7; }

.photo-box { display: flex; gap: 14px; align-items: flex-start; }
.photo-preview { width: 132px; height: 92px; border-radius: 6px; border: 1px dashed #d7dfeb; background: #f8fafd; display: flex; align-items: center; justify-content: center; color: #b8c4d6; font-size: 26px; overflow: hidden; }
.photo-preview img { width: 100%; height: 100%; object-fit: cover; }
.photo-side { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: #6b7c96; }
.photo-side p { margin: 0; }

.map-preview { position: relative; width: 100%; }
.preview-map { width: 100%; height: 220px; border-radius: 6px; overflow: hidden; background: #eef3fb; }
.preview-map.empty { visibility: hidden; }
.preview-empty { position: absolute; inset: 0; height: 220px; display: flex; align-items: center; justify-content: center; gap: 6px; border: 1px dashed #d7dfeb; border-radius: 6px; background: #f8fafd; color: #8a99ad; font-size: 12px; }
.preview-empty .el-icon { color: #e6a23c; }
.preview-cap { margin-top: 6px; font-size: 12px; color: #8a99ad; }

.cert-table, .mat-table { width: 100%; }
.sec-note { margin: 8px 2px 16px; font-size: 12px; color: #95a3b8; }
.sub-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 10px; }
.sub-head h5 { margin: 0; font-size: 14px; color: #1b2b45; }

.att-cell { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.att-chip { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: 4px; background: #eef4ff; color: #3b6bc7; font-size: 12px; }
.att-chip.bad { background: #fdecec; color: #d9534f; }
.att-chip i { cursor: pointer; font-style: normal; color: #8a99ad; }
.att-num { color: #006fff; }

.form-foot { position: fixed; left: 216px; right: 0; bottom: 0; z-index: 20; display: flex; align-items: center; justify-content: flex-end; gap: 10px; height: 60px; padding: 0 22px; background: #fff; border-top: 1px solid #e6edf8; box-shadow: 0 -4px 12px rgba(20, 60, 120, .05); }
.foot-tip { margin-right: auto; font-size: 12px; color: #8a99ad; }
</style>
