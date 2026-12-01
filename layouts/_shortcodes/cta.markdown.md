{{- $target := site.GetPage (.Get "page") -}}
{{- $text := trim .Inner " \n" -}}
**[{{ with .Get "title" }}{{ . }} {{ end }}{{ or (.Get "label") $target.Title }} →]({{ ($target.OutputFormats.Get "markdown").Permalink }})**{{ with $text }}
{{ . }}{{ end }}
