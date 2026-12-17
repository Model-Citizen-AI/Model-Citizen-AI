| NPU | Example SoCs | Kernel driver | Mesa driver |
|---|---|---|---|
{{ range sort hugo.Data.hardware "npu" -}}
| {{ .npu }} | {{ .socs }} | `{{ .kernel }}` ({{ with .kernel_since }}Linux {{ . }}{{ else }}under review{{ end }}) | `{{ .mesa }}` ({{ with .mesa_since }}Mesa {{ . }}{{ else }}under review{{ end }}) |
{{ end }}
**Is your hardware missing?** [Here's how to add support for it]({{ ((site.GetPage "/getting-started/new-hardware").OutputFormats.Get "markdown").Permalink }}).
