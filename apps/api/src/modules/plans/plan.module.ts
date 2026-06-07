import { Module } from "@nestjs/common";
import { CategoryModule } from "../categories/category.module";
import { GoalAuditModule } from "../goal-audit/goal-audit.module";
import { GoalContributionModule } from "../goal-contributions/goal-contribution.module";
import { PlanRoutes } from "./plan.routes";
import { PlanService } from "./plan.service";

@Module({
  imports: [CategoryModule, GoalContributionModule, GoalAuditModule],
  controllers: [PlanRoutes],
  providers: [PlanService],
  exports: [PlanService],
})
export class PlanModule {}
