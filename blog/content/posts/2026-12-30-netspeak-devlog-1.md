---
title: "Netspeak devlog #1: A new language learning architecture"
description: "I rebuilt six years of Netspeak in three weeks. Here’s how I’m designing the chatbar, training language models, and planning a free launch."
date: 2027-01-01
url: netspeak-devlog-1/
draft: true
tags: [netspeak, ai, rust]
---

In a recent blog reflecting on six-years of attempting to launch a language learning game, I made a crazy prediction: *"Now I (or someone else) could probably build this game better in a month, even with little to no understanding of robust web networking or compute-centric vector graphics."*[[1]](https://spencer.imbleau.com/blog/ai-language-learning/#why-i-couldnt-launch-it). Shortly after, I nerd-sniped myself. Can AI use my (closed-source) work and recreate all of that in a month? The answer is imprecisely yes, because I did *more* in three weeks with AI, and had time left over to write this blog.

<todo: old screenshot in table with new screenshot>

## The new Netspeak

This post will be about my plans for new Netspeak (I'm personally refer to as Netspeak2).

Netspeak (2) is a re-invention of language learning, through friends, private chats, and *parties*.

Fundamentally, the loop will be that you (and hopefully your friend) register an account on Netspeak and customize your avatar. Put on a suit or a crazy outfit and hit up some parties. A party is an explorable world similar to Club Penguin, connected rooms with different themes. In any context, you can chat to others in any language, and absorb through the conversations you want to have.

## The chatbar experience

Each player will have a tutor - the chatbar, with input to type and speak, and with pronunciation playback.

<todo: mockup of chatbar>

If you are learning French, and type Hello, the chatbar should help you type "Bonjour" instead. If you type something like "I beat my cousin" and the chatbar may for multiple-choice context such as (1) "Is your cousin a boy or a girl?," and (2) "Did you win?" before helping translation.

<todo: mockup of chatbar questioning>

In all corners of Netspeak, context will be behind you. A room's chat history, the players involved, what the players are wearing, the genders of each player, and the attire, to name a few. Netspeak should be a rich world of context for models to curate practice. In several cases, I think the standard models that exist today will not be enough for what I'm envisioning.

## The models I’m training

I've begun training some models myself, when it makes sense to do so.

For reasons I have mentioned on my blog before, Google Translate can't do a good job without context. Netspeak will be optimized for its problem set: internet slang, short messages no longer than a tweet, and with the world context.

It would work to translate everything through a frontier LLM, but that would be slow and costly. In some places, browser inference is prefered and makes sense, such as a language classifier in your chatbar. Here's a small language classifier toy I wrote to illustrate the point.

under 2 MB, nano-second response time, and all local. This can help make a decision on whether Netspeak should translate your English to French, or whether it can skip it because it's already in French.

Other models make sense for Netspeak, too:

- Fine-tuning AI to be great NPCs for your party
- Moderating a multi-lingual chat room
- Estimating your vocabulary mastery or CEFR level
- Judging formality errors
- Fixing accents and punctuation
- Coloring chat bubbles based on sentiment and emotion

In the case of translation, text-to-speech, and speech-to-text, and other needs, OpenAI will likely be the provider due to the variety of models and cost efficiency.

## Netspeak can be free

I'm pretty excited about [Sign in with ChatGPT](https://learn.chatgpt.com/docs/sign-in-with-chatgpt), an initiative by OpenAI to allow users on a subscription plan to phone ChatGPT for usage through OAuth. I've already put in my request for early access, hoping Netspeak can be an early partner here.

For users, this means Netspeak can be offer easy sign up if you have an existing account, and "free" service, provided within your existing OpenAI subscription. This feels like a real unlock for Netspeak, and OpenAI's GTM does deserves some recognition here.

## What's ahead

Given my optimism after re-building six years of work in three weeks with AI, I don't even have a single doubt in my mind whether this will launch - it will. I think by May there will be some live, hosted beta test for Netspeak. Honestly my sense of schedule is unreliable, so it may be earlier or later. I will write periodic blogs on Netspeak going forward, but if you want to keep up with updates, consider joining [the Netspeak discord](#todo).
