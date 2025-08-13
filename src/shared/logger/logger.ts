import { Logger } from '@chiper-inc/logging-chiper';
import { Logger as NestLogger } from '@nestjs/common';
import { isLocal } from '../functions';

export enum LogTracetypeEnum {
  NEQUI_CONNECT_GATEWAY = 'NEQUI_CONNECT_GATEWAY',
}

export enum ErrorNameEnum {
  INTEGRATION_FAILURE = 'INTEGRATION_FAILURE',
}

class LoggerInput {
  message: string;
  data?: any; // Opcional
  functionName: string;
}

class ErrorInput extends LoggerInput {
  errorName: string;
  stack: string;
  override data: any = undefined; // Obligatorio, inicializador para evitar error de TS
}

export class ChiperLogger {
  private readonly stt: string = 'paymets';
  private context: string;

  constructor(context: string, stt?: string) {
    this.context = context;
    if (stt) {
      this.stt = stt;
    }
  }

  info(input: LoggerInput) {
    const { functionName, message, data } = input;

    NestLogger.log(message, this.context);

    if (!isLocal()) {
      Logger.getInstance().log({
        message,
        stt: this.stt,
        context: this.context,
        functionName: functionName,
        data,
      });
    }
  }

  warn(input: LoggerInput) {
    const { functionName, message, data } = input;

    NestLogger.warn(message, this.context);

    if (!isLocal()) {
      Logger.getInstance().log({
        message,
        stt: this.stt,
        context: this.context,
        functionName: functionName,
        data,
      });
    }
  }

  error(input: ErrorInput) {
    const { data, errorName, functionName, message, stack } = input;

    NestLogger.error(message, this.context);

    if (!isLocal()) {
      Logger.getInstance().error({
        message,
        stt: this.stt,
        context: this.context,
        functionName: functionName,
        data,
        error: {
          message: message,
          name: errorName,
          stack,
        },
      });
    }
  }
}
