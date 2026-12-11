<template>
  <div class="form-container d-flex flex-column fill-height">
    <!-- 입력 폼 영역 -->
    <v-form ref="formRef" class="flex-grow-1 overflow-y-auto pa-4">
      <v-row density="comfortable">
        <!-- 필수 입력: 존 이름 (수정 모드에서도 변경 가능) -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.zoneName"
            :label="$t('views.modeling.zoneMapping.zoneName')"
            :placeholder="$t('views.modeling.zoneMapping.placeholderZoneName')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            required
          ></v-text-field>
        </v-col>

        <!-- 필수 입력: 오더 라인 번호 -->
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="formData.orderLineNumber"
            :label="$t('views.modeling.zoneMapping.orderLineNumber')"
            :placeholder="$t('views.modeling.zoneMapping.placeholderOrderLineNumber')"
            variant="outlined"
            density="compact"
            :rules="[validateRequired]"
            required
          ></v-text-field>
        </v-col>

        <!-- 선택 입력 (콤보박스 연동): 아이템 이름 -->
        <v-col cols="12">
          <v-combobox
            v-model="formData.itemName"
            :items="itemOptions"
            :label="$t('views.modeling.zoneMapping.itemName')"
            :placeholder="$t('views.modeling.zoneMapping.placeholderItemName')"
            variant="outlined"
            density="compact"
            clearable
            :loading="isLoadingItems"
          ></v-combobox>
        </v-col>

        <!-- 이력/비고 정보: 변경/삭제 사유 코멘트 -->
        <v-col cols="12">
          <v-textarea
            v-model="formData.eventComment"
            :label="$t('views.modeling.zoneMapping.eventComment')"
            variant="outlined"
            density="compact"
            rows="3"
            :placeholder="$t('views.modeling.zoneMapping.placeholderEventComment')"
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
  fetchZoneMappingByIdApi,
  createZoneMappingApi,
  updateZoneMappingApi,
  deleteZoneMappingApi,
  fetchItemsApi,
} from '@/api/modeling/zoneMappingApi'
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
const isLoadingItems = ref(false)
const itemOptions = ref([])

const isCreateMode = computed(function () {
  return panelStore.mode === 'CREATE' || panelStore.mode === 'add'
})

const formData = reactive({
  id: '',
  zoneName: '',
  itemName: null,
  orderLineNumber: '',
  eventComment: '',
})

function resetForm() {
  formData.id = ''
  formData.zoneName = ''
  formData.itemName = null
  formData.orderLineNumber = ''
  formData.eventComment = ''
}

function applyItemToForm(item) {
  if (!item) {
    resetForm()
    return
  }
  formData.id = item.id !== null && item.id !== undefined ? String(item.id) : ''
  formData.zoneName = item.zoneName || ''
  formData.itemName =
    item.itemName !== null && item.itemName !== undefined && String(item.itemName).trim() !== ''
      ? String(item.itemName)
      : null
  formData.orderLineNumber = item.orderLineNumber || ''
  formData.eventComment = item.eventComment || ''
}

async function loadItemOptions() {
  isLoadingItems.value = true
  try {
    const response = await fetchItemsApi({ page: 0, size: 1000 })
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

    const seen = {}
    const names = []
    for (let i = 0; i < list.length; i++) {
      const row = list[i]
      const name = row && row.itemName ? String(row.itemName).trim() : ''
      if (name !== '' && !seen[name]) {
        seen[name] = true
        names.push(name)
      }
    }
    itemOptions.value = names
  } catch (error) {
    console.error('Fetch item options failed:', error)
    itemOptions.value = []
  } finally {
    isLoadingItems.value = false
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
    const detail = await fetchZoneMappingByIdApi(String(item.id))
    const resolved = detail && detail.data ? detail.data : detail
    if (resolved && typeof resolved === 'object') {
      applyItemToForm(resolved)
    }
  } catch (error) {
    console.error('Fetch zone mapping detail failed:', error)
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
    const normalizedItemName =
      formData.itemName !== null &&
      formData.itemName !== undefined &&
      String(formData.itemName).trim() !== ''
        ? String(formData.itemName).trim()
        : null

    const payload = {
      zoneName: formData.zoneName.trim(),
      itemName: normalizedItemName,
      orderLineNumber: formData.orderLineNumber.trim(),
      eventName: isCreateMode.value ? 'ZoneMappingCreated' : 'ZoneMappingModified',
      eventUser: eventUser,
      eventComment: formData.eventComment ? formData.eventComment.trim() : null,
    }

    if (isCreateMode.value) {
      await createZoneMappingApi(payload)
    } else {
      const safeId = String(formData.id)
      await updateZoneMappingApi(safeId, payload)
    }

    alert(t('common.saveSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess(payload, isCreateMode.value ? 'CREATE' : 'UPDATE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Save zone mapping failed:', error)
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
        : 'ZoneMapping deleted'

    await deleteZoneMappingApi(safeId, getCurrentEventUser(), comment)
    alert(t('common.deleteSuccess'))

    if (typeof panelStore.onSuccess === 'function') {
      panelStore.onSuccess({ id: safeId }, 'DELETE')
    }
    panelStore.closePanel()
  } catch (error) {
    console.error('Delete zone mapping failed:', error)
    const errorMsg =
      (error.response && error.response.data && error.response.data.message) ||
      t('common.deleteFail')
    alert(errorMsg)
  } finally {
    isDeleting.value = false
  }
}

onMounted(function () {
  loadItemOptions()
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
