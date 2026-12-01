# {{ .Title }}

Published {{ .Date.Format "2006-01-02" }}
{{- with .Params.author }} by {{ if reflect.IsSlice . }}{{ delimit . ", " " and " }}{{ else }}{{ . }}{{ end }}{{ end }}.

{{ .RenderShortcodes }}

---
Source: {{ .Permalink }}
