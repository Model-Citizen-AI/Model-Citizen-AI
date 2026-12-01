{{- $d := hugo.Data.timeline -}}
**{{ .Get "title" }}.** {{ trim .Inner " \n" }}

{{ range $d.entries -}}
- {{ .date }} ({{ (index $d.groups .group).name }}): **{{ .name }}.** {{ .desc }}{{ with .license }} License: {{ . }}.{{ end }}{{ with .flags }}{{ if in . "ow" }} Open weights.{{ end }}{{ end }}
{{ end -}}
