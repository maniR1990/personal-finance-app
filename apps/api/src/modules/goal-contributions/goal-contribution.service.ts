import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  GoalContributionCreateInput,
  GoalContributionPatchInput,
} from "@personalfinance/core";
import { PrismaService } from "../../config/prisma.service";
import {
  CONTRIBUTION_ERRORS,
} from "./goal-contribution.constants";

@Injectable()
export class GoalContributionService {
  constructor(private readonly prisma: PrismaService) {}

  /** Fetch all contributions for a goal, ordered by month descending. */
  async getAll(itemId: string) {
    return this.prisma.goalContribution.findMany({
      where: { itemId },
      orderBy: [{ month: "desc" }, { createdAt: "asc" }],
    });
  }

  /**
   * Create a user-initiated top-up (type forced to MANUAL).
   * Multiple MANUAL records per month are valid.
   */
  async create(itemId: string, input: GoalContributionCreateInput) {
    return this.prisma.goalContribution.create({
      data: {
        itemId,
        month: input.month,
        amount: input.amount,
        seededAmount: 0,
        type: "MANUAL",
        status: "ACTIVE",
        isEdited: false,
        editedAt: null,
        note: input.note ?? null,
      },
    });
  }

  /**
   * Edit a SEEDED or MANUAL contribution.
   * - Validates the client's updatedAt token (optimistic concurrency — returns 409 if stale).
   * - OPENING_BALANCE records are immutable.
   * - Marks SEEDED records as isEdited on first user edit.
   * - seededAmount is never written here (excluded by schema).
   */
  async update(id: string, input: GoalContributionPatchInput) {
    const record = await this.prisma.goalContribution.findUnique({ where: { id } });
    if (!record) throw new NotFoundException(CONTRIBUTION_ERRORS.notFound);

    if (record.type === "OPENING_BALANCE") {
      throw new BadRequestException(CONTRIBUTION_ERRORS.openingBalanceImmutable);
    }

    if (record.updatedAt.toISOString() !== input.updatedAt) {
      throw new ConflictException(CONTRIBUTION_ERRORS.concurrencyConflict);
    }

    const isFirstEdit = record.type === "SEEDED" && !record.isEdited;

    return this.prisma.goalContribution.update({
      where: { id },
      data: {
        ...(input.amount !== undefined && { amount: input.amount }),
        ...(input.status !== undefined && { status: input.status }),
        ...(input.note !== undefined && { note: input.note }),
        ...(isFirstEdit && { isEdited: true, editedAt: new Date() }),
      },
    });
  }
}
