import { NtfyClient } from "@lib/ntfy.ts";
import { isRequired } from "@lib/utils/utils.ts";
import {
  HttpHandlerContext,
  HttpHandlerResult,
  HttpRoute,
  RouterBuilder,
  Status,
} from "@lib/http/index.ts";

export interface WasherRouteOptions {
  ntfyClient: NtfyClient;
  threshold: number;
  period: number;
  timeFormat: Intl.DateTimeFormat;
  durationFormat: Intl.DurationFormat;
}

interface WasherRouteSearchParams {
  apower: number;
}

class WasherRoute implements HttpRoute<WasherRouteSearchParams, never> {
  #ntfyClient: NtfyClient;

  #threshold: number;

  #period: number;

  #timeFormat: Intl.DateTimeFormat;

  #durationFormat: Intl.DurationFormat;

  #start: Temporal.Instant | null;

  #lowPowerSince: Temporal.Instant | null;

  constructor(
    { durationFormat, ntfyClient, period, threshold, timeFormat }:
      WasherRouteOptions,
  ) {
    this.#ntfyClient = isRequired(ntfyClient, "ntfyClient");
    this.#threshold = isRequired(threshold, "threshold");
    this.#period = isRequired(period, "period");
    this.#timeFormat = isRequired(timeFormat, "timeFormat");
    this.#durationFormat = isRequired(durationFormat, "durationFormat");
    this.#start = null;
    this.#lowPowerSince = null;
  }

  async handle(
    { data: { apower } }: HttpHandlerContext<WasherRouteSearchParams>,
  ): Promise<HttpHandlerResult<never>> {
    if (apower >= this.#threshold) {
      this.#lowPowerSince = null;
      if (this.#start === null) {
        this.#start = Temporal.Now.instant();
        console.log(
          Temporal.Now.plainDateTimeISO().toLocaleString(),
          "La lessive commence",
        );
      }
      return Status.OK.toRouterResponse();
    }
    // If the washing machine not start
    // Then just ignore
    if (this.#start === null) {
      return Status.OK.toRouterResponse();
    }
    if (this.#lowPowerSince === null) {
      this.#lowPowerSince = Temporal.Now.instant();
      return Status.OK.toRouterResponse();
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
    return Status.OK.toRouterResponse();
  }
}

interface WasherGetRouterOptions extends WasherRouteOptions {
  urlPathname: string;
}

export function getWasherRouter(
  options: WasherGetRouterOptions,
): HttpRoute {
  return new RouterBuilder()
    .allowedMethods()
    .pattern(
      new URLPattern({
        pathname: isRequired(options.urlPathname, "urlPathname"),
        search: "?apower=:apower",
      }),
    )
    .addHandler<WasherRouteSearchParams>(({ data }) => {
      const apower = parseFloat(data.search.groups.apower as string);
      if (Number.isNaN(apower)) {
        return Status.BAD_REQUEST.toRouterResponse();
      }
      return {
        next: {
          apower,
        },
      };
    })
    .addRoute(new WasherRoute(options))
    .build();
}
