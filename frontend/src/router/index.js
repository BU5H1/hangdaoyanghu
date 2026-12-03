import { createRouter, createWebHashHistory } from 'vue-router'
import { modules } from '../config/modules'
import AppLayout from '../layout/AppLayout.vue'

// 分组仍登记在 modules.js 的「基础数据管理」下、但已迁入「工作船舶管理」的模块。
const SHIP_GROUP_KEYS = ['biz_vessel']

// 已在侧栏下线的分组：模块仍留在 modules.js（生成器产物），这里按分组名跳过路由。
// 2026-12-01 整组下线：基础数据管理（仅保留已迁出的 biz_beacon / biz_vessel 两条路由）、
// 养护计划管理 / 专项养护管理 / 例行养护管理 / 航道养护尺度管理 / 养护技术核查 /
// 应急抢通 / 养护知识库 / 统计分析，以及此前的航标遥控遥测。
const REMOVED_GROUPS = ['基础数据管理', '航标遥控遥测', '养护计划管理', '专项养护管理', '例行养护管理',
  '航道养护尺度管理', '养护技术核查', '应急抢通', '养护知识库', '统计分析']
// 用定制页面替换通用 ListView 的模块；路由在下方手写。
const CUSTOM_KEYS = ['mro_hazard_kb', 'mro_safety_ledger', 'mro_dredge_efficiency',
  'mro_tech_status_eval', 'mro_maint_plan', 'mro_spare_part_forecast', 'mro_lifecycle', 'mro_energy', 'mro_repair_forecast',
  'mat_material', 'mat_outbound', 'mat_requisition', 'mat_forecast', 'mat_anomaly', 'mat_lifecycle', 'mat_consume_writeoff']

// 「养护物资管理」精简为单一台账页：其余模块页（分类/批次/实例/库存/流水/入库/采购/领用/出库/
// 核销/盘点/预测/异常/成本/预警）随 5.2.1.5 下线，路由与侧栏同步过滤（modules.js 不手改）。
const MAT_HIDDEN_KEYS = ['mat_category', 'mat_batch', 'mat_instance', 'mat_stock', 'mat_stock_flow',
  'mat_inbound', 'mat_purchase_apply', 'mat_purchase_apply_item', 'mat_requisition_item',
  'mat_requisition_audit', 'mat_inventory_check',
  'mat_inventory_check_item', 'mat_demand_forecast', 'mat_abnormal_usage', 'mat_cost_stat', 'mat_alert']

const moduleRoutes = modules
  .filter((m) => (REMOVED_GROUPS.indexOf(m.group) < 0 || m.key === 'biz_beacon' || m.key === 'biz_vessel')
    && CUSTOM_KEYS.indexOf(m.key) < 0 && MAT_HIDDEN_KEYS.indexOf(m.key) < 0)
  .filter((m) => ['plan_project_lib_item', 'spec_project_node', 'spec_project_month', 'routine_month',
    'patrol_record', 'patrol_track', 'scale_plan_detail', 'em_spare_record'].indexOf(m.key) < 0)
  .map((m) => ({
    path: '/' + m.key,
    name: m.key,
    component:
      m.key === 'biz_beacon'
        ? () => import('../views/BeaconView.vue')
        : m.key === 'biz_channel'
          ? () => import('../views/ChannelView.vue')
          : m.key === 'biz_vessel'
            ? () => import('../views/VesselView.vue')
            : m.key === 'biz_anchorage'
              ? () => import('../views/AnchorageView.vue')
              : m.key === 'biz_regulation'
                ? () => import('../views/RegulationView.vue')
                : m.key === 'biz_service_area'
                  ? () => import('../views/ServiceAreaView.vue')
                  : m.key === 'plan_project_lib'
                    ? () => import('../views/ProjectLibView.vue')
                    : m.key === 'spec_project' ? () => import('../views/SpecProjectView.vue') : () => import('../views/ListView.vue'),
    meta: m.key === 'biz_beacon'
      ? { moduleKey: m.key, title: '航标信息', group: '航标管理' }
      : { moduleKey: m.key, title: m.cn, group: SHIP_GROUP_KEYS.indexOf(m.key) >= 0 ? '工作船舶管理' : m.group }
  }))

// 已下线的物资模块地址统一回落到台账页（旧书签/外部链接不至于落到默认地图页）。
const MAT_REDIRECTS = MAT_HIDDEN_KEYS.concat(['mat-overview']).map((k) => ({ path: '/' + k, redirect: '/mat_material' }))

// 已下线的船舶页面（实时状态 / 轨迹 / 定位终端 / 电子围栏 / 围栏告警）统一回落到
// 「实时动态与围栏」：定位、轨迹与围栏能力都并入该页，旧书签不再落到默认首页。
const RETIRED_SHIP_REDIRECTS = ['shp_realtime_status', 'shp_track', 'shp_position_terminal',
  'shp_geofence', 'shp_geofence_alarm'].map((k) => ({ path: '/' + k, redirect: '/vessel-map' }))

// 已整组下线业务的手写页面地址（统计报表 / 专项工程详情 / 计划详情 / 行标博物馆）
// 统一回落到台账地图联动；其余模块页由末尾的通配路由兜底。
const REMOVED_GROUP_REDIRECTS = ['spec-project/:id', 'plan-lib/:id', 'kb-model/:key']
  .map((k) => ({ path: '/' + k, redirect: '/onemap' }))

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  {
    path: '/',
    component: AppLayout,
    redirect: '/onemap',
    children: [
      {
        path: 'onemap',
        name: 'onemap',
        component: () => import('../views/OneMapView.vue'),
        props: () => ({ mode: 'beacon' }),
        meta: { title: '台账地图联动', group: '航标管理' }
      },
      {
        path: 'vessel-map',
        name: 'vesselMap',
        component: () => import('../views/VesselLiveFenceView.vue'),
        meta: { title: '实时动态与围栏', group: '工作船舶管理' }
      },
      { path: 'thematic/:type', name: 'thematic', component: () => import('../views/ThematicView.vue'), meta: { title: '养护专题图', group: '养护专题图' } },
      { path: 'vessel-query-stats', name: 'vesselQueryStats', component: () => import('../views/VesselQueryStatsView.vue'), meta: { title: '工作船舶查询统计', group: '工作船舶管理' } },
      { path: 'biz_vessel/new', name: 'vesselCreate', component: () => import('../views/VesselFormView.vue'), meta: { title: '新建船舶档案', group: '工作船舶管理', parent: '船舶档案' } },
      { path: 'biz_vessel/:id/edit', name: 'vesselEdit', component: () => import('../views/VesselFormView.vue'), meta: { title: '编辑船舶档案', group: '工作船舶管理', parent: '船舶档案' } },
      { path: 'biz_vessel/:id', name: 'vesselDetail', component: () => import('../views/VesselDetailView.vue'), meta: { title: '船舶档案详情', group: '工作船舶管理', parent: '船舶档案' } },
      { path: 'mro-overview', name: 'mroOverview', component: () => import('../views/MroOverviewView.vue'), meta: { title: '机务总览', group: '船舶智能机务管理' } },
      {
        path: 'mro_hazard_kb',
        name: 'mroHazardKb',
        component: () => import('../views/HazardKbView.vue'),
        meta: { moduleKey: 'mro_hazard_kb', title: '安全隐患知识库', group: '船舶智能机务管理' }
      },
      {
        path: 'mro_hazard_kb/new',
        name: 'hazardKbCreate',
        component: () => import('../views/HazardKbFormView.vue'),
        meta: { title: '新增隐患条目', group: '船舶智能机务管理', parent: '安全隐患知识库' }
      },
      {
        path: 'mro_hazard_kb/:id/edit',
        name: 'hazardKbEdit',
        component: () => import('../views/HazardKbFormView.vue'),
        meta: { title: '修订隐患条目', group: '船舶智能机务管理', parent: '安全隐患知识库' }
      },
      {
        path: 'mro_hazard_kb/:id',
        name: 'hazardKbDetail',
        component: () => import('../views/HazardKbDetailView.vue'),
        meta: { title: '隐患条目详情', group: '船舶智能机务管理', parent: '安全隐患知识库' }
      },
      {
        path: 'mro_safety_ledger',
        name: 'mroSafetyLedger',
        component: () => import('../views/SafetyLedgerView.vue'),
        meta: { moduleKey: 'mro_safety_ledger', title: '船舶安全检查台账', group: '船舶智能机务管理' }
      },
      {
        path: 'mro_safety_ledger/new',
        name: 'safetyLedgerCreate',
        component: () => import('../views/SafetyLedgerFormView.vue'),
        meta: { title: '登记检查', group: '船舶智能机务管理', parent: '船舶安全检查台账' }
      },
      {
        path: 'mro_safety_ledger/:id',
        name: 'safetyLedgerDetail',
        component: () => import('../views/SafetyLedgerDetailView.vue'),
        meta: { title: '检查详情', group: '船舶智能机务管理', parent: '船舶安全检查台账' }
      },
      {
        path: 'mro_dredge_efficiency',
        name: 'mroDredgeEfficiency',
        component: () => import('../views/DredgeEfficiencyView.vue'),
        meta: { moduleKey: 'mro_dredge_efficiency', title: '挖泥船作业效率分析', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mat_material',
        name: 'matLedger',
        component: () => import('../views/MatLedgerView.vue'),
        meta: { moduleKey: 'mat_material', title: '物资器材台账', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_query',
        name: 'matQuery',
        component: () => import('../views/MatQueryView.vue'),
        meta: { title: '物资查询统计', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_purchase',
        name: 'matPurchase',
        component: () => import('../views/MatPurchaseView.vue'),
        meta: { title: '采购申请审批', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_outbound',
        name: 'matIssue',
        component: () => import('../views/MatIssueView.vue'),
        meta: { title: '发放出库', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_requisition',
        name: 'matRequire',
        component: () => import('../views/MatRequisitionView.vue'),
        meta: { title: '领用申请与审核', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_forecast',
        name: 'matForecast',
        component: () => import('../views/MatForecastView.vue'),
        meta: { title: '物资需求预测', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_anomaly',
        name: 'matAnomaly',
        component: () => import('../views/MatAnomalyView.vue'),
        meta: { title: '异常领用核查', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_lifecycle',
        name: 'matLifecycle',
        component: () => import('../views/MatLifecycleView.vue'),
        meta: { title: '生命周期与成本', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mat_writeoff',
        name: 'matWriteoff',
        component: () => import('../views/MatWriteoffView.vue'),
        meta: { title: '消耗核查', group: '养护物资管理', ownCrumb: true }
      },
      {
        path: 'mro_tech_status_eval',
        name: 'mroTechStatusEval',
        component: () => import('../views/TechStatusEvalView.vue'),
        meta: { moduleKey: 'mro_tech_status_eval', title: '船舶技术状态评估', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mro_maint_plan',
        name: 'mroMaintPlanOpt',
        component: () => import('../views/MaintPlanOptView.vue'),
        meta: { moduleKey: 'mro_maint_plan', title: '维保计划优化', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mro_spare_part_forecast',
        name: 'mroSparePartForecast',
        component: () => import('../views/SpareForecastView.vue'),
        meta: { moduleKey: 'mro_spare_part_forecast', title: '备件消耗预测', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mro_lifecycle',
        name: 'mroLifecycleLedger',
        component: () => import('../views/LifecycleLedgerView.vue'),
        meta: { moduleKey: 'mro_lifecycle', title: '船舶机务生命周期台账', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mro_energy',
        name: 'mroEnergyAnalysis',
        component: () => import('../views/EnergyAnalysisView.vue'),
        meta: { moduleKey: 'mro_energy', title: '船舶能耗分析与对标', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'mro_repair_forecast',
        name: 'mroRepairForecast',
        component: () => import('../views/RepairForecastView.vue'),
        meta: { moduleKey: 'mro_repair_forecast', title: '维修技改预测分析', group: '船舶智能机务管理', ownCrumb: true }
      },
      {
        path: 'station-manage',
        name: 'stationManage',
        component: () => import('../views/StationManageView.vue'),
        meta: { title: '监测站点管理', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'station-gap',
        name: 'stationGap',
        component: () => import('../views/StationGapWorkbenchView.vue'),
        meta: { title: '监测数据断线补录', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'station-video/:stationId',
        name: 'stationVideo',
        component: () => import('../views/StationVideoView.vue'),
        meta: { title: '录像回放', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'station-repair/:gapId',
        name: 'stationRepair',
        component: () => import('../views/StationRepairView.vue'),
        meta: { title: '修复工作区', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'station-repair-result/:batchId',
        name: 'stationRepairResult',
        component: () => import('../views/StationRepairResultView.vue'),
        meta: { title: '修复结果', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'station-quality-report',
        name: 'stationQualityReport',
        component: () => import('../views/StationQualityReportView.vue'),
        meta: { title: '质量报告', group: '监测站点管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/compile',
        name: 'channelPlanCompile',
        component: () => import('../views/PlanCompileView.vue'),
        meta: { title: '养护计划编制', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/approval',
        name: 'channelPlanApproval',
        component: () => import('../views/PlanApprovalView.vue'),
        meta: { title: '计划审批与调整', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/task',
        name: 'channelPlanTask',
        component: () => import('../views/TaskCompileView.vue'),
        meta: { title: '生产任务编制', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/shift',
        name: 'channelPlanShift',
        component: () => import('../views/ShiftScheduleView.vue'),
        meta: { title: '人员船舶排班', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/assign',
        name: 'channelPlanAssign',
        component: () => import('../views/TaskAssignView.vue'),
        meta: { title: '任务指派与执行', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/summary',
        name: 'channelPlanSummary',
        component: () => import('../views/PlanSummaryView.vue'),
        meta: { title: '计划汇总与冲突', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      {
        path: 'channel-plan/progress',
        name: 'channelPlanProgress',
        component: () => import('../views/EngineeringProgressView.vue'),
        meta: { title: '养护工程进度', group: '航道养护计划尺度管理', ownCrumb: true }
      },
      // 物资总览页已随 5.2.1.5 下线（MatOverviewView 已删除，main 侧新增的该路由不再注册），
      // /mat-overview 由下方 MAT_REDIRECTS 统一回落到物资器材台账 /mat_material。
      {
        path: 'terminal-devices',
        name: 'terminalDevices',
        component: () => import('../views/TerminalListView.vue'),
        meta: { title: '终端设备', group: '航标管理' }
      },
      {
        path: 'terminal-devices/:id',
        name: 'terminalDetail',
        component: () => import('../views/TerminalDetailView.vue'),
        meta: { title: '终端设备详情', group: '航标管理' }
      },
      {
        path: 'terminal-bindings',
        name: 'terminalBindings',
        component: () => import('../views/TerminalBindingView.vue'),
        meta: { title: '绑定配置', group: '航标管理' }
      },
      {
        path: 'terminal-monitor',
        name: 'terminalMonitor',
        component: () => import('../views/TerminalMonitorView.vue'),
        meta: { title: '运行监测', group: '航标管理' }
      },
      {
        path: 'terminal-status/:id',
        name: 'terminalStatus',
        component: () => import('../views/TerminalStatusView.vue'),
        meta: { title: '终端状态详情', group: '航标管理', parent: '运行监测' }
      },
      {
        path: 'beacon-warnings',
        name: 'beaconWarnings',
        component: () => import('../views/BeaconWarningsView.vue'),
        meta: { title: '预警处置', group: '航标管理' }
      },
      {
        path: 'beacon-event/:id',
        name: 'beaconEvent',
        component: () => import('../views/BeaconEventView.vue'),
        meta: { title: '预警事件详情', group: '航标管理', parent: '预警处置' }
      },
      {
        path: 'maintenance',
        name: 'maintenance',
        component: () => import('../views/MaintenanceView.vue'),
        meta: { title: '养护作业', group: '航标管理' }
      },
      {
        path: 'maintenance-detail/:id',
        name: 'maintenanceDetail',
        component: () => import('../views/MaintenanceDetailView.vue'),
        meta: { title: '工单详情', group: '航标管理', parent: '养护作业' }
      },
      {
        path: 'beacon-depth/:beaconId',
        name: 'beaconDepth',
        component: () => import('../views/BeaconDepthView.vue'),
        meta: { title: '周边水深', group: '航标管理', parent: '航标信息' }
      },
      {
        path: 'relocation/:id',
        name: 'relocation',
        component: () => import('../views/RelocationView.vue'),
        meta: { title: '移标建议', group: '航标管理', parent: '周边水深' }
      },
      {
        path: 'transfer/:id',
        name: 'transferRequest',
        component: () => import('../views/TransferRequestView.vue'),
        meta: { title: '转移位申请', group: '航标管理', parent: '移标建议' }
      },
      {
        path: 'replacements',
        name: 'replacements',
        component: () => import('../views/ReplacementsView.vue'),
        meta: { title: '航标更换', group: '航标管理' }
      },
      {
        path: 'replacement-detail/:id',
        name: 'replacementDetail',
        component: () => import('../views/ReplacementDetailView.vue'),
        meta: { title: '更换单详情', group: '航标管理', parent: '航标更换' }
      },
      {
        path: 'scale/base',
        name: 'scaleBase',
        component: () => import('../views/ScaleBaseLedgerView.vue'),
        meta: { title: '航道基础属性库', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'scale/survey',
        name: 'scaleSurvey',
        component: () => import('../views/ScaleSurveyView.vue'),
        meta: { title: '尺度探测成果', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'scale/alarm',
        name: 'scaleAlarm',
        component: () => import('../views/ScaleAlarmView.vue'),
        meta: { title: '尺度预警监控', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'scale/guarantee',
        name: 'scaleGuarantee',
        component: () => import('../views/ScaleGuaranteeView.vue'),
        meta: { title: '保证率统计和排名', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'scale/disposal',
        name: 'scaleDisposal',
        component: () => import('../views/ScaleDisposalView.vue'),
        meta: { title: '预警联动处置', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'scale/threshold',
        name: 'scaleThreshold',
        component: () => import('../views/ScaleThresholdView.vue'),
        meta: { title: '预警阈值配置', group: '航道养护尺度预警管理', ownCrumb: true }
      },
      {
        path: 'publish/manage',
        name: 'publishManage',
        component: () => import('../views/ScalePublishManageView.vue'),
        meta: { title: '养护尺度数据发布管理', group: '养护尺度动态发布', ownCrumb: true }
      },
      {
        path: 'publish/release',
        name: 'publishRelease',
        component: () => import('../views/ScalePublishReleaseView.vue'),
        meta: { title: '养护尺度数据发布', group: '养护尺度动态发布', ownCrumb: true }
      },
      {
        path: 'publish/digital-base',
        name: 'publishDigitalBase',
        component: () => import('../views/ScalePublishDigitalBaseView.vue'),
        meta: { title: '与数字底座对接', group: '养护尺度动态发布', ownCrumb: true }
      },
      {
        path: 'patrol/device',
        name: 'patrolDevice',
        component: () => import('../views/PatrolDeviceView.vue'),
        meta: { title: '巡查设备管理', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/plan',
        name: 'patrolPlan',
        component: () => import('../views/PatrolPlanView.vue'),
        meta: { title: '航道养护巡查计划编制台账', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/record',
        name: 'patrolRecord',
        component: () => import('../views/PatrolRecordView.vue'),
        meta: { title: '航道现场巡查记录登记台账', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/event',
        name: 'patrolEvent',
        component: () => import('../views/PatrolEventView.vue'),
        meta: { title: '巡查异常发现自动关联处置流程', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/archive',
        name: 'patrolArchive',
        component: () => import('../views/PatrolArchiveView.vue'),
        meta: { title: '航道巡查成果资料归档台账', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/report',
        name: 'patrolReport',
        component: () => import('../views/PatrolReportView.vue'),
        meta: { title: '巡查报告自动生成', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/compare',
        name: 'patrolCompare',
        component: () => import('../views/PatrolCompareView.vue'),
        meta: { title: '多期巡查对比分析', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol/library',
        name: 'patrolLibrary',
        component: () => import('../views/PatrolLibraryView.vue'),
        meta: { title: '巡查问题库建设', group: '航道养护巡查信息管理', ownCrumb: true }
      },
      {
        path: 'patrol-mobile',
        name: 'patrolMobile',
        component: () => import('../views/PatrolMobileView.vue'),
        meta: { title: '移动端 H5 巡查端', group: '航道智能巡查移动端', ownCrumb: true }
      },
      {
        path: 'report/production-plan',
        name: 'reportProductionPlan',
        component: () => import('../views/report/ProductionPlanReport.vue'),
        meta: { title: '生产计划报表', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/plan-advice',
        name: 'reportPlanAdvice',
        component: () => import('../views/report/PlanAdviceReport.vue'),
        meta: { title: '计划编制建议', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/plan-execution',
        name: 'reportPlanExecution',
        component: () => import('../views/report/PlanExecutionReport.vue'),
        meta: { title: '计划执行统计', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/beacon-status',
        name: 'reportBeaconStatus',
        component: () => import('../views/report/BeaconStatusReport.vue'),
        meta: { title: '航标运行状态', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/beacon-static',
        name: 'reportBeaconStatic',
        component: () => import('../views/report/BeaconStaticReport.vue'),
        meta: { title: '航标静态信息', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/beacon-change',
        name: 'reportBeaconChange',
        component: () => import('../views/report/BeaconChangeReport.vue'),
        meta: { title: '航标异动变更', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/equipment-usage',
        name: 'reportEquipmentUsage',
        component: () => import('../views/report/EquipmentUsageReport.vue'),
        meta: { title: '航标器材使用', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/terminal-online',
        name: 'reportTerminalOnline',
        component: () => import('../views/report/TerminalOnlineReport.vue'),
        meta: { title: '遥测终端在线状态', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/hydro-met',
        name: 'reportHydroMet',
        component: () => import('../views/report/HydroMetReport.vue'),
        meta: { title: '水文气象时序', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/vessel-performance',
        name: 'reportVesselPerformance',
        component: () => import('../views/report/VesselPerformanceReport.vue'),
        meta: { title: '船舶运营绩效', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/anomaly',
        name: 'reportAnomaly',
        component: () => import('../views/report/AnomalyReport.vue'),
        meta: { title: '异常指标解读', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'report/plan-evaluation',
        name: 'reportPlanEvaluation',
        component: () => import('../views/report/PlanEvaluationReport.vue'),
        meta: { title: '养护计划执行考评', group: '业务报表与统计分析管理', ownCrumb: true }
      },
      {
        path: 'visual/map',
        name: 'visualMap',
        component: () => import('../views/VisualMapView.vue'),
        meta: { title: '综合信息地图展示', group: '航道养护尺度动态发布', parent: '综合信息可视化展示' }
      },
      {
        path: 'visual/dynamic',
        name: 'visualDynamic',
        component: () => import('../views/VisualDynamicView.vue'),
        meta: { title: '航道动态信息综合展示', group: '航道养护尺度动态发布', parent: '综合信息可视化展示' }
      },
      {
        path: 'visual/maintenance',
        name: 'visualMaintenance',
        component: () => import('../views/VisualMaintenanceView.vue'),
        meta: { title: '航道养护信息综合展示', group: '航道养护尺度动态发布', parent: '综合信息可视化展示' }
      },
      {
        path: 'visual/spatial',
        name: 'visualSpatial',
        component: () => import('../views/VisualSpatialView.vue'),
        meta: { title: '航道地理空间信息展示', group: '航道养护尺度动态发布', parent: '综合信息可视化展示' }
      },
      ...moduleRoutes
    ]
  },
  ...MAT_REDIRECTS,
  ...RETIRED_SHIP_REDIRECTS,
  ...REMOVED_GROUP_REDIRECTS,
  { path: '/:pathMatch(.*)*', redirect: '/onemap' }
]

const router = createRouter({ history: createWebHashHistory(), routes })

router.beforeEach((to) => {
  const token = localStorage.getItem('yh_token')
  if (!token && to.path !== '/login') return { path: '/login', query: { redirect: to.fullPath } }
  if (token && to.path === '/login') return { path: '/onemap' }
  return true
})

// 懒加载路由的 chunk 在重新构建后会被替换：旧标签页点到新菜单时，
// 浏览器请求的旧 hash 资源已不存在。这里自动重载一次换到新构建，
// 短时间内重复失败则显示提示卡（index.html 的 __pageFail）。
const CHUNK_ERROR = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk/i
router.onError((err, to) => {
  const msg = String((err && err.message) || err)
  console.error('[router-error]', msg)
  if (CHUNK_ERROR.test(msg)) {
    const key = 'yh_chunk_reload'
    const last = Number(sessionStorage.getItem(key) || 0)
    if (Date.now() - last > 8000) {
      sessionStorage.setItem(key, String(Date.now()))
      location.replace(location.pathname + '?v=' + Date.now() + location.hash)
      return
    }
  }
  if (typeof window.__pageFail === 'function') {
    window.__pageFail('页面组件加载失败：' + msg + (to && to.fullPath ? '（' + to.fullPath + '）' : ''))
  }
})

export default router
