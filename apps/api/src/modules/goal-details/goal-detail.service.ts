import { Injectable } from "@nestjs/common";
import type {
  GoalDetailPatchInput,
  GoalLineItemInput,
  GoalTaskInput,
  GoalContactInput,
  GoalKeyInfoInput,
  GoalExperienceInput,
} from "@personalfinance/core";
import type {
  GoalLineItem,
  GoalTask,
  GoalContact,
  GoalKeyInfo,
  GoalExperience,
} from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";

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

  async get(itemId: string) {
    const doc = await this.prisma.goalDetail.findUnique({ where: { itemId } });
    if (doc) return doc;
    return { itemId, ...emptyShell() };
  }

  async patch(itemId: string, patch: GoalDetailPatchInput) {
    const existing = await this.prisma.goalDetail.findUnique({ where: { itemId } });
    const withIds = this.assignIds(patch);
    const merged = this.merge(existing ?? emptyShell(), withIds);

    return this.prisma.goalDetail.upsert({
      where: { itemId },
      create: { itemId, ...merged },
      update: merged,
    });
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
      lineItems:  patch.lineItems?.map((i: GoalLineItemInput)   => ({ ...i, id: i.id || newObjectId() })),
      tasks:      patch.tasks?.map((i: GoalTaskInput)           => ({ ...i, id: i.id || newObjectId() })),
      contacts:   patch.contacts?.map((i: GoalContactInput)     => ({ ...i, id: i.id || newObjectId() })),
      keyInfo:    patch.keyInfo?.map((i: GoalKeyInfoInput)      => ({ ...i, id: i.id || newObjectId() })),
      experience: patch.experience?.map((i: GoalExperienceInput) => ({ ...i, id: i.id || newObjectId() })),
    };
  }
}
