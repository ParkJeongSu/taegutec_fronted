<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력 (복합 유니크 키): 설비명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.equipmentName"
            :label="$t('views.modeling.portDef.equipmentName')"
            :placeholder="$t('views.modeling.portDef.placeholderEquipmentName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            :disabled="!isCreateMode"
            required
          ></v-text-field>
        </v-col>

        <!-- 필수 입력 (복합 유니크 키): 포트명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.portName"
            :label="$t('views.modeling.portDef.portName')"
            :placeholder="$t('views.modeling.portDef.placeholderPortName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            :disabled="!isCreateMode"
            required
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 공장명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.factoryName"
            :label="$t('table.factoryName')"
            placeholder="예: insert, powder"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 포트 번호 (숫자형) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.portNumber"
            :label="$t('views.modeling.portDef.portNumber')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 반송 모드 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.transportMode"
            :label="$t('views.modeling.portDef.transportMode')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 포트 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.portType"
            :label="$t('views.modeling.portDef.portType')"
            :placeholder="$t('views.modeling.portDef.placeholderPortType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 세부 포트 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.detailPortType"
            :label="$t('views.modeling.portDef.detailPortType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 포트 사용 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.portUseType"
            :label="$t('views.modeling.portDef.portUseType')"
            :placeholder="$t('views.modeling.portDef.placeholderPortUseType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 포트 역할 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.portRoleType"
            :label="$t('views.modeling.portDef.portRoleType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 상태 정보: 데이터 상태 -->
        <v-col cols="12" sm="6">
          <v-select
            v-model="formData.dataState"
            :items="dataStateOptions"
            :label="$t('views.modeling.portDef.dataState')"
            variant="outlined"
            density="compact"
            clearable
          ></v-select>
        </v-col>

        <!-- 위치 및 연결 설비 정보: 작업장명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.workCenterName"
            :label="$t('views.modeling.portDef.workCenterName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 위치 및 연결 설비 정보: 위치 ID -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.locationId"
            :label="$t('views.modeling.portDef.locationId')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 위치 및 연결 설비 정보: 연결 설비명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.connectedEquipmentName"
            :label="$t('views.modeling.portDef.connectedEquipmentName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 위치 및 연결 설비 정보: 연결 포트명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.connectedPortName"
            :label="$t('views.modeling.portDef.connectedPortName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutState -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutState"
            :label="$t('views.modeling.portDef.checkOutState')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutUser -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutUser"
            :label="$t('views.modeling.portDef.checkOutUser')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 비고 및 이력 정보: 설명 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description"
            :label="$t('views.modeling.portDef.description')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.portDef.placeholderDescription')"
          ></v-textarea>
        </v-col>

        <!-- 비고 및 이력 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.portDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.portDef.placeholderEventComment')"
          ></v-textarea>
        </v-col>
      </v-row>
    </v-form>

    <v-divider></v-divider>

    <!-- 하단 액션 버튼 영역 -->
    <v-card-actions class="pa-4 action-buttons-container">
      <v-btn variant="outlined" color="secondary" v-on:click="onClose">
        {{ $t('common.cancel') }}
      </v-btn>

      <v-spacer></v-spacer>

      <!-- UPDATE 모드일 때 삭제 버튼 제공 -->
      <v-btn
        v-if="!isCreateMode"
        color="error"
        variant="outlined"
        :loading="isDeleting"
        class="mr-2 font-weight-medium"
        v-on:click="onOpenDeleteDialog"
      >
        {{ $t('common.delete') }}
      </v-btn>

      <!-- 저장 / 수정 실행 버튼 -->
      <v-btn
        color="primary"
        variant="elevated"
        :loading="isSaving"
        class="font-weight-medium"
        v-on:click="onHandleSave"
      >
        {{ isCreateMode ? $t('common.save') : $t('common.edit') }}
      </v-btn>
    </v-card-actions>

    <!-- 삭제 확인 모달 -->
    <ConfirmDialog
      v-model="deleteConfirmDialog"
      :message="$t('common.deleteConfirmMsg', { count: 1 })"
      v-on:confirm="onConfirmDelete"
    />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { ref, reactive, computed, watch } from 'vue'
import { usePanelStore } from '@/stores/panelStore'
import { useAuthStore } from '@/stores/auth'
import {
  fetchPortDefByIdApi,
  createPortDefApi,
  updatePortDefApi,
  deletePortDefsBatchApi,
} from '@/api/modeling/portDefApi'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'

const { t } = useI18n()
const props = defineProps({
  data: {
    type: Object,
    default: null,
  },
})

const panelStore = usePanelStore()
const authStore = useAuthStore()
const formRef = ref(null)
const deleteConfirmDialog = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)

const dataStateOptions = ['CREATED', 'ACTIVE', 'INACTIVE']

const isCreateMode = computed(function () {
  return panelStore.mode === 'CREATE' || panelStore.mode === 'add'
})

const formData = reactive({
  id: '',
  equipmentName: '',
  portName: '',
  factoryName: '',
  portNumber: null,
  transportMode: '',
  portType: '',
  detailPortType: '',
  portUseType: '',
  portRoleType: '',
  workCenterName: '',
  locationId: '',
  connectedEquipmentName: '',
  connectedPortName: '',
  dataState: 'CREATED',
  checkOutState: '',
  checkOutUser: '',
  description: '',
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.equipmentName = ''
  formData.portName = ''
  formData.factoryName = ''
  formData.portNumber = null
  formData.transportMode = ''
  formData.portType = ''
  formData.detailPortType = ''
  formData.portUseType = ''
  formData.portRoleType = ''
  formData.workCenterName = ''
  formData.locationId = ''
  formData.connectedEquipmentName = ''
  formData.connectedPortName = ''
  formData.dataState = 'CREATED'
  formData.checkOutState = ''
  formData.checkOutUser = ''
  formData.description = ''
  formData.eventComment = ''
}

function applyItemToForm(item) {
  if (!item) {
    resetForm()
    return
  }
  formData.id = item.id !== null && item.id !== undefined ? String(item.id) : ''
  formData.equipmentName = isCreateMode.value ? '' : item.equipmentName || ''
  formData.portName = isCreateMode.value ? '' : item.portName || ''
  formData.factoryName = item.factoryName || ''
  formData.portNumber =
    item.portNumber !== null && item.portNumber !== undefined ? item.portNumber : null
  formData.transportMode = item.transportMode || ''
  formData.portType = item.portType || ''
  formData.detailPortType = item.detailPortType || ''
  formData.portUseType = item.portUseType || ''
  formData.portRoleType = item.portRoleType || ''
  formData.workCenterName = item.workCenterName || ''
  formData.locationId = item.locationId || ''
  formData.connectedEquipmentName = item.connectedEquipmentName || ''
  formData.connectedPortName = item.connectedPortName || ''
  formData.dataState = item.dataState || 'CREATED'
  formData.checkOutState = item.checkOutState || ''
  formData.checkOutUser = item.checkOutUser || ''
  formData.description = item.description || ''
  formData.eventComment = ''
}

async function loadDetailIfNeeded(item) {
  if (!item || isCreateMode.value) {
    return
  }
  if (item.id === null || item.id === undefined || String(item.id).trim() === '') {
    return
  }
  try {
    const detail = await fetchPortDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch port definition detail failed:', error)
  }
}

watch(
  function () {
    return props.data || panelStore.selectedItem
  },
  function (newVal) {
    if (newVal) {
      applyItemToForm(newVal)
      loadDetailIfNeeded(newVal)
    } else {
      resetForm()
    }
  },
  { immediate: true },
)

function validateRequired(value) {
  if (value !== null && value !== undefined && String(value).trim() !== '') {
    return true
  }
  return t('validation.required')
}

function validateOptionalNumber(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return true
  }
  if (!isNaN(Number(value))) {
    return true
  }
  return '숫자를 입력해주세요.'
}

function parseOptionalNumber(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null
  }
  const num = Number(value)
  return isNaN(num) ? null : num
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

function onClose() {
  panelStore.closePanel()
}

function onOpenDeleteDialog() {
  deleteConfirmDialog.value = true
}

async function onHandleSave() {
  if (!formRef.value) {
    return
  }

  const validationResult = await formRef.value.validate()
  if (!validationResult.valid) {
    return
  }

  isSaving.value = true
  try {
    const eventUser = getCurrentEventUser()
    const payload = {
      equipmentName: formData.equipmentName.trim(),
      portName: formData.portName.trim(),
      factoryName: formData.factoryName ? formData.factoryName.trim() : null,
      portNumber: parseOptionalNumber(formData.portNumber),
      transportMode: formData.transportMode ? formData.transportMode.trim() : null,
      portType: formData.portType ? formData.portType.trim() : null,
      detailPortType: formData.detailPortType ? formData.detailPortType.trim() : null,
      portUseType: formData.portUseType ? formData.portUseType.trim() : null,
      portRoleType: formData.portRoleType ? formData.portRoleType.trim() : null,
      workCenterName: formData.workCenterName ? formData.workCenterName.trim() : null,
      locationId: formData.locationId ? formData.locationId.trim() : null,
      connectedEquipmentName: formData.connectedEquipmentName
        ? formData.connectedEquipmentName.trim()
        : null,
      connectedPortName: formData.connectedPortName ? formData.connectedPortName.trim() : null,
      dataState: formData.dataState || null,
      checkOutState: formData.checkOutState ? formData.checkOutState.trim() : null,
      checkOutUser: formData.checkOutUser ? formData.checkOutUser.trim() : null,
      description: formData.description ? formData.description.trim() : null,
      eventName: isCreateMode.value ? 'CREATED' : 'UPDATED',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createPortDefApi(payload)
    } else {
      const safeId = String(formData.id)
      payload.id = safeId
      await updatePortDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save port definition failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) || t('common.saveFail')
    alert(errorMsg)
  } finally {
    isSaving.value = false
  }
}

async function onConfirmDelete() {
  if (!formData.id) {
    return
  }

  isDeleting.value = true
  try {
    const safeId = String(formData.id)
    const comment =
      formData.eventComment && formData.eventComment.trim() !== ''
        ? formData.eventComment.trim()
        : 'PortDef deleted'

    await deletePortDefsBatchApi([safeId], getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete port definition failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) ||
      t('common.deleteFail')
    alert(errorMsg)
  } finally {
    isDeleting.value = false
  }
}
</script>

<style scoped>
.form-container {
  height: 100%;
}
.action-buttons-container {
  background-color: #fafafa;
}
</style>
