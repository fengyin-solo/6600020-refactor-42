import type { ModbusRegister } from '../types'

export function formatRegisterValue(reg: ModbusRegister): string {
  if (typeof reg.value !== 'number') {
    return reg.value ? 'ON' : 'OFF'
  }
  const digits = reg.value > 100 ? 0 : 1
  return reg.value.toFixed(digits)
}

export function formatAlarmTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString()
}
