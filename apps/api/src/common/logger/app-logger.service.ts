import { Injectable, LoggerService } from '@nestjs/common';

function serialize(value: unknown): unknown {
  if (value instanceof Error) {
    const error = value as Error & { cause?: unknown; response?: unknown; status?: number };
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      status: error.status,
      response: error.response,
      cause: error.cause instanceof Error ? serialize(error.cause) : error.cause
    };
  }
  if (typeof value === 'bigint') return value.toString();
  if (value && typeof value === 'object') {
    try {
      return JSON.parse(JSON.stringify(value, (_key, nested) =>
        nested instanceof Error ? serialize(nested) : typeof nested === 'bigint' ? nested.toString() : nested
      ));
    } catch {
      return String(value);
    }
  }
  return value;
}

@Injectable()
export class AppLogger implements LoggerService {
  private write(level: string, message: unknown, context?: string, trace?: string) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      context: context ?? 'Application',
      message: serialize(message),
      ...(trace ? { trace } : {})
    };
    const line = JSON.stringify(entry);
    if (level === 'error') process.stderr.write(`${line}\n`);
    else process.stdout.write(`${line}\n`);
  }

  log(message: unknown, context?: string) { this.write('info', message, context); }
  error(message: unknown, trace?: string, context?: string) { this.write('error', message, context, trace); }
  warn(message: unknown, context?: string) { this.write('warn', message, context); }
  debug(message: unknown, context?: string) { this.write('debug', message, context); }
  verbose(message: unknown, context?: string) { this.write('verbose', message, context); }
}
