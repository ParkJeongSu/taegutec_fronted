<template>
  <v-container fluid class="pa-4 view-page-container">
    <v-card class="elevation-1 rounded-lg pa-4">
      <!-- 상단 헤더 및 액션 툴바 -->
      <div class="d-flex flex-wrap align-center justify-space-between mb-4">
        <div class="d-flex align-center mb-2 mb-sm-0">
          <v-icon icon="$tagOutline" size="24" color="primary" class="mr-2" />
          <span class="text-h6 font-weight-bold text-high-emphasis">{{
            $t('views.modeling.materialClassDef.title')
          }}</span>
          <v-chip size="small" color="primary" variant="tonal" class="ml-3 font-weight-medium">
            {{ $t('views.modeling.materialClassDef.breadcrumb') }}
          </v-chip>
        </div>

        <div class="d-flex align-center gap-2">
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="$plus"
            class="font-weight-bold"
            v-on:click="onAddMaterialClassDef"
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

      <!-- 검색 필터 바 (MaterialClassDefSearchCondition) -->
      <div class="search-filter-bar mb-4 pa-3 rounded bg-grey-lighten-4">
        <v-row density="compact" class="align-center">
          <v-col cols="12" sm="4" md="3">
            <v-text-field
              v-model="searchParams.materialClassDefName"
              :label="$t('views.modeling.materialClassDef.materialClassDefName')"
              :placeholder="$t('views.modeling.materialClassDef.placeholderMaterialClassDefName')"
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
              v-model="searchParams.materialClassType"
              :label="$t('views.modeling.materialClassDef.materialClassType')"
              :placeholder="$t('views.modeling.materialClassDef.placeholderMaterialClassType')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="4" md="3">
            <v-text-field
              v-model="searchParams.classLevel"
              :label="$t('views.modeling.materialClassDef.classLevel')"
              :placeholder="$t('views.modeling.materialClassDef.placeholderClassLevel')"
              type="number"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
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
        <template #[`item.materialClassDefName`]="{ item }">
          <span class="font-weight-bold text-primary">{{ item.materialClassDefName }}</span>
        </template>

        <template #[`item.parentClassId`]="{ item }">
          <span>{{ getParentClassDisplay(item.parentClassId) }}</span>
        </template>

        <template #[`item.classLevel`]="{ item }">
          <span>{{ item.classLevel != null ? item.classLevel : '-' }}</span>
        </template>

        <template #[`item.description`]="{ item }">
          <span :title="item.description || ''" class="description-text-cell">
            {{ item.description || '-' }}
          </span>
        </template>

        <template #[`item.eventTime`]="{ item }">
          <span class="text-caption">{{ formatDateTime(item.eventTime) }}</span>
        </template>

        <template #no-data>
          <div class="text-center py-6 text-medium-emphasis">
            <v-icon icon="$table" size="36" color="disabled" class="mb-2" />
            <div>{{ $t('views.modeling.materialClassDef.noData') }}</div>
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
import {
  fetchMaterialClassDefsApi,
  deleteMaterialClassDefsBatchApi,
} from '@/api/modeling/materialClassDefApi'
import { formatDateTime } from '@/utils/dateUtils'
import BaseDataTable from '@/components/common/BaseDataTable.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import MaterialClassDefViewForm from './components/MaterialClassDefViewForm.vue'

const { t } = useI18n()
const panelStore = usePanelStore()
const authStore = useAuthStore()

const selectedItems = ref([])
const batchDeleteConfirmDialog = ref(false)
const isBatchDeleting = ref(false)

const searchParams = reactive({
  materialClassDefName: '',
  materialClassType: '',
  classLevel: '',
})

const headers = [
  {
    title: t('views.modeling.materialClassDef.materialClassDefName'),
    key: 'materialClassDefName',
    align: 'start',
    width: '180px',
    sortable: true,
  },
  {
    title: t('views.modeling.materialClassDef.materialClassType'),
    key: 'materialClassType',
    align: 'center',
    width: '140px',
    sortable: true,
  },
  {
    title: t('views.modeling.materialClassDef.parentClassId'),
    key: 'parentClassId',
    align: 'start',
    width: '170px',
  },
  {
    title: t('views.modeling.materialClassDef.classLevel'),
    key: 'classLevel',
    align: 'center',
    width: '100px',
  },
  {
    title: t('views.modeling.materialClassDef.description'),
    key: 'description',
    align: 'start',
    width: '200px',
  },
  {
    title: t('views.modeling.materialClassDef.eventName'),
    key: 'eventName',
    align: 'center',
    width: '140px',
  },
  {
    title: t('views.modeling.materialClassDef.eventUser'),
    key: 'eventUser',
    align: 'center',
    width: '120px',
  },
  {
    title: t('views.modeling.materialClassDef.eventTime'),
    key: 'eventTime',
    align: 'center',
    width: '170px',
  },
]

const { items, totalItems, loading, options, loadData, updateOptions } = useDataTable(
  fetchMaterialClassDefsApi,
)

function getSanitizedParams() {
  const params = {}
  if (searchParams.materialClassDefName && searchParams.materialClassDefName.trim() !== '') {
    params.materialClassDefName = searchParams.materialClassDefName.trim()
  }
  if (searchParams.materialClassType && searchParams.materialClassType.trim() !== '') {
    params.materialClassType = searchParams.materialClassType.trim()
  }
  if (
    searchParams.classLevel !== null &&
    searchParams.classLevel !== undefined &&
    String(searchParams.classLevel).trim() !== ''
  ) {
    const levelNum = Number(searchParams.classLevel)
    if (!isNaN(levelNum)) {
      params.classLevel = Math.trunc(levelNum)
    }
  }
  if (options.sortBy && options.sortBy.length > 0) {
    params.sort = options.sortBy[0].key + ',' + options.sortBy[0].order
  }
  return params
}

// 18자리 TSID id 및 parentClassId는 정밀도 손실 방지를 위해 반드시 String 유지
const displayItems = computed(function () {
  const list = items.value || []
  const result = []

  for (let i = 0; i < list.length; i++) {
    const raw = list[i]
    if (raw) {
      result.push({
        ...raw,
        id: raw.id !== null && raw.id !== undefined ? String(raw.id) : '',
        parentClassId:
          raw.parentClassId !== null && raw.parentClassId !== undefined
            ? String(raw.parentClassId)
            : null,
      })
    }
  }

  return result
})

const parentClassNameMap = computed(function () {
  const map = {}
  const list = displayItems.value
  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    if (item && item.id) {
      map[String(item.id)] = item.materialClassDefName || String(item.id)
    }
  }
  return map
})

function getParentClassDisplay(parentClassId) {
  if (
    parentClassId === null ||
    parentClassId === undefined ||
    String(parentClassId).trim() === ''
  ) {
    return '-'
  }
  const key = String(parentClassId)
  if (parentClassNameMap.value[key]) {
    return parentClassNameMap.value[key]
  }
  return key
}

function handleSearch() {
  options.page = 0
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function handleReset() {
  searchParams.materialClassDefName = ''
  searchParams.materialClassType = ''
  searchParams.classLevel = ''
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

function onAddMaterialClassDef() {
  panelStore.openPanel(markRaw(MaterialClassDefViewForm), {
    mode: 'CREATE',
    data: null,
    title: t('views.modeling.materialClassDef.createTitle'),
    onSuccess: onFormSuccess,
  })
}

function onRowClick(event, row) {
  const itemData = row && row.item ? row.item : row
  panelStore.openPanel(markRaw(MaterialClassDefViewForm), {
    mode: 'UPDATE',
    data: itemData,
    title: t('views.modeling.materialClassDef.editTitle'),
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
    await deleteMaterialClassDefsBatchApi(
      ids,
      getCurrentEventUser(),
      'MaterialClassDef batch deleted',
    )
    alert(t('common.deleteSuccess'))
    selectedItems.value = []
    loadData(getSanitizedParams())
  } catch (error) {
    console.error('Batch delete material class definitions failed:', error)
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
    alert(t('views.modeling.materialClassDef.exportAlert'))
    return
  }

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
  csvContent =
    csvContent +
    '자재분류정의명,자재분류타입,상위분류,분류레벨,설명,최종이벤트,최종수정자,최종수정일시\n'

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const desc = item.description ? String(item.description).replace(/"/g, '""') : ''
    const row = [
      item.materialClassDefName || '',
      item.materialClassType || '',
      getParentClassDisplay(item.parentClassId),
      item.classLevel != null ? item.classLevel : '',
      '"' + desc + '"',
      item.eventName || '',
      item.eventUser || '',
      formatDateTime(item.eventTime),
    ]
    csvContent = csvContent + row.join(',') + '\n'
  }

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute(
    'download',
    'MaterialClassDefs_' + new Date().toISOString().slice(0, 10) + '.csv',
  )
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(function () {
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
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
