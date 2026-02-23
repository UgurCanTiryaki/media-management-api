import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media } from '../schemas/media.schema';
import { MediaRequest } from '../interfaces/media-request.interface';

@Injectable()
export class MediaFetchGuard implements CanActivate {
  constructor(@InjectModel(Media.name) private mediaModel: Model<Media>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<MediaRequest>();

    const mediaId = request.params.id;

    const media = await this.mediaModel.findById(mediaId).exec();

    if (!media) {
      throw new NotFoundException('Media not found');
    }

    request.media = media;
    return true;
  }
}
