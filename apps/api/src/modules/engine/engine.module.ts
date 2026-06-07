import { Module } from "@nestjs/common";
import { GoalContributionModule } from "../goal-contributions/goal-contribution.module";
import { EngineRoutes } from "./engine.routes";
import { RolloverService } from "./rollover.service";
import { SweepService } from "./sweep.service";

@Module({
  imports: [GoalContributionModule],
  controllers: [EngineRoutes],
  providers: [RolloverService, SweepService],
})
export class EngineModule {}
