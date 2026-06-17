import { ref } from 'vue'
import type { HistoryPoint } from '../types'

export function useHistoryBuffer(maxPoints = 100) {
  const buffers = ref<Record<string, HistoryPoint>>({})

  function push(key: string, time: number, value: number) {
    if (!buffers.value[key]) {
      buffers.value[key] = { time: [], values: [] }
    }
    const buf = buffers.value[key]
    buf.time.push(time)
    buf.values.push(value)
    while (buf.time.length > maxPoints) {
      buf.time.shift()
      buf.values.shift()
    }
  }

  function get(key: string): HistoryPoint | undefined {
    return buffers.value[key]
  }

  function clear(key?: string) {
    if (key) {
      delete buffers.value[key]
    } else {
      buffers.value = {}
    }
  }

  return { buffers, push, get, clear }
}
