import { Module } from "@nestjs/common";
import { CategoryModule } from "../categories/category.module";
import { PlanRoutes } from "./plan.routes";
import { PlanService } from "./plan.service";

@Module({
  imports: [CategoryModule],
  controllers: [PlanRoutes],
  providers: [PlanService],
  exports: [PlanService],
})
export class PlanModule {}
