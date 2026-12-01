{{ $fws := slice }}{{ range hugo.Data.frameworks }}{{ $fws = $fws | append (printf "%s (%s)" .title .note) }}{{ end -}}
{{ delimit $fws ", " " and " }} run on these NPUs through the Open Inference Stack:

{{ range sort hugo.Data.hardware "npu" -}}
- {{ .npu }}: {{ .socs }} and others ({{ if and .kernel_since .mesa_since }}Linux {{ .kernel_since }}, Mesa {{ .mesa_since }}{{ else }}under review{{ end }})
{{ end }}
[Add your hardware]({{ ((site.GetPage "/getting-started/new-hardware").OutputFormats.Get "markdown").Permalink }}).
{{ with strings.TrimSpace .Inner }}
{{ . }}
{{ end -}}
