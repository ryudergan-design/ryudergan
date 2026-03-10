import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient, mockUser } from '../../../tests/helpers/supabase-mock'

describe('Portal: KB Suggestions (PORT-06)', () => {
  it.todo('calls search_knowledge_articles RPC when query >= 3 chars')
  it.todo('does not search when query < 3 chars')
  it.todo('debounces search calls by 300ms')
})
