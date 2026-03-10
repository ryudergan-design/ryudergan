import { formatDistanceToNow, format } from "date-fns"
import { ptBR } from "date-fns/locale"

/**
 * Returns a relative date string in pt-BR (e.g., "ha 2 horas").
 */
export function relativeDate(date: string | Date): string {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: ptBR,
  })
}

/**
 * Returns a full formatted date string in pt-BR
 * (e.g., "05 de marco de 2026 as 14:30").
 */
export function fullDate(date: string | Date): string {
  return format(new Date(date), "dd 'de' MMMM 'de' yyyy 'as' HH:mm", {
    locale: ptBR,
  })
}
