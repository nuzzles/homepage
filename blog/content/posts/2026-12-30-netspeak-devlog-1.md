---
title: "Netspeak #1: A new language learning architecture"
description: "I rebuilt six years of my experiments in three weeks. Here’s how I’m designing Netspeak, its chatbar, training language models, and planning a free launch."
date: 2027-01-01
url: netspeak-devlog-1/
draft: true
tags: [netspeak, ai, rust]
image:
    path: /assets/assets/netspeak-devlog-1/netspeak-lookout.webp
    width: 1200
    height: 630
    alt: Two Netspeak Yetis meet beside a telescope at the Lookout as a comet crosses the sky.
---

In a recent blog reflecting on six-years of experiments on a language learning game, I made a crazy assertion: [_"Now I (or someone else) could probably build this game better in a month, even with little to no understanding of robust web networking or compute-centric vector graphics."_](https://spencer.imbleau.com/blog/ai-language-learning/#why-i-couldnt-launch-it). Shortly after, I felt a nagging itch to test this theory. Could I really recreate six years of work in a month with AI? The answer is yes, actually I did _more_ in three weeks with AI, and had time left over to write this blog. In addition, I didn't outsource my understanding. I still understand the code and architecture, as it follows a similar pattern.

{{< netspeak "compare" >}}

I never launched Netspeak, which was always a bummer to me. After six years, it remained as closed-source experiments. That will certainly change, and this post will be about my plans for Netspeak, I'm personally refering to as Netspeak 2.

## Netspeak 2

Netspeak (2) will be a novel method of language learning, based on chat, friends, and parties.

### Game loop

Players can register an account on Netspeak and create a customized avatar. Once logged in, you can earn coins through practicing a language, and spend those coins in multiple ways.

<todo: 2 columns showing sign up page and avatar customization on the other side>

As you learn a language, you will be rewarded progress a few ways:

- Coins, to spend in a clothing catalog.
- Unlocking milestones, e.g. "Learn 500 words in French"
- Milestone "chase" items, e.g. "Blue Karate Belt in French"

### Parties and games

Netspeak should fundamentally be about friends, parties, and games. Put on an outfit and join a party with stragers. A party is an explorable world similar to Club Penguin, i.e. connected rooms with different themes.

{{< netspeak "party" >}}

In any context, you may play games or chat with others in any language, absorbing through the conversations you want to have.

{{< netspeak "speech" >}}

### The chatbar experience

In Netspeak, each player will have a tool - the chatbar, which allows keyboard input or speech input, and can assist pronunciation.

{{< netspeak "chatbar" >}}

If you are learning French, and type Hello, the chatbar should help you type "Bonjour" instead. If you type something like "I beat my cousin" and the chatbar may for multiple-choice context such as (1) "Is your cousin a boy or a girl?," and (2) "Did you win?" before helping translation.

{{< netspeak "questions" >}}

In all corners of Netspeak, context will be behind you. A room's chat history, the players involved, what the players are wearing, the genders of each player, and the attire, to name a few. Netspeak should be a rich world of context for models to curate practice. In several cases, I think the standard models that exist today will not be enough for what I'm envisioning.

{{< netspeak "context" >}}

### The architecture I'm pursuing

I've begun training some models myself, when it makes sense to do so.

For reasons I have mentioned on my blog before, Google Translate can't do a good job without context. Netspeak will be a serious engineering project optimized to teach conversational language learning. It should help teach internet slang and the necessary bits of the party around you.

I'm convinced you cannot do this easily with just an LLM. Translating everything through a frontier LLM is slow, costly, and comes with high-latency.

This means Netspeak will need custom models fit to run this project sustainably.
In some places, browser inference is prefered and makes sense, such as a language classifier in your chatbar. Here's a small language classifier toy I wrote to illustrate the point.

{{< netspeak "classifier" >}}

This classifier will fit into the larger architecture described below. The [Burn linear model](https://github.com/nuzzles/ns_language_classifier/tree/564bc87387539ec3464294d69f8e7b81864348b4) runs in your browser. Its weights compress to under 1 MB with gzip. Such a tool can help make a quick decision on whether Netspeak should translate your English to French, or whether it can skip it because it's already in French.

The lifecycle of a chat message is roughly as follows:

{{< netspeak "lifecycle" >}}

Other models make sense for Netspeak, too, such as fine-tuning AI to be great NPCs for a party. That will likely be a followup blog.

## Netspeak can be free

I'm pretty excited about [Sign in with ChatGPT](https://learn.chatgpt.com/docs/sign-in-with-chatgpt), an initiative by OpenAI to allow users on a subscription plan to phone ChatGPT for usage through OAuth. I've already put in my request for early access, hoping Netspeak can be an early partner here.

For users, this means Netspeak can be offer easy sign up if you have an existing account, and "free" service, provided within your existing OpenAI subscription. This feels like a real unlock for Netspeak, and OpenAI's GTM does deserves some recognition here.

## What's ahead

Given my optimism after re-building six years of work in three weeks with AI, I don't even have a single doubt in my mind whether this will launch - it will. I think by May there will be some live, hosted beta test for Netspeak. Honestly my sense of schedule is unreliable, so it may be earlier or later. I will write periodic blogs on Netspeak going forward, but if you want to keep up with updates, consider joining [the Netspeak discord](https://discord.gg/6ZXWHHQPq2).
