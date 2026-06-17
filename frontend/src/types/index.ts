export interface ModbusRegister {
  address: number
  name: string
  type: 'coil' | 'discrete' | 'holding' | 'input'
  value: number | boolean
  unit: string
  updatedAt: number
}

export interface Device {
  id: string
  name: string
  ip: string
  port: number
  slaveId: number
  online: boolean
  registers: ModbusRegister[]
}

export interface Alarm {
  id: string
  deviceId: string
  register: string
  message: string
  level: 'info' | 'warning' | 'critical'
  timestamp: number
  acknowledged: boolean
}

export interface ThresholdRule {
  deviceId: string
  registerName: string
  warningThreshold: number
  criticalThreshold: number
  direction: 'above' | 'below'
}

export type HistoryPoint = { time: number[]; values: number[] }

export interface RegisterDisplayFormat {
  digits: number
  booleanLabels?: [string, string]
}
