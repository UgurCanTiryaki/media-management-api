import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User, UserDocument } from './schemas/users.schema';
import { Role } from './enums/role.enum';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create({ email, password }: { email: string; password: string }) {
    const hashed = await bcrypt.hash(password, 10);

    const createdUser = new this.userModel({
      email,
      passwordHash: hashed,
      role: Role.USER,
    });

    return createdUser.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return await this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return await this.userModel.findOne({ id }).exec();
  }

  getMe(user: UserDocument) {
    const { passwordHash: _, ...rest } = user.toObject();

    return rest;
  }
}
