import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Device, ThresholdRule } from '../types'
import { useHistoryBuffer } from '../composables/useHistoryBuffer'
import { useAlarmEngine } from '../composables/useAlarmEngine'

const DEFAULT_RULES: ThresholdRule[] = [
  { deviceId: 'dev1', registerName: '温度', warningThreshold: 28, criticalThreshold: 30, direction: 'above' },
]

export const useModbusStore = defineStore('modbus', () => {
  const devices = ref<Device[]>([])
  const isPolling = ref(false)
  const pollInterval = ref(1000)
  const selectedDevice = ref<Device | null>(null)

  const historyBuffer = useHistoryBuffer(100)
  const alarmEngine = useAlarmEngine(DEFAULT_RULES)

  let pollTimer: number | null = null

  const criticalAlarms = computed(() =>
    alarmEngine.alarms.value.filter(a => a.level === 'critical' && !a.acknowledged)
  )
  const onlineDevices = computed(() => devices.value.filter(d => d.online))

  function initMockDevices() {
    devices.value = [
      {
        id: 'dev1', name: '温湿度传感器-A区', ip: '192.168.1.101', port: 502, slaveId: 1, online: true,
        registers: [
          { address: 0, name: '温度', type: 'holding', value: 25.6, unit: '°C', updatedAt: Date.now() },
          { address: 1, name: '湿度', type: 'holding', value: 62.3, unit: '%RH', updatedAt: Date.now() },
          { address: 2, name: '露点', type: 'holding', value: 17.8, unit: '°C', updatedAt: Date.now() },
        ]
      },
      {
        id: 'dev2', name: '压力变送器-B区', ip: '192.168.1.102', port: 502, slaveId: 2, online: true,
        registers: [
          { address: 0, name: '管道压力', type: 'holding', value: 3.45, unit: 'MPa', updatedAt: Date.now() },
          { address: 1, name: '差压', type: 'holding', value: 0.12, unit: 'kPa', updatedAt: Date.now() },
        ]
      },
      {
        id: 'dev3', name: '电机控制器-C区', ip: '192.168.1.103', port: 502, slaveId: 3, online: false,
        registers: [
          { address: 0, name: '转速', type: 'holding', value: 1480, unit: 'RPM', updatedAt: Date.now() },
          { address: 1, name: '电流', type: 'holding', value: 12.5, unit: 'A', updatedAt: Date.now() },
          { address: 2, name: '运行状态', type: 'coil', value: true, unit: '', updatedAt: Date.now() },
        ]
      },
      {
        id: 'dev4', name: '流量计-D区', ip: '192.168.1.104', port: 502, slaveId: 4, online: true,
        registers: [
          { address: 0, name: '瞬时流量', type: 'holding', value: 156.7, unit: 'L/min', updatedAt: Date.now() },
          { address: 1, name: '累计流量', type: 'holding', value: 98234, unit: 'L', updatedAt: Date.now() },
        ]
      },
    ]
    selectedDevice.value = devices.value[0]
  }

  function simulatePoll() {
    for (const dev of devices.value) {
      if (!dev.online) continue
      for (const reg of dev.registers) {
        if (typeof reg.value === 'number') {
          const noise = (Math.random() - 0.5) * reg.value * 0.02
          reg.value = Math.round((reg.value + noise) * 100) / 100
          reg.updatedAt = Date.now()

          const key = `${dev.id}_${reg.address}`
          historyBuffer.push(key, Date.now(), reg.value)

          alarmEngine.evaluate(dev.id, dev.name, reg)
        }
      }
    }
  }

  function startPoll() {
    if (isPolling.value) return
    isPolling.value = true
    pollTimer = window.setInterval(() => simulatePoll(), pollInterval.value)
  }

  function stopPoll() {
    isPolling.value = false
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
  }

  function acknowledgeAlarm(id: string) {
    alarmEngine.acknowledgeAlarm(id)
  }

  function addAlarmRule(rule: ThresholdRule) {
    alarmEngine.addRule(rule)
  }

  function removeAlarmRule(deviceId: string, registerName: string) {
    alarmEngine.removeRule(deviceId, registerName)
  }

  function toggleDevice(id: string) {
    const d = devices.value.find(d => d.id === id)
    if (d) d.online = !d.online
  }

  return {
    devices, isPolling, pollInterval, selectedDevice,
    alarms: alarmEngine.alarms,
    historyData: historyBuffer.buffers,
    criticalAlarms, onlineDevices,
    initMockDevices, simulatePoll, startPoll, stopPoll,
    acknowledgeAlarm, addAlarmRule, removeAlarmRule, toggleDevice,
  }
})
