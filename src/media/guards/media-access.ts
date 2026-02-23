import { Request } from 'express';
import { Model } from 'mongoose';

import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Media, MediaDocument } from '../schemas/media.schema';
import { UserDocument } from 'src/users/schemas/users.schema';

interface MediaRequest extends Request {
  user: UserDocument;
  media: MediaDocument;
}

export class MediaAccessGuard implements CanActivate {
  constructor(@InjectModel(Media.name) private mediaModel: Model<Media>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<MediaRequest>();

    const user = request.user;
    const mediaId = request.params.id;

    const media = await this.mediaModel.findById(mediaId).exec();

    if (!media) {
      throw new BadRequestException('Media not found');
    }

    const isOwner = media.ownerId.equals(user._id);
    const isAllowed = media.allowedUserIds.some((id) => id.equals(user._id));

    if (!isOwner && !isAllowed) {
      throw new ForbiddenException();
    }

    request.media = media;

    return true;
  }
}
