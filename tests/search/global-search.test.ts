import { describe, it, expect } from 'vitest'
import { groupSearchResults, type RpcSearchRow } from '@/lib/queries/search'

describe('CommandPalette search', () => {
  const mockRows: RpcSearchRow[] = [
    {
      id: 'ticket-1',
      type: 'ticket',
      title: 'Problema no login',
      subtitle: 'Solicitante: Maria',
      snippet: 'Erro ao tentar <mark>login</mark> no sistema',
      metadata: { status: 'aberto' },
      rank: 0.9,
    },
    {
      id: 'ticket-2',
      type: 'ticket',
      title: 'Reset de senha',
      subtitle: 'Solicitante: Joao',
      snippet: null,
      metadata: { status: 'em_andamento' },
      rank: 0.7,
    },
    {
      id: 'article-1',
      type: 'article',
      title: 'Como resetar senha',
      subtitle: 'Base de Conhecimento',
      snippet: 'Para <mark>resetar</mark> sua senha...',
      metadata: { category: 'FAQ' },
      rank: 0.8,
    },
    {
      id: 'user-1',
      type: 'user',
      title: 'Maria Silva',
      subtitle: 'maria@empresa.com',
      snippet: null,
      metadata: {},
      rank: 0.6,
    },
  ]

  it('groups RPC results by type into GlobalSearchResult', () => {
    const result = groupSearchResults(mockRows)

    expect(result.tickets).toHaveLength(2)
    expect(result.articles).toHaveLength(1)
    expect(result.users).toHaveLength(1)

    expect(result.tickets[0].id).toBe('ticket-1')
    expect(result.tickets[1].id).toBe('ticket-2')
    expect(result.articles[0].id).toBe('article-1')
    expect(result.users[0].id).toBe('user-1')
  })

  it('preserves snippets in _snippets map by id', () => {
    const result = groupSearchResults(mockRows)

    expect(result._snippets['ticket-1']).toBe('Erro ao tentar <mark>login</mark> no sistema')
    expect(result._snippets['article-1']).toBe('Para <mark>resetar</mark> sua senha...')
    expect(result._snippets['ticket-2']).toBeUndefined()
    expect(result._snippets['user-1']).toBeUndefined()
  })

  it('returns empty arrays for empty input', () => {
    const result = groupSearchResults([])

    expect(result.tickets).toEqual([])
    expect(result.users).toEqual([])
    expect(result.articles).toEqual([])
    expect(result._snippets).toEqual({})
  })

  it('correctly maps metadata from RPC rows', () => {
    const result = groupSearchResults(mockRows)

    expect(result.tickets[0].metadata).toEqual({ status: 'aberto' })
    expect(result.articles[0].metadata).toEqual({ category: 'FAQ' })
  })
})
