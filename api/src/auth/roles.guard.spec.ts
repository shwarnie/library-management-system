import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RolesGuard } from './roles.guard.js';

function createContext(user?: { role: Role }) {
  return {
    getHandler: () => ({}),
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  let reflector: { getAllAndOverride: ReturnType<typeof vi.fn> };
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: vi.fn() };
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  it('allows routes without role requirements', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('allows an authenticated LIBRARIAN', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(createContext({ role: Role.LIBRARIAN }))).toBe(true);
  });

  it('denies an authenticated PATRON', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(createContext({ role: Role.PATRON }))).toBe(false);
  });

  it('denies an unauthenticated request', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.LIBRARIAN]);

    expect(guard.canActivate(createContext())).toBe(false);
  });
});
