# {{ site.Title }}: {{ site.Params.tagline }}

Open source AI acceleration for {{ delimit site.Params.spinner ", " }}.

{{ .Params.lede }}
{{ with site.GetPage "/about" }}
[Who's behind Model Citizen, and why]({{ (.OutputFormats.Get "markdown").Permalink }})
{{ end }}
{{- with site.GetPage "/news" }}{{ with first 3 .RegularPages.ByDate.Reverse }}
Latest news:
{{ range . }}
- {{ .Date.Format "2006-01-02" }}: [{{ .Title }}]({{ (.OutputFormats.Get "markdown").Permalink }})
{{- end }}
{{ end }}{{ end }}
{{ .RenderShortcodes }}

---
Source: {{ .Permalink }}
Index for AI assistants: {{ "llms.txt" | absURL }}
