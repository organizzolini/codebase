// 🔐 Private Constants

/** What the stand-in answers a key with that JavaScript itself asks for. */
const SYMBOLS = new Map<string | symbol, unknown>([
  // Not a promise, so that awaiting it ends.
  ["then", undefined],
  [Symbol.iterator, () => [].values()],
  [Symbol.toPrimitive, () => ""],
]);

// 🔑 Public Constants

/** The packages that start an application, and the starting methods, by factory. */
export const FACTORIES: Readonly<
  Record<string, { readonly methods: readonly string[]; readonly name: string }>
> = {
  "@nestjs/core": {
    methods: ["create", "createApplicationContext", "createMicroservice"],
    name: "NestFactory",
  },
  "nest-commander": {
    methods: [
      "createWithoutRunning",
      "run",
      "runApplication",
      "runWithoutClosing",
    ],
    name: "CommandFactory",
  },
};

/** The name of the package an import names, whichever file it reaches. */
export const PACKAGE_NAME = /^(?:@[^/]+\/)?[^/]+/u;

/** Milliseconds an import may stay unfinished before its awaited start goes on. */
export const RELEASE_DELAY = 100;

/** An application that does nothing: anything read or called gives itself. */
export const STAND_IN: object = new Proxy(Object, {
  apply: () => STAND_IN,
  construct: () => STAND_IN,
  get: (_target, key) => (SYMBOLS.has(key) ? SYMBOLS.get(key) : STAND_IN),
});
