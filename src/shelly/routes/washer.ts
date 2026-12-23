import { HttpHandlerOptions, HttpRoute, statusResponse } from "@lib/http.ts";
import { NtfyClient } from "@lib/ntfy.ts";
import { isRequired } from "@lib/utils.ts";

export interface WasherRouterOptions {
  ntfyClient: NtfyClient;
  threshold: number;
  period: number;
  urlPathname: string;
  timeFormat: Intl.DateTimeFormat;
  durationFormat: Intl.DurationFormat;
}

export class WasherRouter implements HttpRoute {
  #ntfyClient: NtfyClient;

  #threshold: number;

  #period: number;

  #urlPattern: URLPattern;

  #timeFormat: Intl.DateTimeFormat;

  #durationFormat: Intl.DurationFormat;

  #start: Temporal.Instant | null;

  #lowPowerSince: Temporal.Instant | null;

  constructor(
    { durationFormat, ntfyClient, period, threshold, timeFormat, urlPathname }:
      WasherRouterOptions,
  ) {
    this.#ntfyClient = isRequired(ntfyClient, "ntfyClient");
    this.#threshold = isRequired(threshold, "threshold");
    this.#period = isRequired(period, "period");
    this.#urlPattern = new URLPattern({
      pathname: isRequired(urlPathname, "urlPathname"),
      search: "?apower=:apower",
    });
    this.#timeFormat = isRequired(timeFormat, "timeFormat");
    this.#durationFormat = isRequired(durationFormat, "durationFormat");
    this.#start = null;
    this.#lowPowerSince = null;
  }

  async handle({ req }: HttpHandlerOptions): Promise<Response | null> {
    const match = this.#urlPattern.exec(req.url);
    if (match === null) {
      return null;
    }
    const apower = parseFloat(match.search.groups.apower as string);
    if (isNaN(apower)) {
      return statusResponse(400);
    }
    if (apower >= this.#threshold) {
      this.#lowPowerSince = null;
      if (this.#start === null) {
        this.#start = Temporal.Now.instant();
        console.log(
          Temporal.Now.plainDateTimeISO().toLocaleString(),
          "La lessive commence",
        );
      }
      return statusResponse(200);
    }
    // If the washing machine not start
    // Then just ignore
    if (this.#start === null) {
      return statusResponse(200);
    }
    if (this.#lowPowerSince === null) {
      this.#lowPowerSince = Temporal.Now.instant();
      return statusResponse(200);
    }
    const lowPowerPeriod = this.#lowPowerSince.until(Temporal.Now.instant(), {
      largestUnit: "minutes",
      smallestUnit: "minutes",
      roundingMode: "trunc",
    });
    if (lowPowerPeriod.minutes >= this.#period) {
      const duration = this.#start.until(this.#lowPowerSince, {
        largestUnit: "hour",
        smallestUnit: "second",
        roundingMode: "trunc",
      });
      await this.#ntfyClient.send({
        title: "Lessive terminée !",
        markdown: true,
        message: `Yo ! Quelques infos :
- La lessive a commencé à ${this.#timeFormat.format(this.#start)}
- La lessive s'est arrêtée à ${this.#timeFormat.format(this.#lowPowerSince)}
- Donc lessive a duré ${this.#durationFormat.format(duration)}
`,
      });
      this.#start = null;
      this.#lowPowerSince = null;
    }
    return statusResponse(200);
  }
}
