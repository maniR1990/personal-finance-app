import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { accountCreateSchema, accountUpdateSchema, reconcileSchema } from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { AccountService } from "./account.service";

/** `/api/accounts` — wealth & reconciliation */
@Controller("accounts")
export class AccountRoutes {
  constructor(private readonly accounts: AccountService) {}

  @Get()
  list() {
    return this.accounts.list();
  }

  @Get("salary-suggestion")
  getSalarySuggestion() {
    return this.accounts.getSalarySuggestion();
  }

  @Post()
  create(@Body() body: unknown) {
    return this.accounts.create(parseBody(accountCreateSchema, body));
  }

  @Post(":accountId/reconcile")
  reconcile(@Param("accountId") accountId: string, @Body() body: unknown) {
    return this.accounts.reconcile(
      accountId,
      parseBody(reconcileSchema, body),
    );
  }

  @Patch(":accountId")
  update(@Param("accountId") accountId: string, @Body() body: unknown) {
    return this.accounts.update(accountId, parseBody(accountUpdateSchema, body));
  }

  @Delete(":accountId")
  remove(@Param("accountId") accountId: string) {
    return this.accounts.remove(accountId);
  }
}
