<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력: 설비명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.equipmentName"
            :label="$t('views.modeling.equipmentDef.equipmentName')"
            :placeholder="$t('views.modeling.equipmentDef.placeholderEquipmentName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            :disabled="!isCreateMode"
            required
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 공장명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.factoryName"
            :label="$t('table.factoryName')"
            placeholder="예: insert, powder"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 설비 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.equipmentType"
            :label="$t('views.modeling.equipmentDef.equipmentType')"
            :placeholder="$t('views.modeling.equipmentDef.placeholderEquipmentType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 세부 설비 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.detailEquipmentType"
            :label="$t('views.modeling.equipmentDef.detailEquipmentType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 설비 그룹명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.equipmentGroupName"
            :label="$t('views.modeling.equipmentDef.equipmentGroupName')"
            :placeholder="$t('views.modeling.equipmentDef.placeholderEquipmentGroupName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 데이터 상태 -->
        <v-col cols="12" sm="6">
          <v-select
            v-model="formData.dataState"
            :items="dataStateOptions"
            :label="$t('views.modeling.equipmentDef.dataState')"
            variant="outlined"
            density="compact"
            clearable
          ></v-select>
        </v-col>

        <!-- 스펙/통신 정보: 벤더 ID -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.vendorId"
            :label="$t('views.modeling.equipmentDef.vendorId')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 모델 ID -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.modelId"
            :label="$t('views.modeling.equipmentDef.modelId')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 처리 용량 (숫자형) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.processCapacity"
            :label="$t('views.modeling.equipmentDef.processCapacity')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 컨테이너 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.containerType"
            :label="$t('views.modeling.equipmentDef.containerType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: PLC 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.plcType"
            :label="$t('views.modeling.equipmentDef.plcType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 라우트 키 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.routeKey"
            :label="$t('views.modeling.equipmentDef.routeKey')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 서버명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.serverName"
            :label="$t('views.modeling.equipmentDef.serverName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 스펙/통신 정보: 로컬 번호 (숫자형) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.localNo"
            :label="$t('views.modeling.equipmentDef.localNo')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutState -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutState"
            :label="$t('views.modeling.equipmentDef.checkOutState')"
            variant="outlined"
            density="compact"
            readonly
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutUser -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutUser"
            :label="$t('views.modeling.equipmentDef.checkOutUser')"
            variant="outlined"
            density="compact"
            readonly
          ></v-text-field>
        </v-col>

        <!-- 이력/비고 정보: 설명 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description"
            :label="$t('views.modeling.equipmentDef.description')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.equipmentDef.placeholderDescription')"
          ></v-textarea>
        </v-col>

        <!-- 이력/비고 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.equipmentDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.equipmentDef.placeholderEventComment')"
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
  fetchEquipmentDefByIdApi,
  createEquipmentDefApi,
  updateEquipmentDefApi,
  deleteEquipmentDefsBatchApi,
} from '@/api/modeling/equipmentDefApi'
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
  factoryName: '',
  equipmentType: '',
  detailEquipmentType: '',
  equipmentGroupName: '',
  dataState: 'CREATED',
  vendorId: '',
  modelId: '',
  processCapacity: null,
  containerType: '',
  plcType: '',
  routeKey: '',
  serverName: '',
  localNo: null,
  checkOutState: '',
  checkOutUser: '',
  description: '',
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.equipmentName = ''
  formData.factoryName = ''
  formData.equipmentType = ''
  formData.detailEquipmentType = ''
  formData.equipmentGroupName = ''
  formData.dataState = 'CREATED'
  formData.vendorId = ''
  formData.modelId = ''
  formData.processCapacity = null
  formData.containerType = ''
  formData.plcType = ''
  formData.routeKey = ''
  formData.serverName = ''
  formData.localNo = null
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
  formData.factoryName = item.factoryName || ''
  formData.equipmentType = item.equipmentType || ''
  formData.detailEquipmentType = item.detailEquipmentType || ''
  formData.equipmentGroupName = item.equipmentGroupName || ''
  formData.dataState = item.dataState || 'CREATED'
  formData.vendorId = item.vendorId || ''
  formData.modelId = item.modelId || ''
  formData.processCapacity =
    item.processCapacity !== null && item.processCapacity !== undefined
      ? item.processCapacity
      : null
  formData.containerType = item.containerType || ''
  formData.plcType = item.plcType || ''
  formData.routeKey = item.routeKey || ''
  formData.serverName = item.serverName || ''
  formData.localNo = item.localNo !== null && item.localNo !== undefined ? item.localNo : null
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
    const detail = await fetchEquipmentDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch equipment definition detail failed:', error)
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
      factoryName: formData.factoryName ? formData.factoryName.trim() : null,
      equipmentType: formData.equipmentType ? formData.equipmentType.trim() : null,
      detailEquipmentType: formData.detailEquipmentType
        ? formData.detailEquipmentType.trim()
        : null,
      equipmentGroupName: formData.equipmentGroupName ? formData.equipmentGroupName.trim() : null,
      dataState: formData.dataState || null,
      vendorId: formData.vendorId ? formData.vendorId.trim() : null,
      modelId: formData.modelId ? formData.modelId.trim() : null,
      processCapacity: parseOptionalNumber(formData.processCapacity),
      containerType: formData.containerType ? formData.containerType.trim() : null,
      plcType: formData.plcType ? formData.plcType.trim() : null,
      routeKey: formData.routeKey ? formData.routeKey.trim() : null,
      serverName: formData.serverName ? formData.serverName.trim() : null,
      localNo: parseOptionalNumber(formData.localNo),
      checkOutState: formData.checkOutState || null,
      checkOutUser: formData.checkOutUser || null,
      description: formData.description ? formData.description.trim() : null,
      eventName: isCreateMode.value ? 'EquipmentDefCreated' : 'EquipmentDefModified',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createEquipmentDefApi(payload)
    } else {
      const safeId = String(formData.id)
      payload.id = safeId
      await updateEquipmentDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save equipment definition failed:', error)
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
        : 'EquipmentDef deleted'

    await deleteEquipmentDefsBatchApi([safeId], getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete equipment definition failed:', error)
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
