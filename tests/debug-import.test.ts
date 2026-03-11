import { describe, it, expect } from 'vitest'
import { addComment } from '@/lib/actions/comment-actions'

describe('Debug: Safe Action Import', () => {
  it('should be a function or object with specific properties', () => {
    console.log('addComment type:', typeof addComment)
    console.log('addComment keys:', Object.keys(addComment || {}))
    expect(addComment).toBeDefined()
  })
})
