import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
} from "@nestjs/common";
import {
  ledgerTransactionSchema,
  monthlyPlanIdSchema,
  transactionUpdateSchema,
  transferSchema,
} from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { TxService } from "./tx.service";

/** `/api/transactions` — ledger with MongoDB ACID sessions */
@Controller("transactions")
export class TxRoutes {
  constructor(private readonly tx: TxService) {}

  @Post()
  create(@Body() body: unknown) {
    return this.tx.recordLedger(parseBody(ledgerTransactionSchema, body));
  }

  @Post("transfer")
  transfer(@Body() body: unknown) {
    return this.tx.recordTransfer(parseBody(transferSchema, body));
  }

  @Put(":txId")
  update(@Param("txId") txId: string, @Body() body: unknown) {
    return this.tx.updateTransaction(
      txId,
      parseBody(transactionUpdateSchema, body),
    );
  }

  @Delete("purge-all")
  purgeAll() {
    return this.tx.purgeAllLedger();
  }

  @Delete("purge/:monthYear")
  purgeMonth(@Param("monthYear") monthYear: string) {
    parseBody(monthlyPlanIdSchema, monthYear);
    return this.tx.purgeMonthLedger(monthYear);
  }

  @Delete(":txId")
  remove(@Param("txId") txId: string) {
    return this.tx.deleteTransaction(txId);
  }
}
