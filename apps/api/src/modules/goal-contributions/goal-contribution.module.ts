import { Module } from "@nestjs/common";
import { GoalContributionRoutes } from "./goal-contribution.routes";
import { GoalContributionSeeder } from "./goal-contribution.seeder";
import { GoalContributionService } from "./goal-contribution.service";

@Module({
  controllers: [GoalContributionRoutes],
  providers: [GoalContributionService, GoalContributionSeeder],
  exports: [GoalContributionSeeder],
})
export class GoalContributionModule {}
