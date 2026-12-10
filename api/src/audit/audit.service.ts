import { Injectable, Logger } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

export interface AuditActor {
  userId: number;
  email: string;
  role: Role;
}

export interface AuditEntry {
  action: string;
  entity: string;
  entityId?: string | number | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string;
}

export interface AuditLogQuery {
  limit?: number;
  entity?: string;
  action?: string;
  actorId?: number;
}

/**
 * Append-only record of sensitive librarian operations.
 *
 * Auditing must never be the reason a legitimate operation fails, so write
 * errors are reported to the server log and swallowed. Callers pass only
 * non-secret fields (never passwords, hashes or tokens).
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async record(actor: AuditActor, entry: AuditEntry): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: actor.userId,
          actorEmail: actor.email,
          actorRole: actor.role,
          action: entry.action,
          entity: entry.entity,
          entityId:
            entry.entityId === undefined || entry.entityId === null
              ? null
              : String(entry.entityId),
          metadata: entry.metadata,
          ipAddress: entry.ipAddress,
        },
      });
    } catch (error) {
      this.logger.error(
        `Could not write audit log for ${entry.action} on ${entry.entity}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  findRecent(query: AuditLogQuery = {}) {
    const limit = Math.min(Math.max(query.limit ?? 100, 1), 200);

    return this.prisma.auditLog.findMany({
      where: {
        ...(query.entity ? { entity: query.entity } : {}),
        ...(query.action ? { action: query.action } : {}),
        ...(query.actorId ? { actorId: query.actorId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        actorId: true,
        actorEmail: true,
        actorRole: true,
        action: true,
        entity: true,
        entityId: true,
        metadata: true,
        ipAddress: true,
        createdAt: true,
      },
    });
  }
}
