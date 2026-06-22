import { Types, type FilterQuery } from "mongoose";
import { TripModel, type Trip, type TripDocument } from "../models/Trip";
import type { CreateTripInput, ListTripsQuery, UpdateTripInput } from "../types/trip.types";

interface TripListData {
  trips: TripDocument[];
  total: number;
}

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export class TripRepository {
  async createForUser(userId: string, data: CreateTripInput): Promise<TripDocument> {
    return TripModel.create({
      ...data,
      userId: new Types.ObjectId(userId)
    });
  }

  async findManyForUser(
    userId: string,
    query: ListTripsQuery
  ): Promise<TripListData> {
    const userObjectId = this.toObjectId(userId);

    if (!userObjectId) {
      return { trips: [], total: 0 };
    }

    const filter: FilterQuery<Trip> = {
      userId: userObjectId
    };

    if (query.destination) {
      filter.destination = {
        $regex: escapeRegex(query.destination),
        $options: "i"
      };
    }

    if (query.budgetTier) {
      filter.budgetTier = query.budgetTier;
    }

    if (query.search) {
      filter.$text = { $search: query.search };
    }

    const skip = (query.page - 1) * query.limit;

    const [trips, total] = await Promise.all([
      TripModel.find(filter)
        .sort(query.sort)
        .skip(skip)
        .limit(query.limit)
        .exec(),
      TripModel.countDocuments(filter).exec()
    ]);

    return { trips, total };
  }

  findByIdForUser(id: string, userId: string): Promise<TripDocument | null> {
    const tripObjectId = this.toObjectId(id);
    const userObjectId = this.toObjectId(userId);

    if (!tripObjectId || !userObjectId) {
      return Promise.resolve(null);
    }

    return TripModel.findOne({
      _id: tripObjectId,
      userId: userObjectId
    }).exec();
  }

  async updateForUser(
    id: string,
    userId: string,
    data: UpdateTripInput
  ): Promise<TripDocument | null> {
    const trip = await this.findByIdForUser(id, userId);

    if (!trip) {
      return null;
    }

    trip.set(data);

    return trip.save();
  }

  async deleteForUser(id: string, userId: string): Promise<boolean> {
    const tripObjectId = this.toObjectId(id);
    const userObjectId = this.toObjectId(userId);

    if (!tripObjectId || !userObjectId) {
      return false;
    }

    const result = await TripModel.findOneAndDelete({
      _id: tripObjectId,
      userId: userObjectId
    }).exec();

    return Boolean(result);
  }

  private toObjectId(value: string): Types.ObjectId | null {
    if (!Types.ObjectId.isValid(value)) {
      return null;
    }

    return new Types.ObjectId(value);
  }
}

export const tripRepository = new TripRepository();
