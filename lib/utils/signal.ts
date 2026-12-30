export const SignalEnum = Object.freeze({
  SIGHUP: 1,
  SIGINT: 2,
  SIGTERM: 15,
});

export type SignalName = keyof typeof SignalEnum;
export type SignalValue = (typeof SignalEnum)[SignalName];

export class SignalAbortController {
  #controller: AbortController;

  get signal(): AbortSignal {
    return this.#controller.signal;
  }

  #called: boolean;

  constructor() {
    this.#controller = new AbortController();
    this.#called = false;
  }

  listen(signal: SignalName): this {
    Deno.addSignalListener(signal, () => this.#handle(signal));
    return this;
  }

  listenShutdownSignals(): this {
    return this.listen("SIGHUP")
      .listen("SIGINT")
      .listen("SIGTERM");
  }

  #handle(signal: SignalName): void {
    if (this.#called) {
      console.error(`Received signal ${signal} again, forcing exit...`);
      Deno.exit(128 + SignalEnum[signal]);
    }
    console.error(`Received signal ${signal}, try to gratefully shutdown...`);
    this.#called = true;
    this.#controller.abort(signal);
  }
}
