import { BadRequestException, Injectable } from "@nestjs/common";
import type {
  GoalDetailPatchInput,
  GoalLineItemInput,
  GoalTaskInput,
  GoalContactInput,
  GoalKeyInfoInput,
  GoalExperienceInput,
  OpeningBalanceInput,
} from "@personalfinance/core";
import { computeLiveBalance } from "@personalfinance/core";
import type {
  GoalLineItem,
  GoalTask,
  GoalContact,
  GoalKeyInfo,
  GoalExperience,
} from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";
import { CONTRIBUTION_ERRORS } from "../goal-contributions/goal-contribution.constants";

interface GoalShell {
  description: string | null;
  lineItems: GoalLineItem[];
  tasks: GoalTask[];
  contacts: GoalContact[];
  keyInfo: GoalKeyInfo[];
  experience: GoalExperience[];
}

const emptyShell = (): GoalShell => ({
  description: null,
  lineItems: [],
  tasks: [],
  contacts: [],
  keyInfo: [],
  experience: [],
});

@Injectable()
export class GoalDetailService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Fetch goal detail. Returns an empty shell if none exists yet (never 404).
   * Injects liveBalance computed from contribution ledger.
   *
   * @param targetAmountPaise - Goal target in paise from the plan (caller-supplied).
   *   When provided, enables accurate isFunded computation and one-time fundedAt persistence.
   */
  async get(itemId: string, targetAmountPaise?: number) {
    const [detail, contributions] = await Promise.all([
      this.prisma.goalDetail.findUnique({ where: { itemId } }),
      this.prisma.goalContribution.findMany({
        where: { itemId },
        orderBy: [{ month: "desc" }, { createdAt: "asc" }],
      }),
    ]);

    const resolvedDetail = detail ?? {
      itemId,
      openingBalance: 0,
      openingBalanceSetAt: null,
      fundedAt: null,
      ...emptyShell(),
    };

    const liveBalance = computeLiveBalance(
      {
        openingBalance: resolvedDetail.openingBalance,
        openingBalanceSetAt: resolvedDetail.openingBalanceSetAt,
      },
      contributions,
      resolvedDetail.lineItems,
      targetAmountPaise,
    );

    // fundedAt: one-time timestamp set when goal is first fully funded.
    // Never overwritten — even if balance later dips below target.
    let fundedAt = resolvedDetail.fundedAt;
    if (liveBalance.isFunded && !fundedAt && detail) {
      fundedAt = new Date();
      await this.prisma.goalDetail.update({
        where: { itemId },
        data: { fundedAt },
      });
    }

    return { ...resolvedDetail, fundedAt, liveBalance };
  }

  async patch(itemId: string, patch: GoalDetailPatchInput) {
    const existing = await this.prisma.goalDetail.findUnique({ where: { itemId } });
    const withIds = this.assignIds(patch);
    const merged = this.merge(existing ?? emptyShell(), withIds);
    const isTracked = patch.isTracked !== undefined ? patch.isTracked : (existing?.isTracked ?? false);

    return this.prisma.goalDetail.upsert({
      where: { itemId },
      create: { itemId, isTracked, ...merged },
      update: { isTracked, ...merged },
    });
  }

  /**
   * Set the opening balance — one-time operation per goal.
   * Creates an OPENING_BALANCE contribution record and locks the GoalDetail.
   * Wrapped in a transaction so concurrent requests cannot create duplicate records.
   */
  async setOpeningBalance(itemId: string, input: OpeningBalanceInput) {
    const asOfMonth = input.asOfDate.slice(0, 7); // "YYYY-MM" from "YYYY-MM-DD"

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.goalDetail.findUnique({ where: { itemId } });
      if (existing?.openingBalanceSetAt != null) {
        throw new BadRequestException(CONTRIBUTION_ERRORS.openingBalanceAlreadySet);
      }

      // Guard: only one OPENING_BALANCE record per goal (inside transaction)
      const existingOb = await tx.goalContribution.findFirst({
        where: { itemId, type: "OPENING_BALANCE" },
      });
      if (!existingOb) {
        await tx.goalContribution.create({
          data: {
            itemId,
            month: asOfMonth,
            amount: input.amount,
            seededAmount: 0,
            type: "OPENING_BALANCE",
            status: "ACTIVE",
            isEdited: false,
            editedAt: null,
            note: null,
          },
        });
      }

      return tx.goalDetail.upsert({
        where: { itemId },
        create: {
          itemId,
          openingBalance: input.amount,
          openingBalanceSetAt: new Date(input.asOfDate),
          ...emptyShell(),
        },
        update: {
          openingBalance: input.amount,
          openingBalanceSetAt: new Date(input.asOfDate),
        },
      });
    });
  }

  /**
   * Cancel a settled expense. Sets status = "cancelled" and creates a MANUAL
   * GoalContribution refund record to credit the amount back to the balance.
   */
  async cancelExpense(itemId: string, lineItemId: string) {
    const detail = await this.prisma.goalDetail.findUnique({ where: { itemId } });
    if (!detail) throw new BadRequestException("Goal detail not found");

    const item = detail.lineItems.find((li) => li.id === lineItemId);
    if (!item) throw new BadRequestException(`Line item ${lineItemId} not found`);
    if (item.status === "cancelled") throw new BadRequestException("Already cancelled");

    const cancelledAt = new Date();
    const updatedItems = detail.lineItems.map((li) =>
      li.id === lineItemId
        ? { ...li, status: "cancelled", cancelledAt }
        : li,
    ) as GoalLineItem[];

    await this.prisma.goalDetail.update({
      where: { itemId },
      data: { lineItems: updatedItems },
    });

    // Create refund contribution if the item had an actual spend
    if (item.actualAmount != null && item.actualAmount > 0) {
      const refundPaise = Math.round(item.actualAmount * 100);
      const refundMonth = cancelledAt.toISOString().slice(0, 7); // "YYYY-MM"
      await this.prisma.goalContribution.create({
        data: {
          itemId,
          month: refundMonth,
          amount: refundPaise,
          seededAmount: 0,
          type: "MANUAL",
          status: "ACTIVE",
          isEdited: false,
          editedAt: null,
          note: `Refund: ${item.name}`,
        },
      });
    }

    return this.get(itemId);
  }

  private merge(existing: GoalShell, patch: GoalDetailPatchInput): GoalShell {
    return {
      description: "description" in patch ? (patch.description ?? null) : existing.description,
      lineItems:   (patch.lineItems   as GoalLineItem[])   ?? existing.lineItems,
      tasks:       (patch.tasks       as GoalTask[])       ?? existing.tasks,
      contacts:    (patch.contacts    as GoalContact[])    ?? existing.contacts,
      keyInfo:     (patch.keyInfo     as GoalKeyInfo[])    ?? existing.keyInfo,
      experience:  (patch.experience  as GoalExperience[]) ?? existing.experience,
    };
  }

  private assignIds(patch: GoalDetailPatchInput): GoalDetailPatchInput {
    return {
      ...patch,
      lineItems:  patch.lineItems?.map((i: GoalLineItemInput)    => ({ ...i, id: i.id || newObjectId() })),
      tasks:      patch.tasks?.map((i: GoalTaskInput)            => ({ ...i, id: i.id || newObjectId() })),
      contacts:   patch.contacts?.map((i: GoalContactInput)      => ({ ...i, id: i.id || newObjectId() })),
      keyInfo:    patch.keyInfo?.map((i: GoalKeyInfoInput)       => ({ ...i, id: i.id || newObjectId() })),
      experience: patch.experience?.map((i: GoalExperienceInput) => ({ ...i, id: i.id || newObjectId() })),
    };
  }
}
