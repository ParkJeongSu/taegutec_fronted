<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력: 자재 분류 정의명 (수정 모드에서도 활성화 유지) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.materialClassDefName"
            :label="$t('views.modeling.materialClassDef.materialClassDefName')"
            :placeholder="$t('views.modeling.materialClassDef.placeholderMaterialClassDefName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            required
          ></v-text-field>
        </v-col>

        <!-- 분류 계층 및 상세 정보: 자재 분류 타입 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.materialClassType"
            :label="$t('views.modeling.materialClassDef.materialClassType')"
            :placeholder="$t('views.modeling.materialClassDef.placeholderMaterialClassType')"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-col>

        <!-- 분류 계층 및 상세 정보: 상위 분류 선택 -->
        <v-col cols="12" sm="6">
          <v-autocomplete
            v-model="formData.parentClassId"
            :items="availableParentOptions"
            item-title="materialClassDefName"
            item-value="id"
            :label="$t('views.modeling.materialClassDef.parentClassId')"
            :placeholder="$t('views.modeling.materialClassDef.placeholderParentClassId')"
            variant="outlined"
            density="compact"
            clearable
            :loading="isLoadingParents"
          ></v-autocomplete>
        </v-col>

        <!-- 분류 계층 및 상세 정보: 분류 레벨 (Integer) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.classLevel"
            :label="$t('views.modeling.materialClassDef.classLevel')"
            :placeholder="$t('views.modeling.materialClassDef.placeholderClassLevel')"
            type="number"
            variant="outlined"
            density="compact"
            :rules="[validateOptionalInteger]"
          ></v-text-field>
        </v-col>

        <!-- 비고 및 이력 정보: 설명 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description"
            :label="$t('views.modeling.materialClassDef.description')"
            variant="outlined"
            density="compact"
            rows="3"
            :placeholder="$t('views.modeling.materialClassDef.placeholderDescription')"
          ></v-textarea>
        </v-col>

        <!-- 비고 및 이력 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.materialClassDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.materialClassDef.placeholderEventComment')"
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
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { usePanelStore } from '@/stores/panelStore'
import { useAuthStore } from '@/stores/auth'
import {
  fetchMaterialClassDefsApi,
  fetchMaterialClassDefByIdApi,
  createMaterialClassDefApi,
  updateMaterialClassDefApi,
  deleteMaterialClassDefApi,
} from '@/api/modeling/materialClassDefApi'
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
const isLoadingParents = ref(false)
const parentOptions = ref([])

const isCreateMode = computed(function () {
  return panelStore.mode === 'CREATE' || panelStore.mode === 'add'
})

const formData = reactive({
  id: '',
  materialClassDefName: '',
  materialClassType: '',
  parentClassId: null,
  classLevel: null,
  description: '',
  eventComment: '',
})

// 수정 모드일 때는 자기 자신(formData.id)을 상위 분류 선택 후보에서 제외
const availableParentOptions = computed(function () {
  const list = parentOptions.value || []
  const result = []
  const selfId = formData.id ? String(formData.id) : ''

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    if (item && item.id) {
      const itemId = String(item.id)
      if (isCreateMode.value || itemId !== selfId) {
        result.push({
          id: itemId,
          materialClassDefName: item.materialClassDefName || itemId,
        })
      }
    }
  }

  return result
})

function resetForm() {
  formData.id = ''
  formData.materialClassDefName = ''
  formData.materialClassType = ''
  formData.parentClassId = null
  formData.classLevel = null
  formData.description = ''
  formData.eventComment = ''
}

function applyItemToForm(item) {
  if (!item) {
    resetForm()
    return
  }
  formData.id = item.id !== null && item.id !== undefined ? String(item.id) : ''
  formData.materialClassDefName = isCreateMode.value ? '' : item.materialClassDefName || ''
  formData.materialClassType = item.materialClassType || ''
  formData.parentClassId =
    item.parentClassId !== null &&
    item.parentClassId !== undefined &&
    String(item.parentClassId).trim() !== ''
      ? String(item.parentClassId)
      : null
  formData.classLevel =
    item.classLevel !== null && item.classLevel !== undefined ? item.classLevel : null
  formData.description = item.description || ''
  formData.eventComment = ''
}

async function loadParentOptions() {
  isLoadingParents.value = true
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

    const normalized = []
    for (let i = 0; i < list.length; i++) {
      const item = list[i]
      if (item && item.id !== null && item.id !== undefined) {
        normalized.push({
          id: String(item.id),
          materialClassDefName: item.materialClassDefName || String(item.id),
        })
      }
    }
    parentOptions.value = normalized
  } catch (error) {
    console.error('Fetch parent material class options failed:', error)
    parentOptions.value = []
  } finally {
    isLoadingParents.value = false
  }
}

async function loadDetailIfNeeded(item) {
  if (!item || isCreateMode.value) {
    return
  }
  if (item.id === null || item.id === undefined || String(item.id).trim() === '') {
    return
  }
  try {
    const detail = await fetchMaterialClassDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch material class definition detail failed:', error)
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

function normalizeParentClassId(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null
  }
  return String(value).trim()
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
      materialClassDefName: formData.materialClassDefName.trim(),
      materialClassType: formData.materialClassType ? formData.materialClassType.trim() : null,
      parentClassId: normalizeParentClassId(formData.parentClassId),
      classLevel: parseOptionalInteger(formData.classLevel),
      description: formData.description ? formData.description.trim() : null,
      eventName: isCreateMode.value ? 'CREATED' : 'UPDATED',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createMaterialClassDefApi(payload)
    } else {
      const safeId = String(formData.id)
      await updateMaterialClassDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save material class definition failed:', error)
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
        : 'Material class def deleted'

    await deleteMaterialClassDefApi(safeId, getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete material class definition failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) ||
      t('common.deleteFail')
    alert(errorMsg)
  } finally {
    isDeleting.value = false
  }
}

onMounted(function () {
  loadParentOptions()
})
</script>

<style scoped>
.form-container {
  height: 100%;
}
.action-buttons-container {
  background-color: #fafafa;
}
</style>
