# Model Citizen

Source for [model-citizen.ai](https://model-citizen.ai), a community website to
provide awareness and documentation around the Open Inference Stack: open source
AI accelerator drivers and tooling, developed upstream. Today that's mostly the
Open NPU Stack in Linux and Mesa.

## Building

The site uses [Hugo](https://gohugo.io).

```sh
hugo server        # live preview on http://localhost:1313
hugo --gc --minify # build into public/
```

## Intended audience

- Data scientists & ML Engineers
  - More interested in model level, don’t want to care too much about firmware
  - They might not have even realised that this existed
  - They would like their models to “just work”
- Embedded & Firmware engineers
  - More interested in lower layers, shipping and securing a product
  - They will know the pitfalls of vendor stacks and appreciate our
    open/standard one
- MLOps Engineers
  - Somewhere inbetween the above two

Secondarily:

- OEMs that want to ship a product
  - Combines the data science, embedded software concerns also with business,
    safety, compliance, etc.
- NPU/SoC/device vendors
  - We want to gently show that vendor AI stacks are imperfect for solutions
    providers and end users, and that there is a better way, please join us!
  - We expect vendors will eventually realise that through support requests from
    their customers - open NPU stack is the logical solution
- Hobbyists that want to tinker with AI tech
  - They might need some pointers for getting familiar with ML, NPUs etc.
- OSS developers - this exists, you can be a part of it

## Writing content

- Write concisely for an engineering audience
- Content is human-authored. If AI is used to generate site content, it is
  edited heavily before publishing. We do not want this site to have the awkward
  AI-generated-prose feel.
- Write for humans and agents; we expect much of the site content to be
  processed by agents.
- Shortcodes have Markdown variants (`*.markdown.md`) for agent readability.

## Deployment

The site is hosted on GitHub Pages from
[Model-Citizen-AI/Model-Citizen-AI](https://github.com/Model-Citizen-AI/Model-Citizen-AI).
`.github/workflows/hugo.yml` builds it on every pull request and deploys it on
every push to `main`.
