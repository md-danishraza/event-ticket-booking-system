import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<Pick<UsersService, 'findByEmail' | 'create'>>;
  let jwtService: jest.Mocked<Pick<JwtService, 'signAsync'>>;

  beforeEach(() => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn(),
    };
    authService = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
    );
  });

  describe('register', () => {
    it('rejects duplicate email with ConflictException', async () => {
      usersService.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'danish@example.com',
        passwordHash: 'hashed',
        role: Role.USER,
        createdAt: new Date(),
      });

      await expect(
        authService.register({
          email: 'danish@example.com',
          password: 'Password123!',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('hashes password and returns created user without passwordHash', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockImplementation(async (data) => ({
        id: 'user-1',
        email: data.email,
        passwordHash: data.passwordHash,
        role: Role.USER,
        createdAt: new Date(),
      }));

      const result = await authService.register({
        email: 'danish@example.com',
        password: 'Password123!',
      });

      const savedData = usersService.create.mock.calls[0][0];
      expect(savedData.passwordHash).not.toBe('Password123!');
      await expect(
        bcrypt.compare('Password123!', savedData.passwordHash),
      ).resolves.toBe(true);

      expect(result).toEqual({
        id: 'user-1',
        email: 'danish@example.com',
        role: Role.USER,
      });
      expect((result as Record<string, unknown>).passwordHash).toBeUndefined();
    });
  });
});