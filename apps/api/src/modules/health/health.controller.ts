import { Controller, Get } from "@nestjs/common";
import { appDisplayName } from "@personalfinance/core";
import { PrismaService } from "../../config/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getHealth() {
    let database: "connected" | "unreachable" = "unreachable";
    try {
      await this.prisma.$runCommandRaw({ ping: 1 });
      database = "connected";
    } catch {
      database = "unreachable";
    }

    return {
      status: "ok",
      service: "personalfinance-api",
      product: appDisplayName(),
      at: new Date().toISOString(),
      database,
    };
  }
}
