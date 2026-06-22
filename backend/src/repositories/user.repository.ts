import { Types } from "mongoose";
import { UserModel, type UserDocument } from "../models/user.model";

interface CreateUserData {
  name: string;
  email: string;
  password: string;
}

export class UserRepository {
  create(data: CreateUserData): Promise<UserDocument> {
    return UserModel.create(data);
  }

  findByEmail(email: string): Promise<UserDocument | null> {
    return UserModel.findOne({ email }).exec();
  }

  findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return UserModel.findOne({ email }).select("+password").exec();
  }

  findById(id: string): Promise<UserDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }

    return UserModel.findById(id).exec();
  }
}

export const userRepository = new UserRepository();

