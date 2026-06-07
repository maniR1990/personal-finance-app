import { Module } from "@nestjs/common";
import { GoalAuditService } from "./goal-audit.service";

@Module({
  providers: [GoalAuditService],
  exports: [GoalAuditService],
})
export class GoalAuditModule {}
