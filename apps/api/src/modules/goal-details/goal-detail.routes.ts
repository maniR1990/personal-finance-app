import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { goalDetailPatchSchema } from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { GoalDetailService } from "./goal-detail.service";

/** `/api/goal-details/:itemId` — rich per-goal content (on-demand) */
@Controller("goal-details")
export class GoalDetailRoutes {
  constructor(private readonly service: GoalDetailService) {}

  /** Fetch goal detail. Returns an empty shell if none exists yet (never 404). */
  @Get(":itemId")
  get(@Param("itemId") itemId: string) {
    return this.service.get(itemId);
  }

  /** Upsert goal detail. Only present keys replace their sections; absent keys are preserved. */
  @Patch(":itemId")
  patch(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.service.patch(itemId, parseBody(goalDetailPatchSchema, body));
  }
}
