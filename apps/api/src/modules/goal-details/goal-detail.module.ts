import { Module } from "@nestjs/common";
import { GoalDetailRoutes } from "./goal-detail.routes";
import { GoalDetailService } from "./goal-detail.service";

@Module({
  controllers: [GoalDetailRoutes],
  providers: [GoalDetailService],
})
export class GoalDetailModule {}
