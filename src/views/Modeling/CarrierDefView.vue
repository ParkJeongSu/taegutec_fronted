<template>
  <v-container fluid class="pa-4 view-page-container">
    <v-card class="elevation-1 rounded-lg pa-4">
      <!-- 상단 헤더 및 액션 툴바 -->
      <div class="d-flex flex-wrap align-center justify-space-between mb-4">
        <div class="d-flex align-center mb-2 mb-sm-0">
          <v-icon icon="$pallet" size="24" color="primary" class="mr-2" />
          <span class="text-h6 font-weight-bold text-high-emphasis">{{
            $t('views.modeling.carrierDef.title')
          }}</span>
          <v-chip size="small" color="primary" variant="tonal" class="ml-3 font-weight-medium">
            {{ $t('views.modeling.carrierDef.breadcrumb') }}
          </v-chip>
        </div>

        <div class="d-flex align-center gap-2">
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="$plus"
            class="font-weight-bold"
            v-on:click="onAddCarrierDef"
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

      <!-- 검색 필터 바 (CarrierDefSearchCondition) -->
      <div class="search-filter-bar mb-4 pa-3 rounded bg-grey-lighten-4">
        <v-row density="compact" class="align-center">
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="searchParams.carrierDefName"
              :label="$t('views.modeling.carrierDef.carrierDefName')"
              :placeholder="$t('views.modeling.carrierDef.placeholderCarrierDefName')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              prepend-inner-icon="$magnify"
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="searchParams.carrierType"
              :label="$t('views.modeling.carrierDef.carrierType')"
              :placeholder="$t('views.modeling.carrierDef.placeholderCarrierType')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="searchParams.carrierDetailType"
              :label="$t('views.modeling.carrierDef.carrierDetailType')"
              :placeholder="$t('views.modeling.carrierDef.placeholderCarrierDetailType')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="searchParams.factoryName"
              :label="$t('table.factoryName')"
              :placeholder="$t('views.modeling.carrierDef.placeholderFactoryName')"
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
        <template #[`item.carrierDefName`]="{ item }">
          <span class="font-weight-bold text-primary">{{ item.carrierDefName }}</span>
        </template>

        <template #[`item.defaultCapacity`]="{ item }">
          <span>{{ formatNumber(item.defaultCapacity) }}</span>
        </template>

        <template #[`item.useCountLimit`]="{ item }">
          <span>{{ formatNumber(item.useCountLimit) }}</span>
        </template>

        <template #[`item.useDurationLimit`]="{ item }">
          <span>{{ formatNumber(item.useDurationLimit) }}</span>
        </template>

        <template #[`item.countLimitPerClean`]="{ item }">
          <span>{{ formatNumber(item.countLimitPerClean) }}</span>
        </template>

        <template #[`item.durationLimitPerClean`]="{ item }">
          <span>{{ formatNumber(item.durationLimitPerClean) }}</span>
        </template>

        <template #[`item.cleanCountLimit`]="{ item }">
          <span>{{ formatNumber(item.cleanCountLimit) }}</span>
        </template>

        <template #[`item.dataState`]="{ item }">
          <v-chip
            :color="getDataStateColor(item.dataState)"
            size="x-small"
            variant="flat"
            class="font-weight-bold"
          >
            {{ item.dataState || '-' }}
          </v-chip>
        </template>

        <template #[`item.description`]="{ item }">
          <span :title="item.description || ''" class="description-text-cell">
            {{ item.description || '-' }}
          </span>
        </template>

        <template #no-data>
          <div class="text-center py-6 text-medium-emphasis">
            <v-icon icon="$table" size="36" color="disabled" class="mb-2" />
            <div>{{ $t('views.modeling.carrierDef.noData') }}</div>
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
import { fetchCarrierDefsApi, deleteCarrierDefsBatchApi } from '@/api/modeling/carrierDefApi'
import BaseDataTable from '@/components/common/BaseDataTable.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import CarrierDefViewForm from './components/CarrierDefViewForm.vue'

const { t } = useI18n()
const panelStore = usePanelStore()
const authStore = useAuthStore()

const selectedItems = ref([])
const batchDeleteConfirmDialog = ref(false)
const isBatchDeleting = ref(false)

const searchParams = reactive({
  carrierDefName: '',
  carrierType: '',
  carrierDetailType: '',
  factoryName: '',
})

const headers = [
  {
    title: t('views.modeling.carrierDef.carrierDefName'),
    key: 'carrierDefName',
    align: 'start',
    width: '160px',
    sortable: true,
  },
  {
    title: t('table.factoryName'),
    key: 'factoryName',
    align: 'center',
    width: '100px',
    sortable: true,
  },
  {
    title: t('views.modeling.carrierDef.carrierType'),
    key: 'carrierType',
    align: 'center',
    width: '120px',
  },
  {
    title: t('views.modeling.carrierDef.carrierDetailType'),
    key: 'carrierDetailType',
    align: 'center',
    width: '140px',
  },
  {
    title: t('views.modeling.carrierDef.defaultCapacity'),
    key: 'defaultCapacity',
    align: 'end',
    width: '120px',
  },
  {
    title: t('views.modeling.carrierDef.useCountLimit'),
    key: 'useCountLimit',
    align: 'end',
    width: '120px',
  },
  {
    title: t('views.modeling.carrierDef.useDurationLimit'),
    key: 'useDurationLimit',
    align: 'end',
    width: '120px',
  },
  {
    title: t('views.modeling.carrierDef.countLimitPerClean'),
    key: 'countLimitPerClean',
    align: 'end',
    width: '140px',
  },
  {
    title: t('views.modeling.carrierDef.durationLimitPerClean'),
    key: 'durationLimitPerClean',
    align: 'end',
    width: '140px',
  },
  {
    title: t('views.modeling.carrierDef.cleanCountLimit'),
    key: 'cleanCountLimit',
    align: 'end',
    width: '130px',
  },
  {
    title: t('views.modeling.carrierDef.dataState'),
    key: 'dataState',
    align: 'center',
    width: '110px',
  },
  {
    title: t('views.modeling.carrierDef.description'),
    key: 'description',
    align: 'start',
    width: '180px',
  },
]

const { items, totalItems, loading, options, loadData, updateOptions } =
  useDataTable(fetchCarrierDefsApi)

function getSanitizedParams() {
  const params = {}
  if (searchParams.carrierDefName && searchParams.carrierDefName.trim() !== '') {
    params.carrierDefName = searchParams.carrierDefName.trim()
  }
  if (searchParams.carrierType && searchParams.carrierType.trim() !== '') {
    params.carrierType = searchParams.carrierType.trim()
  }
  if (searchParams.carrierDetailType && searchParams.carrierDetailType.trim() !== '') {
    params.carrierDetailType = searchParams.carrierDetailType.trim()
  }
  if (searchParams.factoryName && searchParams.factoryName.trim() !== '') {
    params.factoryName = searchParams.factoryName.trim()
  }
  if (options.sortBy && options.sortBy.length > 0) {
    params.sort = options.sortBy[0].key + ',' + options.sortBy[0].order
  }
  return params
}

// 18자리 TSID id는 정밀도 손실 방지를 위해 반드시 String 유지
const displayItems = computed(function () {
  const list = items.value || []
  const result = []

  for (let i = 0; i < list.length; i++) {
    const raw = list[i]
    if (raw) {
      result.push({
        ...raw,
        id: raw.id !== null && raw.id !== undefined ? String(raw.id) : '',
      })
    }
  }

  return result
})

function getDataStateColor(state) {
  if (!state) return 'grey'
  const upper = String(state).toUpperCase()
  if (upper === 'CREATED' || upper === 'ACTIVE' || upper === 'ENABLED') return 'success'
  if (upper === 'INACTIVE' || upper === 'DISABLED') return 'warning'
  if (upper === 'DELETED' || upper === 'REMOVED') return 'error'
  return 'info'
}

function formatNumber(value) {
  if (value === null || value === undefined || value === '') return '-'
  const num = Number(value)
  return isNaN(num) ? String(value) : num.toLocaleString()
}

function handleSearch() {
  options.page = 0
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function handleReset() {
  searchParams.carrierDefName = ''
  searchParams.carrierType = ''
  searchParams.carrierDetailType = ''
  searchParams.factoryName = ''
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

function onAddCarrierDef() {
  panelStore.openPanel(markRaw(CarrierDefViewForm), {
    mode: 'CREATE',
    data: null,
    title: t('views.modeling.carrierDef.createTitle'),
    onSuccess: onFormSuccess,
  })
}

function onRowClick(event, row) {
  const itemData = row && row.item ? row.item : row
  panelStore.openPanel(markRaw(CarrierDefViewForm), {
    mode: 'UPDATE',
    data: itemData,
    title: t('views.modeling.carrierDef.editTitle'),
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
    await deleteCarrierDefsBatchApi(ids, getCurrentEventUser(), 'CarrierDef batch deleted')
    alert(t('common.deleteSuccess'))
    selectedItems.value = []
    loadData(getSanitizedParams())
  } catch (error) {
    console.error('Batch delete carrier definitions failed:', error)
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
    alert(t('views.modeling.carrierDef.exportAlert'))
    return
  }

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
  csvContent =
    csvContent +
    '캐리어정의명,공장명,캐리어유형,세부캐리어유형,기본적재용량,사용횟수제한,사용기간제한,세정주기횟수제한,세정주기기간제한,총세정횟수제한,데이터상태,설명\n'

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const desc = item.description ? String(item.description).replace(/"/g, '""') : ''
    const row = [
      item.carrierDefName || '',
      item.factoryName || '',
      item.carrierType || '',
      item.carrierDetailType || '',
      item.defaultCapacity != null ? item.defaultCapacity : '',
      item.useCountLimit != null ? item.useCountLimit : '',
      item.useDurationLimit != null ? item.useDurationLimit : '',
      item.countLimitPerClean != null ? item.countLimitPerClean : '',
      item.durationLimitPerClean != null ? item.durationLimitPerClean : '',
      item.cleanCountLimit != null ? item.cleanCountLimit : '',
      item.dataState || '',
      '"' + desc + '"',
    ]
    csvContent = csvContent + row.join(',') + '\n'
  }

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'CarrierDefs_' + new Date().toISOString().slice(0, 10) + '.csv')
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
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
