// src/api/modeling/productDefApi.js
import axiosInstance from '@/api/index'

const BASE_PATH = '/v1/mng/product-def'

/**
 * 제품 정의(ProductDef) 목록 조회 (페이징 및 검색 조건)
 * @param {Object} params - ProductDefSearchCondition 필드 및 page, size, sort
 * @returns {Promise<Object>} Spring Page 응답
 */
export function fetchProductDefsApi(params) {
  return axiosInstance.get(BASE_PATH, { params: params })
}

/**
 * 제품 정의(ProductDef) 단건 상세 조회
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @returns {Promise<Object>} ProductDef 상세 DTO
 */
export function fetchProductDefByIdApi(id) {
  const safeId = String(id)
  return axiosInstance.get(BASE_PATH + '/' + encodeURIComponent(safeId))
}

/**
 * 제품 정의(ProductDef) 신규 등록
 * @param {Object} payload - ProductDefSaveRequestDto
 * @returns {Promise<Object>} 생성된 ProductDef DTO
 */
export function createProductDefApi(payload) {
  return axiosInstance.post(BASE_PATH, payload)
}

/**
 * 제품 정의(ProductDef) 정보 수정
 * @param {string} id - 18자리 TSID (반드시 String 유지)
 * @param {Object} payload - ProductDefSaveRequestDto
 * @returns {Promise<Object>} 수정된 ProductDef DTO
 */
export function updateProductDefApi(id, payload) {
  const safeId = String(id)
  const requestBody = {
    ...payload,
    id: safeId,
  }
  return axiosInstance.put(BASE_PATH + '/' + encodeURIComponent(safeId), requestBody)
}

/**
 * 제품 정의(ProductDef) 복수/단건 삭제
 * @param {Array<string>} ids - 삭제할 TSID 배열 (각 요소 String 유지)
 * @param {string} [eventUser] - 작업자 ID
 * @param {string} [eventComment] - 삭제 사유 코멘트
 * @returns {Promise<any>}
 */
export function deleteProductDefsBatchApi(ids, eventUser, eventComment) {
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
    eventComment: eventComment || 'ProductDef deleted',
  }

  return axiosInstance.delete(BASE_PATH + '/batch-delete', {
    data: payload,
  })
}
