import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FiresModule } from './fires/fires.module';
import { DevicesModule } from './devices/devices.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // TypeORM con configuración asíncrona
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const supabaseUrl = configService.get<string>('SUPABASE_DATABASE_URL');

        return {
          type: 'postgres',
          url: supabaseUrl || undefined,
          host: supabaseUrl ? undefined : configService.get<string>('DB_HOST'),
          port: supabaseUrl ? undefined : configService.get<number>('DB_PORT'),
          username: supabaseUrl
            ? undefined
            : configService.get<string>('DB_USERNAME'),
          password: supabaseUrl
            ? undefined
            : configService.get<string>('DB_PASSWORD'),
          database: supabaseUrl
            ? undefined
            : configService.get<string>('DB_DATABASE'),

          // SSL obligatorio para Supabase
          ssl: supabaseUrl
            ? { rejectUnauthorized: false }
            : false,

          autoLoadEntities: true,
          synchronize:
            configService.get<string>('NODE_ENV') !== 'production',
          logging:
            configService.get<string>('NODE_ENV') === 'development',
        };
      },
    }),

    FiresModule,
    DevicesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }