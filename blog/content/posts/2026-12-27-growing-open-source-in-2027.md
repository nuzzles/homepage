---
title: "Encouraging growth and contribution in open source"
description: "Issues affecting my community, Linebender, and how we can encourage growth and contribution as a leader in open source."
date: 2026-12-29
url: growing-open-source-in-2027/
tags: [ai, linebender, open-source, opinion]
image:
    path: /assets/opengraph/linebender.png
    width: 1200
    height: 630
    alt: “Encouraging growth and contribution in open source” above three colorful branches converging on a single check mark.
---

## State of Linebender

My name is Spencer Imbleau and I'm an open-source administrator supporting Linebender.org. Linebender has been a popular open-source community for years, mostly focused on fonts, graphics, and hard GPU problems. In November 2026, our 19 published crates had a total of 44 million downloads on crates.io.

We have always sacrificed speed for quality software, and that is now starting to look like an issue for us (and others) in the open-source community. Below are some stats on Linebender's adoption and contributors that will allow me to quantify our issues better.

{{< linebender-activity >}}
Monthly increasing activity from December 2021 through November 2026.
{{< /linebender-activity >}}

### Open-source pressure

Despite increasing adoption of our software, our community has failed to scale PR throughput and new contributors commensurate with demand. We generally have 1 or 2 specific maintainers for each codebase, and they are strained.

From 2025 through 2026, contributors opened 5% more pull requests across 19 Linebender repositories, but the median wait for a first review nearly quadrupled.

<table class="timing-table" data-narration="Comparing the twelve months ending in November of each year, the median wait for a first review rose from 2.2 hours to 8.3 hours. The share of pull requests still open without a review after a week more than doubled, from 5.6 percent to 13.1 percent.">
    <caption>Pull requests opened in the 12 months ending in November of each year.</caption>
    <thead>
        <tr><th scope="col">Metric</th><th scope="col" style="text-align: end; white-space: nowrap">2025</th><th scope="col">2026</th></tr>
    </thead>
    <tbody>
        <tr><td>PRs opened</td><td style="text-align: end; white-space: nowrap">1,604</td><td>1,683</td></tr>
        <tr><td>Median time to first response</td><td style="text-align: end; white-space: nowrap">1.9&nbsp;h</td><td>7.1&nbsp;h</td></tr>
        <tr><td><strong>Median time to first review</strong></td><td style="text-align: end; white-space: nowrap"><strong>2.2&nbsp;h</strong></td><td><strong>8.3&nbsp;h</strong></td></tr>
        <tr><td>Still open without a review after 7 days</td><td style="text-align: end">90 (5.6%)</td><td>220 (13.1%)</td></tr>
        <tr><td>Median time to merge</td><td style="text-align: end; white-space: nowrap">9.4&nbsp;h</td><td>20.1&nbsp;h</td></tr>
        <tr><td>Average time to merge</td><td style="text-align: end; white-space: nowrap">3.8&nbsp;days</td><td>4.5&nbsp;days</td></tr>
        <tr><td>Merged within 14 days</td><td style="text-align: end; white-space: nowrap">89%</td><td>80%</td></tr>
    </tbody>
</table>

<details class="stats-chart-data" data-narration="">
    <summary>Pull request data and methodology</summary>
    <p>We excluded bots, drafts, and reopened PRs. A response is a comment or review from someone other than the author. Each wait time covers only PRs that reached that step by December 27, 2026. <a download href="{{< asset "assets/linebender/linebender-pr-annual.csv" >}}">Download the breakdown by repository (CSV)</a>.</p>
</details>

Human review is a growing bottleneck. PRs are getting ignored and waiting for a human is often annoyingly slow. I don't want people to feel like submitting a PR is comparable to a 1-800-customer-service experience you're stuck waiting for hours in.

One thing you won't see in that table is the time we spend on security reports. If your application depends on one of our crates, it's reasonable to expect us to investigate a reported vulnerability right away. As more reports come in, we can't keep asking volunteers to drop what they're doing. Who's going to pay for that time?

In some regard, these are widespread issues affecting all code and open source, not just us.

- Our maintainers are growing busy, working at great companies or doing the things they've wanted to do for years with AI
- AI-assisted PR flooding

The first issue, maintainers growing busy, is a hard problem to solve. I believe the only solution is to grow out of it and encourage newly interested maintainers, but that is also hard and uncertain.

> Anecdotally, I feel this wave of AI-driven development is **far** more occupied _building games_ than _building foundational rendering technology_, such as a text shaper or 2D renderer (the stuff Linebender builds). I am feeling the destructive consequences of unsexy work. You may have a brilliant project forming, but nothing will stop a CTO from vibe-coding a competitor toy over the weekend that undermines your appetite to continue. Similarly, launching open-source work is harder than ever: increased supply in a new world that feels far too self-referential, where nothing good is adopted until 50 other projects adopt it first. In any case, relying on new contributors walking in does not seem like a strategy I want to entertain in this blog.

The second issue, AI-assisted PR flooding, is much easier to solve. The O(1) naive solution is to close off contributions entirely, as some projects have. It is my opinion that such a policy for Linebender would be short-sighted.

Instead, we adopted an [LLM contribution policy](https://linebender.org/wiki/llm-policy/) that asks contributors to disclose AI-generated code in the PR description and review it themselves before asking us to. We don't accept PRs generated end to end by an agent.

While this policy has helped keep the lowest-effort PRs out of the queue, I don't think this policy was built to last, but it was a necessary stopgap.

## Fixing review

I bet you, reader, have different standards of review you apply to different individuals: your high-performing co-worker, the college intern, or a complete stranger on the internet.

In all cases, human review is expensive. You _may_ develop higher velocity reviewing your coworker's code due to familiarity over time, but unfortunately, open source rarely has routine co-workers. It is hard to gain efficiency in reviewing code for strangers.

### Case study: Model Context Protocol (MCP)

I'm a member of both Linebender and MCP. My impression is that the [MCP Rust SDK (`rmcp`)](https://github.com/modelcontextprotocol/rust-sdk) has roughly as many maintainers as a typical Linebender project, but less of a review backlog.

The interesting difference is how much freedom an agent has to solve a problem. `rmcp` minimizes that freedom, which some are calling a modern "software factory," but I find that term to be vague and sensational. I call it _"radical non-determinism"_, purposefully reducing the freedom an agent has to implement solutions.

The MCP Rust SDK has put in a list of guardrails and automations:

- Codex triages issues, while a separate workflow labels PRs by the files they change.
- Automatically requesting review from the maintainer on rotation.
- Conformance tests check both clients and servers against the MCP spec.
- A dev container helps authors exercise PRs safely.
- Code is measured with benchmarks and code coverage.
- Code is tested with fuzzing, unit testing, and integration testing.
- A policy for dependencies, security, and versioning.
- Automated CHANGELOG notes and semver bumps.
- Static analysis (formatting, linting, spelling, semver adherence, etc.).

Honestly, there's a lot, and I'm not going to enumerate everything. In summary, they have enforced everything possible with CI, and mitigated non-deterministic behavior from agents with prose (code as memory).

_I believe_ this has a positive effect on reviewing code. Particularly, human time is minimized.

### Make your code AI-friendly

Essentially my pitch (for Linebender et al.) is this: Refactor repositories to be efficiently maintained by their maintainers. If a repository is not maintainable, it is doomed; software is cheap, and you will lose your momentum in 2027.

In practice, I want contributors and their agents to run the same checks we do before asking us for a review.

Unfortunately, some things cannot be done easily. I understand automated code review, GitHub Actions minutes, and deployment previews aren't free. I think most open-source software won't be privileged enough to have sponsors willing to cover CI minutes and review tokens, and is vulnerable to financial incentives. Even the open-source organizations like ours (Linebender) need to be careful about accepting sponsorship.

## The bigger picture

I think all open-source communities have a bright future if we make our projects more accessible to AI agents, for the benefit of humans. For a first-time contributor that doesn't understand the engineering in Linebender's _Vello_ project, their agent can still trace and submit a reasonable rendering fix. If we don't make it easy for them, we make it harder for us. If they don't commit (pun intended), we lose a potential maintainer. If the development loop isn't tight, would they come back for a second contribution?
