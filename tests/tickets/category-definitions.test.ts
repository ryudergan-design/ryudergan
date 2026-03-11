import { describe, it, expect } from 'vitest'
import { TICKET_CATEGORIES } from '@/types/tickets'

describe('Validação de Definições de Categoria', () => {
  it('o código deve conter as categorias Suporte Geral e Solicitação de Serviço', () => {
    const names = TICKET_CATEGORIES.map(c => c.name)
    expect(names).toContain('Suporte Geral')
    expect(names).toContain('Solicitação de Serviço')
  })

  it('as categorias devem ter cores hexadecimais válidas', () => {
    TICKET_CATEGORIES.forEach(cat => {
      expect(cat.color).toMatch(/^#[0-9A-F]{6}$/i)
    })
  })
})
