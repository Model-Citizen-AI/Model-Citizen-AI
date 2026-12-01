{{ range hugo.Data.paths -}}
### {{ .title }}

*{{ .for }}.* {{ .text }}
{{ range .links }}{{ $target := site.GetPage .page }}
- [{{ .label }}]({{ ($target.OutputFormats.Get "markdown").Permalink }}{{ with .fragment }}#{{ . }}{{ end }})
{{- end }}

{{ end -}}
