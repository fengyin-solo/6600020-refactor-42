import { ref } from 'vue'
import type { ThresholdRule, Alarm, ModbusRegister } from '../types'

export function useAlarmEngine(initialRules: ThresholdRule[] = []) {
  const rules = ref<ThresholdRule[]>(initialRules)
  const alarms = ref<Alarm[]>([])
  const maxAlarms = 50

  function evaluate(deviceId: string, deviceName: string, reg: ModbusRegister) {
    if (typeof reg.value !== 'number') return

    const matched = rules.value.find(
      r => r.deviceId === deviceId && r.registerName === reg.name
    )
    if (!matched) return

    const { warningThreshold, criticalThreshold, direction } = matched
    const exceeded = direction === 'above'
      ? reg.value > warningThreshold
      : reg.value < warningThreshold
    if (!exceeded) return

    const isCritical = direction === 'above'
      ? reg.value > criticalThreshold
      : reg.value < criticalThreshold

    alarms.value.unshift({
      id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      deviceId,
      register: reg.name,
      message: `${deviceName} ${reg.name}超限: ${reg.value}${reg.unit}`,
      level: isCritical ? 'critical' : 'warning',
      timestamp: Date.now(),
      acknowledged: false,
    })

    if (alarms.value.length > maxAlarms) {
      alarms.value = alarms.value.slice(0, maxAlarms)
    }
  }

  function acknowledgeAlarm(id: string) {
    const alarm = alarms.value.find(a => a.id === id)
    if (alarm) alarm.acknowledged = true
  }

  function addRule(rule: ThresholdRule) {
    rules.value.push(rule)
  }

  function removeRule(deviceId: string, registerName: string) {
    rules.value = rules.value.filter(
      r => !(r.deviceId === deviceId && r.registerName === registerName)
    )
  }

  return { rules, alarms, evaluate, acknowledgeAlarm, addRule, removeRule }
}
