import { Logger as NestLogger } from '@nestjs/common';

export class BasicLogger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  info(message: string) {
    NestLogger.log(message, this.context);
  }

  warn(message: string) {
    NestLogger.warn(message, this.context);
  }

  error(message: string) {
    NestLogger.error(message, this.context);
  }
}
