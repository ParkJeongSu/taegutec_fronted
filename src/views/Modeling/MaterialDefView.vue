<template>
  <v-container fluid class="pa-4 view-page-container">
    <v-card class="elevation-1 rounded-lg pa-4">
      <!-- 상단 헤더 및 액션 툴바 -->
      <div class="d-flex flex-wrap align-center justify-space-between mb-4">
        <div class="d-flex align-center mb-2 mb-sm-0">
          <v-icon icon="$cubeOutline" size="24" color="primary" class="mr-2" />
          <span class="text-h6 font-weight-bold text-high-emphasis">{{
            $t('views.modeling.materialDef.title')
          }}</span>
          <v-chip size="small" color="primary" variant="tonal" class="ml-3 font-weight-medium">
            {{ $t('views.modeling.materialDef.breadcrumb') }}
          </v-chip>
        </div>

        <div class="d-flex align-center gap-2">
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="$plus"
            class="font-weight-bold"
            v-on:click="onAddMaterialDef"
          >
            {{ $t('common.create') }}
          </v-btn>
          <v-btn
            color="error"
            variant="tonal"
            size="small"
            prepend-icon="$delete"
            class="font-weight-medium"
            :disabled="selectedItems.length === 0"
            :loading="isBatchDeleting"
            v-on:click="onOpenBatchDeleteDialog"
          >
            {{ $t('common.delete') }}
            <span v-if="selectedItems.length > 0" class="ml-1">({{ selectedItems.length }})</span>
          </v-btn>
          <v-btn
            color="secondary"
            variant="tonal"
            size="small"
            prepend-icon="$refresh"
            class="font-weight-medium"
            :loading="loading"
            v-on:click="handleSearch"
          >
            {{ $t('common.refresh') }}
          </v-btn>
          <v-btn
            color="secondary"
            variant="tonal"
            size="small"
            prepend-icon="$fileExport"
            class="font-weight-medium"
            v-on:click="handleExport"
          >
            {{ $t('common.export') }}
          </v-btn>
        </div>
      </div>

      <v-divider class="mb-4"></v-divider>

      <!-- 검색 필터 바 (MaterialDefSearchCondition) -->
      <div class="search-filter-bar mb-4 pa-3 rounded bg-grey-lighten-4">
        <v-row density="compact" class="align-center">
          <v-col cols="12" sm="4" md="3">
            <v-text-field
              v-model="searchParams.materialDefName"
              :label="$t('views.modeling.materialDef.materialDefName')"
              :placeholder="$t('views.modeling.materialDef.placeholderMaterialDefName')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              prepend-inner-icon="$magnify"
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3">
            <v-text-field
              v-model="searchParams.unit"
              :label="$t('views.modeling.materialDef.unit')"
              :placeholder="$t('views.modeling.materialDef.placeholderUnit')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3">
            <v-select
              v-model="searchParams.isSerialTracked"
              :items="serialTrackedFilterOptions"
              :label="$t('views.modeling.materialDef.isSerialTracked')"
              variant="outlined"
              density="compact"
              hide-details
            ></v-select>
          </v-col>
          <v-col cols="12" sm="12" md="3" class="d-flex align-center justify-end">
            <v-btn
              color="primary"
              variant="flat"
              size="small"
              class="mr-2 font-weight-medium"
              v-on:click="handleSearch"
            >
              {{ $t('common.search') }}
            </v-btn>
            <v-btn
              variant="outlined"
              size="small"
              class="font-weight-medium"
              v-on:click="handleReset"
            >
              {{ $t('common.reset') }}
            </v-btn>
          </v-col>
        </v-row>
      </div>

      <!-- 중앙 데이터 테이블 -->
      <BaseDataTable
        v-model="selectedItems"
        :headers="headers"
        :items="displayItems"
        :total-items="Number(totalItems)"
        :loading="loading"
        :show-select="true"
        item-value="id"
        density="compact"
        v-on:update:options="onUpdateOptions"
        v-on:click:row="onRowClick"
      >
        <template #[`item.materialDefName`]="{ item }">
          <span class="font-weight-bold text-primary">{{ item.materialDefName }}</span>
        </template>

        <template #[`item.description`]="{ item }">
          <span :title="item.description || ''" class="description-text-cell">
            {{ item.description || '-' }}
          </span>
        </template>

        <template #[`item.materialClassId`]="{ item }">
          <span>{{ getMaterialClassDisplay(item.materialClassId) }}</span>
        </template>

        <template #[`item.materialGroupId`]="{ item }">
          <span>{{ item.materialGroupId || '-' }}</span>
        </template>

        <template #[`item.isSerialTracked`]="{ item }">
          <v-chip
            :color="item.isSerialTracked === 'Y' ? 'primary' : 'grey'"
            size="x-small"
            variant="flat"
            class="font-weight-bold"
          >
            {{ item.isSerialTracked || 'N' }}
          </v-chip>
        </template>

        <template #[`item.eventTime`]="{ item }">
          <span class="text-caption">{{ formatDateTime(item.eventTime) }}</span>
        </template>

        <template #no-data>
          <div class="text-center py-6 text-medium-emphasis">
            <v-icon icon="$table" size="36" color="disabled" class="mb-2" />
            <div>{{ $t('views.modeling.materialDef.noData') }}</div>
          </div>
        </template>
      </BaseDataTable>
    </v-card>

    <!-- 일괄 삭제 확인 모달 -->
    <ConfirmDialog
      v-model="batchDeleteConfirmDialog"
      :message="$t('common.deleteConfirmMsg', { count: selectedItems.length })"
      v-on:confirm="onConfirmBatchDelete"
    />
  </v-container>
</template>

<script setup>
import { ref, reactive, computed, markRaw, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePanelStore } from '@/stores/panelStore'
import { useAuthStore } from '@/stores/auth'
import { useDataTable } from '@/composables/useDataTable'
import { fetchMaterialDefsApi, deleteMaterialDefsBatchApi } from '@/api/modeling/materialDefApi'
import { fetchMaterialClassDefsApi } from '@/api/modeling/materialClassDefApi'
import { formatDateTime } from '@/utils/dateUtils'
import BaseDataTable from '@/components/common/BaseDataTable.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import MaterialDefViewForm from './components/MaterialDefViewForm.vue'

const { t } = useI18n()
const panelStore = usePanelStore()
const authStore = useAuthStore()

const selectedItems = ref([])
const batchDeleteConfirmDialog = ref(false)
const isBatchDeleting = ref(false)
const materialClassNameMap = ref({})

const serialTrackedFilterOptions = ['전체', 'Y', 'N']

const searchParams = reactive({
  materialDefName: '',
  unit: '',
  isSerialTracked: '전체',
})

const headers = [
  {
    title: t('views.modeling.materialDef.materialDefName'),
    key: 'materialDefName',
    align: 'start',
    width: '170px',
    sortable: true,
  },
  {
    title: t('views.modeling.materialDef.description'),
    key: 'description',
    align: 'start',
    width: '190px',
  },
  {
    title: t('views.modeling.materialDef.materialClassId'),
    key: 'materialClassId',
    align: 'start',
    width: '150px',
  },
  {
    title: t('views.modeling.materialDef.materialGroupId'),
    key: 'materialGroupId',
    align: 'start',
    width: '140px',
  },
  {
    title: t('views.modeling.materialDef.unit'),
    key: 'unit',
    align: 'center',
    width: '100px',
  },
  {
    title: t('views.modeling.materialDef.isSerialTracked'),
    key: 'isSerialTracked',
    align: 'center',
    width: '120px',
  },
  {
    title: t('views.modeling.materialDef.eventName'),
    key: 'eventName',
    align: 'center',
    width: '130px',
  },
  {
    title: t('views.modeling.materialDef.eventUser'),
    key: 'eventUser',
    align: 'center',
    width: '120px',
  },
  {
    title: t('views.modeling.materialDef.eventTime'),
    key: 'eventTime',
    align: 'center',
    width: '170px',
  },
]

const { items, totalItems, loading, options, loadData, updateOptions } =
  useDataTable(fetchMaterialDefsApi)

async function loadMaterialClassMap() {
  try {
    const response = await fetchMaterialClassDefsApi({ page: 0, size: 1000 })
    let list = []
    if (response && Array.isArray(response.content)) {
      list = response.content
    } else if (response && response.data && Array.isArray(response.data.content)) {
      list = response.data.content
    } else if (response && Array.isArray(response.data)) {
      list = response.data
    } else if (Array.isArray(response)) {
      list = response
    }

    const map = {}
    for (let i = 0; i < list.length; i++) {
      const item = list[i]
      if (item && item.id !== null && item.id !== undefined) {
        const key = String(item.id)
        map[key] = item.materialClassDefName || key
      }
    }
    materialClassNameMap.value = map
  } catch (error) {
    console.error('Fetch material class definitions for lookup failed:', error)
  }
}

function getSanitizedParams() {
  const params = {}
  if (searchParams.materialDefName && searchParams.materialDefName.trim() !== '') {
    params.materialDefName = searchParams.materialDefName.trim()
  }
  if (searchParams.unit && searchParams.unit.trim() !== '') {
    params.unit = searchParams.unit.trim()
  }
  if (searchParams.isSerialTracked && searchParams.isSerialTracked !== '전체') {
    params.isSerialTracked = searchParams.isSerialTracked
  }
  if (options.sortBy && options.sortBy.length > 0) {
    params.sort = options.sortBy[0].key + ',' + options.sortBy[0].order
  }
  return params
}

// 18자리 TSID id, materialClassId, materialGroupId는 정밀도 손실 방지를 위해 반드시 String 유지
const displayItems = computed(function () {
  const list = items.value || []
  const result = []

  for (let i = 0; i < list.length; i++) {
    const raw = list[i]
    if (raw) {
      result.push({
        ...raw,
        id: raw.id !== null && raw.id !== undefined ? String(raw.id) : '',
        materialClassId:
          raw.materialClassId !== null && raw.materialClassId !== undefined
            ? String(raw.materialClassId)
            : null,
        materialGroupId:
          raw.materialGroupId !== null && raw.materialGroupId !== undefined
            ? String(raw.materialGroupId)
            : null,
      })
    }
  }

  return result
})

function getMaterialClassDisplay(materialClassId) {
  if (
    materialClassId === null ||
    materialClassId === undefined ||
    String(materialClassId).trim() === ''
  ) {
    return '-'
  }
  const key = String(materialClassId)
  if (materialClassNameMap.value[key]) {
    return materialClassNameMap.value[key]
  }
  return key
}

function handleSearch() {
  options.page = 0
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function handleReset() {
  searchParams.materialDefName = ''
  searchParams.unit = ''
  searchParams.isSerialTracked = '전체'
  options.page = 0
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function onUpdateOptions(newOptions) {
  updateOptions(newOptions, getSanitizedParams())
}

function onFormSuccess() {
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function onAddMaterialDef() {
  panelStore.openPanel(markRaw(MaterialDefViewForm), {
    mode: 'CREATE',
    data: null,
    title: t('views.modeling.materialDef.createTitle'),
    onSuccess: onFormSuccess,
  })
}

function onRowClick(event, row) {
  const itemData = row && row.item ? row.item : row
  panelStore.openPanel(markRaw(MaterialDefViewForm), {
    mode: 'UPDATE',
    data: itemData,
    title: t('views.modeling.materialDef.editTitle'),
    onSuccess: onFormSuccess,
  })
}

function onOpenBatchDeleteDialog() {
  if (selectedItems.value.length === 0) {
    return
  }
  batchDeleteConfirmDialog.value = true
}

function getCurrentEventUser() {
  const user = authStore.currentUser
  if (user && user.userId) {
    return String(user.userId)
  }
  if (user && user.id) {
    return String(user.id)
  }
  return 'SYSTEM'
}

async function onConfirmBatchDelete() {
  const ids = []
  for (let i = 0; i < selectedItems.value.length; i++) {
    const selected = selectedItems.value[i]
    const rawId = typeof selected === 'object' && selected !== null ? selected.id : selected
    if (rawId !== null && rawId !== undefined && String(rawId).trim() !== '') {
      ids.push(String(rawId))
    }
  }

  if (ids.length === 0) {
    return
  }

  isBatchDeleting.value = true
  try {
    await deleteMaterialDefsBatchApi(ids, getCurrentEventUser(), 'MaterialDef batch deleted')
    alert(t('common.deleteSuccess'))
    selectedItems.value = []
    loadData(getSanitizedParams())
  } catch (error) {
    console.error('Batch delete material definitions failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) ||
      t('common.deleteFail')
    alert(errorMsg)
  } finally {
    isBatchDeleting.value = false
  }
}

function handleExport() {
  const list = displayItems.value
  if (!list || list.length === 0) {
    alert(t('views.modeling.materialDef.exportAlert'))
    return
  }

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
  csvContent =
    csvContent +
    '자재정의명,설명,자재분류,자재그룹,단위,시리얼추적여부,최종이벤트,최종수정자,최종수정일시\n'

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const desc = item.description ? String(item.description).replace(/"/g, '""') : ''
    const row = [
      item.materialDefName || '',
      '"' + desc + '"',
      getMaterialClassDisplay(item.materialClassId),
      item.materialGroupId || '',
      item.unit || '',
      item.isSerialTracked || 'N',
      item.eventName || '',
      item.eventUser || '',
      formatDateTime(item.eventTime),
    ]
    csvContent = csvContent + row.join(',') + '\n'
  }

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'MaterialDefs_' + new Date().toISOString().slice(0, 10) + '.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(function () {
  loadMaterialClassMap()
  loadData(getSanitizedParams())
})
</script>

<style scoped>
.view-page-container {
  max-width: 100%;
}
.search-filter-bar {
  border: 1px solid rgba(0, 0, 0, 0.05);
}
.gap-2 {
  gap: 8px;
}
.description-text-cell {
  display: inline-block;
  max-width: 190px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
