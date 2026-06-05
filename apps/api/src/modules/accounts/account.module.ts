import { Module } from "@nestjs/common";
import { TxModule } from "../transactions/tx.module";
import { AccountRoutes } from "./account.routes";
import { AccountService } from "./account.service";

@Module({
  imports: [TxModule],
  controllers: [AccountRoutes],
  providers: [AccountService],
  exports: [AccountService],
})
export class AccountModule {}
