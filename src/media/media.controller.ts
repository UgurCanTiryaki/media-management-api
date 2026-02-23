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
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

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

const mediaSchema = {
  example: {
    _id: '507f1f77bcf86cd799439011',
    ownerId: '507f1f77bcf86cd799439012',
    fileName: 'photo.jpg',
    filePath: './uploads/uuid.jpg',
    mimeType: 'image/jpeg',
    size: 102400,
    allowedUserIds: [],
    createdAt: '2024-01-01T00:00:00.000Z',
  },
};

@ApiTags('Media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiUnauthorizedResponse({ description: 'Missing or invalid access token' })
@Controller('media')
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a JPEG image (max 5MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'JPEG image file (max 5MB)',
        },
      },
    },
  })
  @ApiOkResponse({ schema: mediaSchema })
  async uploadFile(
    @UploadedFile()
    file: Express.Multer.File,
    @CurrentUser() user: UserDocument,
  ) {
    return await this.mediaService.uploadFile(file, user);
  }

  @Get('my')
  @ApiOperation({ summary: 'List all media files owned by the current user' })
  @ApiOkResponse({ schema: { example: [mediaSchema.example] } })
  getMyMedia(@CurrentUser() user: UserDocument) {
    return this.mediaService.getMyMedia(user);
  }

  @Get(':id')
  @UseGuards(MediaAccessGuard)
  @ApiOperation({ summary: 'Get media metadata by ID' })
  @ApiParam({ name: 'id', description: 'Media ObjectId' })
  @ApiOkResponse({ schema: mediaSchema })
  @ApiForbiddenResponse({ description: 'User is not owner or not permitted' })
  @ApiNotFoundResponse({ description: 'Media not found' })
  getMediaById(@CurrentMedia() media: MediaDocument) {
    return media;
  }

  @Get(':id/download')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaAccessGuard)
  @ApiOperation({ summary: 'Download media file as an attachment' })
  @ApiParam({ name: 'id', description: 'Media ObjectId' })
  @ApiOkResponse({ description: 'Binary file stream (image/jpeg)' })
  @ApiForbiddenResponse({ description: 'User is not owner or not permitted' })
  @ApiNotFoundResponse({ description: 'Media not found' })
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
  @ApiOperation({ summary: 'Get list of users permitted to access the media' })
  @ApiParam({ name: 'id', description: 'Media ObjectId' })
  @ApiOkResponse({
    schema: { example: { allowedUserIds: ['507f1f77bcf86cd799439011'] } },
  })
  @ApiForbiddenResponse({ description: 'Only the owner can view permissions' })
  @ApiNotFoundResponse({ description: 'Media not found' })
  getPermissions(@CurrentMedia() media: MediaDocument) {
    return { allowedUserIds: media.allowedUserIds };
  }

  @Post(':id/permissions')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaOwnerGuard)
  @ApiOperation({
    summary: 'Add or remove a user from the media permissions list',
  })
  @ApiParam({ name: 'id', description: 'Media ObjectId' })
  @ApiBody({ type: UpdatePermissionsDto })
  @ApiOkResponse({ schema: mediaSchema })
  @ApiForbiddenResponse({
    description: 'Only the owner can manage permissions',
  })
  @ApiNotFoundResponse({ description: 'Media not found' })
  updatePermissions(
    @CurrentMedia() media: MediaDocument,
    @Body() dto: UpdatePermissionsDto,
  ) {
    return this.mediaService.updatePermissions(media, dto.userId, dto.action);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, MediaFetchGuard, MediaOwnerGuard)
  @ApiOperation({ summary: 'Delete a media file (owner only)' })
  @ApiParam({ name: 'id', description: 'Media ObjectId' })
  @ApiOkResponse({
    schema: { example: { message: 'Media deleted successfully' } },
  })
  @ApiForbiddenResponse({ description: 'Only the owner can delete media' })
  @ApiNotFoundResponse({ description: 'Media not found' })
  deleteMedia(@CurrentMedia() media: MediaDocument) {
    return this.mediaService.deleteMedia(media);
  }
}
