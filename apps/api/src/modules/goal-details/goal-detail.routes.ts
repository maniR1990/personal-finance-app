import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { goalDetailPatchSchema, openingBalanceInputSchema } from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { GoalDetailService } from "./goal-detail.service";

/** `/api/goal-details/:itemId` — rich per-goal content + ledger integration */
@Controller("goal-details")
export class GoalDetailRoutes {
  constructor(private readonly service: GoalDetailService) {}

  /** Fetch goal detail with injected liveBalance. Returns empty shell if none exists (never 404).
   *  Optional ?targetAmount=<paise> enables isFunded computation and fundedAt persistence. */
  @Get(":itemId")
  get(
    @Param("itemId") itemId: string,
    @Query("targetAmount") targetAmountStr?: string,
  ) {
    const targetAmountPaise = targetAmountStr ? parseInt(targetAmountStr, 10) : undefined;
    return this.service.get(itemId, targetAmountPaise);
  }

  /** Upsert goal detail. Only present keys replace their sections; absent keys are preserved. */
  @Patch(":itemId")
  patch(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.service.patch(itemId, parseBody(goalDetailPatchSchema, body));
  }

  /** Set opening balance — one-time per goal. Returns 400 if already set. */
  @Post(":itemId/opening-balance")
  setOpeningBalance(@Param("itemId") itemId: string, @Body() body: unknown) {
    return this.service.setOpeningBalance(itemId, parseBody(openingBalanceInputSchema, body));
  }

  /** Cancel a settled expense and auto-create a refund contribution. */
  @Patch(":itemId/cancel-expense/:lineItemId")
  cancelExpense(
    @Param("itemId") itemId: string,
    @Param("lineItemId") lineItemId: string,
  ) {
    return this.service.cancelExpense(itemId, lineItemId);
  }
}
