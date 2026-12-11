// src/api/modeling/zoneMappingApi.js
import axiosInstance from '@/api/index'

const BASE_PATH = '/v1/mng/zone-mapping'

/**
 * 존 매핑(ZoneMapping) 목록 조회 (페이징 및 검색 조건)
 * @param {Object} params - ZoneMappingSearchCondition 필드 및 page, size, sort
 * @returns {Promise<Object>} Spring Page 응답
 */
export function fetchZoneMappingsApi(params) {
  return axiosInstance.get(BASE_PATH, { params: params })
}

/**
 * 존 매핑(ZoneMapping) 단건 상세 조회
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @returns {Promise<Object>} ZoneMappingResponse DTO
 */
export function fetchZoneMappingByIdApi(id) {
  const safeId = String(id)
  return axiosInstance.get(BASE_PATH + '/' + encodeURIComponent(safeId))
}

/**
 * 존 매핑(ZoneMapping) 신규 등록
 * @param {Object} payload - ZoneMappingCreateRequestDto
 * @returns {Promise<Object>} 생성된 ZoneMappingResponse DTO
 */
export function createZoneMappingApi(payload) {
  return axiosInstance.post(BASE_PATH, payload)
}

/**
 * 존 매핑(ZoneMapping) 정보 수정
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @param {Object} payload - ZoneMappingUpdateRequestDto
 * @returns {Promise<Object>} 수정된 ZoneMappingResponse DTO
 */
export function updateZoneMappingApi(id, payload) {
  const safeId = String(id)
  return axiosInstance.put(BASE_PATH + '/' + encodeURIComponent(safeId), payload)
}

/**
 * 존 매핑(ZoneMapping) 단건 삭제
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @param {string} [eventUser] - 작업자 ID
 * @param {string} [eventComment] - 삭제 사유 코멘트
 * @returns {Promise<any>}
 */
export function deleteZoneMappingApi(id, eventUser, eventComment) {
  const safeId = String(id)
  const queryParams = {
    eventUser: eventUser || 'SYSTEM',
    eventComment: eventComment || 'ZoneMapping deleted',
  }
  return axiosInstance.delete(BASE_PATH + '/' + encodeURIComponent(safeId), {
    params: queryParams,
  })
}

/**
 * 존 매핑(ZoneMapping) 복수 삭제
 * @param {Array<string>} ids - 삭제할 TSID 배열 (각 요소 String 유지)
 * @param {string} [eventUser] - 작업자 ID
 * @param {string} [eventComment] - 삭제 사유 코멘트
 * @returns {Promise<any>}
 */
export function deleteZoneMappingsBatchApi(ids, eventUser, eventComment) {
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
    eventName: 'ZoneMappingDeleted',
    eventUser: eventUser || 'SYSTEM',
    eventComment: eventComment || 'ZoneMapping deleted',
  }

  return axiosInstance.delete(BASE_PATH + '/batch-delete', {
    data: payload,
  })
}

/**
 * 통합 품목(Item) 목록 조회 (itemName 콤보박스 연동용)
 * @param {Object} params - { page, size, ... }
 * @returns {Promise<Object>}
 */
export function fetchItemsApi(params) {
  return axiosInstance.get('/v1/mng/item', { params: params })
}
