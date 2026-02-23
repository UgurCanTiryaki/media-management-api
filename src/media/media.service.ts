import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';

import { Media } from './schemas/media.schema';
import { UserDocument } from 'src/users/schemas/users.schema';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class MediaService {
  constructor(@InjectModel(Media.name) private mediaModel: Model<Media>) {}

  async uploadFile(file: Express.Multer.File, user: UserDocument) {
    const createdMedia = new this.mediaModel({
      fileName: file.filename,
      filePath: file.path,
      mimeType: file.mimetype,
      size: file.size,
      ownerId: user._id,
    });

    return createdMedia.save();
  }

  async getMyMedia(user: UserDocument) {
    return this.mediaModel.find({ ownerId: user._id }).exec();
  }
}
