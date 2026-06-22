export interface ApiSuccessResponse<TData> {
  success: true;
  message?: string;
  data: TData;
  requestId?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
  stack?: string;
  requestId?: string;
}

