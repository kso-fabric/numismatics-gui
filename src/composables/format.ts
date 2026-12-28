export const formatNumber = (n: number | null | undefined) => n == null ? '—' : new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:3}).format(n)
export const formatPrice = (n: number | null | undefined) => n == null ? '—' : new Intl.NumberFormat('cs-CZ', {style:'currency',currency:'CZK',maximumFractionDigits:2}).format(n)
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error)
export const blank = (text: string) => text.trim() === '' ? null : text.trim()
