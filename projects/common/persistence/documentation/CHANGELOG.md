## 0.0.59 (2027-01-02)

### 🚀 Features

- **caelundas,infrastructure:** ✨ notify a browser of one query's events by web push ([#4603](https://github.com/organizzolini/codebase/pull/4603), [#4596](https://github.com/organizzolini/codebase/issues/4596))

## 0.0.58 (2027-01-02)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.57 (2027-01-02)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.56 (2027-01-02)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.54 (2027-01-01)

### 🩹 Fixes

- **persistence:** 🐛 refuse a replace between databases on different migrations ([#4593](https://github.com/organizzolini/codebase/pull/4593), [#4591](https://github.com/organizzolini/codebase/issues/4591))

## 0.0.53 (2027-01-01)

### 🩹 Fixes

- **persistence:** 🐛 keep the cluster tunnel open through a whole sync ([#4539](https://github.com/organizzolini/codebase/pull/4539), [#4536](https://github.com/organizzolini/codebase/issues/4536))

## 0.0.52 (2027-01-01)

### 💅 Refactors

- **persistence,testing,caelundas:** ♻️ leave unused modules out of each app's bundle ([#4523](https://github.com/organizzolini/codebase/pull/4523), [#4522](https://github.com/organizzolini/codebase/issues/4522))
- **lexico,persistence:** ♻️ drop the indexes only the old library used ([#4460](https://github.com/organizzolini/codebase/pull/4460), [#4459](https://github.com/organizzolini/codebase/issues/4459))

## 0.0.51 (2026-12-31)

### 🚀 Features

- **lexico,persistence:** ✨ copy the library's texts for analytical queries ([#4433](https://github.com/organizzolini/codebase/pull/4433), [#4350](https://github.com/organizzolini/codebase/issues/4350))
- **persistence,interface,presentation:** ✨ give groups properties of their own ([#4405](https://github.com/organizzolini/codebase/pull/4405), [#4339](https://github.com/organizzolini/codebase/issues/4339))

## 0.0.49 (2026-12-31)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.48 (2026-12-31)

### 💅 Refactors

- **configuration,ic-suite:** ♻️ declare the repeated build targets once ([#4519](https://github.com/organizzolini/codebase/pull/4519), [#4518](https://github.com/organizzolini/codebase/issues/4518))

## 0.0.47 (2026-12-31)

### 💅 Refactors

- **configuration,ic-suite:** ♻️ share the command lines' start-up options ([#4512](https://github.com/organizzolini/codebase/pull/4512), [#4511](https://github.com/organizzolini/codebase/issues/4511))

## 0.0.46 (2026-12-31)

### 🚀 Features

- **infrastructure,deployment,persistence:** ✨ ingest and copy staging to production in the cluster ([#4445](https://github.com/organizzolini/codebase/pull/4445), [#4440](https://github.com/organizzolini/codebase/issues/4440))

## 0.0.45 (2026-12-31)

### 🩹 Fixes

- **persistence,infrastructure,meanderaw:** 🐛 grow the postgres volume so a full replace fits ([#4465](https://github.com/organizzolini/codebase/pull/4465), [#4464](https://github.com/organizzolini/codebase/issues/4464))

## 0.0.44 (2026-12-30)

### 🔥 Performance

- **persistence:** ⚡️ run analytical queries in parallel under one shared limit ([#4457](https://github.com/organizzolini/codebase/pull/4457), [#4455](https://github.com/organizzolini/codebase/issues/4455))

## 0.0.43 (2026-12-30)

### 🚀 Features

- **coinagerie,integration:** ✨ measure and compare vocabulary ([#4242](https://github.com/organizzolini/codebase/pull/4242), [#4052](https://github.com/organizzolini/codebase/issues/4052))

### 🔥 Performance

- **persistence,interface:** ⚡️ read every group opened together in one statement ([#4451](https://github.com/organizzolini/codebase/pull/4451), [#4450](https://github.com/organizzolini/codebase/issues/4450))
- **persistence,meanderaw,enumerrans:** ⚡️ keep each api's attributes in one shared place, built at the start ([#4379](https://github.com/organizzolini/codebase/pull/4379), [#4378](https://github.com/organizzolini/codebase/issues/4378))

## 0.0.42 (2026-12-30)

### 🚀 Features

- **codependix,integration:** ✨ measure and compare dependencies ([#4189](https://github.com/organizzolini/codebase/pull/4189), [#4051](https://github.com/organizzolini/codebase/issues/4051))

## 0.0.41 (2026-12-30)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.40 (2026-12-30)

### 💅 Refactors

- **testing:** ♻️ share the command-line main tests and terminal stand-in ([#4446](https://github.com/organizzolini/codebase/pull/4446), [#4444](https://github.com/organizzolini/codebase/issues/4444))
- **interface,presentation,caelundas:** ♻️ call what a query groups and sorts by its facets ([#4388](https://github.com/organizzolini/codebase/pull/4388), [#4387](https://github.com/organizzolini/codebase/issues/4387))
- **persistence:** ♻️ share render, sync and import test setup ([#4413](https://github.com/organizzolini/codebase/pull/4413), [#4412](https://github.com/organizzolini/codebase/issues/4412))
- **persistence:** ♻️ give each part of a query its own service ([#4374](https://github.com/organizzolini/codebase/pull/4374), [#4373](https://github.com/organizzolini/codebase/issues/4373))

## 0.0.39 (2026-12-30)

### 💅 Refactors

- **persistence:** ♻️ share the condition of a query's filter and path ([#4369](https://github.com/organizzolini/codebase/pull/4369), [#4366](https://github.com/organizzolini/codebase/issues/4366))

## 0.0.38 (2026-12-30)

### 🚀 Features

- **persistence,caelundas,meanderaw:** ✨ answer up to 256 filter rules in one read ([#4325](https://github.com/organizzolini/codebase/pull/4325), [#4315](https://github.com/organizzolini/codebase/issues/4315))

## 0.0.37 (2026-12-30)

### 🔥 Performance

- **caelundas,persistence:** ⚡️ read the events and their links once in each query ([#4301](https://github.com/organizzolini/codebase/pull/4301), [#4295](https://github.com/organizzolini/codebase/issues/4295))

### 💅 Refactors

- **caelundas,sempientor,lexico:** 🔥 remove code only tests call ([#4294](https://github.com/organizzolini/codebase/pull/4294), [#4277](https://github.com/organizzolini/codebase/issues/4277))

## 0.0.36 (2026-12-29)

### 🩹 Fixes

- **persistence,caelundas,enumerrans:** 🐛 replace tables that views read ([#4287](https://github.com/organizzolini/codebase/pull/4287), [#4280](https://github.com/organizzolini/codebase/issues/4280))

## 0.0.35 (2026-12-29)

### 💅 Refactors

- **caelundas,persistence:** ♻️ group events through the shared query builder ([#4290](https://github.com/organizzolini/codebase/pull/4290), [#4279](https://github.com/organizzolini/codebase/issues/4279))

## 0.0.34 (2026-12-29)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.33 (2026-12-27)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.32 (2026-12-27)

### 🚀 Features

- **presentation,caelundas,interface:** ✨ draw every site's query menus from its attributes alone ([#4205](https://github.com/organizzolini/codebase/pull/4205), [#3998](https://github.com/organizzolini/codebase/issues/3998), [#4045](https://github.com/organizzolini/codebase/issues/4045))

## 0.0.31 (2026-12-26)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.30 (2026-12-26)

### 💅 Refactors

- **persistence:** ♻️ move the utilities into service methods ([#4159](https://github.com/organizzolini/codebase/pull/4159), [#4158](https://github.com/organizzolini/codebase/issues/4158))

## 0.0.29 (2026-12-26)

### 🚀 Features

- **persistence:** ✨ recreate one project's local database ([#4137](https://github.com/organizzolini/codebase/pull/4137), [#4133](https://github.com/organizzolini/codebase/issues/4133))

### 🩹 Fixes

- **persistence:** 🐛 refresh analytical copies after a replace ([#4146](https://github.com/organizzolini/codebase/pull/4146), [#4145](https://github.com/organizzolini/codebase/issues/4145))
- **persistence:** 🐛 merge self-references a check constraint reads ([#4135](https://github.com/organizzolini/codebase/pull/4135), [#4132](https://github.com/organizzolini/codebase/issues/4132))

## 0.0.28 (2026-12-26)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.27 (2026-12-26)

### 🚀 Features

- **lexico,persistence:** ✨ query the dictionary through the shared builder ([#4113](https://github.com/organizzolini/codebase/pull/4113), [#3987](https://github.com/organizzolini/codebase/issues/3987))

## 0.0.26 (2026-12-25)

### 🩹 Fixes

- **installation,scripts,persistence:** 🐛 pull the postgres image or fail instead of building it ([#4099](https://github.com/organizzolini/codebase/pull/4099), [#4098](https://github.com/organizzolini/codebase/issues/4098))

## 0.0.25 (2026-12-25)

### 🚀 Features

- **lexico-cli,lexico-db:** ✨ keep ingested pages in postgres ([#3978](https://github.com/organizzolini/codebase/pull/3978), [#3921](https://github.com/organizzolini/codebase/issues/3921))
- **enumerrans:** ✨ describe numbers in three levels ([#4090](https://github.com/organizzolini/codebase/pull/4090), [#3994](https://github.com/organizzolini/codebase/issues/3994))
- **persistence,enumerrans:** ✨ build every query's sql in one place ([#4088](https://github.com/organizzolini/codebase/pull/4088), [#3986](https://github.com/organizzolini/codebase/issues/3986))

### 💅 Refactors

- **caelundas,persistence:** ♻️ rename tags to attributes in the database ([#4085](https://github.com/organizzolini/codebase/pull/4085), [#3991](https://github.com/organizzolini/codebase/issues/3991))

## 0.0.24 (2026-12-25)

### 🚀 Features

- **persistence,infrastructure:** ✨ provision the lexico databases ([#3953](https://github.com/organizzolini/codebase/pull/3953), [#3920](https://github.com/organizzolini/codebase/issues/3920))

### 💅 Refactors

- **infrastructure:** ♻️ give each project its own terraform ([#3952](https://github.com/organizzolini/codebase/pull/3952), [#3919](https://github.com/organizzolini/codebase/issues/3919))

## 0.0.23 (2026-12-25)

### 🚀 Features

- **meanderaw,interface,persistence:** ✨ answer meanders and attributes from duckdb ([#3960](https://github.com/organizzolini/codebase/pull/3960), [#3848](https://github.com/organizzolini/codebase/issues/3848))

## 0.0.22 (2026-12-24)

### 🚀 Features

- **meanderaw,persistence,deployments:** ✨ store every attribute of every meander and draw them in one transaction ([#3901](https://github.com/organizzolini/codebase/pull/3901), [#3840](https://github.com/organizzolini/codebase/issues/3840))

### 🩹 Fixes

- **persistence,caelundas,enumerrans:** 🐛 sort every analytical query so Postgres cannot crash ([#3958](https://github.com/organizzolini/codebase/pull/3958), [#3911](https://github.com/organizzolini/codebase/issues/3911))

## 0.0.21 (2026-12-24)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.20 (2026-12-24)

### 🚀 Features

- **persistence,caelundas:** ✨ read any graph through general graph methods ([#3912](https://github.com/organizzolini/codebase/pull/3912), [#3906](https://github.com/organizzolini/codebase/issues/3906))

## 0.0.19 (2026-12-24)

### 🔥 Performance

- **infrastructure,caelundas,persistence:** ⚡️ use the node's idle cpu and speed up calendar reads ([#3875](https://github.com/organizzolini/codebase/pull/3875), [#3868](https://github.com/organizzolini/codebase/issues/3868))

## 0.0.18 (2026-12-24)

### 🚀 Features

- **lexico-db,lexico-cli,persistence:** ✨ copy the dictionary to ducklake with first letters and frequencies ([#3801](https://github.com/organizzolini/codebase/pull/3801), [#3571](https://github.com/organizzolini/codebase/issues/3571))

## 0.0.17 (2026-12-24)

### 🚀 Features

- **persistence,infrastructure:** ✨ provision the meanderaw databases ([#3872](https://github.com/organizzolini/codebase/pull/3872), [#3837](https://github.com/organizzolini/codebase/issues/3837))
- **persistence,installation,configuration:** ✨ seed local databases from production in one command ([#3805](https://github.com/organizzolini/codebase/pull/3805), [#3786](https://github.com/organizzolini/codebase/issues/3786))

### 🩹 Fixes

- **persistence:** 🐛 build the postgres image in a release without reading /dev/null ([#3895](https://github.com/organizzolini/codebase/pull/3895), [#3894](https://github.com/organizzolini/codebase/issues/3894))

## 0.0.16 (2026-12-24)

### 🚀 Features

- **persistence,infrastructure:** ✨ read cluster databases with a read-only login ([#3797](https://github.com/organizzolini/codebase/pull/3797), [#3782](https://github.com/organizzolini/codebase/issues/3782))

## 0.0.15 (2026-12-24)

### 🚀 Features

- **enumerrans,persistence,presentation:** ✨ serve one million numbers ([#3777](https://github.com/organizzolini/codebase/pull/3777), [#3676](https://github.com/organizzolini/codebase/issues/3676))

## 0.0.14 (2026-12-24)

### 💅 Refactors

- **enumerrans,persistence:** 🔥 remove the roaring bitmaps ([#3720](https://github.com/organizzolini/codebase/pull/3720), [#3675](https://github.com/organizzolini/codebase/issues/3675))

## 0.0.13 (2026-12-24)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.12 (2026-12-23)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.11 (2026-12-23)

### 🚀 Features

- **persistence,deployment,infrastructure:** ✨ restart Postgres only for image changes, with DuckLake everywhere ([#3796](https://github.com/organizzolini/codebase/pull/3796), [#3795](https://github.com/organizzolini/codebase/issues/3795))
- **persistence:** ✨ turn on ducklake for the enumerrans databases ([#3696](https://github.com/organizzolini/codebase/pull/3696), [#3672](https://github.com/organizzolini/codebase/issues/3672), [#3677](https://github.com/organizzolini/codebase/issues/3677))

### 💅 Refactors

- **infrastructure,persistence:** ♻️ serve every project's database from one terraform module ([#3800](https://github.com/organizzolini/codebase/pull/3800), [#3462](https://github.com/organizzolini/codebase/issues/3462))

## 0.0.10 (2026-12-23)

This was a version bump only for persistence to align it with other projects, there were no code changes.

## 0.0.9 (2026-12-23)

### 📦 Build

- **infrastructure,persistence,caelundas:** 📦️ run three replicas of each app with more memory and cpu ([#3670](https://github.com/organizzolini/codebase/pull/3670), [#3669](https://github.com/organizzolini/codebase/issues/3669))

## 0.0.8 (2026-12-23)

### 🚀 Features

- **persistence,infrastructure:** ✨ let every project schedule pg_cron jobs ([#3668](https://github.com/organizzolini/codebase/pull/3668), [#3660](https://github.com/organizzolini/codebase/issues/3660))

### 🩹 Fixes

- **integration,configuration:** 🐛 run every check that reads a changed file, not only its project's ([#3657](https://github.com/organizzolini/codebase/pull/3657), [#3654](https://github.com/organizzolini/codebase/issues/3654))

## 0.0.7 (2026-12-23)

### 🚀 Features

- **persistence,infrastructure:** ✨ declare the pg_cron scheduling grant ([#3653](https://github.com/organizzolini/codebase/pull/3653), [#3651](https://github.com/organizzolini/codebase/issues/3651))

### 🩹 Fixes

- **persistence,enumerrans:** 🐛 keep each project's search path through the pooler ([#3629](https://github.com/organizzolini/codebase/pull/3629), [#3628](https://github.com/organizzolini/codebase/issues/3628))

## 0.0.6 (2026-12-23)

### 🚀 Features

- **caelundas,persistence:** ✨ query Caelundas metrics from DuckLake analytical tables ([#3515](https://github.com/organizzolini/codebase/pull/3515), [#3211](https://github.com/organizzolini/codebase/issues/3211))

## 0.0.5 (2026-12-23)

### 🚀 Features

- **enumerrans,presentation,persistence:** ✨ explore numbers from connected query strips ([#3514](https://github.com/organizzolini/codebase/pull/3514), [#3475](https://github.com/organizzolini/codebase/issues/3475))
- **enumerrans,persistence,presentation:** ✨ explore numbers and their attributes ([#3444](https://github.com/organizzolini/codebase/pull/3444), [#3070](https://github.com/organizzolini/codebase/issues/3070))