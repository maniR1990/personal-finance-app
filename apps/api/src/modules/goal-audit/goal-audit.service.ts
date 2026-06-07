import { Injectable } from "@nestjs/common";
import type { GoalAuditEventCreateInput } from "@personalfinance/core";
import { PrismaService } from "../../config/prisma.service";

/** Append-only audit log for goal field changes. Never deletes. Never updates. */
@Injectable()
export class GoalAuditService {
  constructor(private readonly prisma: PrismaService) {}

  async write(event: GoalAuditEventCreateInput): Promise<void> {
    await this.prisma.goalAuditEvent.create({
      data: {
        goalId: event.goalId,
        field: event.field,
        oldValue: event.oldValue,
        newValue: event.newValue,
      },
    });
  }
}
