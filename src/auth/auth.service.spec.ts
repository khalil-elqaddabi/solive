import { jest } from '@jest/globals';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash } from 'bcryptjs';
import { Types } from 'mongoose';
import { Role } from '../common/enums/index.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByEmail: jest.Mock };
  let jwtService: { sign: jest.Mock };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(),
        name: 'Chef Solive',
        email: 'chef@solive.ma',
        password: await hash('Solive123!', 10),
        role: Role.CHEF_CHANTIER,
        active: true,
      }),
    };
    jwtService = { sign: jest.fn().mockReturnValue('signed-token') };
    service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
    );
  });

  it('logs in with correct credentials and returns a token, no password', async () => {
    const result = await service.login('chef@solive.ma', 'Solive123!');
    expect(result.accessToken).toBe('signed-token');
    expect(result.user.email).toBe('chef@solive.ma');
    expect(result.user.role).toBe(Role.CHEF_CHANTIER);
    expect(result.user).not.toHaveProperty('password');
    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'chef@solive.ma', role: Role.CHEF_CHANTIER }),
    );
  });

  it('refuses a wrong password with 401', async () => {
    await expect(service.login('chef@solive.ma', 'wrong-password')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('refuses an unknown email with 401', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    await expect(service.login('nobody@solive.ma', 'Solive123!')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
