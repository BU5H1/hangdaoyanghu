<template>
  <div class="page-wrap beacon-page">
    <div class="panel">
      <div class="chip-row">
        <div class="chip info">
          <div class="n">{{ stats.total }}</div>
          <div class="l">总数</div>
        </div>
        <div class="chip ok">
          <div class="n">{{ stats.inUse }}</div>
          <div class="l">在用</div>
        </div>
        <div class="chip mute">
          <div class="n">{{ stats.stopped }}</div>
          <div class="l">停用</div>
        </div>
        <div class="chip bad">
          <div class="n">{{ stats.abnormal }}</div>
          <div class="l">异常</div>
        </div>
      </div>
    </div>
    <div class="panel filter-panel">
      <el-form class="filter-form" :inline="true" size="default" @submit.prevent>
        <el-form-item>
          <el-input
            v-model="query.keyword"
            clearable
            placeholder="航标名称/编号"
            style="width: 170px"
            @keyup.enter="search"
          />
        </el-form-item>
        <el-form-item label="标志类型">
          <el-select
            v-model="query.beaconFilter"
            clearable
            filterable
            placeholder="全部"
            style="width: 122px"
            @change="search"
          >
            <el-option-group label="标志大类">
              <el-option v-for="o in dictOptions('beacon_class')" :key="'c-' + o.value" :label="o.label" :value="o.value" />
            </el-option-group>
            <el-option-group label="航标类型">
              <el-option v-for="o in dictOptions('beacon_type')" :key="'t-' + o.value" :label="o.label" :value="o.value" />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="管理单位">
          <el-select v-model="query.unitName" clearable filterable placeholder="全部" style="width: 168px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据来源">
          <el-select v-model="query.dataSource" clearable placeholder="全部" style="width: 126px">
            <el-option v-for="o in SOURCE_OPTIONS" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width: 92px">
            <el-option v-for="o in dictOptions('beacon_status')" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属航段">
          <el-autocomplete
            v-model="query.sectionName"
            :fetch-suggestions="fetchSections"
            clearable
            placeholder="全部"
            style="width: 180px"
            @keyup.enter="search"
            @select="search"
          />
        </el-form-item>
        <el-form-item class="filter-btns">
          <el-button type="primary" :icon="Search" @click="search">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <Teleport v-if="crumbTarget" :to="crumbTarget">
      <el-button type="primary" size="small" :icon="Plus" @click="openCreate">新增</el-button>
      <el-button size="small" :icon="Download" @click="exportCsv">导出</el-button>
      <el-button-group class="mode-group">
        <el-button size="small" :type="mode === 'table' ? 'primary' : 'default'" :icon="Grid" @click="mode = 'table'" />
        <el-button size="small" :type="mode === 'card' ? 'primary' : 'default'" :icon="Tickets" @click="mode = 'card'" />
      </el-button-group>
    </Teleport>

    <div v-if="mode === 'table'" class="ledger-body">
      <div class="panel table-panel ledger-list">
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="rows"
        row-key="id"
        stripe
        highlight-current-row
        :row-class-name="rowClassName"
        height="calc(100vh - 352px)"
        @row-click="onRowClick"
      >
        <el-table-column prop="beaconNo" label="编码" width="100" show-overflow-tooltip />
        <el-table-column prop="name" label="名称" width="108" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="name-cell">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="beaconType" label="标体类型" width="76">
          <template #default="{ row }">
            <span :title="row.markerClass">{{ row.beaconType }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sectionName" label="所属航段" width="116" show-overflow-tooltip />
        <el-table-column label="设标位置" width="110" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="loc">{{ row.mileage }}<i v-if="row.district" class="loc-sep">·</i>{{ row.district }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="maintainUnit" label="维护单位" width="78" show-overflow-tooltip />
        <el-table-column label="来源" width="74">
          <template #default="{ row }">
            <el-tooltip v-if="metaOf(row).readonly" :content="metaOf(row).syncText" placement="top">
              <span class="src nanbao">南保接入</span>
            </el-tooltip>
            <span v-else class="src self">自管</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="74" align="center">
          <template #default="{ row }">
            <span :class="['bst', statusClass(row.status)]">{{ dictLabel('beacon_status', row.status) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="186" fixed="right">
          <template #default="{ row }">
            <div class="op-cell">
            <el-button link type="primary" class="op-btn" @click.stop="openDetail(row)">查看</el-button>
            <el-tooltip v-if="!hasCoord(row)" content="缺少定位坐标，无法在地图上定位" placement="top">
              <span class="op-disabled"><el-button link type="primary" class="op-btn" disabled>定位</el-button></span>
            </el-tooltip>
            <el-button v-else link type="primary" class="op-btn" @click.stop="locate(row)">定位</el-button>
            <el-button v-if="canEdit(row)" link type="primary" class="op-btn" @click.stop="openEdit(row)">编辑</el-button>
            <el-dropdown v-if="canEdit(row)" trigger="click" class="op-more" @command="(c) => onRowCommand(c, row)">
              <el-button link type="primary" class="op-btn">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="depth">周边水深</el-dropdown-item>
                  <el-dropdown-item command="stop" :disabled="String(row.status) === '3'">停用</el-dropdown-item>
                  <el-dropdown-item command="archive" divided>归档</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-tag v-else size="small" type="info" effect="plain" class="ro-tag">只读</el-tag>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <div class="tbl-empty">
            <template v-if="loadError">
              <div class="e-title">数据加载失败</div>
              <div class="e-sub">{{ loadError }}</div>
              <el-button size="small" type="primary" plain @click="load">重试</el-button>
            </template>
            <template v-else-if="hasFilter">
              <div class="e-title">没有符合条件的航标</div>
              <div class="e-sub">试试清空筛选条件，或换一个航标名称 / 编码关键词。</div>
              <el-button size="small" plain @click="reset">清空条件</el-button>
            </template>
            <template v-else>
              <div class="e-title">暂无航标档案</div>
              <div class="e-sub">点击右上角「新增」录入第一座航标。</div>
            </template>
          </div>
        </template>
      </el-table>

      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="load"
        @current-change="load"
      />
      </div>

      <div class="ledger-side">
        <BeaconMiniMap
          ref="mapRef"
          :beacons="mapRows"
          :report-points="reportPoints"
          :selected-id="selId"
          @select="onMapSelect"
        />
        <div class="panel sum-card">
          <template v-if="selRow">
            <div class="sum-head">
              <div class="sum-name">{{ selRow.name }}<span class="sum-no">{{ selRow.beaconNo }}</span></div>
              <span :class="['bst', statusClass(selRow.status)]">{{ dictLabel('beacon_status', selRow.status) }}</span>
            </div>
            <div class="sum-grid">
              <div class="sum-f"><i>标体类型</i><b>{{ selRow.beaconType || '—' }}</b></div>
              <div class="sum-f"><i>所属航段</i><b>{{ selRow.sectionName || '—' }}</b></div>
              <div class="sum-f"><i>数据来源</i><b :class="['src', selMeta.sourceKey]">{{ selMeta.sourceLabel }}</b></div>
              <div class="sum-f"><i>最后更新</i><b>{{ selMeta.syncAt || '—' }}</b></div>
            </div>
            <div v-if="selMeta.readonly" class="sum-note">南保接入档案，本地只读 · {{ selMeta.syncText }}</div>
            <div v-else-if="!selHasCoord" class="sum-note warn">缺少定位坐标，无法在地图上定位</div>
            <div class="sum-ops">
              <el-button link type="primary" @click="openDetail(selRow)">查看详情</el-button>
              <el-tooltip v-if="!selHasCoord" content="缺少定位坐标，无法在地图上定位" placement="top">
                <span class="op-disabled"><el-button link type="primary" disabled>地图定位</el-button></span>
              </el-tooltip>
              <el-button v-else link type="primary" @click="locate(selRow)">地图定位</el-button>
            </div>
          </template>
          <div v-else class="sum-empty">
            <div class="t">未选中航标</div>
            <div class="s">在左侧台账选择一行，或点击地图上的航标点位；这里显示同一航标的编码、标名、类型、航段与来源。</div>
          </div>
        </div>
      </div>
    </div>

    <div v-else v-loading="loading" class="panel card-panel">
      <div class="card-grid">
        <div v-for="row in rows" :key="row.id" class="beacon-card" @click="openDetail(row)">
          <div class="thumb">
            <img :src="row.imageUrl || '/beacon/b1.png'" alt="" />
            <span class="cls">{{ row.markerClass }}</span>
          </div>
          <div class="meta">
            <div class="name">{{ row.name }}</div>
            <div class="line no">{{ row.beaconNo }}</div>
            <div class="line">{{ row.channelName }}</div>
            <div class="line sub">{{ row.sectionName }}</div>
            <div class="tags">
              <el-tag size="small" effect="plain">{{ row.beaconType }}</el-tag>
              <span :class="['bst', statusClass(row.status)]">{{ dictLabel('beacon_status', row.status) }}</span>
              <el-tag v-if="row.hasTelemetry === 'Y'" size="small" type="success" effect="plain">遥测</el-tag>
            </div>
            <div class="card-ops" @click.stop>
              <template v-if="canEdit(row)">
                <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="stopRow(row)">停用</el-button>
              </template>
              <el-tag v-else size="small" type="info" effect="plain">南保接入 · 只读</el-tag>
            </div>
          </div>
        </div>
      </div>
      <el-pagination
        v-model:current-page="pageNum"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[12, 24, 48, 96]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="load"
        @current-change="load"
      />
    </div>

    <el-drawer v-model="formVisible" :title="formTitle" size="720px" direction="rtl" destroy-on-close class="beacon-drawer">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="112px" label-position="left" class="beacon-form">
        <div class="form-sec"><span class="slash">//</span>标识与权属</div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="航标编码" prop="beaconNo">
              <el-input v-model="form.beaconNo" placeholder="请输入航标编码，如 QZHB0001" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航标名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入航标名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标志大类" prop="markerClass">
              <el-select v-model="form.markerClass" placeholder="请选择标志大类" style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_class')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航标分类">
              <el-select v-model="form.category" placeholder="请选择航标分类" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_category')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航标类型" prop="beaconType">
              <el-select v-model="form.beaconType" placeholder="请选择航标类型" filterable allow-create default-first-option style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_type')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标志岸别">
              <el-select v-model="form.bank" placeholder="请选择岸别" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('bank_side')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航道名称">
              <el-input v-model="form.channelName" placeholder="请输入航道名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属航段名称">
              <el-input v-model="form.sectionName" placeholder="请输入所属航段名称" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航道类型">
              <el-select v-model="form.channelType" placeholder="请选择航道类型" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('channel_type')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所在行政区划">
              <el-input v-model="form.district" placeholder="请输入所在行政区划" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="里程桩号">
              <el-input v-model="form.mileage" placeholder="如 K3+021" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="航标权属">
              <el-select v-model="form.ownership" placeholder="请选择航标权属" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_ownership')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="form-sec"><span class="slash">//</span>管理与责任</div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="管理单位" prop="unitName">
              <el-select v-model="form.unitName" placeholder="请选择管理单位" filterable allow-create default-first-option style="width: 100%">
                <el-option v-for="u in units" :key="u" :label="u" :value="u" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护单位">
              <el-input v-model="form.maintainUnit" placeholder="请输入维护单位" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否专用标">
              <el-select v-model="form.isSpecial" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('yes_no')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否昼夜标">
              <el-select v-model="form.isNight" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('yes_no')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配置遥测装置">
              <el-select v-model="form.hasTelemetry" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('yes_no')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="遥测号码">
              <el-input v-model="form.telemetryNo" placeholder="请输入航标遥测号码" clearable />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="form-sec"><span class="slash">//</span>位置信息</div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="坐标系">
              <el-select v-model="form.coordSystem" placeholder="请选择坐标系" style="width: 100%">
                <el-option v-for="c in COORD_SYSTEMS" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="经度" prop="lng">
              <el-input-number v-model="form.lng" :precision="6" :step="0.001" :controls="false" placeholder="如 110.256000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="lat">
              <el-input-number v-model="form.lat" :precision="6" :step="0.001" :controls="false" placeholder="如 20.030000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设标日期">
              <el-date-picker v-model="form.establishDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择设标日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最近改造时间">
              <el-date-picker v-model="form.rebuildDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择改造时间" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标志结构">
              <el-select v-model="form.structure" placeholder="请选择标志结构" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_structure')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" placeholder="请选择状态" clearable style="width: 100%">
                <el-option v-for="o in dictOptions('beacon_status')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="form-sec"><span class="slash">//</span>标体与灯光</div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="灯质">
              <el-select v-model="form.lightQuality" placeholder="请选择灯质" filterable allow-create default-first-option style="width: 100%">
                <el-option v-for="o in dictOptions('light_quality')" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="灯色">
              <el-select v-model="form.lightColor" placeholder="请选择灯色" filterable allow-create default-first-option clearable style="width: 100%">
                <el-option v-for="c in lightColors" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="射程(海里)">
              <el-input-number v-model="form.lightRange" :precision="1" :step="0.5" :min="0" :controls="false" placeholder="如 2.5" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="闪光周期">
              <el-input v-model="form.lightPeriod" placeholder="如 2秒" clearable style="width: 32%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="formVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="submitForm">保存</el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="detailVisible" width="1100px" top="6vh" class="beacon-detail" destroy-on-close>
      <template #header>
        <div v-if="current" class="dt-head">
          <div class="dt-head-main">
            <span class="dt-name">{{ current.name }}</span>
            <span :class="['bst', statusClass(current.status)]">{{ dictLabel('beacon_status', current.status) }}</span>
          </div>
          <div class="dt-head-meta">
            <span class="dt-m"><i>编码</i><b>{{ current.beaconNo || '—' }}</b></span>
            <span class="dt-m"><i>来源</i><b :class="['src', currentMeta.sourceKey]">{{ currentMeta.sourceLabel }}</b></span>
            <span v-if="currentMeta.readonly" class="dt-m"><i>同步</i><b>{{ currentMeta.syncAt }}</b></span>
            <span class="dt-m"><i>最后更新</i><b>{{ lastUpdateText }}</b></span>
          </div>
        </div>
      </template>

      <div v-if="current && currentMeta.readonly" class="dt-readonly">
        该航标档案由南保平台接入，本地只读，可查看与定位；修改请在南保平台办理。<span class="dt-ro-time">{{ currentMeta.syncText }}</span>
      </div>

      <div v-if="current" class="detail-body">
        <div class="detail-left">
          <div class="dt-tabs">
            <button
              v-for="t in DETAIL_TABS"
              :key="t.name"
              type="button"
              :class="['dt-tab', { active: detailTab === t.name }]"
              @click="detailTab = t.name"
            >{{ t.label }}</button>
          </div>

          <div v-if="detailTab === 'related'" class="dt-pane related-pane">
            <div class="rel-section">
              <div class="rel-title">预警记录<span class="rel-count">{{ relAlarms.length }}</span></div>
              <el-table v-if="relAlarms.length" :data="relAlarms" size="small" stripe>
                <el-table-column label="最近发生" width="150">
                  <template #default="{ row }">{{ row.lastAt }}</template>
                </el-table-column>
                <el-table-column prop="type" label="预警类型" width="104" />
                <el-table-column label="等级" width="82">
                  <template #default="{ row }">
                    <span :class="['lv', row.level]">{{ dLabel('ALARM_LEVEL', row.level) }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="状态" width="92">
                  <template #default="{ row }">{{ dLabel('ALARM_STATUS', row.status) }}</template>
                </el-table-column>
                <el-table-column prop="judgment" label="判定说明" min-width="220" show-overflow-tooltip />
              </el-table>
              <div v-else class="rel-empty">暂无预警记录</div>
            </div>

            <div class="rel-section">
              <div class="rel-title">养护作业<span class="rel-count">{{ relOrders.length }}</span></div>
              <el-table v-if="relOrders.length" :data="relOrders" size="small" stripe>
                <el-table-column prop="id" label="工单号" width="150" />
                <el-table-column prop="type" label="作业类型" width="96" />
                <el-table-column label="状态" width="88">
                  <template #default="{ row }">{{ dLabel('WORK_STATUS', row.status) }}</template>
                </el-table-column>
                <el-table-column prop="planStart" label="计划时间" width="146" />
                <el-table-column prop="unit" label="负责单位" min-width="150" show-overflow-tooltip />
              </el-table>
              <div v-else class="rel-empty">暂无养护作业</div>
            </div>

            <div class="rel-section">
              <div class="rel-title">更换记录<span class="rel-count">{{ relReplaces.length }}</span></div>
              <el-table v-if="relReplaces.length" :data="relReplaces" size="small" stripe>
                <el-table-column prop="id" label="更换单号" width="150" />
                <el-table-column label="更换类型" width="130">
                  <template #default="{ row }">{{ dLabel('REPLACE_KIND', row.kind) }}</template>
                </el-table-column>
                <el-table-column label="状态" width="88">
                  <template #default="{ row }">{{ dLabel('REPLACE_STATUS', row.status) }}</template>
                </el-table-column>
                <el-table-column prop="applyAt" label="申请时间" width="146" />
                <el-table-column prop="unit" label="执行单位" min-width="140" show-overflow-tooltip />
              </el-table>
              <div v-else class="rel-empty">暂无更换记录</div>
            </div>
          </div>

          <div v-else class="dt-pane">
            <div v-if="detailTab === 'geo'" class="geo-head">
              <span class="coord">{{ coordText }}</span>
              <el-button link type="primary" @click="copyCoord">复制坐标</el-button>
            </div>
            <section v-for="blk in paneBlocks" :key="blk.title" class="info-block">
              <div class="block-title"><span class="slash">//</span>{{ blk.title }}</div>
              <div class="field-grid">
                <div v-for="f in blk.fields" :key="f.prop" class="field">
                  <span class="label">{{ f.label }}：</span>
                  <span class="value">{{ showField(f) }}</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        <aside class="detail-right">
          <div class="block-title"><span class="slash">//</span>航标图片</div>
          <div class="pic">
            <img :src="current.imageUrl || '/beacon/b1.png'" alt="航标图片" />
          </div>
        </aside>
      </div>

      <template #footer>
        <el-button type="primary" plain @click="goBindConfig(current)">绑定配置</el-button>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="mapVisible" title="航标定位" width="880px" top="6vh" destroy-on-close>
      <div v-if="current" class="map-dialog">
        <div class="map-head">
          <span class="map-name">{{ current.name }}</span>
          <span class="map-sub">{{ current.channelName }} · {{ current.sectionName }}</span>
        </div>
        <svg class="map-canvas" viewBox="0 0 820 400" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#eaf3ff" />
              <stop offset="100%" stop-color="#d8e8fb" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="820" height="400" fill="url(#sea)" rx="6" />
          <g stroke="#c6dcf5" stroke-width="1" opacity="0.7">
            <line v-for="i in 9" :key="'v' + i" :x1="i * 82" y1="0" :x2="i * 82" y2="400" />
            <line v-for="i in 4" :key="'h' + i" x1="0" :y1="i * 80" x2="820" :y2="i * 80" />
          </g>
          <path :d="riverPath" fill="none" stroke="#7fb3ea" stroke-width="14" stroke-linecap="round" opacity="0.5" />
          <path :d="riverPath" fill="none" stroke="#2f7fe0" stroke-width="2" stroke-dasharray="6 8" />
          <text x="66" y="356" fill="#6b93c4" font-size="12">琼州海峡主航道</text>
          <text x="700" y="106" fill="#6b93c4" font-size="12">长江</text>
          <circle v-for="(p, i) in nearby" :key="'nb' + i" :cx="p.x" :cy="p.y" r="4" fill="#01b27b" opacity="0.65" />
          <circle :cx="pos.x" :cy="pos.y" r="26" fill="#006fff" opacity="0.12" />
          <circle :cx="pos.x" :cy="pos.y" r="14" fill="#006fff" opacity="0.2" />
          <circle :cx="pos.x" :cy="pos.y" r="7" fill="#006fff" stroke="#fff" stroke-width="3" />
          <text :x="pos.x + 14" :y="pos.y - 12" fill="#1845a0" font-size="13" font-weight="600">{{ current.name }}</text>
        </svg>
        <div class="coord-row">
          <span>经度：{{ current.lng }}</span>
          <span>纬度：{{ current.lat }}</span>
          <span>岸别：{{ current.bank }}</span>
          <span>遥测号码：{{ current.telemetryNo || '—' }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="mapVisible = false">关闭</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Grid, Plus, Refresh, Search, Tickets } from '@element-plus/icons-vue'
import { dicts } from '../config/modules'
import { crud } from '../api'
import { BEACONS, eventsOf, ordersOf, REPLACEMENTS, dLabel } from '../mock/beacon-ops.js'
import {
  COORD_SYSTEMS,
  SOURCE_OPTIONS,
  archiveRelationsOf,
  checkCoord,
  coordSystemOf,
  hasCoord,
  ledgerMetaOf,
  reportPointOf,
  setCoordSystem
} from '../mock/beacon-ledger.js'
import BeaconMiniMap from '../components/BeaconMiniMap.vue'

const router = useRouter()
const route = useRoute()
// 从终端设备「关联航标」跳转过来时带的航标编号，用于定位并高亮该行
const highlightNo = ref('')
const mode = ref('table')
const rows = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const units = ref([])
const query = reactive({ unitName: '', beaconFilter: '', sectionName: '', dataSource: '', status: '', keyword: '' })
const sectionOptions = ref([])
// 顶部统计条：在用/停用属启用状态（在用=非「已撤除」），异常属运行状态（失常），两者可同时出现
const stats = reactive({ total: 0, inUse: 0, stopped: 0, abnormal: 0 })

/* 角色与权限：演示环境固定 admin（养护管理员）；停用/归档按权限显隐，南保接入档案一律只读 */
const CURRENT_ROLE = 'admin'
const PERMS = { admin: ['edit', 'stop', 'archive'], ops: ['edit', 'stop'], viewer: [] }
const loadError = ref('')
const selId = ref(null)
const tableRef = ref(null)
const mapRef = ref(null)
function can(p) { return (PERMS[CURRENT_ROLE] || []).indexOf(p) >= 0 }
function metaOf(row) { return ledgerMetaOf(row) }
function canEdit(row) { return can('edit') && !metaOf(row).readonly }
function onRowClick(row) { selId.value = row.id }
function onMapSelect(id) {
  selId.value = id
  const row = rows.value.find((r) => String(r.id) === String(id))
  if (row && tableRef.value) tableRef.value.setCurrentRow(row)
}
function locate(row) {
  if (!hasCoord(row)) { ElMessage.warning('缺少定位坐标，无法在地图上定位'); return }
  selId.value = row.id
  if (tableRef.value) tableRef.value.setCurrentRow(row)
  nextTick(() => { if (mapRef.value) mapRef.value.focus(row) })
}
function onRowCommand(cmd, row) {
  if (cmd === 'depth') openDepth(row)
  else if (cmd === 'stop') stopRow(row)
  else if (cmd === 'archive') archiveRow(row)
}
async function stopRow(row) {
  if (String(row.status) === '3') { ElMessage.info('该航标已是停用状态'); return }
  try {
    await ElMessageBox.confirm('停用后「' + row.name + '」状态记为已撤除，统计计入停用；台账仍可查看与定位。确定停用吗？', '停用确认', { type: 'warning', confirmButtonText: '停用' })
  } catch (e) { return }
  try {
    await crud.update('base/beacon', { id: row.id, status: '3' })
    ElMessage.success('已停用')
    await load()
    await loadStats()
  } catch (e) { ElMessage.error('停用失败：' + (e?.message || '未知错误')) }
}
async function archiveRow(row) {
  const rel = archiveRelationsOf(row)
  const html = '归档后「' + row.name + '」将从台账中隐藏，关联数据保留备查。<br/>关联终端 ' + rel.terminals + ' 台 · 养护作业 ' + rel.orders + ' 单 · 预警记录 ' + rel.alarms + ' 条'
  try {
    await ElMessageBox.confirm(html, '归档确认', { type: 'warning', dangerouslyUseHTMLString: true, confirmButtonText: '归档' })
  } catch (e) { return }
  try {
    await crud.remove('base/beacon', row.id)
    ElMessage.success('已归档')
    if (String(selId.value) === String(row.id)) selId.value = null
    if (rows.value.length === 1 && pageNum.value > 1) pageNum.value -= 1
    await load()
    await loadStats()
  } catch (e) { ElMessage.error('归档失败：' + (e?.message || '未知错误')) }
}

const detailVisible = ref(false)
const mapVisible = ref(false)
const current = ref(null)
const detailTab = ref('basic')

const formVisible = ref(false)
const formRef = ref(null)
const saving = ref(false)
const formTitle = ref('新增航标')
const lightColors = ['红色', '绿色', '黄色', '白色', '蓝色']

function emptyForm() {
  return {
    id: null,
    beaconNo: '',
    name: '',
    markerClass: '航行标志',
    category: '视觉航标',
    beaconType: '',
    bank: '右岸',
    channelName: '',
    sectionName: '',
    channelType: '干线航道',
    district: '',
    mileage: '',
    ownership: '自管',
    unitName: '',
    maintainUnit: '',
    isSpecial: 'N',
    isNight: 'N',
    hasTelemetry: 'N',
    telemetryNo: '',
    coordSystem: 'CGCS2000 国家大地坐标系',
    lng: null,
    lat: null,
    establishDate: '',
    rebuildDate: '',
    structure: '',
    status: '0',
    lightQuality: '',
    lightColor: '',
    lightRange: null,
    lightPeriod: '',
    remark: ''
  }
}
const form = reactive(emptyForm())
async function checkBeaconNoUnique(rule, value, cb) {
  const v = (value || '').trim()
  if (!v) { cb(); return }
  try {
    const d = await crud.page('base/beacon', { pageNum: 1, pageSize: 1, beaconNo: v })
    const hit = (d.records || [])[0]
    if (hit && String(hit.id) !== String(form.id || '')) cb(new Error('该编码已被「' + hit.name + '」占用，请更换'))
    else cb()
  } catch (e) { cb() }
}
function validateCoord(rule, value, cb) {
  const msg = checkCoord(form.lng, form.lat)
  if (!msg) return cb()
  // 按提示指向的坐标轴挂错误，避免经/纬两个校验器重复报同一条
  const axis = msg.startsWith('经度') ? 'lng' : msg.startsWith('纬度') ? 'lat' : ''
  if (axis && rule.field !== axis) return cb()
  if (!axis && rule.field !== 'lng') return cb()
  cb(new Error(msg))
}
const formRules = {
  beaconNo: [
    { required: true, message: '请输入航标编码', trigger: 'blur' },
    { validator: checkBeaconNoUnique, trigger: 'blur' }
  ],
  name: [{ required: true, message: '请输入航标名称', trigger: 'blur' }],
  markerClass: [{ required: true, message: '请选择标志大类', trigger: 'change' }],
  beaconType: [{ required: true, message: '请选择航标类型', trigger: 'change' }],
  unitName: [{ required: true, message: '请选择管理单位', trigger: 'change' }],
  lng: [{ validator: validateCoord, trigger: 'blur' }],
  lat: [{ validator: validateCoord, trigger: 'blur' }]
}


const coordText = computed(() => {
  const lng = Number(current.value?.lng)
  const lat = Number(current.value?.lat)
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return '—'
  return '经度 ' + lng.toFixed(6) + ' · 纬度 ' + lat.toFixed(6)
})

async function copyCoord() {
  if (!coordText.value || coordText.value === '—') return
  try {
    await navigator.clipboard.writeText(coordText.value.replace(/[^0-9.,\-]/g, '').trim())
    ElMessage.success('坐标已复制')
  } catch (e) {
    ElMessage.warning('当前浏览器不允许复制坐标')
  }
}
const DETAIL_TABS = [
  {
    name: 'basic',
    label: '基本信息',
    blocks: [
      {
        title: '标识信息',
        fields: [
          { label: '航标编码', prop: 'beaconNo' },
          { label: '航标名称', prop: 'name' },
          { label: '标志大类', prop: 'markerClass' },
          { label: '航标类型', prop: 'beaconType' },
          { label: '航标类别', prop: 'category' },
          { label: '标志岸别', prop: 'bank' },
          { label: '里程桩号', prop: 'mileage' },
          { label: '所在行政区划', prop: 'district' }
        ]
      },
      {
        title: '权属与责任',
        fields: [
          { label: '航标权属', prop: 'ownership' },
          { label: '所在航道名称', prop: 'channelName' },
          { label: '所属航段名称', prop: 'sectionName' },
          { label: '航标管理单位', prop: 'unitName' },
          { label: '维护责任主体', prop: 'maintainUnit' },
          { label: '是否专用标', prop: 'isSpecial', dict: 'yes_no' },
          { label: '是否昼夜标', prop: 'isNight', dict: 'yes_no' }
        ]
      },
      {
        title: '建设与投运',
        fields: [
          { label: '设标日期', prop: 'establishDate' },
          { label: '最近改造时间', prop: 'rebuildDate' },
          { label: '是否配置遥测装置', prop: 'hasTelemetry', dict: 'yes_no' },
          { label: '航标遥测号码', prop: 'telemetryNo' },
          { label: '备注', prop: 'remark' }
        ]
      }
    ]
  },
  {
    name: 'geo',
    label: '位置与灯光',
    blocks: [
      {
        title: '位置信息',
        fields: [
          { label: '经度', prop: 'lng', suffix: '°' },
          { label: '纬度', prop: 'lat', suffix: '°' },
          { label: '标志岸别', prop: 'bank' },
          { label: '所在航道名称', prop: 'channelName' },
          { label: '所属航段名称', prop: 'sectionName' }
        ]
      },
      {
        title: '灯光信息',
        fields: [
          { label: '灯质', prop: 'lightQuality' },
          { label: '灯色', prop: 'lightColor' },
          { label: '射程', prop: 'lightRange', suffix: '海里' },
          { label: '闪光周期', prop: 'lightPeriod' },
          { label: '标志结构', prop: 'structure' }
        ]
      }
    ]
  },
  {
    name: 'device',
    label: '器材配置',
    blocks: [
      {
        title: '灯器配置',
        fields: [
          { label: '灯质', prop: 'lightQuality' },
          { label: '灯色', prop: 'lightColor' },
          { label: '射程', prop: 'lightRange', suffix: '海里' },
          { label: '闪光周期', prop: 'lightPeriod' },
          { label: '是否昼夜标', prop: 'isNight', dict: 'yes_no' }
        ]
      },
      {
        title: '遥测终端',
        fields: [
          { label: '是否配置遥测装置', prop: 'hasTelemetry', dict: 'yes_no' },
          { label: '航标遥测号码', prop: 'telemetryNo' },
          { label: '数据来源', prop: 'source', type: 'source' }
        ]
      },
      {
        title: '结构与施工',
        fields: [
          { label: '标志结构', prop: 'structure' },
          { label: '制作安装单位', prop: 'vendor' }
        ]
      }
    ]
  },
  { name: 'related', label: '关联记录', blocks: [] }
]

const paneBlocks = computed(() => {
  const hit = DETAIL_TABS.find((t) => t.name === detailTab.value)
  return (hit && hit.blocks) || []
})
const selRow = computed(() => rows.value.find((r) => String(r.id) === String(selId.value)) || null)
const selMeta = computed(() => (selRow.value ? ledgerMetaOf(selRow.value) : { sourceKey: 'self', sourceLabel: '自管' }))
const selHasCoord = computed(() => (selRow.value ? hasCoord(selRow.value) : false))
const mapRows = computed(() => rows.value)
const reportPoints = computed(() => rows.value.map((r) => reportPointOf(r)).filter(Boolean))
const currentMeta = computed(() => (current.value ? ledgerMetaOf(current.value) : { sourceKey: 'self', sourceLabel: '自管' }))
const hasFilter = computed(() => !!(query.keyword || query.beaconFilter || query.unitName || query.sectionName || query.dataSource || query.status))
const sourceText = computed(() => currentMeta.value.sourceLabel || '—')
const lastUpdateText = computed(() => {
  const c = current.value || {}
  if (currentMeta.value.readonly && currentMeta.value.syncAt) return currentMeta.value.syncAt
  return c.updateTime || c.createTime || '—'
})
const jzId = computed(() => {
  const no = (current.value || {}).beaconNo
  const hit = BEACONS.find((b) => b.no === no)
  return hit ? hit.id : ''
})
const relAlarms = computed(() => (jzId.value ? eventsOf(jzId.value).slice(0, 5) : []))
const relOrders = computed(() => (jzId.value ? ordersOf(jzId.value).slice(0, 5) : []))
const relReplaces = computed(() => {
  if (!jzId.value) return []
  return REPLACEMENTS.filter((r) => r.originalBeaconId === jzId.value || r.newBeaconId === jzId.value).slice(0, 5)
})

const RIVER = [
  [60, 330], [150, 282], [230, 220], [300, 190], [380, 180],
  [460, 205], [540, 215], [620, 200], [700, 160], [780, 120]
]
const riverPath = computed(() => RIVER.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' '))

function pointOnRiver(f) {
  const t = Math.min(0.97, Math.max(0.03, f)) * (RIVER.length - 1)
  const i = Math.min(RIVER.length - 2, Math.floor(t))
  const k = t - i
  return {
    x: RIVER[i][0] + (RIVER[i + 1][0] - RIVER[i][0]) * k,
    y: RIVER[i][1] + (RIVER[i + 1][1] - RIVER[i][1]) * k
  }
}

const pos = computed(() => {
  const lng = Number(current.value?.lng || 118.8)
  return pointOnRiver((lng - 116.4) / 5.5)
})

const nearby = computed(() => {
  const base = pos.value
  return [
    { x: base.x - 96, y: base.y + 34 },
    { x: base.x - 44, y: base.y - 26 },
    { x: base.x + 58, y: base.y + 22 },
    { x: base.x + 112, y: base.y - 18 }
  ]
})

function dictOptions(type) {
  if (!type) return []
  return (dicts[type] || []).map(([value, label]) => ({ value: String(value), label }))
}
/* 「标志类型」一个下拉里同时有标志大类与航标类型，靠取值是否属于大类字典决定过滤哪个字段 */
function isClassValue(v) {
  return !!v && dictOptions('beacon_class').some((o) => o.value === v)
}
function dictLabel(type, v) {
  if (v === null || v === undefined || v === '') return ''
  const hit = dictOptions(type).find((o) => o.value === String(v))
  return hit ? hit.label : v
}
function showField(f) {
  if (f.type === 'coord') return coordText.value
  if (f.type === 'source') return sourceText.value
  const v = current.value ? current.value[f.prop] : null
  if (v === null || v === undefined || v === '') return '—'
  const text = f.dict ? dictLabel(f.dict, v) : v
  return f.suffix ? text + ' ' + f.suffix : text
}

async function load() {
  loading.value = true
  try {
    const p = { pageNum: pageNum.value, pageSize: pageSize.value }
    // 「标志类型」一个下拉里既有标志大类也有航标类型：大类走 markerClass，具体类型走 beaconType
    if (isClassValue(query.beaconFilter)) p.markerClass = query.beaconFilter
    else if (query.beaconFilter) p.beaconType = query.beaconFilter
    if (query.unitName) p.unitName = query.unitName
    // 所属航段：支持输入片段模糊匹配（航段名称含关键字）
    if ((query.sectionName || '').trim()) p.sectionName_like = query.sectionName.trim()
    // 数据来源：遥测终端=已配置遥测装置（hasTelemetry=Y），人工填报=N
    if (query.dataSource === 'telemetry') p.hasTelemetry = 'Y'
    else if (query.dataSource === 'manual') p.hasTelemetry = 'N'
    if (query.status) p.status = query.status
    // 关键词同时匹配航标名称与航标编号（后端按 orLikeCols 走 OR LIKE）
    const kw = (query.keyword || '').trim()
    if (kw) {
      p.orLikeCols = 'name,beaconNo'
      p.orLikeVal = kw
    }
    // 数据来源（自管 / 南保接入）由终端档案推导，biz_beacon 无该列：先取全量前端筛选，再按页切分
    let records = []
    let count = 0
    if (query.dataSource) {
      const d = await crud.page('base/beacon', { ...p, pageNum: 1, pageSize: 500 })
      const all = (d.records || []).filter((r) => ledgerMetaOf(r).sourceKey === query.dataSource)
      count = all.length
      const start = (pageNum.value - 1) * pageSize.value
      records = all.slice(start, start + pageSize.value)
    } else {
      const d = await crud.page('base/beacon', p)
      records = d.records || []
      count = Number(d.total || 0)
    }
    rows.value = records
    total.value = count
    loadError.value = ''
    if (selId.value && !records.some((r) => String(r.id) === String(selId.value))) selId.value = null
  } catch (e) {
    rows.value = []
    total.value = 0
    loadError.value = (e && e.response && e.response.data && e.response.data.msg) || (e && e.message) || '台账接口不可用'
  } finally {
    loading.value = false
  }
}

function search() {
  pageNum.value = 1
  load()
}

const STATUS_CLASS = { '0': 'ok', '1': 'bad', '2': 'warn', '3': 'off' }
function statusClass(v) {
  return STATUS_CLASS[String(v === null || v === undefined ? '' : v)] || 'ok'
}

async function loadStats() {
  try {
    const d = await crud.page('base/beacon', { pageNum: 1, pageSize: 500 })
    const list = d.records || []
    let stopped = 0
    let abnormal = 0
    list.forEach((r) => {
      const s = String(r.status)
      if (s === '3') stopped += 1
      if (s === '1') abnormal += 1
    })
    stats.total = Number(d.total || list.length)
    stats.stopped = stopped
    stats.abnormal = abnormal
    stats.inUse = Math.max(0, stats.total - stopped)
    const secs = Array.from(new Set(list.map((r) => r.sectionName).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'zh'))
    sectionOptions.value = secs
  } catch (e) {
    stats.total = 0
    stats.inUse = 0
    stats.stopped = 0
    stats.abnormal = 0
  }
}

function fetchSections(q, cb) {
  const k = (q || '').trim()
  const list = k ? sectionOptions.value.filter((s) => s.includes(k)) : sectionOptions.value
  cb(list.slice(0, 20).map((s) => ({ value: s })))
}

function reset() {
  query.unitName = ''
  query.beaconFilter = ''
  query.sectionName = ''
  query.dataSource = ''
  query.status = ''
  query.keyword = ''
  search()
}

function openDetail(row) {
  selId.value = row.id
  current.value = row
  detailTab.value = 'basic'
  detailVisible.value = true
}

/* 周边水深工作区：按航标编码映射到演示数据里的 JZ-xxx */
function openDepth(row) {
  const hit = BEACONS.find((b) => b.no === row.beaconNo)
  if (!hit) {
    ElMessage.warning('该航标暂无测深批次（演示数据覆盖 JZ-001 / JZ-008 / JZ-013）')
    return
  }
  router.push(`/beacon-depth/${hit.id}`)
}
function openMap(row) {
  current.value = row
  mapVisible.value = true
}


function openCreate() {
  Object.assign(form, emptyForm())
  form.markerClass = isClassValue(query.beaconFilter) ? query.beaconFilter : '航行标志'
  formTitle.value = '新增航标'
  formVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

function openEdit(row) {
  Object.assign(form, emptyForm())
  Object.keys(emptyForm()).forEach((k) => {
    if (row[k] !== undefined) form[k] = row[k]
  })
  form.id = row.id
  form.coordSystem = coordSystemOf(row.beaconNo) || COORD_SYSTEMS[0]
  formTitle.value = '编辑航标'
  formVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

async function submitForm() {
  if (saving.value) return
  const ok = await formRef.value.validate().catch(() => false)
  if (!ok) return
  saving.value = true
  try {
    const body = { ...form }
    delete body.coordSystem
    if (form.beaconNo) setCoordSystem(form.beaconNo, form.coordSystem)
    const nullable = ['beaconNo', 'channelName', 'sectionName', 'district', 'mileage', 'maintainUnit',
      'telemetryNo', 'lightQuality', 'lightColor', 'lightPeriod', 'remark', 'establishDate', 'rebuildDate']
    nullable.forEach((k) => { if (body[k] === '') body[k] = null })
    if (body.id) {
      await crud.update('base/beacon', body)
      ElMessage.success('修改成功')
    } else {
      delete body.id
      await crud.create('base/beacon', body)
      ElMessage.success('新增成功')
    }
    formVisible.value = false
    pageNum.value = 1
    await load()
    await loadStats()
  } catch (e) {
    ElMessage.error('保存失败：' + (e?.response?.data?.msg || e?.message || '未知错误'))
  } finally {
    saving.value = false
  }
}

async function removeRow(row) {
  try {
    await ElMessageBox.confirm('确定删除航标「' + row.name + '」吗？删除后不可恢复。', '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }
  try {
    await crud.remove('base/beacon', row.id)
    ElMessage.success('已删除')
    if (rows.value.length === 1 && pageNum.value > 1) pageNum.value -= 1
    await load()
    await loadStats()
  } catch (e) {
    ElMessage.error('删除失败：' + (e?.message || '未知错误'))
  }
}

function exportCsv() {
  if (!rows.value.length) return ElMessage.warning('当前没有可导出的数据')
  const head = ['航标名称', '航道名称', '所属航段名称', '岸别', '航标类型', '航标类别', '里程桩号', '管理单位']
  const body = rows.value.map((r) => [r.name, r.channelName, r.sectionName, r.bank, r.beaconType, r.category, r.mileage, r.unitName])
  const csv = [head, ...body].map((line) => line.map((c) => '"' + (c === null || c === undefined ? '' : String(c)) + '"').join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '航标信息_' + (query.beaconFilter || '全部') + '.csv'
  a.click()
  URL.revokeObjectURL(a.href)
  ElMessage.success('导出成功')
}

async function loadUnits() {
  try {
    const list = await crud.list('base/channel')
    const set = []
    ;(list || []).forEach((c) => {
      if (c.unitName && set.indexOf(c.unitName) < 0) set.push(c.unitName)
    })
    units.value = set
  } catch (e) {
    units.value = []
  }
}

const crumbTarget = ref(null)

// 深链定位：?kw=航标编号 → 回填关键词检索并高亮对应行
function applyRouteFocus() {
  const kw = String((route.query && route.query.kw) || '').trim()
  if (!kw) return false
  query.keyword = kw
  highlightNo.value = kw
  pageNum.value = 1
  return true
}

function rowClassName({ row }) {
  return row && highlightNo.value && row.beaconNo === highlightNo.value ? 'row-hit' : ''
}

watch(
  () => route.query.kw,
  (kw) => {
    if (kw && String(kw).trim() && applyRouteFocus()) load().then(openDetailByQuery)
  }
)

watch(
  () => route.query.openDetail,
  (v) => {
    if (String(v || '') === '1') openDetailByQuery()
  }
)

// 深链直接打开详情：?kw=编码&openDetail=1（绑定配置页点击航标编码/从绑定入口跳转）
function openDetailByQuery() {
  if (String(route.query.openDetail || '') !== '1' || !highlightNo.value) return
  const hit = rows.value.find((r) => r.beaconNo === highlightNo.value)
  if (hit) openDetail(hit)
}

function goBindConfig(row) {
  if (!row) return
  detailVisible.value = false
  router.push({ path: '/terminal-bindings', query: { beaconId: row.id, beaconNo: row.beaconNo } })
}

onMounted(() => {
  applyRouteFocus()
  load().then(openDetailByQuery)
  loadStats()
  loadUnits()
  // #crumb-actions 由 AppLayout 渲染，首屏挂载时父级 DOM 尚未插入 document，
  // Teleport 直接按选择器找不到目标，因此等一帧后再拿到真实元素挂载。
  nextTick(() => { crumbTarget.value = document.getElementById('crumb-actions') })
})
</script>

<style scoped>
:deep(.el-table .row-hit > td.el-table__cell) { background: #e8f1ff !important; animation: rowHitFlash 1.8s ease-out; }
:deep(.el-table .row-hit > td.el-table__cell:first-child) { box-shadow: inset 3px 0 0 #2f6fed; }
@keyframes rowHitFlash {
  0% { background: #cfe0ff; }
  100% { background: #e8f1ff; }
}
.op-btn { padding: 0; margin-left: 8px; }
.op-cell { display: flex; align-items: center; white-space: nowrap; }
.op-cell .el-button { margin-left: 6px; }
.op-cell .el-button:first-child { margin-left: 0; }
.op-btn + .op-btn { margin-left: 10px; }
.loc {
  color: #4a5a6e;
}
.loc-sep {
  margin: 0 4px;
  color: #b8c4d6;
  font-style: normal;
}
.src {
  font-size: 12.5px;
}
.src.auto { color: #1845a0; }
.src.manual { color: #7b8aa0; }
.table-panel :deep(.el-scrollbar__bar.is-horizontal) {
  display: block !important;
  height: 8px;
  opacity: .6;
}
.table-panel :deep(.el-scrollbar__bar.is-horizontal .el-scrollbar__thumb) {
  background: #b9c6d8;
  opacity: 1;
}
.table-panel :deep(.el-scrollbar__bar.is-horizontal:hover) {
  opacity: .9;
}
.table-panel :deep(.el-table__body tr.current-row > td.el-table__cell) {
  background: #eef4ff;
}
.table-panel :deep(.el-table__body tr.current-row > td.el-table__cell:first-child) {
  box-shadow: inset 3px 0 0 #1a6fe8;
}
.bst {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
}
.bst::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.bst.ok { color: #12a150; }
.bst.bad { color: #e04c4c; }
.bst.warn { color: #d99400; }
.bst.off { color: #8a99ad; }
.line.no {
  color: #7b8aa0;
  font-size: 12px;
  letter-spacing: .4px;
}
.filter-panel {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  flex-wrap: nowrap;
}
.filter-form {
  flex: 0 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}
.filter-panel :deep(.el-form-item__label) {
  padding-right: 4px;
  font-size: 13px;
}
.filter-panel :deep(.el-form-item) {
  margin-bottom: 0;
  margin-right: 6px;
  flex: 0 0 auto;
}
.filter-btns {
  margin-left: 10px;
}
.filter-btns :deep(.el-form-item__content) {
  flex-wrap: nowrap;
  white-space: nowrap;
  padding-left: 4px;
}
.filter-btns :deep(.el-button) {
  width: 84px;
  padding: 8px 0;
  margin-left: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.filter-btns :deep(.el-button:first-child) {
  margin-left: 0;
}
.filter-form :deep(.el-button) {
  padding: 8px 14px;
  font-weight: 400;
}
.mode-group :deep(.el-button) {
  padding: 8px 10px;
}
.name-cell {
  color: #1f2d3d;
}
.bank {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.bank .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.bank.left {
  color: #01b27b;
}
.bank.right {
  color: #f56c6c;
}
.card-panel {
  padding: 18px 20px 8px;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 14px;
}
.beacon-card {
  border: 1px solid #e6eef9;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
}
.beacon-card:hover {
  box-shadow: 0 8px 20px rgba(0, 74, 173, 0.12);
  transform: translateY(-2px);
}
.beacon-card .thumb {
  position: relative;
  height: 148px;
  background: #f0f6ff;
}
.beacon-card .thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.beacon-card .cls {
  position: absolute;
  left: 10px;
  top: 10px;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(0, 47, 108, 0.72);
  color: #fff;
  font-size: 12px;
}
.beacon-card .meta {
  padding: 10px 12px 12px;
}
.beacon-card .name {
  font-size: 15px;
  font-weight: 600;
  color: #1f2d3d;
  margin-bottom: 5px;
}
.beacon-card .line {
  color: #5a6b85;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.beacon-card .line.sub {
  color: #8a9ab3;
  font-size: 12px;
}
.beacon-card .tags {
  margin-top: 8px;
  display: flex;
  gap: 6px;
}
.beacon-card .card-ops {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px dashed #e6eef9;
}
.beacon-form .form-sec {
  display: flex;
  align-items: center;
  height: 34px;
  margin: 2px 0 12px;
  padding: 0 12px;
  background: #f2f7ff;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  color: #1845a0;
}
.beacon-form .form-sec .slash {
  color: #006fff;
  margin-right: 6px;
  letter-spacing: -2px;
}
.beacon-form :deep(.el-form-item) {
  margin-bottom: 12px;
}
.beacon-form-dialog :deep(.el-dialog__body) {
  padding-top: 10px;
  max-height: 72vh;
  overflow-y: auto;
}

.detail-body {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}
.detail-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.info-block {
  border: 1px solid #e6eef9;
  border-radius: 6px;
  background: #fbfdff;
}
.block-title {
  display: flex;
  align-items: center;
  height: 38px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 600;
  color: #1845a0;
  border-bottom: 1px solid #e6eef9;
}
.block-title .slash {
  color: #006fff;
  margin-right: 6px;
  letter-spacing: -2px;
}
.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  padding: 14px;
}
.field {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 13px;
}
.field .label {
  color: #5a6b85;
  flex: 0 0 auto;
  white-space: nowrap;
}
.field .req {
  color: #f56c6c;
  font-style: normal;
  margin-right: 2px;
}
.field .value {
  color: #1f2d3d;
  word-break: break-all;
}
.detail-right {
  flex: 0 0 320px;
  border: 1px solid #e6eef9;
  border-radius: 6px;
  background: #fbfdff;
  overflow: hidden;
  align-self: flex-start;
}
.detail-right .pic {
  padding: 12px 14px 14px;
}
.detail-right .pic img {
  width: 100%;
  height: 250px;
  object-fit: cover;
  border-radius: 4px;
  display: block;
}
.dt-head {
  padding-right: 20px;
}
.dt-head-main {
  display: flex;
  align-items: center;
  gap: 10px;
}
.dt-name {
  font-size: 18px;
  font-weight: 600;
  color: #1f2d3d;
}
.dt-head-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  margin-top: 8px;
  font-size: 12px;
  color: #5a6b85;
}
.dt-m {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dt-m i {
  font-style: normal;
  color: #8a9bb4;
}
.dt-m b {
  font-weight: 600;
  color: #1f2d3d;
}
.dt-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid #e6eef9;
}
.dt-tab {
  appearance: none;
  border: 0;
  background: transparent;
  padding: 8px 14px;
  font-size: 13px;
  color: #5a6b85;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}
.dt-tab:hover {
  color: #006fff;
}
.dt-tab.active {
  color: #006fff;
  font-weight: 600;
  border-bottom-color: #006fff;
}
.dt-pane {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 330px;
}
.geo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid #e6eef9;
  border-radius: 6px;
  background: #f7fbff;
  font-size: 13px;
  color: #1f2d3d;
}
.geo-head .coord {
  font-variant-numeric: tabular-nums;
}
.related-pane {
  gap: 16px;
}
.rel-section {
  border: 1px solid #e6eef9;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}
.rel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 600;
  color: #1845a0;
  background: #fbfdff;
  border-bottom: 1px solid #e6eef9;
}
.rel-count {
  display: inline-flex;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: #e8f1ff;
  color: #006fff;
  font-size: 11px;
  font-weight: 600;
}
.rel-empty {
  padding: 18px;
  text-align: center;
  color: #8a9bb4;
  font-size: 12px;
}
.lv {
  font-size: 12px;
  font-weight: 600;
}
.lv.urgent,
.lv.high {
  color: #e5342b;
}
.lv.mid {
  color: #f59e0b;
}
.lv.low {
  color: #4b7bd6;
}
.map-dialog .map-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 10px;
}
.map-name {
  font-size: 18px;
  font-weight: 600;
  color: #1845a0;
}
.map-sub {
  color: #7b8ca6;
  font-size: 13px;
}
.map-canvas {
  width: 100%;
  height: 400px;
  display: block;
  border-radius: 6px;
  border: 1px solid #e2edfb;
}
.coord-row {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 12px;
  color: #3d516e;
  font-size: 13px;
}
.rec-head {
  margin-bottom: 10px;
  color: #1845a0;
  font-weight: 600;
}
.rec-head .map-sub {
  margin-left: 12px;
  font-weight: 400;
}
.rec-empty {
  padding: 18px 0 6px;
  text-align: center;
  color: #9aa8bd;
  font-size: 13px;
}

/* 台账 + 地图联动：左侧分页台账，右侧上半区小地图、下半区选中航标摘要 */
.ledger-body {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  min-height: 0;
}
.ledger-list { flex: 1 1 auto; min-width: 0; }
.ledger-side {
  flex: 0 0 340px;
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.sum-card { padding: 12px 14px; min-height: 160px; }
.sum-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sum-name {
  display: flex; align-items: baseline; gap: 8px; min-width: 0;
  font-size: 15px; font-weight: 600; color: #1845a0;
}
.sum-no {
  font-size: 12px; color: #7b8ca6;
  font-family: ui-monospace, Menlo, Consolas, monospace;
}
.sum-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px; margin-top: 12px;
}
.sum-f { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.sum-f i { font-style: normal; font-size: 12px; color: #8a99ad; }
.sum-f b {
  font-weight: 500; font-size: 13px; color: #2c3e50;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.sum-note {
  margin-top: 10px; padding: 6px 9px; border-radius: 4px;
  background: #f2f7ff; border: 1px solid #dbe8fb;
  color: #3f5a86; font-size: 12px; line-height: 1.5;
}
.sum-note.warn { background: #fff7e8; border-color: #ffe0b0; color: #8a5a00; }
.sum-ops { margin-top: 10px; display: flex; align-items: center; gap: 10px; }
.sum-empty { padding: 12px 2px 4px; }
.sum-empty .t { font-size: 14px; font-weight: 600; color: #42566f; margin-bottom: 6px; }
.sum-empty .s { font-size: 12.5px; color: #8a99ad; line-height: 1.7; }
.op-disabled { display: inline-block; cursor: not-allowed; }
.op-more { margin-left: 6px; }
.ro-tag { margin-left: 10px; }
.tbl-empty { padding: 34px 12px 26px; text-align: center; }
.tbl-empty .e-title { font-size: 14px; font-weight: 600; color: #42566f; margin-bottom: 6px; }
.tbl-empty .e-sub { font-size: 12.5px; color: #8a99ad; line-height: 1.7; margin-bottom: 12px; }
.src.self { color: #1845a0; }
.src.nanbao { color: #8a5a00; }
.dt-readonly {
  margin: 0 0 12px; padding: 8px 12px; border-radius: 5px;
  background: #fff7e8; border: 1px solid #ffe0b0;
  color: #8a5a00; font-size: 12.5px; line-height: 1.6;
}
.dt-ro-time { margin-left: 8px; color: #a97b1f; }
.drawer-footer { display: flex; justify-content: flex-end; gap: 8px; }
.beacon-drawer :deep(.el-drawer__body) { padding: 18px 20px 8px; overflow-y: auto; }
</style>
