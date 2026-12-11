<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력: 자재 정의명 (수정 모드에서도 활성화 유지) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.materialDefName"
            :label="$t('views.modeling.materialDef.materialDefName')"
            :placeholder="$t('views.modeling.materialDef.placeholderMaterialDefName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            required
          ></v-text-field>
        </v-col>

        <!-- 분류 및 그룹 매핑: 자재 분류 선택 -->
        <v-col cols="12" sm="6">
          <v-autocomplete
            v-model="formData.materialClassId"
            :items="materialClassOptions"
            item-title="materialClassDefName"
            item-value="id"
            :label="$t('views.modeling.materialDef.materialClassId')"
            :placeholder="$t('views.modeling.materialDef.placeholderMaterialClassId')"
            variant="outlined"
            density="compact"
            clearable
            :loading="isLoadingMaterialClasses"
          ></v-autocomplete>
        </v-col>

        <!-- 분류 및 그룹 매핑: 자재 그룹 ID -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.materialGroupId"
            :label="$t('views.modeling.materialDef.materialGroupId')"
            :placeholder="$t('views.modeling.materialDef.placeholderMaterialGroupId')"
            variant="outlined"
            density="compact"
            clearable
          ></v-text-field>
        </v-col>

        <!-- 속성 정보: 단위 -->
        <v-col cols="12" sm="6">
          <v-combobox
            v-model="formData.unit"
            :items="unitOptions"
            :label="$t('views.modeling.materialDef.unit')"
            :placeholder="$t('views.modeling.materialDef.placeholderUnit')"
            variant="outlined"
            density="compact"
            clearable
          ></v-combobox>
        </v-col>

        <!-- 속성 정보: 시리얼 추적 여부 -->
        <v-col cols="12" sm="6">
          <v-select
            v-model="formData.isSerialTracked"
            :items="serialTrackedOptions"
            :label="$t('views.modeling.materialDef.isSerialTracked')"
            variant="outlined"
            density="compact"
          ></v-select>
        </v-col>

        <!-- 비고 및 이력 정보: 설명 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.description"
            :label="$t('views.modeling.materialDef.description')"
            variant="outlined"
            density="compact"
            rows="3"
            :placeholder="$t('views.modeling.materialDef.placeholderDescription')"
          ></v-textarea>
        </v-col>

        <!-- 비고 및 이력 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.materialDef.eventComment')"
            variant="outlined"
            density="compact"
            rows="2"
            :placeholder="$t('views.modeling.materialDef.placeholderEventComment')"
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
  fetchMaterialDefByIdApi,
  createMaterialDefApi,
  updateMaterialDefApi,
  deleteMaterialDefApi,
} from '@/api/modeling/materialDefApi'
import { fetchMaterialClassDefsApi } from '@/api/modeling/materialClassDefApi'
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
const isLoadingMaterialClasses = ref(false)
const materialClassOptions = ref([])

const unitOptions = ['KG', 'EA', 'G', 'L']
const serialTrackedOptions = [
  { title: 'Y (추적)', value: 'Y' },
  { title: 'N (미추적)', value: 'N' },
]

const isCreateMode = computed(function () {
  return panelStore.mode === 'CREATE' || panelStore.mode === 'add'
})

const formData = reactive({
  id: '',
  materialDefName: '',
  materialClassId: null,
  materialGroupId: null,
  unit: '',
  isSerialTracked: 'N',
  description: '',
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.materialDefName = ''
  formData.materialClassId = null
  formData.materialGroupId = null
  formData.unit = ''
  formData.isSerialTracked = 'N'
  formData.description = ''
  formData.eventComment = ''
}

function applyItemToForm(item) {
  if (!item) {
    resetForm()
    return
  }
  formData.id = item.id !== null && item.id !== undefined ? String(item.id) : ''
  formData.materialDefName = isCreateMode.value ? '' : item.materialDefName || ''
  formData.materialClassId =
    item.materialClassId !== null &&
    item.materialClassId !== undefined &&
    String(item.materialClassId).trim() !== ''
      ? String(item.materialClassId)
      : null
  formData.materialGroupId =
    item.materialGroupId !== null &&
    item.materialGroupId !== undefined &&
    String(item.materialGroupId).trim() !== ''
      ? String(item.materialGroupId)
      : null
  formData.unit = item.unit || ''
  formData.isSerialTracked = item.isSerialTracked || 'N'
  formData.description = item.description || ''
  formData.eventComment = ''
}

async function loadMaterialClassOptions() {
  isLoadingMaterialClasses.value = true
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
    materialClassOptions.value = normalized
  } catch (error) {
    console.error('Fetch material class options failed:', error)
    materialClassOptions.value = []
  } finally {
    isLoadingMaterialClasses.value = false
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
    const detail = await fetchMaterialDefByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch material definition detail failed:', error)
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

function normalizeNullableStringId(value) {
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
      materialDefName: formData.materialDefName.trim(),
      materialClassId: normalizeNullableStringId(formData.materialClassId),
      materialGroupId: normalizeNullableStringId(formData.materialGroupId),
      unit: formData.unit ? String(formData.unit).trim() : null,
      isSerialTracked: formData.isSerialTracked || 'N',
      description: formData.description ? formData.description.trim() : null,
      eventName: isCreateMode.value ? 'CREATED' : 'UPDATED',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createMaterialDefApi(payload)
    } else {
      const safeId = String(formData.id)
      await updateMaterialDefApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save material definition failed:', error)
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
        : 'MaterialDef deleted'

    await deleteMaterialDefApi(safeId, getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete material definition failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) ||
      t('common.deleteFail')
    alert(errorMsg)
  } finally {
    isDeleting.value = false
  }
}

onMounted(function () {
  loadMaterialClassOptions()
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
