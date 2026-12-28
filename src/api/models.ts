// Generated from openapi/numismatics-0.7.2.json. Do not edit by hand.

export interface ManifestDTO {
    format: "fabric-numismatics"
    version: 3
    exportedAt: string
    serviceVersion: string
    files: Array<ManifestFileDTO>
}

export interface ManifestFileDTO {
    fileId: string
    contentType: string
    contentHash: string
}

export interface ImportReportDTO {
    dryRun: boolean
    periodCount: number
    rulerCount: number
    recordCount: number
    coinCount: number
    imageCount: number
    warnings: Array<string>
}

export interface CreateCoinRequest {
    periodIds: Array<string>
    rulerIds: Array<string>
    denomination: string
    fraction?: string
    mintYear?: string
    mint?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    defectDescription?: string
    metal: Metal
    prescribedFineness?: string
    weight?: number
    averageWeight?: number
    diameter?: number
    averageDiameter?: number
    purchasePrice?: number
    purchaseSource?: string
    quantity: number
    notes?: string
}

export interface UpdateCoinRequest {
    periodIds?: Array<string> | null
    rulerIds?: Array<string> | null
    denomination?: string | null
    fraction?: string | null
    mintYear?: string | null
    mint?: string | null
    mintMaster?: string | null
    mintMark?: string | null
    catalogReference?: string | null
    condition?: string | null
    defectDescription?: string | null
    metal?: Metal | null
    prescribedFineness?: string | null
    weight?: number | null
    averageWeight?: number | null
    diameter?: number | null
    averageDiameter?: number | null
    purchasePrice?: number | null
    purchaseSource?: string | null
    quantity?: number | null
    notes?: string | null
}

export interface CoinDTO {
    id: string
    periodIds: Array<string>
    rulerIds: Array<string>
    denomination: string
    fraction: string | null
    mintYear: string | null
    mint: string | null
    mintMaster: string | null
    mintMark: string | null
    catalogReference: string | null
    condition: string | null
    defectDescription: string | null
    metal: Metal
    prescribedFineness: string | null
    weight: number | null
    averageWeight: number | null
    diameter: number | null
    averageDiameter: number | null
    purchasePrice: number | null
    purchaseSource: string | null
    quantity: number
    notes: string | null
    photoFileId: string | null
    mintMarkFileId: string | null
    createdAt: string
    updatedAt: string
}

export type CoinSort = "RULER_NAME" | "PERIOD_NAME" | "DENOMINATION" | "FRACTION" | "MINT_YEAR" | "MINT" | "MINT_MASTER" | "CATALOG_REFERENCE" | "CONDITION" | "METAL" | "WEIGHT" | "AVERAGE_WEIGHT" | "DIAMETER" | "AVERAGE_DIAMETER" | "PURCHASE_PRICE" | "PURCHASE_SOURCE" | "QUANTITY" | "CREATED_AT" | "UPDATED_AT"

export interface CoinListDTO {
    items: Array<CoinDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export type Metal = string

export interface Problem {
    type?: string
    title: string
    status: number
    detail?: string
    instance?: string
    code: string
    errors?: Array<{ field: string; message: string }>
}

export type SortOrder = "ASC" | "DESC"

export interface CreatePeriodRequest {
    name: string
    shortName?: string
    defaultMint?: string
    defaultMetal?: Metal
    defaultNominal?: string
    order: number
}

export interface UpdatePeriodRequest {
    name?: string | null
    shortName?: string | null
    defaultMint?: string | null
    defaultMetal?: Metal | null
    defaultRuler?: string | null
    defaultNominal?: string | null
    order?: number | null
}

export interface PeriodDTO {
    id: string
    name: string
    shortName: string | null
    defaultMint: string | null
    defaultMetal: Metal | null
    defaultRuler: string | null
    defaultNominal: string | null
    order: number
    createdAt: string
    updatedAt: string
}

export type PeriodSort = "ORDER" | "NAME" | "SHORT_NAME" | "CREATED_AT" | "UPDATED_AT"

export interface PeriodListDTO {
    items: Array<PeriodDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface CreateRulerRequest {
    periodIds: Array<string>
    name: string
    lifeSpan?: string
    reign?: string
    monetaryReform?: string
}

export interface UpdateRulerRequest {
    periodIds?: Array<string> | null
    name?: string | null
    lifeSpan?: string | null
    reign?: string | null
    monetaryReform?: string | null
}

export interface RulerDTO {
    id: string
    periodIds: Array<string>
    name: string
    lifeSpan: string | null
    reign: string | null
    monetaryReform: string | null
    portraitFileId: string | null
    createdAt: string
    updatedAt: string
}

export type RulerSort = "NAME" | "PERIOD_NAME" | "CREATED_AT" | "UPDATED_AT"

export interface RulerListDTO {
    items: Array<RulerDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface CollectionSummaryDTO {
    recordCount: number
    coinCount: number
    pricedRecordCount: number
    rulerCount: number
    mintCount: number
    coinPhotoCount: number
    rulerPortraitCount: number
    mintMarkPhotoCount: number
    totalPurchasePrice: number
}

export interface MetalStatisticsDTO {
    metal: Metal
    recordCount: number
    coinCount: number
    pricedRecordCount: number
    totalPurchasePrice: number
}

export interface MetalStatisticsListDTO {
    items: Array<MetalStatisticsDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface RulerStatisticsDTO {
    rulerId: string
    rulerName: string
    recordCount: number
    coinCount: number
    pricedRecordCount: number
    totalPurchasePrice: number
    averagePurchasePrice: number | null
}

export interface RulerStatisticsListDTO {
    items: Array<RulerStatisticsDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface MintStatisticsDTO {
    mint: string | null
    recordCount: number
    coinCount: number
    pricedRecordCount: number
    totalPurchasePrice: number
    sharePercent: number
}

export interface MintStatisticsListDTO {
    items: Array<MintStatisticsDTO>
    total: number
    page: number
    limit: number
    totalPages: number
}

export interface ListPeriodsQuery {
    name?: string
    shortName?: string
    defaultMint?: string
    defaultMetal?: Metal
    rulerIds?: Array<string>
    defaultRuler?: string
    defaultNominal?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    sort?: PeriodSort
    order?: SortOrder
    limit?: number
    page?: number
}

export interface ListRulersQuery {
    periodIds?: Array<string>
    name?: string
    lifeSpan?: string
    reign?: string
    monetaryReform?: string
    hasPortrait?: boolean
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    sort?: RulerSort
    order?: SortOrder
    limit?: number
    page?: number
}

export interface ListCoinsQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    sort?: CoinSort
    order?: SortOrder
    limit?: number
    page?: number
}

export interface GetSummaryStatisticsQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
}

export interface GetMetalStatisticsQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    limit?: number
    page?: number
}

export interface GetRulerStatisticsQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    limit?: number
    page?: number
}

export interface GetMintStatisticsQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    limit?: number
    page?: number
}

export interface ImportCollectionQuery {
    dryRun?: boolean
}

export interface ExportCoinsCsvQuery {
    periodIds?: Array<string>
    rulerIds?: Array<string>
    mint?: string
    metal?: Metal
    hasPrice?: boolean
    hasPhoto?: boolean
    denomination?: string
    fraction?: string
    mintYear?: string
    rulerName?: string
    mintMaster?: string
    mintMark?: string
    catalogReference?: string
    condition?: string
    prescribedFineness?: string
    purchaseSource?: string
    notes?: string
    defectDescription?: string
    hasMintMarkPhoto?: boolean
    minPurchasePrice?: number
    maxPurchasePrice?: number
    minQuantity?: number
    maxQuantity?: number
    minWeight?: number
    maxWeight?: number
    minAverageWeight?: number
    maxAverageWeight?: number
    minDiameter?: number
    maxDiameter?: number
    minAverageDiameter?: number
    maxAverageDiameter?: number
    search?: string
    createdFrom?: string
    createdTo?: string
    updatedFrom?: string
    updatedTo?: string
    sort?: CoinSort
    order?: SortOrder
}

