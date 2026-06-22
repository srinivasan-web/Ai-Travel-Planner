import type { Response } from "express";
import type { ApiSuccessResponse } from "../types/api";

export const sendSuccess = <TData>(
  res: Response,
  statusCode: number,
  data: TData,
  message?: string
) => {
  const payload: ApiSuccessResponse<TData> = {
    success: true,
    data,
    message,
    requestId: res.req.requestId
  };

  return res.status(statusCode).json(payload);
};

