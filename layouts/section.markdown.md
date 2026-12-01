# {{ .Title }}
{{ with .Description }}
{{ . }}
{{ end }}
{{ .RenderShortcodes }}

## Pages in this section
{{ range .RegularPages.ByWeight }}
- [{{ .Title }}]({{ (.OutputFormats.Get "markdown").Permalink }}){{ with .Description }}: {{ . }}{{ end }}
{{- end }}

---
Source: {{ .Permalink }}
