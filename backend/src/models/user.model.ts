import { Schema, model, type HydratedDocument } from "mongoose";

export interface User {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: [254, "Email cannot exceed 254 characters"]
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        const sanitized = ret as Partial<User>;
        delete sanitized.password;
        return ret;
      }
    },
    toObject: {
      transform(_doc, ret) {
        const sanitized = ret as Partial<User>;
        delete sanitized.password;
        return ret;
      }
    }
  }
);

export const UserModel = model<User>("User", userSchema);
