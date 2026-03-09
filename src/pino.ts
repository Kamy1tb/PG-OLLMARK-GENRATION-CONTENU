import pino from 'pino'
import {environment} from './environments/environment';

export const logger = pino({
  level: environment.minimumLogLevel,
  customLevels: {
    log: 25
  },
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true
    }
  }
})
