---
id: building-mode-runner
lang: en
title: One place for my local development processes
description: Why I built Mode Runner, a small macOS menu bar app for a frontend developer’s everyday workflow.
date: '2026-12-07'
discussionUrl: https://lnkd.in/p/ePHrJaQi
tags: [Projects, macOS, Frontend]
---
Frontend development often means running several processes at once: a development server, an API, and scripts that prepare test data. Working across multiple projects adds another layer of terminal windows and logs.

I built **Mode Runner** for my own daily workflow: one place in the macOS menu bar to start these processes, read their output, and restart an individual command.

## A workspace across projects

Each project has its own development modes. A mode can start several processes together, with separate log tabs. One-off commands, such as seed scripts, run alongside them.

Process tabs can be pinned to keep useful combinations from different projects visible and running side by side.

Mode Runner uses existing commands and YAML configuration. It is independent of the editor, so the same setup works whether I am writing code in an IDE or working with an AI agent.

## Try it with your own project

The project is open source and available as a macOS beta. I am interested in how it fits into other developers’ workflows and what feels unclear on the first launch.

- [Source code and installation](https://github.com/domyshev/mode-runner)
- [Download the beta](https://github.com/domyshev/mode-runner/releases)
- [Watch the presentation on YouTube](https://youtu.be/Lt9g_B4taYs)
