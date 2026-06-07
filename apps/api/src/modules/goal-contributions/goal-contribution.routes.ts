import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
  goalContributionCreateSchema,
  goalContributionPatchSchema,
} from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { GoalContributionService } from "./goal-contribution.service";

/** `/api/goal-contributions` — contribution ledger CRUD */
@Controller("goal-contributions")
export class GoalContributionRoutes {
  constructor(private readonly service: GoalContributionService) {}

  /** All contributions for a goal, newest first. */
  @Get(":itemId")
  getAll(@Param("itemId") itemId: string) {
    return this.service.getAll(itemId);
  }

  /** Add a manual top-up for a goal. */
  @Post(":itemId")
  create(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.service.create(itemId, parseBody(goalContributionCreateSchema, body));
  }

  /** Edit a contribution's amount, status, or note. Returns 409 if stale. */
  @Patch(":id")
  update(@Param("id") id: string, @Body() body: unknown) {
    return this.service.update(id, parseBody(goalContributionPatchSchema, body));
  }
}
