import { ValidationPipe } from '@nestjs/common';

/** Creates the shared global ValidationPipe used in production and e2e tests. */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
