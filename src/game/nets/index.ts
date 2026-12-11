import type { Net, NetId } from '../types'
import { cubeCrossNet, cubeNet } from './cube'
import { cubeTNet } from './cube-t'
import { cubeZNet } from './cube-z'

const nets: Record<NetId, Net> = {
  [cubeCrossNet.id]: cubeCrossNet,
  [cubeTNet.id]: cubeTNet,
  [cubeZNet.id]: cubeZNet,
}

export function getNet(id: NetId): Net {
  const net = nets[id]
  if (!net) {
    throw new Error(`Unknown net: ${id}`)
  }
  return net
}

export function listNets(): Net[] {
  return Object.values(nets)
}

export { cubeCrossNet, cubeNet, cubeTNet, cubeZNet }
