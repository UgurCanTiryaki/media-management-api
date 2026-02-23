import { createReadStream } from 'fs';
import { type Response } from 'express';

import {
  Controller,
  Get,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { MediaService } from './media.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { type UserDocument } from 'src/users/schemas/users.schema';
import { MediaAccessGuard } from './guards/media-access.guard';
import { CurrentMedia } from 'src/common/decorators/current-media.decorator';
import { type MediaDocument } from './schemas/media.schema';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile()
    file: Express.Multer.File,
    @CurrentUser() user: UserDocument,
  ) {
    return await this.mediaService.uploadFile(file, user);
  }

  @Get('my')
  getMyMedia(@CurrentUser() user: UserDocument) {
    return this.mediaService.getMyMedia(user);
  }

  @Get(':id')
  @UseGuards(MediaAccessGuard)
  getMediaById(@CurrentMedia() media: MediaDocument) {
    return media;
  }

  @Get(':id/download')
  @UseGuards(JwtAuthGuard, MediaAccessGuard)
  downloadMedia(
    @CurrentMedia() media: MediaDocument,
    @Res({ passthrough: true }) res: Response,
  ) {
    const stream = createReadStream(media.filePath);

    res.set({
      'Content-Type': media.mimeType,
      'Content-Disposition': `attachment; filename="${media.fileName}"`,
    });

    return new StreamableFile(stream);
  }
}
