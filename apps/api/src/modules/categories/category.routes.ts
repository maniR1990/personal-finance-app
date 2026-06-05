import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  categoryCreateSchema,
  categoryItemAddSchema,
  categoryItemUpdateSchema,
  categoryListQuerySchema,
  categoryUpdateSchema,
} from "@personalfinance/core";
import { parseBody } from "../../shared/utils/parse-body";
import { CategoryService } from "./category.service";

/** `/api/categories` — budget category template catalog */
@Controller("categories")
export class CategoryRoutes {
  constructor(private readonly categories: CategoryService) {}

  /** List all active templates. Pass ?includeArchived=true to include archived. */
  @Get()
  list(@Query() query: unknown) {
    const { includeArchived } = parseBody(categoryListQuerySchema, query);
    return this.categories.list(includeArchived);
  }

  /** Create a new category template. */
  @Post()
  create(@Body() body: unknown) {
    return this.categories.create(parseBody(categoryCreateSchema, body));
  }

  /** Get a single category template by slug. */
  @Get(":slug")
  get(@Param("slug") slug: string) {
    return this.categories.get(slug);
  }

  /** Update name, type, sortOrder, or isArchived on a category template. */
  @Patch(":slug")
  update(@Param("slug") slug: string, @Body() body: unknown) {
    return this.categories.update(slug, parseBody(categoryUpdateSchema, body));
  }

  /**
   * Hard-delete a category template.
   * Blocked if the category is referenced in any live (un-audited) plan.
   * Use PATCH with `{ "isArchived": true }` for a safe soft-archive instead.
   */
  @Delete(":slug")
  remove(@Param("slug") slug: string) {
    return this.categories.remove(slug);
  }

  // ── Sub-category (default item) routes ─────────────────────────────────────

  /** Add a sub-category (default item) to a category template. */
  @Post(":slug/items")
  addItem(@Param("slug") slug: string, @Body() body: unknown) {
    return this.categories.addItem(slug, parseBody(categoryItemAddSchema, body));
  }

  /** Update a sub-category (default item) by item id. */
  @Patch(":slug/items/:itemId")
  updateItem(
    @Param("slug") slug: string,
    @Param("itemId") itemId: string,
    @Body() body: unknown,
  ) {
    return this.categories.updateItem(
      slug,
      itemId,
      parseBody(categoryItemUpdateSchema, body),
    );
  }

  /** Remove a sub-category (default item) by item id. */
  @Delete(":slug/items/:itemId")
  removeItem(
    @Param("slug") slug: string,
    @Param("itemId") itemId: string,
  ) {
    return this.categories.removeItem(slug, itemId);
  }
}
