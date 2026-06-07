import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  categoryItemPatchSchema,
  goalCompleteSchema,
  goalCreateSchema,
  goalUpdateSchema,
  incomeUpdateSchema,
  monthlyPlanIdSchema,
  planHistoryQuerySchema,
} from "@personalfinance/core";
import { z } from "zod";
import { parseBody } from "../../shared/utils/parse-body";
import { PlanService } from "./plan.service";

@Controller("plans")
export class PlanRoutes {
  constructor(private readonly plans: PlanService) {}

  @Patch("goals/:itemId/complete")
  completeGoal(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.plans.completeGoal(
      itemId,
      parseBody(goalCompleteSchema, body),
    );
  }

  @Patch("goals/:itemId/revert-draft")
  revertToDraft(@Param("itemId") itemId: string) {
    return this.plans.revertToDraft(itemId);
  }

  @Patch("goals/:itemId/abandon")
  abandonGoal(@Param("itemId") itemId: string) {
    return this.plans.abandonGoal(itemId);
  }

  @Patch("goals/:itemId/activate")
  activateGoal(@Param("itemId") itemId: string) {
    return this.plans.activateGoal(itemId);
  }

  @Patch("goals/:itemId")
  updateGoal(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.plans.updateGoal(itemId, parseBody(goalUpdateSchema, body));
  }

  @Delete("goals/:itemId")
  deleteGoal(@Param("itemId") itemId: string) {
    return this.plans.deleteGoal(itemId);
  }

  @Get("history")
  listHistory(@Query() query: unknown) {
    const { months, through } = parseBody(planHistoryQuerySchema, query);
    return this.plans.listHistory(months, through);
  }

  @Patch(":monthYear/audit")
  markAudited(@Param("monthYear") monthYear: string) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.plans.markAudited(monthYear);
  }

  @Patch(":monthYear/income")
  updateIncome(@Param("monthYear") monthYear: string, @Body() body: unknown) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.plans.updateIncome(monthYear, parseBody(incomeUpdateSchema, body));
  }

  @Delete(":monthYear/categories/by-id/:categoryId")
  deletePlanCategory(
    @Param("monthYear") monthYear: string,
    @Param("categoryId") categoryId: string,
  ) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.plans.deletePlanCategory(monthYear, categoryId);
  }

  @Patch(":monthYear/categories/:slug")
  patchCategoryItems(
    @Param("monthYear") monthYear: string,
    @Param("slug") slug: string,
    @Body() body: unknown,
  ) {
    parseBody(monthlyPlanIdSchema, monthYear);
    const { items } = parseBody(
      z.object({ items: z.array(categoryItemPatchSchema) }),
      body,
    );
    return this.plans.patchCategoryItems(monthYear, slug, items);
  }

  @Get(":monthYear")
  getBoot(@Param("monthYear") monthYear: string) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.plans.getBoot(monthYear);
  }

  @Post(":monthYear/goals")
  addGoal(@Param("monthYear") monthYear: string, @Body() body: unknown) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.plans.addGoal(monthYear, parseBody(goalCreateSchema, body));
  }
}
