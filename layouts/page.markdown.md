# {{ .Title }}{{ with .Params.heading }}: {{ . }}{{ end }}
{{ with .Description }}
{{ . }}
{{ end }}
{{- with .Params.lede }}
{{ . }}
{{ end }}
{{ .RenderShortcodes }}

---
Source: {{ .Permalink }}
