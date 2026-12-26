# 🧑‍💻 Codebase

[![Continuous Integration](https://github.com/Organizzolini/codebase/actions/workflows/continuous-integration.yml/badge.svg)](https://github.com/Organizzolini/codebase/actions/workflows/continuous-integration.yml)
[![Continuous Deployment](https://github.com/Organizzolini/codebase/actions/workflows/continuous-deployment.yml/badge.svg)](https://github.com/Organizzolini/codebase/actions/workflows/continuous-deployment.yml)
[![Continuous Compliance](https://github.com/Organizzolini/codebase/actions/workflows/continuous-compliance.yml/badge.svg)](https://github.com/Organizzolini/codebase/actions/workflows/continuous-compliance.yml)

💽 **[projects](projects)**\
`├` 🐺 **[lexico](projects/lexico)** — Latin-English dictionary and literature collection\
`│├` **[lexico-web](projects/lexico/lexico-web)** - Browses and searches a Latin-English dictionary\
`│├` **[lexico-api](projects/lexico/lexico-api)** - Serves dictionary entries and literature\
`│├` **[lexico-cli](projects/lexico/lexico-cli)** - Collects and loads dictionary and literature data\
`│└` **[lexico-db](projects/lexico/lexico-db)** - Stores dictionary and literature data\
`├` 🔭 **[caelundas](projects/caelundas)** — Finds astronomical events and creates calendars\
`│├` **[caelundas-web](projects/caelundas/caelundas-web)** - Browses astronomical events\
`│├` **[caelundas-api](projects/caelundas/caelundas-api)** - Serves astronomical events\
`│├` **[caelundas-cli](projects/caelundas/caelundas-cli)** - Finds astronomical events and produces calendars\
`│└` **[caelundas-db](projects/caelundas/caelundas-db)** - Stores astronomical events for calendar applications\
`├` 🏺 **[meanderaw](projects/meanderaw)** — Enumerates and explores Greek meander patterns\
`│├` **[meanderaw-web](projects/meanderaw/meanderaw-web)** - Explores Greek meander patterns\
`│├` **[meanderaw-api](projects/meanderaw/meanderaw-api)** - Serves meanders, drawings, and their attributes\
`│├` **[meanderaw-cli](projects/meanderaw/meanderaw-cli)** - Enumerates, measures, and classifies Greek meanders\
`│├` **[meanderaw-core](projects/meanderaw/meanderaw-core)** - Draws and analyzes Greek meander patterns\
`│└` **[meanderaw-db](projects/meanderaw/meanderaw-db)** - Stores meanders and their attributes\
`├` 💬 **[sempientor](projects/sempientor)** — Ingests attested English words, senses and pronunciations\
`│├` **[sempientor-cli](projects/sempientor/sempientor-cli)** - Runs ingestion and pronunciation backfill from the terminal\
`│├` **[sempientor-core](projects/sempientor/sempientor-core)** - Ingests a lexicon stream and backfills pronunciations\
`│└` **[sempientor-db](projects/sempientor/sempientor-db)** - Stores the attested words, senses and pronunciations\
`├` 🧮 **[enumerrans](projects/enumerrans)** — Explores the positive integers and their attributes\
`│├` **[enumerrans-web](projects/enumerrans/enumerrans-web)** - Browses the numbers in lists and tables\
`│├` **[enumerrans-api](projects/enumerrans/enumerrans-api)** - Serves the numbers, their groups and their pages\
`│├` **[enumerrans-cli](projects/enumerrans/enumerrans-cli)** - Ingests the numbers and their attributes into the database\
`│├` **[enumerrans-core](projects/enumerrans/enumerrans-core)** - Computes the divisor arithmetic of the numbers\
`│└` **[enumerrans-db](projects/enumerrans/enumerrans-db)** - Stores the numbers and their attributes\
`├` 🔮 **[affirmancy](projects/affirmancy)** - NestJS CLI that generates affirmations with OpenRouter and stores them in Postgres\
`│├` **[affirmancy-cli](projects/affirmancy/affirmancy-cli)** - Command-line app that seeds the database and generates affirmations\
`│├` **[affirmancy-core](projects/affirmancy/affirmancy-core)** - LangGraph.js pipeline: prompts, answer schemas, research, and the graphs\
`│└` **[affirmancy-db](projects/affirmancy/affirmancy-db)** - TypeORM entities and migrations for the affirmancy Postgres schema\
`├` 👁️ **[ic-suite](projects/ic-suite)** — Measures and validates codebases with five toolchains\
`│├` 👔 **[conformetry](projects/ic-suite/conformetry)** — Generates code and checks template conformance\
`││├` **[conformetry-nx](projects/ic-suite/conformetry/conformetry-nx)** - Adds generation tools to workspace projects [![npm](https://img.shields.io/npm/v/@conformetry/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/nx)\
`││├` **[conformetry-cli](projects/ic-suite/conformetry/conformetry-cli)** - Runs code generation and conformance checks [![npm](https://img.shields.io/npm/v/@conformetry/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/cli)\
`││├` **[conformetry-input](projects/ic-suite/conformetry/conformetry-input)** - Resolves generation and check settings [![npm](https://img.shields.io/npm/v/@conformetry/input?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/input)\
`││├` **[conformetry-output](projects/ic-suite/conformetry/conformetry-output)** - Renders conformance reports and inventories [![npm](https://img.shields.io/npm/v/@conformetry/output?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/output)\
`││├` **[conformetry-core](projects/ic-suite/conformetry/conformetry-core)** - Renders templates and compares files against them [![npm](https://img.shields.io/npm/v/@conformetry/core?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/core)\
`││├` **[conformetry-interface](projects/ic-suite/conformetry/conformetry-interface)** - Shared generation and conformance contracts [![npm](https://img.shields.io/npm/v/@conformetry/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@conformetry/interface)\
`││├` **[conformetry-agents](projects/ic-suite/conformetry/conformetry-agents)** - Guidance for using generation and conformance tools\
`││└` **[conformetry-examples](projects/ic-suite/conformetry/conformetry-examples)** - Examples of generation and conformance features\
`│├` 🔬 **[callidescope](projects/ic-suite/callidescope)** — Traces call stacks and measures their depth and breadth\
`││├` **[callidescope-nx](projects/ic-suite/callidescope/callidescope-nx)** - Adds call stack checks to workspace projects [![npm](https://img.shields.io/npm/v/@callidescope/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/nx)\
`││├` **[callidescope-cli](projects/ic-suite/callidescope/callidescope-cli)** - Traces call stacks and reports their depth [![npm](https://img.shields.io/npm/v/@callidescope/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/cli)\
`││├` **[callidescope-input](projects/ic-suite/callidescope/callidescope-input)** - Resolves tracing limits and output [![npm](https://img.shields.io/npm/v/@callidescope/input?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/input)\
`││├` **[callidescope-output](projects/ic-suite/callidescope/callidescope-output)** - Renders call stack tracing results [![npm](https://img.shields.io/npm/v/@callidescope/output?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/output)\
`││├` **[callidescope-core](projects/ic-suite/callidescope/callidescope-core)** - Builds call graphs and measures them [![npm](https://img.shields.io/npm/v/@callidescope/core?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/core)\
`││├` **[callidescope-interface](projects/ic-suite/callidescope/callidescope-interface)** - Shared call graph and finding definitions [![npm](https://img.shields.io/npm/v/@callidescope/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@callidescope/interface)\
`││├` **[callidescope-agents](projects/ic-suite/callidescope/callidescope-agents)** - Guidance for using call stack tracing tools\
`││└` **[callidescope-examples](projects/ic-suite/callidescope/callidescope-examples)** - Examples of call stack tracing features\
`│├` ⏲️ **[codometer](projects/ic-suite/codometer)** — Measures codebases and checks configured limits\
`││├` **[codometer-nx](projects/ic-suite/codometer/codometer-nx)** - Adds measurement checks to workspace projects [![npm](https://img.shields.io/npm/v/@codometer/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/nx)\
`││├` **[codometer-cli](projects/ic-suite/codometer/codometer-cli)** - Measures codebases and reports the results [![npm](https://img.shields.io/npm/v/@codometer/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/cli)\
`││├` **[codometer-input](projects/ic-suite/codometer/codometer-input)** - Resolves measurement and output settings [![npm](https://img.shields.io/npm/v/@codometer/input?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/input)\
`││├` **[codometer-output](projects/ic-suite/codometer/codometer-output)** - Renders and writes measurement reports [![npm](https://img.shields.io/npm/v/@codometer/output?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/output)\
`││├` **[codometer-core](projects/ic-suite/codometer/codometer-core)** - Analyzes languages and measures files against limits [![npm](https://img.shields.io/npm/v/@codometer/core?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/core)\
`││├` **[codometer-interface](projects/ic-suite/codometer/codometer-interface)** - Shared measurement contracts and errors [![npm](https://img.shields.io/npm/v/@codometer/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@codometer/interface)\
`││├` **[codometer-agents](projects/ic-suite/codometer/codometer-agents)** - Guidance for using code measurement tools\
`││└` **[codometer-examples](projects/ic-suite/codometer/codometer-examples)** - Examples of code measurement features\
`│├` 🕸️ **[codependix](projects/ic-suite/codependix)** — Maps dependencies and checks architectural boundaries\
`││├` **[codependix-nx](projects/ic-suite/codependix/codependix-nx)** - Adds boundary checks to workspace projects [![npm](https://img.shields.io/npm/v/@codependix/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/nx)\
`││├` **[codependix-cli](projects/ic-suite/codependix/codependix-cli)** - Exports dependency graphs and checks boundaries [![npm](https://img.shields.io/npm/v/@codependix/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/cli)\
`││├` **[codependix-input](projects/ic-suite/codependix/codependix-input)** - Resolves dependency graph settings [![npm](https://img.shields.io/npm/v/@codependix/input?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/input)\
`││├` **[codependix-output](projects/ic-suite/codependix/codependix-output)** - Renders and writes dependency graphs [![npm](https://img.shields.io/npm/v/@codependix/output?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/output)\
`││├` **[codependix-core](projects/ic-suite/codependix/codependix-core)** - Builds dependency graphs and checks them against boundary rules [![npm](https://img.shields.io/npm/v/@codependix/core?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/core)\
`││├` **[codependix-interface](projects/ic-suite/codependix/codependix-interface)** - Shared dependency graph contracts and results [![npm](https://img.shields.io/npm/v/@codependix/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@codependix/interface)\
`││├` **[codependix-agents](projects/ic-suite/codependix/codependix-agents)** - Guidance for using dependency graph tools\
`││└` **[codependix-examples](projects/ic-suite/codependix/codependix-examples)** - Examples of dependency graph features\
`│└` 🪙 **[coinagerie](projects/ic-suite/coinagerie)** — Collects codebase vocabulary and maintains glossaries\
`│ ├` **[coinagerie-nx](projects/ic-suite/coinagerie/coinagerie-nx)** - Adds glossary checks to workspace projects [![npm](https://img.shields.io/npm/v/@coinagerie/nx?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/nx)\
`│ ├` **[coinagerie-cli](projects/ic-suite/coinagerie/coinagerie-cli)** - Collects vocabulary and keeps glossaries current [![npm](https://img.shields.io/npm/v/@coinagerie/cli?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/cli)\
`│ ├` **[coinagerie-input](projects/ic-suite/coinagerie/coinagerie-input)** - Resolves vocabulary collection settings [![npm](https://img.shields.io/npm/v/@coinagerie/input?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/input)\
`│ ├` **[coinagerie-output](projects/ic-suite/coinagerie/coinagerie-output)** - Renders glossaries and checks vocabulary [![npm](https://img.shields.io/npm/v/@coinagerie/output?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/output)\
`│ ├` **[coinagerie-core](projects/ic-suite/coinagerie/coinagerie-core)** - Collects vocabulary from source files [![npm](https://img.shields.io/npm/v/@coinagerie/core?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/core)\
`│ ├` **[coinagerie-interface](projects/ic-suite/coinagerie/coinagerie-interface)** - Shared vocabulary and glossary contracts [![npm](https://img.shields.io/npm/v/@coinagerie/interface?logo=npm&label=npm)](https://www.npmjs.com/package/@coinagerie/interface)\
`│ ├` **[coinagerie-agents](projects/ic-suite/coinagerie/coinagerie-agents)** - Guidance for using vocabulary tools\
`│ └` **[coinagerie-examples](projects/ic-suite/coinagerie/coinagerie-examples)** - Examples of vocabulary collection features\
`├` 🤝 **[common](projects/common)** — Shared utilities across projects\
`│├` **🐘 [persistence](projects/common/persistence)** - Shared Postgres connections and migrations, plus table copy and graph commands\
`│├` **✉️ [interface](projects/common/interface)** - Shared GraphQL package for APIs and their clients, in server and client modules\
`│├` **🎨 [presentation](projects/common/presentation)** - Shared React component library built on shadcn/ui, Base UI, and Tailwind CSS\
`│├` **👀 [observability](projects/common/observability)** - Shared NestJS logging on pino: JSON in production, readable output in development\
`│├` **🦜 [inference](projects/common/inference)** - Shared OpenRouter chat model with temperature tiers and retries\
`│├` **⚙️ [processes](projects/common/processes)** - Shared NestJS service that runs child processes safely\
`│└` **🧪 [testing](projects/common/testing)** - Shared test setup, temporary directories, mocks, and packed-package runners\
`└` **🧔‍♂️ [identity](projects/identity)** - Personal GitHub profile README\
**💾 [installation](installation)** - Sets up developer machines, devcontainers, and sessions, and checks each new session\
**🛠️ [configuration](configuration)** - Workspace tool configuration for linting, formatting, and types, run through Nx\
**📚 [documentation](documentation)** - Refreshes the generated OpenWiki from code and holds agent settings and reports\
**🏗️ [infrastructure](infrastructure)** - Terraform, Helm, and Docker for deployment infrastructure and local services\
**🧩 [integration](integration)** - Guards changes with commit, push, and pull request checks, and CI job steps\
**🏛️ [compliance](compliance)** - Checks repository governance, contribution requirements, and the pull request template\
**🚢 [deployment](deployment)** - Coordinates releases: versioning, tagging, and publishing packages from CI

## 💾 Software

[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python)](https://www.python.org/)
[![uv](https://img.shields.io/badge/uv-Python%20Packages-DE5FE9?logo=uv)](https://docs.astral.sh/uv/)
[![Hatchling](https://img.shields.io/badge/Hatchling-Python%20Build-4051B5)](https://hatch.pypa.io/)
[![Jupyter](https://img.shields.io/badge/Jupyter-1.1-F37626?logo=jupyter&logoColor=white)](https://jupyter.org/)
[![ipykernel](https://img.shields.io/badge/ipykernel-Notebook%20Kernel-F37626?logo=jupyter&logoColor=white)](https://ipython.readthedocs.io/en/stable/install/kernel_install.html)
[![Tornado](https://img.shields.io/badge/Tornado-Async%20Server-3776AB?logo=python&logoColor=white)](https://www.tornadoweb.org/)
[![pandas](https://img.shields.io/badge/pandas-Data-150458?logo=pandas)](https://pandas.pydata.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![TanStack](https://img.shields.io/badge/TanStack-Start-FF4154?logo=tanstack)](https://tanstack.com/start)
[![TanStack Router](https://img.shields.io/badge/TanStack%20Router-Routing-FF4154?logo=tanstack)](https://tanstack.com/router)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-Data%20Fetching-FF4154?logo=reactquery)](https://tanstack.com/query)
[![TanStack Table](https://img.shields.io/badge/TanStack%20Table-Tables-FF4154?logo=tanstack)](https://tanstack.com/table)
[![TanStack Virtual](https://img.shields.io/badge/TanStack%20Virtual-Virtualization-FF4154?logo=tanstack)](https://tanstack.com/virtual)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Components-000000?logo=shadcnui)](https://ui.shadcn.com/)
[![ReUI](https://img.shields.io/badge/ReUI-Components-000000)](https://reui.io/)
[![Base UI](https://img.shields.io/badge/Base%20UI-Primitives-161618)](https://base-ui.com/)
[![Headless Tree](https://img.shields.io/badge/Headless%20Tree-Tree%20Views-4B6EAF)](https://headless-tree.lukasbach.com/)
[![React DayPicker](https://img.shields.io/badge/React%20DayPicker-Calendars-4B6EAF)](https://daypicker.dev/)
[![dnd kit](https://img.shields.io/badge/dnd%20kit-Drag%20and%20Drop-2D3A8C)](https://dndkit.com/)
[![cmdk](https://img.shields.io/badge/cmdk-Command%20Menu-000000)](https://cmdk.paco.me/)
[![Embla](https://img.shields.io/badge/Embla-Carousel-6C5CE7)](https://www.embla-carousel.com/)
[![Sonner](https://img.shields.io/badge/Sonner-Toasts-000000)](https://sonner.emilkowal.ski/)
[![Shiki](https://img.shields.io/badge/Shiki-Syntax%20Highlighting-F4B942)](https://shiki.style/)
[![date-fns](https://img.shields.io/badge/date--fns-Dates-770C56?logo=datefns)](https://date-fns.org/)
[![Moment.js](https://img.shields.io/badge/Moment.js-Time%20Zones-4B6EAF)](https://momentjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Class Variance Authority](https://img.shields.io/badge/Class%20Variance%20Authority-Variants-000000)](https://cva.style/)
[![PostCSS](https://img.shields.io/badge/PostCSS-CSS-DD3A0A?logo=postcss)](https://postcss.org/)
[![Lucide](https://img.shields.io/badge/Lucide-Icons-f67373?logo=lucide)](https://lucide.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-Charts-22b5bf)](https://recharts.org/)
[![Zod](https://img.shields.io/badge/Zod-Validation-3E67B1?logo=zod)](https://zod.dev/)
[![Lodash](https://img.shields.io/badge/Lodash-Utilities-3492FF?logo=lodash)](https://lodash.com/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?logo=vite)](https://vitejs.dev/)
[![Rolldown](https://img.shields.io/badge/Rolldown-Bundler-FF7E17?logo=rolldown)](https://rolldown.rs/)
[![SWC](https://img.shields.io/badge/SWC-Compiler-F9BC00?logo=swc)](https://swc.rs/)
[![Vitest](https://img.shields.io/badge/Vitest-Testing-6E9F18?logo=vitest)](https://vitest.dev/)
[![V8 Coverage](https://img.shields.io/badge/V8%20Coverage-Vitest-4B8BF5?logo=v8&logoColor=white)](https://vitest.dev/guide/coverage)
[![Testing Library](https://img.shields.io/badge/Testing%20Library-React-E33332?logo=testinglibrary)](https://testing-library.com/)
[![Faker](https://img.shields.io/badge/Faker-Fixtures-00D8B4?logo=faker)](https://fakerjs.dev/)
[![MSW](https://img.shields.io/badge/MSW-API%20Mocking-FF6A33)](https://mswjs.io/)
[![jsdom](https://img.shields.io/badge/jsdom-DOM-F7DF1E)](https://github.com/jsdom/jsdom)
[![NestJS](https://img.shields.io/badge/NestJS-Framework-E0234E?logo=nestjs)](https://nestjs.com/)
[![nest-commander](https://img.shields.io/badge/nest--commander-CLI-E0234E?logo=nestjs)](https://nest-commander.jaymcdoniel.dev/)
[![Express](https://img.shields.io/badge/Express-HTTP-000000?logo=express)](https://expressjs.com/)
[![GraphQL](https://img.shields.io/badge/GraphQL-API-E10098?logo=graphql)](https://graphql.org/)
[![Apollo](https://img.shields.io/badge/Apollo-GraphQL%20Server-311C87?logo=apollographql)](https://www.apollographql.com/docs/apollo-server)
[![GraphQL Codegen](https://img.shields.io/badge/GraphQL%20Codegen-Generated%20Types-E10098?logo=graphql)](https://the-guild.dev/graphql/codegen)
[![DataLoader](https://img.shields.io/badge/DataLoader-Batching-E10098?logo=graphql)](https://github.com/graphql/dataloader)
[![TypeORM](https://img.shields.io/badge/TypeORM-ORM-E83524?logo=typeorm)](https://typeorm.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![pgvector](https://img.shields.io/badge/pgvector-Embeddings-4169E1?logo=postgresql)](https://github.com/pgvector/pgvector)
[![pg_cron](https://img.shields.io/badge/pg__cron-Scheduled%20Jobs-4169E1?logo=postgresql)](https://github.com/citusdata/pg_cron)
[![DuckDB](https://img.shields.io/badge/DuckDB-Analytics-FFF000?logo=duckdb)](https://duckdb.org/)
[![DuckLake](https://img.shields.io/badge/DuckLake-Lakehouse-FFF000?logo=duckdb)](https://ducklake.select/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite)](https://www.sqlite.org/)
[![Testcontainers](https://img.shields.io/badge/Testcontainers-Integration-291A3F)](https://testcontainers.com/)
[![Pino](https://img.shields.io/badge/Pino-Logging-687634?logo=pino)](https://getpino.io/)
[![Lightship](https://img.shields.io/badge/Lightship-Health%20Probes-326CE5?logo=kubernetes&logoColor=white)](https://github.com/gajus/lightship)
[![Cheerio](https://img.shields.io/badge/Cheerio-HTML%20Parsing-E88C1F?logo=cheerio)](https://cheerio.js.org/)
[![Readability](https://img.shields.io/badge/Readability-Article%20Extraction-4B6EAF?logo=mozilla)](https://github.com/mozilla/readability)
[![remark](https://img.shields.io/badge/remark-Markdown-000000?logo=remark)](https://remark.js.org/)
[![Pluralize](https://img.shields.io/badge/Pluralize-Inflection-4B6EAF)](https://github.com/plurals/pluralize)
[![wink-lemmatizer](https://img.shields.io/badge/wink--lemmatizer-Lemmatization-4B6EAF)](https://github.com/winkjs/wink-lemmatizer)
[![number-to-words](https://img.shields.io/badge/number--to--words-Numerals-4B6EAF)](https://github.com/marlun78/number-to-words)
[![Swiss Ephemeris](https://img.shields.io/badge/Swiss%20Ephemeris-Astronomy-1F3A93)](https://www.astro.com/swisseph/)
[![Astronomy Engine](https://img.shields.io/badge/Astronomy%20Engine-Astronomy-1F3A93)](https://github.com/cosinekitty/astronomy)
[![Mermaid](https://img.shields.io/badge/Mermaid-Diagrams-FF3670?logo=mermaid)](https://mermaid.js.org/)
[![Mustache](https://img.shields.io/badge/Mustache-Templates-7B4A2B)](https://mustache.github.io/)
[![OpenWiki](https://img.shields.io/badge/OpenWiki-Generated%20Wiki-2F6FEB)](https://github.com/langchain-ai/openwiki)
[![API Extractor](https://img.shields.io/badge/API%20Extractor-API%20Reports-0078D4)](https://api-extractor.com/)
[![LangChain](https://img.shields.io/badge/LangChain-AI-1C3C3C?logo=langchain)](https://docs.langchain.com/oss/javascript/langchain/overview)
[![LangGraph](https://img.shields.io/badge/LangGraph-Agents-1C3C3C?logo=langchain)](https://langchain-ai.github.io/langgraph/)
[![Ollama](https://img.shields.io/badge/Ollama-Local%20LLM-000000?logo=ollama)](https://ollama.com/)
[![OpenRouter](https://img.shields.io/badge/OpenRouter-LLM%20Gateway-6467F2?logo=openrouter&logoColor=white)](https://openrouter.ai/)
[![SearXNG](https://img.shields.io/badge/SearXNG-Search-3050FF?logo=searxng)](https://docs.searxng.org/)
[![Trafilatura](https://img.shields.io/badge/Trafilatura-Web%20Text%20Extraction-4B6EAF)](https://trafilatura.readthedocs.io/)
[![Pydantic](https://img.shields.io/badge/Pydantic-Validation-E92063?logo=pydantic)](https://docs.pydantic.dev/)
[![pytest](https://img.shields.io/badge/pytest-Testing-0A9EDC?logo=pytest)](https://docs.pytest.org/)
[![pytest-cov](https://img.shields.io/badge/pytest--cov-Coverage-0A9EDC?logo=pytest)](https://pytest-cov.readthedocs.io/)
[![Pyright](https://img.shields.io/badge/Pyright-Type%20Checking-2C4F7C)](https://microsoft.github.io/pyright/)
[![ty](https://img.shields.io/badge/ty-Type%20Checking-261230?logo=astral)](https://docs.astral.sh/ty/)
[![ESLint](https://img.shields.io/badge/ESLint-Linting-4B32C3?logo=eslint)](https://eslint.org/)
[![Oxlint](https://img.shields.io/badge/Oxlint-Linting-8A2BE2)](https://oxc.rs/docs/guide/usage/linter)
[![Prettier](https://img.shields.io/badge/Prettier-Formatter-F7B93E?logo=prettier)](https://prettier.io/)
[![Oxfmt](https://img.shields.io/badge/Oxfmt-Formatter-8A2BE2?logo=oxc)](https://oxc.rs/docs/guide/usage/formatter)
[![Stylelint](https://img.shields.io/badge/Stylelint-CSS-263238?logo=stylelint)](https://stylelint.io/)
[![Ruff](https://img.shields.io/badge/Ruff-Linting-D7FF64?logo=ruff)](https://docs.astral.sh/ruff/)
[![markdownlint](https://img.shields.io/badge/markdownlint-Markdown-000000?logo=markdown)](https://github.com/DavidAnson/markdownlint-cli2)
[![CSpell](https://img.shields.io/badge/CSpell-Spelling-2D7BB6)](https://cspell.org/)
[![ShellCheck](https://img.shields.io/badge/ShellCheck-Shell-4EAA25?logo=gnubash&logoColor=white)](https://www.shellcheck.net/)
[![SQLFluff](https://img.shields.io/badge/SQLFluff-SQL-2B3A55)](https://sqlfluff.com/)
[![Squawk](https://img.shields.io/badge/Squawk-Migrations-4169E1?logo=postgresql&logoColor=white)](https://squawkhq.com/)
[![yamllint](https://img.shields.io/badge/yamllint-YAML-CB171E?logo=yaml)](https://yamllint.readthedocs.io/)
[![actionlint](https://img.shields.io/badge/actionlint-Workflows-2088FF?logo=githubactions)](https://github.com/rhysd/actionlint)
[![Hadolint](https://img.shields.io/badge/Hadolint-Dockerfiles-2496ED?logo=docker)](https://github.com/hadolint/hadolint)
[![TFLint](https://img.shields.io/badge/TFLint-Terraform-844FBA?logo=terraform)](https://github.com/terraform-linters/tflint)
[![KubeLinter](https://img.shields.io/badge/KubeLinter-Kubernetes-326CE5?logo=kubernetes)](https://docs.kubelinter.io/)
[![kubeconform](https://img.shields.io/badge/kubeconform-Manifests-326CE5?logo=kubernetes)](https://github.com/yannh/kubeconform)
[![Pluto](https://img.shields.io/badge/Pluto-Deprecated%20APIs-326CE5?logo=kubernetes)](https://pluto.docs.fairwinds.com/)
[![helm-unittest](https://img.shields.io/badge/helm--unittest-Chart%20Tests-0F1689?logo=helm)](https://github.com/helm-unittest/helm-unittest)
[![nbstripout](https://img.shields.io/badge/nbstripout-Notebooks-F37626?logo=jupyter&logoColor=white)](https://github.com/kynan/nbstripout)
[![Knip](https://img.shields.io/badge/Knip-Unused%20Code-F56E0F?logo=knip)](https://knip.dev/)
[![Vulture](https://img.shields.io/badge/Vulture-Dead%20Code-3776AB?logo=python&logoColor=white)](https://github.com/jendrikseipp/vulture)
[![Fallow](https://img.shields.io/badge/Fallow-Code%20Health-5A6B3C)](https://docs.fallow.tools)
[![jscpd](https://img.shields.io/badge/jscpd-Duplication-C21325)](https://github.com/kucherenko/jscpd)
[![dependency-cruiser](https://img.shields.io/badge/dependency--cruiser-Dependencies-1E3A5F)](https://github.com/sverweij/dependency-cruiser)
[![syncpack](https://img.shields.io/badge/syncpack-Versions-6B46C1)](https://syncpack.dev/)
[![Sherif](https://img.shields.io/badge/Sherif-Monorepo-1A1A1A)](https://github.com/QuiiBz/sherif)
[![type-coverage](https://img.shields.io/badge/type--coverage-TypeScript-3178C6?logo=typescript&logoColor=white)](https://github.com/plantain-00/type-coverage)
[![Gitleaks](https://img.shields.io/badge/Gitleaks-Secrets-B22222)](https://gitleaks.io/)
[![Trivy](https://img.shields.io/badge/Trivy-Security-1904DA?logo=trivy)](https://trivy.dev/)
[![CodeQL](https://img.shields.io/badge/CodeQL-Code%20Scanning-181717?logo=github)](https://codeql.github.com/)
[![zizmor](https://img.shields.io/badge/zizmor-Workflow%20Security-2088FF?logo=githubactions)](https://docs.zizmor.sh/)
[![Bandit](https://img.shields.io/badge/Bandit-Python%20Security-FFD43B)](https://bandit.readthedocs.io/)
[![license-checker](https://img.shields.io/badge/license--checker-Licenses-3DA639)](https://github.com/RSeidelsohn/license-checker-rseidelsohn)
[![Husky](https://img.shields.io/badge/Husky-Git%20Hooks-42B983)](https://typicode.github.io/husky/)
[![lint-staged](https://img.shields.io/badge/lint--staged-Staged%20Files-4B32C3)](https://github.com/lint-staged/lint-staged)
[![Commitlint](https://img.shields.io/badge/Commitlint-Commits-000000?logo=commitlint)](https://commitlint.js.org/)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org/)
[![Gitmoji](https://img.shields.io/badge/Gitmoji-Emoji%20Commits-FFDD67)](https://gitmoji.dev/)
[![Semantic Release](https://img.shields.io/badge/Semantic%20Release-Versioning-494949?logo=semantic-release)](https://semantic-release.gitbook.io/)
[![Verdaccio](https://img.shields.io/badge/Verdaccio-Local%20Registry-4B5E40?logo=verdaccio)](https://verdaccio.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI%2FCD-2088FF?logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![Dependabot](https://img.shields.io/badge/Dependabot-Updates-025E8C?logo=dependabot)](https://docs.github.com/en/code-security/dependabot)
[![Docker](https://img.shields.io/badge/Docker-Container-2496ED?logo=docker)](https://www.docker.com/)
[![Distroless](https://img.shields.io/badge/Distroless-Base%20Images-4285F4)](https://github.com/GoogleContainerTools/distroless)
[![NGINX](https://img.shields.io/badge/NGINX-Web%20Server-009639?logo=nginx)](https://nginx.org/)
[![Dev Containers](https://img.shields.io/badge/Dev%20Containers-Environment-007ACC?logo=visualstudiocode)](https://containers.dev/)
[![Helm](https://img.shields.io/badge/Helm-Charts-0F1689?logo=helm)](https://helm.sh/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-K8s-326CE5?logo=kubernetes)](https://kubernetes.io/)
[![Argo CD](https://img.shields.io/badge/Argo%20CD-GitOps-EF7B4D?logo=argo)](https://argo-cd.readthedocs.io/)
[![CloudNativePG](https://img.shields.io/badge/CloudNativePG-Postgres%20Operator-4169E1?logo=postgresql)](https://cloudnative-pg.io/)
[![PgBouncer](https://img.shields.io/badge/PgBouncer-Connection%20Pooling-4169E1?logo=postgresql)](https://www.pgbouncer.org/)
[![Barman](https://img.shields.io/badge/Barman-Postgres%20Backups-4169E1?logo=postgresql)](https://pgbarman.org/)
[![cert-manager](https://img.shields.io/badge/cert--manager-Certificates-326CE5?logo=kubernetes)](https://cert-manager.io/)
[![Terraform](https://img.shields.io/badge/Terraform-IaC-844FBA?logo=terraform)](https://www.terraform.io/)
[![Linode](https://img.shields.io/badge/Linode-LKE-00A95C?logo=linode)](https://www.linode.com/products/kubernetes/)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-DNS%20and%20Tunnels-F38020?logo=cloudflare)](https://www.cloudflare.com/)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-Agents-D97757?logo=claude&logoColor=white)](https://claude.com/claude-code)
[![GitHub Copilot](https://img.shields.io/badge/GitHub%20Copilot-Agents-000000?logo=githubcopilot)](https://github.com/features/copilot)
[![MCP](https://img.shields.io/badge/MCP-Tool%20Servers-000000?logo=modelcontextprotocol)](https://modelcontextprotocol.io/)
[![GitHub CLI](https://img.shields.io/badge/GitHub%20CLI-Command%20Line-181717?logo=github)](https://cli.github.com/)

## 🚀 Start

```bash
git clone https://github.com/organizzolini/codebase.git && cd codebase
bash scripts/installation.sh && nx show projects
nx affected --target=conformetry-validate,callidescope-restrict,codometer-limit,codependix-bound,coinagerie-check
nx run-many --target=start --projects=lexico-web,caelundas-web,meanderaw-web
```

### 🧑 Humans

- [Contributing Guide](.github/CONTRIBUTING.md) - Setup, commands, quality gates, and the pull request workflow
- [Changelog](CHANGELOG.md) - Every release and what changed in it
- [Security Policy](.github/SECURITY.md) - How to report a vulnerability privately
- [Code of Conduct](.github/CODE_OF_CONDUCT.md) - Expected behavior for everyone who contributes
- [Accessibility](.github/ACCESSIBILITY.md) - Accessibility goals, contributor expectations, and how to report a barrier
- [MIT License](LICENSE) - Free to use, modify, and distribute with the copyright notice kept

### 🤖 Agents

- [AGENTS.md](AGENTS.md) - The single source of truth for conventions; every project has its own
- [OpenWiki](openwiki/quickstart.md) - Generated map of the architecture, domains, and workflows
- [Skills](.agents/skills) - Domain knowledge and workflows, which are also the deep-dive documentation
  - **Vendored:** [Superpowers](https://github.com/obra/superpowers) / [Matt Pocock](https://github.com/mattpocock/skills) / [Ponytail](https://github.com/DietrichGebert/ponytail) / [Nx](https://github.com/nrwl/nx) / [GitHub](https://github.com/github/awesome-copilot)
  - **Workflows:** [Submit](.agents/skills/submit-changes/SKILL.md) / [Ship](.agents/skills/ship-changes/SKILL.md) / [Worktrees](.agents/skills/using-git-worktrees/SKILL.md) / [Projects](.agents/skills/manage-project/SKILL.md) / [Issues](.agents/skills/link-issue/SKILL.md) / [Commits](.agents/skills/commit-code/SKILL.md) / [Branches](.agents/skills/checkout-branch/SKILL.md) / [PRs](.agents/skills/create-pull-request/SKILL.md)
  - **Quality:** [Validate Locally](.agents/skills/triage-integration/references/local-validation.md) / [Conformetry](.agents/skills/conformetry-validate/SKILL.md) / [Error Handling](.agents/skills/write-typescript/references/errors.md) / [Failing CI](.agents/skills/triage-integration/SKILL.md) / [Spell Check](.agents/skills/spell-check/SKILL.md)
  - **Languages:** [TypeScript](.agents/skills/write-typescript/SKILL.md) / [React](.agents/skills/write-react/SKILL.md) / [Python](.agents/skills/write-python/SKILL.md) / [Comments](.agents/skills/write-comments/SKILL.md) / [Tests](.agents/skills/write-tests/SKILL.md)

[![Test Coverage](https://img.shields.io/codecov/c/github/organizzolini/codebase?label=Test%20Coverage&logo=codecov&logoColor=white)](https://app.codecov.io/gh/organizzolini/codebase)
[![Type Coverage](https://img.shields.io/badge/Type%20Coverage-100%25-3178C6?logo=typescript&logoColor=white)](https://github.com/plantain-00/type-coverage)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Nx](https://img.shields.io/badge/Nx-Codebase-143055?logo=nx)](https://nx.dev)
[![pnpm](https://img.shields.io/badge/pnpm-Workspace-F69220?logo=pnpm)](https://pnpm.io/)
[![Node.js](https://img.shields.io/badge/Node.js-26-5FA04E?logo=nodedotjs)](https://nodejs.org/)
