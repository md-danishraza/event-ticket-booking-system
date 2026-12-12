import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

// @Global() so Auth, Events, and Bookings inject PrismaService without repetitive imports
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}