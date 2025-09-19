
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import {
  ExpressAdapter,
  NestExpressApplication,
} from '@nestjs/platform-express';
import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';

let cachedServer: any;

async function createNestServer() {
  const expressApp = express();
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule,
    new ExpressAdapter(expressApp),
  );

  app.set('trust proxy', 1);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.use(bodyParser.urlencoded({ extended: false }));
  app.enableCors({
    origin: ['http://localhost:3001'],
    credentials: true,
  });

  await app.init();
  return expressApp;
}

// serverless handler (used only in Vercel/Prod)
export default async function handler(req: Request, res: Response) {
  if (!cachedServer) {
    cachedServer = await createNestServer();
  }
  return cachedServer(req, res);
}

// 🚀 Local dev bootstrap
if (process.env.NODE_ENV !== 'production') {
  async function bootstrap() {
    const expressApp = await createNestServer();
    expressApp.listen(3000, () => {
      console.log('🚀 Server running on http://localhost:3000');
    });
  }
  bootstrap();
}
