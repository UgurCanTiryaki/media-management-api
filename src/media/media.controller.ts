import { createReadStream } from 'fs';
import { type Response } from 'express';

import {
  Body,
  Controller,
  Delete,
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
import { MediaFetchGuard } from './guards/media-fetch.guard';
import { MediaOwnerGuard } from './guards/media-owner.guard';
import { UpdatePermissionsDto } from './dto/permissions.dto';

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
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaAccessGuard)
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

  @Get(':id/permissions')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaOwnerGuard)
  getPermissions(@CurrentMedia() media: MediaDocument) {
    return { allowedUserIds: media.allowedUserIds };
  }

  @Post(':id/permissions')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaOwnerGuard)
  updatePermissions(
    @CurrentMedia() media: MediaDocument,
    @Body() dto: UpdatePermissionsDto,
  ) {
    return this.mediaService.updatePermissions(media, dto.userId, dto.action);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaOwnerGuard)
  deleteMedia(@CurrentMedia() media: MediaDocument) {
    return this.mediaService.deleteMedia(media);
  }
}
