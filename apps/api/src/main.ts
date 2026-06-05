import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { corsOrigins, apiPort } from "./config/env.config";
import { HttpExceptionFilter } from "./shared/middlewares/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: corsOrigins(),
    credentials: true,
  });
  app.setGlobalPrefix("api");
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(apiPort());
}

bootstrap().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
