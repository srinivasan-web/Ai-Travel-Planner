import type { FilterQuery, Model, UpdateQuery } from "mongoose";
import { Types } from "mongoose";

export abstract class BaseRepository<TDocument extends object> {
  protected constructor(protected readonly model: Model<TDocument>) {}

  create(payload: Partial<TDocument>): Promise<TDocument> {
    return this.model.create(payload);
  }

  findById(id: string): Promise<TDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }

    return this.model.findById(id).exec();
  }

  findOne(filter: FilterQuery<TDocument>): Promise<TDocument | null> {
    return this.model.findOne(filter).exec();
  }

  findMany(filter: FilterQuery<TDocument> = {}): Promise<TDocument[]> {
    return this.model.find(filter).exec();
  }

  updateById(
    id: string,
    payload: UpdateQuery<TDocument>
  ): Promise<TDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }

    return this.model
      .findByIdAndUpdate(id, payload, { new: true, runValidators: true })
      .exec();
  }

  async deleteById(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }

    const result = await this.model.findByIdAndDelete(id).exec();
    return Boolean(result);
  }
}

