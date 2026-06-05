import { Module } from "@nestjs/common";
import { EngineRoutes } from "./engine.routes";
import { RolloverService } from "./rollover.service";
import { SweepService } from "./sweep.service";

@Module({
  controllers: [EngineRoutes],
  providers: [RolloverService, SweepService],
})
export class EngineModule {}
