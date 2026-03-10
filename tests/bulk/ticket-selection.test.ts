import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTicketSelection } from '@/hooks/use-ticket-selection'

const IDS = ['t1', 't2', 't3']

describe('useTicketSelection', () => {
  it('starts with empty selection', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))
    expect(result.current.selected.size).toBe(0)
    expect(result.current.hasSelection).toBe(false)
    expect(result.current.selectAllInView).toBe(false)
  })

  it('toggle adds/removes ticket id', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))

    act(() => result.current.toggle('t1'))
    expect(result.current.selected.has('t1')).toBe(true)
    expect(result.current.selectedCount).toBe(1)

    act(() => result.current.toggle('t1'))
    expect(result.current.selected.has('t1')).toBe(false)
    expect(result.current.selectedCount).toBe(0)
  })

  it('togglePage selects all visible ids', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))

    act(() => result.current.togglePage())
    expect(result.current.selectedCount).toBe(3)
    expect(result.current.isAllPageSelected).toBe(true)
  })

  it('togglePage deselects all when all visible are selected', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))

    act(() => result.current.togglePage()) // select all
    act(() => result.current.togglePage()) // deselect all
    expect(result.current.selectedCount).toBe(0)
    expect(result.current.isAllPageSelected).toBe(false)
  })

  it('clear empties selection and resets selectAllInView', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))

    act(() => {
      result.current.togglePage()
      result.current.setSelectAllInView(true)
    })
    expect(result.current.selectAllInView).toBe(true)

    act(() => result.current.clear())
    expect(result.current.selectedCount).toBe(0)
    expect(result.current.selectAllInView).toBe(false)
  })

  it('isAllPageSelected returns true when all visible ids selected', () => {
    const { result } = renderHook(() => useTicketSelection(IDS))

    act(() => {
      result.current.toggle('t1')
      result.current.toggle('t2')
    })
    expect(result.current.isAllPageSelected).toBe(false)

    act(() => result.current.toggle('t3'))
    expect(result.current.isAllPageSelected).toBe(true)
  })

  it('clears selection when visibleIds change', () => {
    let ids = ['t1', 't2']
    const { result, rerender } = renderHook(() => useTicketSelection(ids))

    act(() => result.current.toggle('t1'))
    expect(result.current.selectedCount).toBe(1)

    // Change visible ids
    ids = ['t3', 't4']
    rerender()
    expect(result.current.selectedCount).toBe(0)
  })
})
