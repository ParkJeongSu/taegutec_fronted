// src/api/modeling/materialDefApi.js
import axiosInstance from '@/api/index'

const BASE_PATH = '/v1/mng/material-def'

/**
 * 자재 정의(MaterialDef) 목록 조회 (페이징 및 검색 조건)
 * @param {Object} params - MaterialDefSearchCondition 필드 및 page, size, sort
 * @returns {Promise<Object>} Spring Page 응답
 */
export function fetchMaterialDefsApi(params) {
  return axiosInstance.get(BASE_PATH, { params: params })
}

/**
 * 자재 정의(MaterialDef) 단건 상세 조회
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @returns {Promise<Object>} MaterialDefResponse DTO
 */
export function fetchMaterialDefByIdApi(id) {
  const safeId = String(id)
  return axiosInstance.get(BASE_PATH + '/' + encodeURIComponent(safeId))
}

/**
 * 자재 정의(MaterialDef) 신규 등록
 * @param {Object} payload - MaterialDefCreateRequestDto
 * @returns {Promise<Object>} 생성된 MaterialDefResponse DTO
 */
export function createMaterialDefApi(payload) {
  return axiosInstance.post(BASE_PATH, payload)
}

/**
 * 자재 정의(MaterialDef) 정보 수정
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @param {Object} payload - MaterialDefUpdateRequestDto
 * @returns {Promise<Object>} 수정된 MaterialDefResponse DTO
 */
export function updateMaterialDefApi(id, payload) {
  const safeId = String(id)
  return axiosInstance.put(BASE_PATH + '/' + encodeURIComponent(safeId), payload)
}

/**
 * 자재 정의(MaterialDef) 단건 삭제
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @param {string} [eventUser] - 작업자 ID
 * @param {string} [eventComment] - 삭제 사유 코멘트
 * @returns {Promise<any>}
 */
export function deleteMaterialDefApi(id, eventUser, eventComment) {
  const safeId = String(id)
  const queryParams = {
    eventUser: eventUser || 'SYSTEM',
    eventComment: eventComment || 'MaterialDef deleted',
  }
  return axiosInstance.delete(BASE_PATH + '/' + encodeURIComponent(safeId), {
    params: queryParams,
  })
}

/**
 * 자재 정의(MaterialDef) 복수 삭제
 * @param {Array<string>} ids - 삭제할 TSID 배열 (각 요소 String 유지)
 * @param {string} [eventUser] - 작업자 ID
 * @param {string} [eventComment] - 삭제 사유 코멘트
 * @returns {Promise<any>}
 */
export function deleteMaterialDefsBatchApi(ids, eventUser, eventComment) {
  const stringIds = []
  if (Array.isArray(ids)) {
    for (let i = 0; i < ids.length; i++) {
      if (ids[i] !== null && ids[i] !== undefined && String(ids[i]).trim() !== '') {
        stringIds.push(String(ids[i]))
      }
    }
  }

  const payload = {
    ids: stringIds,
    eventName: 'REMOVED',
    eventUser: eventUser || 'SYSTEM',
    eventComment: eventComment || 'MaterialDef deleted',
  }

  return axiosInstance.delete(BASE_PATH + '/batch-delete', {
    data: payload,
  })
}
