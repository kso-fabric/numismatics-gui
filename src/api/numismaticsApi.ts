import type {
    CoinDTO, CoinListDTO, CreateCoinRequest, UpdateCoinRequest, ListCoinsQuery,
    PeriodDTO, PeriodListDTO, CreatePeriodRequest, UpdatePeriodRequest, ListPeriodsQuery,
    RulerDTO, RulerListDTO, CreateRulerRequest, UpdateRulerRequest, ListRulersQuery,
    CollectionSummaryDTO, MetalStatisticsListDTO, RulerStatisticsListDTO, MintStatisticsListDTO,
    GetSummaryStatisticsQuery, GetMetalStatisticsQuery, GetRulerStatisticsQuery, GetMintStatisticsQuery,
    ExportCoinsCsvQuery, ImportReportDTO
} from './models'

const BASE_URL = '/numismatics-api/v1'
const STORAGE_URL = '/storage-api/v1'

export class ApiError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message)
        this.name = 'ApiError'
    }
}

export function queryString(params: object = {}): string {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '') continue
        if (Array.isArray(value)) {
            for (const item of value) query.append(key, String(item))
        } else {
            query.append(key, String(value))
        }
    }
    const value = query.toString()
    return value ? '?' + value : ''
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(BASE_URL + path, options)
    if (!response.ok) {
        const problem = await response.json().catch(() => null)
        throw new ApiError(response.status, problem?.detail || problem?.message ||
            `HTTP ${response.status}: ${response.statusText}`)
    }
    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
}
const entityPath = (collection: string, id: string) => `/${collection}/${encodeURIComponent(id)}`
const json = (method: string, body: unknown): RequestInit => ({
    method,
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
})

export const listCoins = (query: ListCoinsQuery = {}) => request<CoinListDTO>('/coin' + queryString(query))
export const getCoin = (id: string) => request<CoinDTO>(entityPath('coin',id))
export const createCoin = (body: CreateCoinRequest) => request<CoinDTO>('/coin',json('POST',body))
export const updateCoin = (id: string, body: UpdateCoinRequest) => request<CoinDTO>(entityPath('coin',id),json('PATCH',body))
export const deleteCoin = (id: string) => request<void>(entityPath('coin',id),{method:'DELETE'})

export const listPeriods = (query: ListPeriodsQuery = {}) => request<PeriodListDTO>('/period' + queryString(query))
export const getPeriod = (id: string) => request<PeriodDTO>(entityPath('period',id))
export const createPeriod = (body: CreatePeriodRequest) => request<PeriodDTO>('/period',json('POST',body))
export const updatePeriod = (id: string, body: UpdatePeriodRequest) => request<PeriodDTO>(entityPath('period',id),json('PATCH',body))
export const deletePeriod = (id: string) => request<void>(entityPath('period',id),{method:'DELETE'})

export const listRulers = (query: ListRulersQuery = {}) => request<RulerListDTO>('/ruler' + queryString(query))
export const getRuler = (id: string) => request<RulerDTO>(entityPath('ruler',id))
export const createRuler = (body: CreateRulerRequest) => request<RulerDTO>('/ruler',json('POST',body))
export const updateRuler = (id: string, body: UpdateRulerRequest) => request<RulerDTO>(entityPath('ruler',id),json('PATCH',body))
export const deleteRuler = (id: string) => request<void>(entityPath('ruler',id),{method:'DELETE'})

export type MediaSlot = 'photo' | 'mint-mark' | 'portrait'
export const supportedMediaTypes = ['image/jpeg','image/png','image/webp']
export async function uploadMedia(id: string, slot: MediaSlot, file: File): Promise<void> {
    if (!supportedMediaTypes.includes(file.type)) {
        throw new Error('Podporované formáty fotografií: JPEG, PNG a WebP.')
    }
    const owner = slot === 'portrait' ? 'ruler' : 'coin'
    // Hash is optional. On HTTPS/localhost include the SHA-256 integrity header.
    const headers: Record<string,string> = {
        'Content-Type':'application/octet-stream',
        'X-Content-Type':file.type
    }
    if (globalThis.crypto?.subtle) {
        const bytes = await globalThis.crypto.subtle.digest('SHA-256', await file.arrayBuffer())
        headers['X-Content-SHA256'] = Array.from(new Uint8Array(bytes), v=>v.toString(16).padStart(2,'0')).join('')
    }
    await request<CoinDTO | RulerDTO>(entityPath(owner,id)+'/'+slot, {method:'PUT',headers,body:file})
}
export function deleteMedia(id: string,slot: MediaSlot) {
    return request<void>(entityPath(slot==='portrait'?'ruler':'coin',id)+'/'+slot, {method:'DELETE'})
}
export function mediaUrl(fileId: string, revision?: number) {
    return STORAGE_URL + '/files/' + encodeURIComponent(fileId) + '/content' + queryString({v:revision})
}

export const getSummary = (query: GetSummaryStatisticsQuery = {}) => request<CollectionSummaryDTO>('/statistics/summary'+queryString(query))
export const getMetalStatistics = (query: GetMetalStatisticsQuery = {}) => request<MetalStatisticsListDTO>('/statistics/metal'+queryString(query))
export const getRulerStatistics = (query: GetRulerStatisticsQuery = {}) => request<RulerStatisticsListDTO>('/statistics/ruler'+queryString(query))
export const getMintStatistics = (query: GetMintStatisticsQuery = {}) => request<MintStatisticsListDTO>('/statistics/mint'+queryString(query))

export async function allPages<T>(load: (page: number,limit: number)=>Promise<{items:T[],totalPages:number}>): Promise<T[]> {
    const items:T[]=[]
    for(let page=0; ;page++) {
        const result=await load(page,1000)
        items.push(...result.items)
        if(page+1>=result.totalPages || result.items.length===0) return items
    }
}
export const allPeriods = () => allPages((page,limit)=>listPeriods({page,limit,sort:'ORDER',order:'ASC'}))
export const allRulers = () => allPages((page,limit)=>listRulers({page,limit,sort:'NAME',order:'ASC'}))

export const exportZipUrl = () => BASE_URL + '/export/zip'
export const exportCsvUrl = (query: ExportCoinsCsvQuery) => BASE_URL + '/export/csv'+queryString(query)
export const importZip = (file: File, dryRun = true) => request<ImportReportDTO>('/import/zip'+queryString({dryRun}),{
    method:'POST', headers:{'Content-Type':'application/zip'}, body:file
})
