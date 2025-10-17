export type ResponseStatus = 'success' | 'error';
export type CustomResponse<T> = {
  data?: T;
  message?: string;
  status: ResponseStatus;
};
