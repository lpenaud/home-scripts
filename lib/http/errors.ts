export class HttpError extends Error {
  #request: Request;

  get request(): Request {
    return this.#request;
  }

  #response: Response;

  get response(): Response {
    return this.#response;
  }

  constructor(request: Request, response: Response) {
    super(`${response.status} ${response.statusText}`);
    this.#request = request;
    this.#response = response;
  }
}
