import fs from 'fs';
import path from 'path';
import pino from 'pino';

const isDev = process.env.NODE_ENV === 'development';
const logDir = path.resolve('logs');

if (!isDev && !fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const getLogFilePath = () => {
    const date = new Date().toISOString().split('T')[0];
    return path.join(logDir, `${date}.log`);
};

const baseConfig = {
    level: process.env.LOG_LEVEL || (isDev ? 'debug' : 'info'),
    formatters: {
        level(label) {
            return { level: label };
        },
        log(obj) {
            if (obj instanceof Error) {
                return {
                    type: 'error',
                    msg: obj.message,
                    stack: isDev ? obj.stack : undefined,
                };
            }
            if (obj.err instanceof Error) {
                return {
                    ...obj,
                    err: {
                        message: obj.err.message,
                        name: obj.err.name,
                        stack: isDev ? obj.err.stack : undefined,
                    },
                };
            }
            return obj;
        },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
};

export const logger = isDev
    ? pino({
          ...baseConfig,
          transport: {
              target: 'pino-pretty',
              options: {
                  colorize: true,
                  //   translateTime: 'SYS:standard',
                  ignore: 'pid,hostname',
              },
          },
      })
    : pino(
          baseConfig,
          pino.destination({
              dest: getLogFilePath(),
              sync: false,
          })
      );
