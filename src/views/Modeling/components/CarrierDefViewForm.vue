<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력 (유니크 키): 캐리어 정의명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.carrierDefName"
            :label="$t('views.modeling.carrierDef.carrierDefName')"
            :placeholder="$t('views.modeling.carrierDef.placeholderCarrierDefName')"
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
            :placeholder="$t('views.modeling.carrierDef.placeholderFactoryName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 캐리어 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.carrierType"
            :label="$t('views.modeling.carrierDef.carrierType')"
            :placeholder="$t('views.modeling.carrierDef.placeholderCarrierType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 세부 캐리어 유형 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.carrierDetailType"
            :label="$t('views.modeling.carrierDef.carrierDetailType')"
            :placeholder="$t('views.modeling.carrierDef.placeholderCarrierDetailType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 기본/분류 정보: 기본 적재 용량 (Integer) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.defaultCapacity"
            :label="$t('views.modeling.carrierDef.defaultCapacity')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <!-- 상태 정보: 데이터 상태 -->
        <v-col cols="12" sm="6">
          <v-select
            v-model="formData.dataState"
            :items="dataStateOptions"
            :label="$t('views.modeling.carrierDef.dataState')"
            variant="outlined"
            density="compact"
            clearable
          ></v-select>
        </v-col>

        <!-- 수명 및 세정 주기 제한 정보 (Integer) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.useCountLimit"
            :label="$t('views.modeling.carrierDef.useCountLimit')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.useDurationLimit"
            :label="$t('views.modeling.carrierDef.useDurationLimit')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.countLimitPerClean"
            :label="$t('views.modeling.carrierDef.countLimitPerClean')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.durationLimitPerClean"
            :label="$t('views.modeling.carrierDef.durationLimitPerClean')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.cleanCountLimit"
            :label="$t('views.modeling.carrierDef.cleanCountLimit')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutState -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutState"
            :label="$t('views.modeling.carrierDef.checkOutState')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 체크아웃 정보: checkOutUser -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.checkOutUser"
            :label="$t('views.modeling.carrierDef.checkOutUser')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 비고 및 이력 정보: 설명 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description"
            :label="$t('views.modeling.carrierDef.description')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.carrierDef.placeholderDescription')"
          ></v-textarea>
        </v-col>

        <!-- 비고 및 이력 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.carrierDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.carrierDef.placeholderEventComment')"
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
  fetchCarrierDefByIdApi,
  createCarrierDefApi,
  updateCarrierDefApi,
  deleteCarrierDefsBatchApi,
} from '@/api/modeling/carrierDefApi'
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
  carrierDefName: '',
  factoryName: '',
  carrierType: '',
  carrierDetailType: '',
  defaultCapacity: null,
  useCountLimit: null,
  useDurationLimit: null,
  countLimitPerClean: null,
  durationLimitPerClean: null,
  cleanCountLimit: null,
  dataState: 'CREATED',
  checkOutState: '',
  checkOutUser: '',
  description: '',
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.carrierDefName = ''
  formData.factoryName = ''
  formData.carrierType = ''
  formData.carrierDetailType = ''
  formData.defaultCapacity = null
  formData.useCountLimit = null
  formData.useDurationLimit = null
  formData.countLimitPerClean = null
  formData.durationLimitPerClean = null
  formData.cleanCountLimit = null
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
  formData.carrierDefName = isCreateMode.value ? '' : item.carrierDefName || ''
  formData.factoryName = item.factoryName || ''
  formData.carrierType = item.carrierType || ''
  formData.carrierDetailType = item.carrierDetailType || ''
  formData.defaultCapacity =
    item.defaultCapacity !== null && item.defaultCapacity !== undefined
      ? item.defaultCapacity
      : null
  formData.useCountLimit =
    item.useCountLimit !== null && item.useCountLimit !== undefined ? item.useCountLimit : null
  formData.useDurationLimit =
    item.useDurationLimit !== null && item.useDurationLimit !== undefined
      ? item.useDurationLimit
      : null
  formData.countLimitPerClean =
    item.countLimitPerClean !== null && item.countLimitPerClean !== undefined
      ? item.countLimitPerClean
      : null
  formData.durationLimitPerClean =
    item.durationLimitPerClean !== null && item.durationLimitPerClean !== undefined
      ? item.durationLimitPerClean
      : null
  formData.cleanCountLimit =
    item.cleanCountLimit !== null && item.cleanCountLimit !== undefined
      ? item.cleanCountLimit
      : null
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
    const detail = await fetchCarrierDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch carrier definition detail failed:', error)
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

function validateOptionalInteger(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return true
  }
  const num = Number(value)
  if (!isNaN(num) && Number.isInteger(num)) {
    return true
  }
  return '정수를 입력해주세요.'
}

function parseOptionalInteger(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null
  }
  const num = Number(value)
  return isNaN(num) ? null : Math.trunc(num)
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
      carrierDefName: formData.carrierDefName.trim(),
      factoryName: formData.factoryName ? formData.factoryName.trim() : null,
      carrierType: formData.carrierType ? formData.carrierType.trim() : null,
      carrierDetailType: formData.carrierDetailType ? formData.carrierDetailType.trim() : null,
      defaultCapacity: parseOptionalInteger(formData.defaultCapacity),
      useCountLimit: parseOptionalInteger(formData.useCountLimit),
      useDurationLimit: parseOptionalInteger(formData.useDurationLimit),
      countLimitPerClean: parseOptionalInteger(formData.countLimitPerClean),
      durationLimitPerClean: parseOptionalInteger(formData.durationLimitPerClean),
      cleanCountLimit: parseOptionalInteger(formData.cleanCountLimit),
      dataState: formData.dataState || null,
      checkOutState: formData.checkOutState ? formData.checkOutState.trim() : null,
      checkOutUser: formData.checkOutUser ? formData.checkOutUser.trim() : null,
      description: formData.description ? formData.description.trim() : null,
      eventName: isCreateMode.value ? 'CREATED' : 'UPDATED',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createCarrierDefApi(payload)
    } else {
      const safeId = String(formData.id)
      payload.id = safeId
      await updateCarrierDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save carrier definition failed:', error)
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
        : 'CarrierDef deleted'

    await deleteCarrierDefsBatchApi([safeId], getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete carrier definition failed:', error)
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
