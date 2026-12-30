{{/* The one name every Job of a project has, as `ingest-data` renders it from the kubernetes-job chart. */}}
{{- define "cluster-jobs.job" -}}
{{ .name }}-cli-kubernetes-job
{{- end }}
