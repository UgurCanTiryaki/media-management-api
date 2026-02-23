import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { MediaRequest } from '../interfaces/media-request.interface';

@Injectable()
export class MediaAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<MediaRequest>();

    const media = request.media;
    const user = request.user;

    const isOwner = media.ownerId.equals(user._id);
    const isAllowed = media.allowedUserIds.some((id) => id.equals(user._id));

    if (!isOwner && !isAllowed) {
      throw new ForbiddenException();
    }

    return true;
  }
}
