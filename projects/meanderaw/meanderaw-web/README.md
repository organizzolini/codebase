## Develop

```bash
nx run meanderaw-web:start
```

The API's address is the `VITE_MEANDERAW_API_URL` variable, read when the app is built or
served, `http://localhost:8367/graphql` when unset. The image build bakes it in, defaulting to
`https://meanderaw.organizzolini.net/graphql`.

The public host `meanderaw.organizzolini.net`, its DNS record and tunnel routes, come from [infrastructure/terraform/address](infrastructure/terraform/address/main.tf), which the one Terraform root in [infrastructure](../../../infrastructure/README.md) calls.

## Test

```bash
nx run meanderaw-web:vitest
```

## 👔 Conformetry

This project was generated from the [tanstack-application](/configuration/conformetry-templates/tanstack-application) conformetry template.
