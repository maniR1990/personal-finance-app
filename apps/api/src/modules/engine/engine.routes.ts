import { Body, Controller, Post } from "@nestjs/common";
import { rolloverSchema, surplusSweepSchema, sweepUndoInputSchema } from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { RolloverService } from "./rollover.service";
import { SweepService } from "./sweep.service";

/** `/api/engine` — month-to-month system math */
@Controller("engine")
export class EngineRoutes {
  constructor(
    private readonly rollover: RolloverService,
    private readonly sweep: SweepService,
  ) {}

  @Post("rollover")
  runRollover(@Body() body: unknown) {
    return this.rollover.rollover(parseBody(rolloverSchema, body));
  }

  /**
   * POST /api/engine/sweep
   *
   * Month-End Leftover Sweep — call this before /engine/rollover.
   *
   * Calculates positive variance (planned − spent) across all EXPENSE budget
   * items in the given month and deposits the aggregate surplus into a
   * SINKING_FUND goal item (or category carryForwardBalance as fallback).
   *
   * Body: { month: "May-2026", destinationItemId?: "<objectId>" }
   */
  @Post("sweep")
  runSweep(@Body() body: unknown) {
    return this.sweep.sweep(parseBody(surplusSweepSchema, body));
  }

  /**
   * POST /api/engine/sweep/undo
   *
   * Marks the targeted sweep log entry as undone (sets undoneAt) and reverses
   * its effect on the destination item/category. The log entry is never deleted
   * so the audit trail stays intact.
   *
   * Body: { month: "May-2026", sweepLogId: "<uuid>" }
   */
  @Post("sweep/undo")
  undoSweep(@Body() body: unknown) {
    return this.sweep.undoSweep(parseBody(sweepUndoInputSchema, body));
  }
}
