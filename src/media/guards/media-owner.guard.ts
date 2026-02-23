import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { UserDocument } from 'src/users/schemas/users.schema';
import { MediaDocument } from '../schemas/media.schema';

interface MediaRequest extends Request {
  user: UserDocument;
  media: MediaDocument;
}

@Injectable()
export class MediaOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<MediaRequest>();

    const media = request.media;
    const user = request.user;

    if (!media.ownerId.equals(user._id)) {
      throw new ForbiddenException();
    }

    return true;
  }
}
