import { Module } from "@nestjs/common";
import { TxRoutes } from "./tx.routes";
import { TxService } from "./tx.service";

@Module({
  controllers: [TxRoutes],
  providers: [TxService],
  exports: [TxService],
})
export class TxModule {}
