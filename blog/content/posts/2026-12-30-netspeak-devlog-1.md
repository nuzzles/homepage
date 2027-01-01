---
title: "Netspeak #1: A new language learning architecture"
description: "I rebuilt six years of Netspeak in three weeks. Here’s how I’m designing the chatbar, training language models, and planning a free launch."
date: 2027-01-01
url: netspeak-devlog-1/
draft: true
tags: [netspeak, ai, rust]
---

In a recent blog reflecting on six-years of attempting to launch a language learning game, I made a crazy assertion: *"Now I (or someone else) could probably build this game better in a month, even with little to no understanding of robust web networking or compute-centric vector graphics."*[[1]](https://spencer.imbleau.com/blog/ai-language-learning/#why-i-couldnt-launch-it). Shortly after, I felt a nagging itch to rebuild everything in that blog within that timeframe - nerd-sniped myself. Could I use my (closed-source) work as reference and recreate all of that in a month with the help of AI? The answer is yes, I did *more* in three weeks with AI, and had time left over to write this blog.

<todo: old screenshot in table with new screenshot>

I never launched Netspeak, which was always a bummer to me. After six years, it remained as closed-source experiments. Things are changing, though, and this post will be about my plans for this new version of Netspeak, I'm personally refering to as Netspeak 2.

## Netspeak 2

Netspeak (2) is a re-invention of language learning, through friends, private chats, and *parties*.

Fundamentally, players can register an account on Netspeak and create a customized avatar. The game loop is earning coins to customize your character through practicing a language.

> Example: As you speak more words, you hit milestones and could receive coins and hit milestones with come with rewards, such as a new karate belt.

### Parties and games

Netspeak should fundamentally be about friends, parties, and games. Put on an outfit and join a party with stragers. A party is an explorable world similar to Club Penguin, i.e. connected rooms with different themes.

<todo: party mockup>

In any context, you may play games or chat with others in any language, absorbing through the conversations you want to have.

<todo: speech bubble mockup>

### The chatbar experience

In Netspeak, each player will have a tool - the chatbar, which allows keyboard input or speech input, and can assist pronunciation.

<todo: mockup of chatbar>

If you are learning French, and type Hello, the chatbar should help you type "Bonjour" instead. If you type something like "I beat my cousin" and the chatbar may for multiple-choice context such as (1) "Is your cousin a boy or a girl?," and (2) "Did you win?" before helping translation.

<todo: mockup of chatbar questioning>

In all corners of Netspeak, context will be behind you. A room's chat history, the players involved, what the players are wearing, the genders of each player, and the attire, to name a few. Netspeak should be a rich world of context for models to curate practice. In several cases, I think the standard models that exist today will not be enough for what I'm envisioning.

<todo: image of inputs going into translation as context>

### The architecture I'm pursuing

I've begun training some models myself, when it makes sense to do so.

For reasons I have mentioned on my blog before, Google Translate can't do a good job without context. Netspeak will be a serious engineering project optimized to teach conversational language learning. It should help teach internet slang and the necessary bits of the party around you.

I'm convinced you cannot do this easily with just an LLM. Translating everything through a frontier LLM is slow, costly, and comes with high-latency.

This means Netspeak will need custom models fit to run this project sustainably.
In some places, browser inference is prefered and makes sense, such as a language classifier in your chatbar. Here's a small language classifier toy I wrote to illustrate the point.

<todo: demo of language classifier>

This classifier will fit into the larger architecture described below. The model is under 1 MB, offers nano-second response time, and is inferenced locally in your browser. Such a tool can help make a quick decision on whether Netspeak should translate your English to French, or whether it can skip it because it's already in French.

The lifecycle of a chat message is roughly as follows:

<todo: chat message lifecycle - local is (browser inference + safety inference + accent fixing), if approved for send, goes to Netspeak: full OpenAI models for translation, text-to-speech output, moderation, determining sentiment and emotion, then gets added to your account for book keeping: vocabulary mastery, CEFR level>

Other models make sense for Netspeak, too, such as fine-tuning AI to be great NPCs for a party. That will likely be a followup blog.

## Netspeak can be free

I'm pretty excited about [Sign in with ChatGPT](https://learn.chatgpt.com/docs/sign-in-with-chatgpt), an initiative by OpenAI to allow users on a subscription plan to phone ChatGPT for usage through OAuth. I've already put in my request for early access, hoping Netspeak can be an early partner here.

For users, this means Netspeak can be offer easy sign up if you have an existing account, and "free" service, provided within your existing OpenAI subscription. This feels like a real unlock for Netspeak, and OpenAI's GTM does deserves some recognition here.

## What's ahead

Given my optimism after re-building six years of work in three weeks with AI, I don't even have a single doubt in my mind whether this will launch - it will. I think by May there will be some live, hosted beta test for Netspeak. Honestly my sense of schedule is unreliable, so it may be earlier or later. I will write periodic blogs on Netspeak going forward, but if you want to keep up with updates, consider joining [the Netspeak discord](https://discord.gg/6ZXWHHQPq2).
