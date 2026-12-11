<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력 (유니크 키): 제품 정의명 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.productDefName"
            :label="$t('views.modeling.productDef.productDefName')"
            :placeholder="$t('views.modeling.productDef.placeholderProductDefName')"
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
            :placeholder="$t('views.modeling.productDef.placeholderFactoryName')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 수량 및 비율 스펙 (BigDecimal 수치형) -->
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="formData.ratio"
            :label="$t('views.modeling.productDef.ratio')"
            type="number"
            step="any"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="4">
          <v-text-field
            v-model="formData.defaultReceiveQuantity"
            :label="$t('views.modeling.productDef.defaultReceiveQuantity')"
            type="number"
            step="any"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <v-col cols="12" sm="4">
          <v-text-field
            v-model="formData.toleranceVal"
            :label="$t('views.modeling.productDef.toleranceVal')"
            type="number"
            step="any"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalNumber]"
          ></v-text-field>
        </v-col>

        <!-- 기본 정보: 설명 1 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description1"
            :label="$t('views.modeling.productDef.description1')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.productDef.placeholderDescription1')"
          ></v-textarea>
        </v-col>

        <!-- 기본 정보: 설명 2 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description2"
            :label="$t('views.modeling.productDef.description2')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.productDef.placeholderDescription2')"
          ></v-textarea>
        </v-col>

        <!-- 이력/코멘트 정보 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.productDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.productDef.placeholderEventComment')"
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
  fetchProductDefByIdApi,
  createProductDefApi,
  updateProductDefApi,
  deleteProductDefsBatchApi,
} from '@/api/modeling/productDefApi'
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

const isCreateMode = computed(function () {
  return panelStore.mode === 'CREATE' || panelStore.mode === 'add'
})

const formData = reactive({
  id: '',
  productDefName: '',
  factoryName: '',
  description1: '',
  description2: '',
  ratio: null,
  defaultReceiveQuantity: null,
  toleranceVal: null,
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.productDefName = ''
  formData.factoryName = ''
  formData.description1 = ''
  formData.description2 = ''
  formData.ratio = null
  formData.defaultReceiveQuantity = null
  formData.toleranceVal = null
  formData.eventComment = ''
}

function applyItemToForm(item) {
  if (!item) {
    resetForm()
    return
  }
  formData.id = item.id !== null && item.id !== undefined ? String(item.id) : ''
  formData.productDefName = isCreateMode.value ? '' : item.productDefName || ''
  formData.factoryName = item.factoryName || ''
  formData.description1 = item.description1 || ''
  formData.description2 = item.description2 || ''
  formData.ratio = item.ratio !== null && item.ratio !== undefined ? item.ratio : null
  formData.defaultReceiveQuantity =
    item.defaultReceiveQuantity !== null && item.defaultReceiveQuantity !== undefined
      ? item.defaultReceiveQuantity
      : null
  formData.toleranceVal =
    item.toleranceVal !== null && item.toleranceVal !== undefined ? item.toleranceVal : null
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
    const detail = await fetchProductDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch product definition detail failed:', error)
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
      productDefName: formData.productDefName.trim(),
      factoryName: formData.factoryName ? formData.factoryName.trim() : null,
      description1: formData.description1 ? formData.description1.trim() : null,
      description2: formData.description2 ? formData.description2.trim() : null,
      ratio: parseOptionalNumber(formData.ratio),
      defaultReceiveQuantity: parseOptionalNumber(formData.defaultReceiveQuantity),
      toleranceVal: parseOptionalNumber(formData.toleranceVal),
      eventName: isCreateMode.value ? 'CREATED' : 'UPDATED',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createProductDefApi(payload)
    } else {
      const safeId = String(formData.id)
      payload.id = safeId
      await updateProductDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save product definition failed:', error)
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
        : 'ProductDef deleted'

    await deleteProductDefsBatchApi([safeId], getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete product definition failed:', error)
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
