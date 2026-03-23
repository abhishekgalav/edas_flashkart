import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ServiceResponse } from '../interfaces/response.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ServiceResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ServiceResponse<T>> {
    return next.handle().pipe(
      map((response: any) => ({
        success: response?.success ?? true,
        data: response?.data ?? response,
        message: response?.message ?? 'Request was successful',
        timestamp: new Date().toISOString(),
      })),
      catchError((error) => {
        const status = error instanceof HttpException ? error.getStatus() : 500;
        const message =
          error instanceof HttpException
            ? error.getResponse()
            : 'Internal server error';

        const errorResponse: ServiceResponse<null> = {
          success: false,
          data: null,
          message:
            typeof message === 'string'
              ? message
              : (message as any).message || 'An error occurred',
          timestamp: new Date().toISOString(),
          statusCode: status,
        };

        return throwError(() => new HttpException(errorResponse, status));
      }),
    );
  }
}
