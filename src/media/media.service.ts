import mongoose, { Model } from 'mongoose';

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { Media, MediaDocument } from './schemas/media.schema';
import { UserDocument } from 'src/users/schemas/users.schema';
import { UsersService } from 'src/users/users.service';
import { PermissionAction } from './dto/permissions.dto';
import { unlink } from 'fs/promises';

@Injectable()
export class MediaService {
  constructor(
    @InjectModel(Media.name) private mediaModel: Model<Media>,
    private usersService: UsersService,
  ) {}

  async uploadFile(file: Express.Multer.File, user: UserDocument) {
    const createdMedia = new this.mediaModel({
      fileName: file.originalname,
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

  async updatePermissions(
    media: MediaDocument,
    userId: string,
    action: PermissionAction,
  ) {
    const userExists = await this.usersService.findById(userId);
    if (!userExists) {
      throw new NotFoundException('User not found');
    }

    if (action === PermissionAction.ADD) {
      if (!media.allowedUserIds.some((id) => id.equals(userId))) {
        media.allowedUserIds.push(new mongoose.Types.ObjectId(userId));
      }
    } else {
      media.allowedUserIds = media.allowedUserIds.filter(
        (id) => !id.equals(userId),
      );
    }

    return media.save();
  }

  async deleteMedia(media: MediaDocument) {
    await unlink(media.filePath);
    return this.mediaModel.findByIdAndDelete(media._id).exec();
  }
}
