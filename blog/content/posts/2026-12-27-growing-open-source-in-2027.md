---
title: "Encouraging growth and contribution in open source"
description: "Issues affecting my community, Linebender, and how we we can encourage growth and contribution as a leader in open source."
date: 2026-12-27
url: growing-open-source-in-2027/
tags: [ai, rust, opinion]
draft: true
---

## State of Linebender

My name is Spencer Imbleau and I'm an open-source administrator supporting Linebender.org. Linebender has been a popular open source community for years, focused on fonts, graphics, and hard GPU problems. In November 2026, our 19 published crates had a sum 44 million downloads on crates.io.

We have always sacrificed speed for quality software, and that is now starting to bite us (and others) in the open-source community. Below are some stats on Linebender's adoption and contributions that will allow me to explain our issues better.

{{< linebender-activity >}}
Monthly increasing activity from December 2021 through November 2026.
{{< /linebender-activity >}}

### Open-source pressure

Despite increasing adoption for our software, our community has failed to sheperd new maintainers commensurate with the increased demand. We have 1 or 2 active maintainers for most of our codebases, and those individuals are strained. We would need to double or triple the current throughput from maintainers to sustain the pull requests coming in with the same level of quality.

In some part, there are widespread issues affecting all open-source, not just us.

- Our maintainers are growing busy; working with shiny companies or doing the things they've wanted to do for years with AI
- AI-assisted PR flooding

The first issue, maintainers growing busy, is a hard problem to solve. I believe the only solution is to grow out of it and encourage newly interested maintainers, which is also hard: anecdotally, I feel this wave of AI-driven development is _far_ more occupied building games than foundational rendering technology, such a text shaper or 2d renderer. You may have a brilliant innovation but nothing can stop your company's CTO from vibe-coding a competitor on the weekend to undermine your appetite.

Simultaneously, launching new open-source work is harder than ever: increased supply in a new world that feels far too self-referencial, where nothing good is adopted until 50 other projects adopt it first. In any case, relying on new contributors walking in does not seem like a strategy I want to entain in this blog.

The second issue, AI-assisted PR flooding, is much easier to solve. The most naive solution O(1) is to close off contributions entirely due, as some projects have. It is my opinion that such a policy for Linebender would be short-sighted, stifle growth, and avoid the problem. In the following sections I will propose a beeter solution to this issue.

## Collapsing review bandwidth

From 2025 through 2026, contributors opened 5% more pull requests across 19 Linebender repositories, but the median wait for a first review nearly quadrupled.

<table class="timing-table" data-narration="Comparing the twelve months ending in November of each year, the median wait for a first review rose from 2.2 hours to 8.3 hours. The number of pull requests still waiting for review after a week rose from 90 to 220.">
    <caption>Pull requests opened in the 12 months ending in November of each year.</caption>
    <thead>
        <tr><th scope="col">Metric</th><th scope="col" style="text-align: end; white-space: nowrap">2025</th><th scope="col">2026</th></tr>
    </thead>
    <tbody>
        <tr><td>PRs opened</td><td style="text-align: end; white-space: nowrap">1,604</td><td>1,683</td></tr>
        <tr><td>Median time to first response</td><td style="text-align: end; white-space: nowrap">1.9&nbsp;h</td><td>7.1&nbsp;h</td></tr>
        <tr><td><strong>Median time to first review</strong></td><td style="text-align: end; white-space: nowrap"><strong>2.2&nbsp;h</strong></td><td><strong>8.3&nbsp;h</strong></td></tr>
        <tr><td>Still open without a review after 7 days</td><td style="text-align: end; white-space: nowrap">90</td><td>220</td></tr>
        <tr><td>Median time to merge</td><td style="text-align: end; white-space: nowrap">9.4&nbsp;h</td><td>20.1&nbsp;h</td></tr>
        <tr><td>Average time to merge</td><td style="text-align: end; white-space: nowrap">3.8&nbsp;days</td><td>4.5&nbsp;days</td></tr>
        <tr><td>Merged within 14 days</td><td style="text-align: end; white-space: nowrap">89%</td><td>80%</td></tr>
    </tbody>
</table>

<!-- TODO: collapse this part:
The [GitHub data by repository (CSV)]({{< asset "assets/linebender/linebender-pr-annual.csv" >}}) excludes bots, drafts and reopened PRs. A response includes a comment or review from someone other than the author. Each wait time covers only PRs that reached that step by December 27, 2026.
-->

Time to first review is the lived symptom of backpressure I mentioned above, and there are ways to fix this. Right now especially, as we experience review duress, I think it is the time to introduce these changes.

## Streamlining review

### Standards of review

I bet you, reader, have different standards of review you apply for different individuals: your high-perfoming co-worker, the college intern, or a complete stranger on the internet.

In all cases, the most expensive part of reviewing any code is human time. You _may_ develop higher velocity reviewing your coworker's code due to familiarity over time, but unfortunately, open-source rarely has routine co-workers. It is hard to gain efficiency in reviewing code for strangers.

Thankfully, there seems to be a solution that Anthropic has been using to manage the open-source project _Model Context Protocol_ for some time.

### Case study: Model Context Protocol (MCP)

I am a member in both Linebender and MCP, I have noticed a glaring dichotomy between Anthropic's MCP and Linebender's projects. MCP has roughly the same number of maintainers without any backpressure.

The pattern is apparently obvious when you study the [`rmcp` repository](https://github.com/modelcontextprotocol/rust-sdk). They have designed the repository to encourage non-determinism from agents.

I believe some are calling this the modern "software factory" these days, but I find that definition to be vague and sensational. I call this _"radical non-determinism"_.

The MCP Rust SDK has put in a list of guardrails:

- AI-assisted [Triage](https://github.com/modelcontextprotocol/rust-sdk/blob/main/CONTRIBUTING.md#triage) labels PRs by diff and requests review from the maintainer on rotation.
- [Conformance tests](https://github.com/modelcontextprotocol/rust-sdk/blob/main/.github/workflows/conformance.yml) check both clients and servers against the MCP spec.
- A dev container helps authors exercise PRs safely
- Code is measured with benchmarks and code coverage.
- Code is tested with fuzzing, unit testing, and integration testing.
- A policy for dependencies, security, versioning
- Automated CHANGELOG notes and semver bumps
- Static analysis (formatting, linting, spelling, semver adherance, etc.).

In summary, they have enforced everything possible with CI, and mitigated non-deterministic behavior from agents with prose: the repo treats code as memory.

I believe this has a positive effect on reviewing code. Particularly, human time is minimized.

### Make your code AI-friendly

Essentially my pitch (for Linebender et. al.) is this: Refactor repositories to be efficiently maintained by its maintainers. If a repository is not maintainable, it is doomed; software is cheap, and you will lose your place.

In practice, this means adding the same guardrails for AI agents to author and review with as little non-determinism as possible, and without sacrificing human understanding.

Unfortunately, some things cannot be done easily. I understand automated code review, GitHub Actions minutes, and deployment previews aren't free. I think most open source software won't be privileged enough to have sponsors willing to cover CI minutes and review tokens, and is vulnerable to financial incentives. Even the open source organizations like ours (Linebender) need to be careful about accepting sponsorship.

## The bigger picture

I think all open-source communities have a bright future if we make our projects more accessible to AI agents, for the benefit of humans. For a first-time contributor who doesn't understand the brilliance of Linebender's _Vello_ project, their agent can still upstream a contribution. If we don't make it easy for them, we make it harder for us. If they don't commit (pun intended), we lose a potential maintainer. If the development loop isn't tight with agents, would that make them come back for a second contribution?
