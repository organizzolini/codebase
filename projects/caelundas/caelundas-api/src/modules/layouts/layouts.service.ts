import { Inject, Injectable } from "@nestjs/common";

import { LAYOUT_WINDOWS } from "./modules/windows/windows.constants";
import { WindowsService } from "./modules/windows/windows.service";

import type { WindowsArguments } from "./modules/windows/windows-arguments.entities";
import type { Windows } from "./modules/windows/windows.types";

/**
 * Works out what a layout shows: the days its window covers and the period
 * of events to read for them.
 */
@Injectable()
export class LayoutsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(WindowsService) private readonly windowsService: WindowsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The days a calendar layout or a timeline scale shows around a day, and
   * the period of events to read for them.
   */
  public findWindows(args: WindowsArguments): Windows {
    const window = args.layout ? LAYOUT_WINDOWS[args.layout] : args.window;

    return this.windowsService.getWindows(window, new Date(args.anchor), {
      agendaDays: args.agendaDays,
      scale: args.scale,
    });
  }
}
