import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "./config/database.module";
import { AccountModule } from "./modules/accounts/account.module";
import { CategoryModule } from "./modules/categories/category.module";
import { EngineModule } from "./modules/engine/engine.module";
import { HealthModule } from "./modules/health/health.module";
import { PlanModule } from "./modules/plans/plan.module";
import { GoalDetailModule } from "./modules/goal-details/goal-detail.module";
import { GoalContributionModule } from "./modules/goal-contributions/goal-contribution.module";
import { GoalAuditModule } from "./modules/goal-audit/goal-audit.module";
import { TxModule } from "./modules/transactions/tx.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        ".env.local",
        ".env",
        "../../.env.local",
        "../../.env",
      ],
    }),
    DatabaseModule,
    HealthModule,
    CategoryModule,
    PlanModule,
    AccountModule,
    TxModule,
    EngineModule,
    GoalDetailModule,
    GoalContributionModule,
    GoalAuditModule,
  ],
})
export class AppModule {}
