import { v4 as uuid } from 'uuid';
import { diskStorage } from 'multer';
import { extname } from 'path';

import { BadRequestException, Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { Media, MediaSchema } from './schemas/media.schema';
import { MediaFetchGuard } from './guards/media-fetch.guard';
import { MediaAccessGuard } from './guards/media-access.guard';
import { MediaOwnerGuard } from './guards/media-owner.guard';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    MulterModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        storage: diskStorage({
          destination: configService.getOrThrow('UPLOAD_DIR'),
          filename: (req, file, cb) => {
            cb(null, `${uuid()}${extname(file.originalname)}`);
          },
        }),

        fileFilter: (req, file, cb) => {
          if (file.mimetype !== 'image/jpeg') {
            cb(new BadRequestException('Only jpeg files are allowed'), false);
          } else {
            cb(null, true);
          }
        },

        limits: {
          fileSize: parseInt(configService.getOrThrow<string>('MAX_FILE_SIZE')),
        },
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([{ name: Media.name, schema: MediaSchema }]),
    UsersModule,
  ],
  controllers: [MediaController],
  providers: [MediaService, MediaFetchGuard, MediaAccessGuard, MediaOwnerGuard],
})
export class MediaModule {}
