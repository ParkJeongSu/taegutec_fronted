<template>
  <v-container fluid class="pa-4 inbound-view-container">
    <!-- 상단 페이지 헤더 -->
    <v-card class="elevation-1 rounded-lg pa-4 mb-4">
      <div class="d-flex flex-wrap align-center justify-space-between">
        <div class="d-flex align-center">
          <v-icon icon="$trayArrowDown" size="26" color="primary" class="mr-2" />
          <div>
            <div class="d-flex align-center">
              <span class="text-h6 font-weight-bold text-high-emphasis">
                원자재 FIBC Bag 입고 처리
              </span>
              <v-chip size="small" color="primary" variant="tonal" class="ml-3 font-weight-medium">
                창고 관리 &gt; 입고 관리 &gt; 원자재 입고 등록
              </v-chip>
            </div>
            <div class="text-caption text-medium-emphasis mt-1">
              대구텍 분말(POWDER) 공정용 원자재(WO3, Co, TiC 등) FIBC Bag의 실측 중량을 검수하고 WCS
              창고 자동 적재 지시를 수행합니다.
            </div>
          </div>
        </div>

        <div class="d-flex align-center header-action-gap">
          <v-chip size="small" color="primary" variant="flat" class="mr-2 font-weight-bold">
            대기 오더 {{ readyOrdersCount }}건
          </v-chip>
          <v-chip size="small" color="warning" variant="flat" class="mr-2 font-weight-bold">
            진행 중 {{ inProgressOrdersCount }}건
          </v-chip>
          <v-btn
            color="secondary"
            variant="tonal"
            size="small"
            prepend-icon="$refresh"
            :loading="isOrdersLoading"
            v-on:click="onRefreshAll"
          >
            {{ $t('common.refresh') }}
          </v-btn>
        </div>
      </div>
    </v-card>

    <!-- 2단 분할 레이아웃 -->
    <v-row class="split-view-row" density="comfortable">
      <!-- ================= [좌측 패널] ERP 입고 오더 카드 리스트 ================= -->
      <v-col cols="12" md="4" class="d-flex flex-column">
        <v-card
          class="elevation-1 rounded-lg pa-4 fill-height d-flex flex-column inbound-order-panel"
        >
          <div class="panel-header mb-3">
            <div class="d-flex align-center justify-space-between mb-2">
              <div class="d-flex align-center">
                <v-icon icon="$fileDocumentOutline" size="20" color="primary" class="mr-1" />
                <span class="text-subtitle-2 font-weight-bold">ERP 입고 오더 목록</span>
              </div>
              <v-chip size="x-small" color="primary" variant="tonal" class="font-weight-bold">
              </v-chip>
            </div>

            <!-- 세분화된 검색 필터 (ProductionOrderSearchCondition) -->
            <v-row density="compact" class="mb-2">
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="searchCondition.orderId"
                  label="오더 ID"
                  placeholder="오더 ID"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  prepend-inner-icon="$magnify"
                  v-on:keyup.enter="onSearchOrders"
                  v-on:click:prepend-inner="onSearchOrders"
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="searchCondition.lotName"
                  label="LOT 번호"
                  placeholder="LOT 번호"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  prepend-inner-icon="$magnify"
                  v-on:keyup.enter="onSearchOrders"
                  v-on:click:prepend-inner="onSearchOrders"
                ></v-text-field>
              </v-col>
              <v-col cols="12" sm="4">
                <v-text-field
                  v-model="searchCondition.itemName"
                  label="품목 코드"
                  placeholder="품목 코드"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                  prepend-inner-icon="$magnify"
                  v-on:keyup.enter="onSearchOrders"
                  v-on:click:prepend-inner="onSearchOrders"
                ></v-text-field>
              </v-col>
            </v-row>

            <div class="d-flex align-center justify-end mb-2 header-action-gap">
              <v-btn
                color="primary"
                variant="flat"
                size="small"
                prepend-icon="$magnify"
                class="font-weight-medium"
                :loading="isOrdersLoading"
                v-on:click="onSearchOrders"
              >
                {{ $t('common.search') }}
              </v-btn>
              <v-btn
                variant="outlined"
                size="small"
                class="font-weight-medium"
                v-on:click="onResetSearch"
              >
                {{ $t('common.reset') }}
              </v-btn>
            </div>

            <!-- 상태 필터 칩 토글 -->
            <v-btn-toggle
              v-model="statusFilter"
              mandatory
              density="compact"
              color="primary"
              variant="outlined"
              class="w-100"
            >
              <v-btn value="ALL" size="small" class="flex-grow-1 font-weight-medium">전체</v-btn>
              <v-btn value="READY" size="small" class="flex-grow-1 font-weight-medium">대기</v-btn>
              <v-btn value="IN_PROGRESS" size="small" class="flex-grow-1 font-weight-medium"
                >진행 중</v-btn
              >
            </v-btn-toggle>
          </div>

          <v-divider class="mb-2"></v-divider>

          <!-- 오더 카드 리스트 스크롤 영역 -->
          <div class="panel-scroll-area flex-grow-1">
            <div v-if="isOrdersLoading" class="d-flex justify-center py-8">
              <v-progress-circular indeterminate color="primary" size="32"></v-progress-circular>
            </div>

            <div
              v-else-if="filteredOrders.length === 0"
              class="text-center py-12 text-medium-emphasis"
            >
              <v-icon icon="$trayArrowDown" size="36" color="disabled" class="mb-2" />
              <div class="text-caption">조건에 해당하는 입고 오더가 없습니다.</div>
            </div>

            <div v-else class="order-card-list">
              <div
                v-for="order in filteredOrders"
                :key="String(order.id)"
                class="inbound-order-card pa-3 mb-2 rounded-lg cursor-pointer"
                :class="{
                  'active-order-card':
                    selectedOrder && String(selectedOrder.id) === String(order.id),
                }"
                v-on:click="onSelectOrder(order)"
              >
                <!-- 카드 상단: 오더번호 및 상태 칩 -->
                <div class="d-flex align-center justify-space-between mb-1">
                  <span class="font-weight-bold text-subtitle-2 text-primary">
                    {{ order.orderId }}
                  </span>
                  <v-chip
                    size="x-small"
                    :color="getOrderStatus(order) === 'READY' ? 'primary' : 'warning'"
                    variant="flat"
                    class="font-weight-bold"
                  >
                    {{ getOrderStatus(order) === 'READY' ? '대기' : '진행 중' }}
                  </v-chip>
                </div>

                <!-- 카드 중단: 품목 정보 및 원자재 LOT -->
                <div class="text-caption font-weight-bold text-high-emphasis text-truncate mb-1">
                  [{{ order.itemName }}] {{ getOrderProductName(order) }}
                </div>
                <div class="text-caption text-medium-emphasis mb-2">
                  원자재 LOT:
                  <strong class="text-high-emphasis">{{ getOrderLotName(order) }}</strong>
                </div>

                <!-- 카드 하단: 입고 진행률 및 계획/진행/잔여 수량 -->
                <v-progress-linear
                  :model-value="getProgressPercent(order)"
                  color="primary"
                  height="6"
                  rounded
                  class="mb-2"
                ></v-progress-linear>

                <div
                  class="d-flex align-center justify-space-between text-caption text-medium-emphasis"
                >
                  <span>
                    진행: <strong class="text-primary">{{ getReleasedQuantity(order) }}</strong> /
                    계획: {{ getPlanQuantity(order) }}
                  </span>
                  <span class="font-weight-bold text-high-emphasis">
                    잔여: {{ getRemainingQuantity(order) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 좌측 패널 하단 서버 사이드 페이지네이션 -->
          <v-divider class="my-2"></v-divider>
          <div class="d-flex flex-wrap align-center justify-space-between pagination-footer">
            <div class="d-flex align-center">
              <span class="text-caption text-medium-emphasis mr-2">페이지당</span>
              <v-select
                v-model="pageSize"
                :items="pageSizeOptions"
                variant="outlined"
                density="compact"
                hide-details
                class="page-size-select"
                v-on:update:model-value="onPageSizeChange"
              ></v-select>
            </div>
            <v-pagination
              v-model="currentPage"
              :length="Math.max(1, totalPages)"
              :total-visible="5"
              density="compact"
              size="small"
              :disabled="isOrdersLoading || totalPages <= 1"
              v-on:update:model-value="onPageChange"
            ></v-pagination>
          </div>
        </v-card>
      </v-col>

      <!-- ================= [우측 패널] 현장 실측 및 입고 등록 폼 ================= -->
      <v-col cols="12" md="8" class="d-flex flex-column">
        <!-- 상단 선택 오더 요약 바 -->
        <v-card class="elevation-1 rounded-lg pa-4 mb-3 order-summary-banner bg-surface">
          <div v-if="!selectedOrder" class="text-center py-4 text-medium-emphasis">
            <v-icon icon="$trayArrowDown" size="32" color="disabled" class="mb-1" />
            <div class="text-body-2 font-weight-medium">
              좌측 목록에서 입고 처리할 ERP 오더를 선택해주세요.
            </div>
          </div>

          <div v-else class="d-flex flex-wrap align-center justify-space-between">
            <div class="d-flex align-center">
              <v-avatar color="primary" variant="tonal" size="44" class="mr-3">
                <v-icon icon="$packageVariant" size="24" color="primary"></v-icon>
              </v-avatar>
              <div>
                <div class="d-flex align-center flex-wrap">
                  <span class="text-subtitle-1 font-weight-bold text-high-emphasis mr-2">
                    [{{ selectedOrder.itemName }}] {{ getOrderProductName(selectedOrder) }}
                  </span>
                  <v-chip size="small" color="primary" variant="flat" class="font-weight-bold mr-2">
                    {{ selectedOrder.orderId }}
                  </v-chip>
                  <v-chip size="small" color="secondary" variant="tonal" class="font-weight-medium">
                    LOT: {{ getOrderLotName(selectedOrder) }}
                  </v-chip>
                </div>
                <div class="text-caption text-medium-emphasis mt-1">
                  라인 번호: {{ selectedOrder.orderLineNumber || '-' }} | 설비:
                  {{ selectedOrder.equipmentName || '-' }} | 납기일:
                  {{ selectedOrder.dueDate ? formatDateTime(selectedOrder.dueDate) : '-' }}
                </div>
              </div>
            </div>

            <div class="d-flex align-center mt-2 mt-sm-0 header-action-gap">
              <div class="text-end mr-3">
                <div class="text-caption text-medium-emphasis">계획 / 진행 수량</div>
                <div class="text-subtitle-2 font-weight-bold text-primary">
                  {{ getPlanQuantity(selectedOrder) }} / {{ getReleasedQuantity(selectedOrder) }}
                </div>
              </div>
              <v-chip size="small" color="primary" variant="outlined" class="font-weight-bold">
                잔여 {{ getRemainingQuantity(selectedOrder) }}
              </v-chip>
            </div>
          </div>
        </v-card>

        <!-- 본문 실측 및 입고 등록 폼 -->
        <v-card
          class="elevation-1 rounded-lg pa-4 flex-grow-1 d-flex flex-column inbound-form-card"
        >
          <div class="panel-header mb-3">
            <div class="d-flex align-center justify-space-between">
              <div class="d-flex align-center">
                <v-icon icon="$pencil" size="18" color="primary" class="mr-1" />
                <span class="text-subtitle-2 font-weight-bold"
                  >현장 실측 정보 및 WCS 입고 등록</span
                >
              </div>
              <v-chip
                v-if="selectedOrder"
                size="small"
                color="primary"
                variant="tonal"
                class="font-weight-bold"
              >
                잔여 수량: {{ getRemainingQuantity(selectedOrder) }}
              </v-chip>
            </div>
          </div>

          <v-form ref="inboundFormRef" class="form-body flex-grow-1">
            <v-row density="comfortable">
              <!-- 1. 투입 포트 / 현재 위치 -->
              <v-col cols="12" sm="6">
                <div class="text-caption font-weight-bold mb-1 text-high-emphasis">
                  투입 포트 / 입고 위치 *
                </div>
                <v-select
                  v-model="formData.inboundPort"
                  :items="portOptions"
                  variant="outlined"
                  density="compact"
                  prepend-inner-icon="$mapMarkerOutline"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                ></v-select>
              </v-col>

              <!-- 2. Pallet ID -->
              <v-col cols="12" sm="6">
                <div class="d-flex align-center justify-space-between mb-1">
                  <span class="text-caption font-weight-bold text-high-emphasis"
                    >Pallet ID (팔레트 번호) *</span
                  >
                  <span class="text-caption text-medium-emphasis">바코드 스캔 대응</span>
                </div>
                <v-text-field
                  ref="palletInputRef"
                  v-model="formData.palletId"
                  placeholder="바코드 스캔 또는 Pallet ID 입력"
                  variant="outlined"
                  density="compact"
                  prepend-inner-icon="$cubeOutline"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                  v-on:keyup.enter="focusNextField('fibcBagId')"
                ></v-text-field>
              </v-col>

              <!-- 3. FIBC Bag ID -->
              <v-col cols="12" sm="6">
                <div class="d-flex align-center justify-space-between mb-1">
                  <span class="text-caption font-weight-bold text-high-emphasis"
                    >FIBC Bag ID (백 식별번호) *</span
                  >
                  <span class="text-caption text-medium-emphasis">바코드 스캔 대응</span>
                </div>
                <v-text-field
                  ref="fibcBagInputRef"
                  v-model="formData.fibcBagId"
                  placeholder="바코드 스캔 또는 Bag ID 입력"
                  variant="outlined"
                  density="compact"
                  prepend-inner-icon="$tagOutline"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                  v-on:keyup.enter="focusNextField('actualWeight')"
                ></v-text-field>
              </v-col>

              <!-- 4. 원자재 LOT ID -->
              <v-col cols="12" sm="6">
                <div class="text-caption font-weight-bold mb-1 text-high-emphasis">
                  원자재 LOT 번호 *
                </div>
                <v-text-field
                  v-model="formData.rawLotId"
                  placeholder="예: RAW-WO3-2610-01"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                ></v-text-field>
              </v-col>

              <!-- 5. 오더 잔여 / 계획 수량 안내 (Readonly) -->
              <v-col cols="12" sm="6">
                <div class="text-caption font-weight-bold mb-1 text-medium-emphasis">
                  오더 잔여 / 계획 수량
                </div>
                <v-text-field
                  :model-value="
                    selectedOrder
                      ? getRemainingQuantity(selectedOrder) + ' / ' + getPlanQuantity(selectedOrder)
                      : '0 / 0'
                  "
                  readonly
                  disabled
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  class="bg-grey-lighten-4"
                ></v-text-field>
              </v-col>

              <!-- 6. 현장 실측 중량 (Actual Weight) -->
              <v-col cols="12" sm="6">
                <div class="d-flex align-center justify-space-between mb-1">
                  <span class="text-caption font-weight-bold text-primary"
                    >현장 실측 중량 (kg) *</span
                  >
                </div>
                <v-text-field
                  ref="actualWeightInputRef"
                  v-model.number="formData.actualWeight"
                  type="number"
                  step="0.001"
                  min="0"
                  placeholder="0.000"
                  variant="outlined"
                  density="compact"
                  suffix="kg"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                ></v-text-field>
              </v-col>

              <!-- 7. 입고 특이사항 및 검수 메모 -->
              <v-col cols="12">
                <div class="text-caption font-weight-bold mb-1 text-high-emphasis">
                  입고 검수 메모 및 특이사항
                </div>
                <v-textarea
                  v-model="formData.inspectionMemo"
                  rows="3"
                  placeholder="포장 상태(찢김, 습기), 분말 누출 여부, 계량 검수 특이사항을 입력하세요."
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :disabled="!selectedOrder"
                  class="memo-textarea text-caption"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-form>

          <!-- 하단 제어 액션 바 -->
          <v-divider class="my-3"></v-divider>
          <div class="d-flex align-center justify-end">
            <v-btn
              color="primary"
              size="large"
              variant="elevated"
              prepend-icon="$trayArrowDown"
              class="font-weight-bold px-8 submit-inbound-btn"
              :disabled="!canSubmitInbound"
              :loading="isRegistering"
              v-on:click="onOpenInboundConfirm"
            >
              WCS 입고 요청 (창고 적재 지시)
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- 입고 확인 다이얼로그 -->
    <ConfirmDialog
      v-model="confirmDialog"
      title="WCS 입고 적재 지시 확인"
      :message="confirmMessage"
      confirm-text="입고 요청 전송"
      confirm-color="primary"
      icon="$trayArrowDown"
      v-on:confirm="onConfirmInbound"
    />

    <!-- 스낵바 알림 -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="3500"
      location="top right"
    >
      {{ snackbar.message }}
      <template #actions>
        <v-btn variant="text" size="small" v-on:click="snackbar.show = false">닫기</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useApi } from '@/composables/useApi'
import { useAuthStore } from '@/stores/auth'
import { fetchInboundOrdersApi, registerInboundBagApi } from '@/api/warehouse'
import { formatDateTime } from '@/utils/dateUtils'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'

// ==========================================
// 1. 상태 정의
// ==========================================
const authStore = useAuthStore()
const inboundOrderList = ref([])
const selectedOrder = ref(null)
const statusFilter = ref('ALL')

const currentPage = ref(1)
const pageSize = ref(20)
const totalElements = ref(0)
const totalPages = ref(0)
const pageSizeOptions = [10, 20, 50, 100]

const searchCondition = reactive({
  orderId: '',
  lotName: '',
  itemName: '',
})

const portOptions = ['IN_PORT_01', 'IN_PORT_02', 'DOCK_A', 'DOCK_B', 'MANUAL_IN_01']

const formData = reactive({
  inboundPort: 'IN_PORT_01',
  palletId: '',
  fibcBagId: '',
  rawLotId: '',
  actualWeight: 0,
  inspectionMemo: '포장 상태 양호, 분말 누출 없음 확인.',
})

const confirmDialog = ref(false)
const confirmMessage = ref('')
const snackbar = reactive({ show: false, message: '', color: 'success' })

const palletInputRef = ref(null)
const fibcBagInputRef = ref(null)
const actualWeightInputRef = ref(null)

const { loading: isOrdersLoading, execute: executeFetchOrders } = useApi(fetchInboundOrdersApi)
const { loading: isRegistering, execute: executeRegisterInbound } = useApi(registerInboundBagApi)

// ==========================================
// 2. 도메인 매핑 헬퍼 함수
// ==========================================
function getPlanQuantity(order) {
  return Number(order && order.planQuantity ? order.planQuantity : 0)
}

function getReleasedQuantity(order) {
  return Number(order && order.releasedQuantity ? order.releasedQuantity : 0)
}

function getRemainingQuantity(order) {
  return Math.max(0, getPlanQuantity(order) - getReleasedQuantity(order))
}

function getProgressPercent(order) {
  const plan = getPlanQuantity(order)
  if (plan <= 0) {
    return 0
  }
  return Math.min(100, (getReleasedQuantity(order) / plan) * 100)
}

function getOrderStatus(order) {
  return getReleasedQuantity(order) > 0 ? 'IN_PROGRESS' : 'READY'
}

function getOrderProductName(order) {
  if (!order) {
    return '-'
  }
  const parts = []
  if (order.productDescription1 && String(order.productDescription1).trim() !== '') {
    parts.push(String(order.productDescription1).trim())
  }
  if (order.productDescription2 && String(order.productDescription2).trim() !== '') {
    parts.push(String(order.productDescription2).trim())
  }
  if (parts.length > 0) {
    return parts.join(' ')
  }
  return order.description || '-'
}

function getOrderLotName(order) {
  if (!order) {
    return '-'
  }
  return order.lotName || order.materialLotName || '-'
}

function getCurrentWorkerName() {
  const user = authStore.currentUser
  if (user && user.userId) {
    return String(user.userId)
  }
  if (user && user.id) {
    return String(user.id)
  }
  return 'OP_WH_INBOUND_01'
}

// ==========================================
// 3. 계산된 속성 (Computeds)
// ==========================================
const filteredOrders = computed(function () {
  const st = statusFilter.value
  const result = []

  for (let i = 0; i < inboundOrderList.value.length; i++) {
    const o = inboundOrderList.value[i]
    if (st !== 'ALL' && getOrderStatus(o) !== st) {
      continue
    }
    result.push(o)
  }

  return result
})

const readyOrdersCount = computed(function () {
  let count = 0
  for (let i = 0; i < inboundOrderList.value.length; i++) {
    if (getOrderStatus(inboundOrderList.value[i]) === 'READY') {
      count = count + 1
    }
  }
  return count
})

const inProgressOrdersCount = computed(function () {
  let count = 0
  for (let i = 0; i < inboundOrderList.value.length; i++) {
    if (getOrderStatus(inboundOrderList.value[i]) === 'IN_PROGRESS') {
      count = count + 1
    }
  }
  return count
})

const canSubmitInbound = computed(function () {
  return (
    selectedOrder.value !== null &&
    formData.inboundPort &&
    formData.palletId.trim().length > 0 &&
    formData.fibcBagId.trim().length > 0 &&
    formData.rawLotId.trim().length > 0 &&
    Number(formData.actualWeight) > 0
  )
})

// ==========================================
// 4. 헬퍼 및 핸들러 함수
// ==========================================
function showNotification(msg, color) {
  snackbar.message = msg
  snackbar.color = color || 'success'
  snackbar.show = true
}

function resetScanFields(order) {
  formData.palletId = ''
  formData.fibcBagId = ''
  formData.rawLotId = order ? order.lotName || order.materialLotName || '' : ''
  formData.actualWeight =
    order && order.defaultReceiveQuantity !== null && order.defaultReceiveQuantity !== undefined
      ? Number(order.defaultReceiveQuantity)
      : 0
}

function focusPalletInput() {
  nextTick(function () {
    if (palletInputRef.value) {
      palletInputRef.value.focus()
    }
  })
}

function onSelectOrder(order) {
  selectedOrder.value = order
  resetScanFields(order)
  focusPalletInput()
}

function focusNextField(fieldName) {
  if (fieldName === 'fibcBagId' && fibcBagInputRef.value) {
    nextTick(function () {
      fibcBagInputRef.value.focus()
    })
  } else if (fieldName === 'actualWeight' && actualWeightInputRef.value) {
    nextTick(function () {
      actualWeightInputRef.value.focus()
    })
  }
}

function getSearchParams() {
  const params = {
    page: Math.max(0, currentPage.value - 1),
    size: pageSize.value,
  }
  if (searchCondition.orderId && searchCondition.orderId.trim() !== '') {
    params.orderId = searchCondition.orderId.trim()
  }
  if (searchCondition.lotName && searchCondition.lotName.trim() !== '') {
    params.lotName = searchCondition.lotName.trim()
  }
  if (searchCondition.itemName && searchCondition.itemName.trim() !== '') {
    params.itemName = searchCondition.itemName.trim()
  }
  return params
}

async function loadInboundOrders() {
  try {
    const prevSelectedId =
      selectedOrder.value && selectedOrder.value.id != null ? String(selectedOrder.value.id) : null

    const res = await executeFetchOrders(getSearchParams())
    let rawList = []
    let pageInfo = null

    if (res && res.data && Array.isArray(res.data.content)) {
      rawList = res.data.content
      pageInfo = res.data.page || res.data
    } else if (res && Array.isArray(res.content)) {
      rawList = res.content
      pageInfo = res.page || res
    } else if (Array.isArray(res)) {
      rawList = res
    }

    if (pageInfo) {
      const parsedTotal = Number(pageInfo.totalElements)
      const parsedPages = Number(pageInfo.totalPages)
      const parsedNumber = Number(pageInfo.number)

      totalElements.value = !isNaN(parsedTotal) ? parsedTotal : rawList.length
      totalPages.value = !isNaN(parsedPages)
        ? parsedPages
        : Math.max(1, Math.ceil(totalElements.value / pageSize.value))
      if (!isNaN(parsedNumber)) {
        currentPage.value = parsedNumber + 1
      }
    } else {
      totalElements.value = rawList.length
      totalPages.value = rawList.length > 0 ? 1 : 0
    }

    const normalized = []
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i]
      if (item) {
        normalized.push({
          ...item,
          id: item.id !== null && item.id !== undefined ? String(item.id) : '',
        })
      }
    }
    inboundOrderList.value = normalized

    if (prevSelectedId) {
      let matched = null
      for (let i = 0; i < inboundOrderList.value.length; i++) {
        if (String(inboundOrderList.value[i].id) === prevSelectedId) {
          matched = inboundOrderList.value[i]
          break
        }
      }
      if (matched) {
        selectedOrder.value = matched
      } else if (inboundOrderList.value.length > 0) {
        onSelectOrder(inboundOrderList.value[0])
      } else {
        selectedOrder.value = null
      }
    } else if (inboundOrderList.value.length > 0) {
      onSelectOrder(inboundOrderList.value[0])
    } else {
      selectedOrder.value = null
    }
  } catch (err) {
    console.error('Failed to fetch inbound orders:', err)
    showNotification('입고 오더 목록을 조회하는 중 오류가 발생했습니다.', 'error')
  }
}

function onSearchOrders() {
  currentPage.value = 1
  loadInboundOrders()
}

function onResetSearch() {
  searchCondition.orderId = ''
  searchCondition.lotName = ''
  searchCondition.itemName = ''
  statusFilter.value = 'ALL'
  currentPage.value = 1
  loadInboundOrders()
}

function onPageChange(newPage) {
  currentPage.value = newPage
  loadInboundOrders()
}

function onPageSizeChange() {
  currentPage.value = 1
  loadInboundOrders()
}

function onRefreshAll() {
  loadInboundOrders()
}

function onOpenInboundConfirm() {
  if (!canSubmitInbound.value) return

  const o = selectedOrder.value
  const f = formData
  const productLabel = getOrderProductName(o)

  confirmMessage.value =
    '[' +
    o.orderId +
    ' - ' +
    o.itemName +
    ' (' +
    productLabel +
    ')] 원자재 입고를 진행하시겠습니까?\n\n' +
    '• 투입 포트: ' +
    f.inboundPort +
    '\n• Pallet ID: ' +
    f.palletId +
    '\n• Bag ID: ' +
    f.fibcBagId +
    '\n• 실측 중량: ' +
    f.actualWeight +
    ' kg'

  confirmDialog.value = true
}

async function onConfirmInbound() {
  try {
    const payload = {
      id: String(selectedOrder.value.id),
      orderId: selectedOrder.value.orderId,
      bagId: formData.fibcBagId.trim(),
      lotName: formData.rawLotId.trim(),
      itemName: selectedOrder.value.itemName,
      carrierName: formData.palletId.trim(),
      quantity: Number(formData.actualWeight),
      eventUser: getCurrentWorkerName(),
      eventComment: formData.inspectionMemo ? formData.inspectionMemo.trim() : '',
    }

    await executeRegisterInbound(payload)

    showNotification(
      '[' + formData.fibcBagId + '] WCS 창고 적재 지시가 성공적으로 전송되었습니다.',
      'success',
    )

    // 서버 최신 수량 반영 및 다음 스캔 대기를 위해 바코드 필드 초기화
    await loadInboundOrders()
    resetScanFields(selectedOrder.value)
    focusPalletInput()
  } catch (err) {
    console.error('Inbound registration failed:', err)
    const errorMsg =
      (err.response && err.response.data && err.response.data.message) ||
      '입고 등록 중 오류가 발생했습니다.'
    showNotification(errorMsg, 'error')
  }
}

onMounted(function () {
  loadInboundOrders()
})
</script>

<style scoped>
.inbound-view-container {
  max-width: 100%;
}

.split-view-row {
  min-height: calc(100vh - 165px);
}

.inbound-order-panel {
  max-height: calc(100vh - 165px);
}

.panel-header {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  padding-bottom: 6px;
}

.panel-scroll-area {
  overflow-y: auto;
  max-height: calc(100vh - 395px);
  padding-right: 4px;
}

.pagination-footer {
  gap: 8px;
}

.page-size-select {
  width: 78px;
}

.inbound-order-card {
  border: 1px solid rgba(0, 0, 0, 0.08);
  background-color: #ffffff;
  transition: all 0.18s ease-in-out;
}

.inbound-order-card:hover {
  background-color: rgba(46, 125, 50, 0.05);
  border-color: rgba(46, 125, 50, 0.35);
}

.active-order-card {
  background-color: rgba(46, 125, 50, 0.1) !important;
  border: 1px solid #2e7d32 !important;
  border-left: 4px solid #2e7d32 !important;
}

.order-summary-banner {
  border-left: 4px solid #2e7d32;
  background: linear-gradient(180deg, #ffffff 0%, #f9fbf9 100%);
}

.inbound-form-card {
  border-top: 2px solid #2e7d32;
}

.memo-textarea :deep(textarea) {
  font-size: 0.825rem;
  color: #212121 !important;
  line-height: 1.4;
}

.submit-inbound-btn {
  letter-spacing: 0.5px;
  height: 44px !important;
  font-size: 0.95rem;
}

.header-action-gap {
  gap: 6px;
}
</style>
