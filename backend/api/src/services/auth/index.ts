import { createAuth, type Logger } from '@libraries/auth/server'
import { db } from '../db'
import { redis } from '../redis'
import { env } from '../env'
import { bunRedisStorage } from './secondary-storage'
import { log } from 'evlog'

const logger: Logger = {
  level: 'warn',
  log: (level, message, ...args) => {
    log[level]({ args, message })
  },
}

export const auth = createAuth({
  db,
  secondaryStorage: bunRedisStorage({ client: redis }),
  env,
  logger,
})

export type Session = (typeof auth)['$Infer']['Session']
export type Organization = (typeof auth)['$Infer']['Organization']
export type ActiveOrganization = (typeof auth)['$Infer']['ActiveOrganization']
export type Member = (typeof auth)['$Infer']['Member']
export type Auth = typeof auth
