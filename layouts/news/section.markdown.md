# {{ .Title }}
{{ with .Description }}
{{ . }}
{{ end }}
{{ .RenderShortcodes }}
Posts, newest first. Each link is the full post as Markdown.
{{ range .RegularPages.ByDate.Reverse }}
- {{ .Date.Format "2006-01-02" }}: [{{ .Title }}]({{ (.OutputFormats.Get "markdown").Permalink }}){{ with .Description }}: {{ . }}{{ end }}
{{- end }}

---
Source: {{ .Permalink }}
{{- with .OutputFormats.Get "rss" }}
RSS feed: {{ .Permalink }}
{{- end }}
