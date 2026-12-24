import * as env from "./env.ts";
import { isRequired } from "@lib/utils.ts";

export interface IntlFactoryOptions {
  locale: Intl.Locale;
}

export class IntlFactory {
  #locale: Intl.Locale;

  static fromEnv(): IntlFactory {
    return new IntlFactory({
      locale: new Intl.Locale(env.getString("HOME_LOCALE", "fr-FR")),
    });
  }

  constructor({ locale }: IntlFactoryOptions) {
    this.#locale = isRequired(locale, "locale");
  }

  timeFormat(
    style: Intl.DateTimeFormatOptions["timeStyle"],
  ): Intl.DateTimeFormat {
    return this.dateTimeFormat({
      timeStyle: style,
    });
  }

  dateTimeFormat(options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    return new Intl.DateTimeFormat(this.#locale, options);
  }

  durationFormat(options?: Intl.DurationFormatOptions): Intl.DurationFormat {
    return new Intl.DurationFormat(this.#locale, options);
  }
}
