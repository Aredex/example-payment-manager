/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class CustomExceptionFilter implements ExceptionFilter {
  constructor() {}

  private returnHttpException(exception) {
    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;

    const error =
      typeof exceptionResponse === 'string'
        ? {
            message: exceptionResponse,
          }
        : (exceptionResponse as any);

    return {
      message: error.message,
      statusCode: error.statusCode,
      timestamp: new Date().toISOString(),
      key: error.key || 'common.error',
      args: error.args || {},
    };
  }

  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof HttpException) {
      const errorObject = this.returnHttpException(exception);

      response.status(errorObject.statusCode || status);
      response.send({
        message: errorObject.message,
        statusCode: errorObject.statusCode || status,
        timestamp: new Date().toISOString(),
        path: request.url,
        key: errorObject.key || 'common.error',
        args: errorObject.args || {},
      });
    } else {
      console.error(exception);
      response.status(exception.statusCode || status);
      response.send({
        message: exception.message,
        statusCode: exception.statusCode || status,
        timestamp: new Date().toISOString(),
        path: request.url,
        key: exception.key || 'common.error',
        args: exception.args || {},
      });
    }
  }
}
