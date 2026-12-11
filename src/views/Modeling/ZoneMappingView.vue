<template>
  <v-container fluid class="pa-4 view-page-container">
    <v-card class="elevation-1 rounded-lg pa-4">
      <!-- 상단 헤더 및 액션 툴바 -->
      <div class="d-flex flex-wrap align-center justify-space-between mb-4">
        <div class="d-flex align-center mb-2 mb-sm-0">
          <v-icon icon="$mapMarkerPath" size="24" color="primary" class="mr-2" />
          <span class="text-h6 font-weight-bold text-high-emphasis">{{
            $t('views.modeling.zoneMapping.title')
          }}</span>
          <v-chip size="small" color="primary" variant="tonal" class="ml-3 font-weight-medium">
            {{ $t('views.modeling.zoneMapping.breadcrumb') }}
          </v-chip>
        </div>

        <div class="d-flex align-center gap-2">
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            prepend-icon="$plus"
            class="font-weight-bold"
            v-on:click="onAddZoneMapping"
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

      <!-- 검색 필터 바 (ZoneMappingSearchCondition) -->
      <div class="search-filter-bar mb-4 pa-3 rounded bg-grey-lighten-4">
        <v-row density="compact" class="align-center">
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="searchParams.zoneName"
              :label="$t('views.modeling.zoneMapping.zoneName')"
              :placeholder="$t('views.modeling.zoneMapping.placeholderZoneName')"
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
              v-model="searchParams.itemName"
              :label="$t('views.modeling.zoneMapping.itemName')"
              :placeholder="$t('views.modeling.zoneMapping.placeholderItemName')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-text-field
              v-model="searchParams.orderLineNumber"
              :label="$t('views.modeling.zoneMapping.orderLineNumber')"
              :placeholder="$t('views.modeling.zoneMapping.placeholderOrderLineNumber')"
              variant="outlined"
              density="compact"
              hide-details
              clearable
              v-on:keyup.enter="handleSearch"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="searchParams.eventUser"
              :label="$t('views.modeling.zoneMapping.eventUser')"
              :placeholder="$t('views.modeling.zoneMapping.placeholderEventUser')"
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
        <template #[`item.zoneName`]="{ item }">
          <span class="font-weight-bold text-primary">{{ item.zoneName }}</span>
        </template>

        <template #[`item.itemName`]="{ item }">
          <span>{{ item.itemName || '-' }}</span>
        </template>

        <template #[`item.orderLineNumber`]="{ item }">
          <span class="font-weight-medium">{{ item.orderLineNumber || '-' }}</span>
        </template>

        <template #[`item.eventTime`]="{ item }">
          <span class="text-caption">{{ formatDateTime(item.eventTime) }}</span>
        </template>

        <template #[`item.eventComment`]="{ item }">
          <span :title="item.eventComment || ''" class="comment-text-cell">
            {{ item.eventComment || '-' }}
          </span>
        </template>

        <template #no-data>
          <div class="text-center py-6 text-medium-emphasis">
            <v-icon icon="$table" size="36" color="disabled" class="mb-2" />
            <div>{{ $t('views.modeling.zoneMapping.noData') }}</div>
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
  fetchZoneMappingsApi,
  deleteZoneMappingsBatchApi,
} from '@/api/modeling/zoneMappingApi'
import { formatDateTime } from '@/utils/dateUtils'
import BaseDataTable from '@/components/common/BaseDataTable.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ZoneMappingViewForm from './components/ZoneMappingViewForm.vue'

const { t } = useI18n()
const panelStore = usePanelStore()
const authStore = useAuthStore()

const selectedItems = ref([])
const batchDeleteConfirmDialog = ref(false)
const isBatchDeleting = ref(false)

const searchParams = reactive({
  zoneName: '',
  itemName: '',
  orderLineNumber: '',
  eventUser: '',
})

const headers = [
  {
    title: t('views.modeling.zoneMapping.zoneName'),
    key: 'zoneName',
    align: 'start',
    width: '160px',
    sortable: true,
  },
  {
    title: t('views.modeling.zoneMapping.itemName'),
    key: 'itemName',
    align: 'start',
    width: '160px',
    sortable: true,
  },
  {
    title: t('views.modeling.zoneMapping.orderLineNumber'),
    key: 'orderLineNumber',
    align: 'center',
    width: '140px',
    sortable: true,
  },
  {
    title: t('views.modeling.zoneMapping.eventName'),
    key: 'eventName',
    align: 'center',
    width: '160px',
  },
  {
    title: t('views.modeling.zoneMapping.eventUser'),
    key: 'eventUser',
    align: 'center',
    width: '120px',
  },
  {
    title: t('views.modeling.zoneMapping.eventTime'),
    key: 'eventTime',
    align: 'center',
    width: '170px',
  },
  {
    title: t('views.modeling.zoneMapping.eventComment'),
    key: 'eventComment',
    align: 'start',
    width: '200px',
  },
]

const { items, totalItems, loading, options, loadData, updateOptions } =
  useDataTable(fetchZoneMappingsApi)

function getSanitizedParams() {
  const params = {}
  if (searchParams.zoneName && searchParams.zoneName.trim() !== '') {
    params.zoneName = searchParams.zoneName.trim()
  }
  if (searchParams.itemName && searchParams.itemName.trim() !== '') {
    params.itemName = searchParams.itemName.trim()
  }
  if (searchParams.orderLineNumber && searchParams.orderLineNumber.trim() !== '') {
    params.orderLineNumber = searchParams.orderLineNumber.trim()
  }
  if (searchParams.eventUser && searchParams.eventUser.trim() !== '') {
    params.eventUser = searchParams.eventUser.trim()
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

function handleSearch() {
  options.page = 0
  selectedItems.value = []
  loadData(getSanitizedParams())
}

function handleReset() {
  searchParams.zoneName = ''
  searchParams.itemName = ''
  searchParams.orderLineNumber = ''
  searchParams.eventUser = ''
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

function onAddZoneMapping() {
  panelStore.openPanel(markRaw(ZoneMappingViewForm), {
    mode: 'CREATE',
    data: null,
    title: t('views.modeling.zoneMapping.createTitle'),
    onSuccess: onFormSuccess,
  })
}

function onRowClick(event, row) {
  const itemData = row && row.item ? row.item : row
  panelStore.openPanel(markRaw(ZoneMappingViewForm), {
    mode: 'UPDATE',
    data: itemData,
    title: t('views.modeling.zoneMapping.editTitle'),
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
    await deleteZoneMappingsBatchApi(ids, getCurrentEventUser(), 'ZoneMapping batch deleted')
    alert(t('common.deleteSuccess'))
    selectedItems.value = []
    loadData(getSanitizedParams())
  } catch (error) {
    console.error('Batch delete zone mappings failed:', error)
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
    alert(t('views.modeling.zoneMapping.exportAlert'))
    return
  }

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
  csvContent =
    csvContent + '존이름,아이템이름,오더라인번호,최종이벤트,최종수정자,최종수정일시,비고\n'

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const comment = item.eventComment ? String(item.eventComment).replace(/"/g, '""') : ''
    const row = [
      item.zoneName || '',
      item.itemName || '',
      item.orderLineNumber || '',
      item.eventName || '',
      item.eventUser || '',
      formatDateTime(item.eventTime),
      '"' + comment + '"',
    ]
    csvContent = csvContent + row.join(',') + '\n'
  }

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'ZoneMappings_' + new Date().toISOString().slice(0, 10) + '.csv')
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
.comment-text-cell {
  display: inline-block;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
