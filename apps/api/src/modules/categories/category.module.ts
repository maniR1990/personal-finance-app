import { Module, OnApplicationBootstrap } from "@nestjs/common";
import { CategoryRoutes } from "./category.routes";
import { CategoryService } from "./category.service";

@Module({
  controllers: [CategoryRoutes],
  providers: [CategoryService],
  exports: [CategoryService],
})
export class CategoryModule implements OnApplicationBootstrap {
  constructor(private readonly categories: CategoryService) {}

  async onApplicationBootstrap() {
    await this.categories.migrateTemplateNames();
  }
}
