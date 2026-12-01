{{- $d := hugo.Data.architecture -}}
**{{ $d.headings.vendor }} vs. {{ $d.headings.open }}**, from top to bottom. Both stacks start from {{ lower $d.top }} and end at {{ $d.bottom }}.

| Layer | {{ $d.headings.vendor }} | {{ $d.headings.open }} |
|---|---|---|
{{ range $d.rows -}}
{{- $alts := slice }}{{ range .open.swap }}{{ $alts = $alts | append .title }}{{ end -}}
| {{ .space }} space | {{ .vendor.title }} ({{ .vendor.note }}{{ if .vendor.closed }}, closed{{ end }}) | {{ .open.title }} ({{ .open.note }}{{ with $alts }}; swappable for {{ delimit . ", " " or " }}{{ end }}) |
{{ end }}
{{ with $d.caption }}{{ . }}{{ end }}
