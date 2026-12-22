{{/*
The analytical settings file as a map of setting name to value. Comments and
quotes are dropped and the first `=` splits name from value, as Compose and the
Testcontainers harness parse it.
*/}}
{{- define "postgres.analyticalSettings" -}}
{{- $settings := dict -}}
{{- range .Files.Lines "files/analytical.conf" -}}
{{- $line := regexReplaceAll "#.*$" . "" | trim -}}
{{- if $line -}}
{{- $pair := splitn "=" 2 $line -}}
{{- $_ := set $settings (trim $pair._0) (replace "'" "" (trim $pair._1)) -}}
{{- end -}}
{{- end -}}
{{- toYaml $settings -}}
{{- end -}}
