---
title: "Trying to deliver the world a better language-learning app"
description: "Three years of trying, and failing, to build a language-learning app."
date: 2026-11-26
categories: ["ai"]
url: ai-language-learning/
draft: true
---

Disclaimer: I am an adult American, and we generally have low second-language proficiency. I think something like 20% of americans can even speak a second language. The Europeans definitely have us beat.

## Learning Danish through RuneScape

I, like many people, want to learn a new language.

The first time I seriously tried to learn a language I approached it from a completely different direction. In 2020, I wanted to learn Danish. I played so much OldSchool RuneScape at the time, I thought to myself - Why can't I play the game and find a group of Danes to speak to? Maybe I can learn some Danish through osmosis. Thankfully, RuneScape supported plugins, so I created and published a Chat Translator to learn Danish. The response to the [original Reddit announcement](https://www.reddit.com/r/2007scape/comments/l9935w/i_released_the_chat_translator_plugin_on_the_rl/) was what encouraged me to pursue further language, and products, like [Duolingo](https://duolingo.com).

Well, that was over six years ago, and I will be your primary source for this opinion: Duolingo isn't teaching languages. Neither is Parrot, Babbel, or any other memorization, drilling-based game. You might have a 1,200 day streak on Duolingo right now but I bet you can't converse in the language.

These apps are exceptional at making you *feel* like you are learning, but fall short in actual *learning*. Or maybe my brain works differently. To me, these context-free vocabulary content treadmills don't translate to speaking a language.

## What AI enables

Google Translate would have a better reputation if it knew the context of what you wanted to say. If you asked Google to translate *"I beat my cousin"* there will be a lot of issues.

Firstly, (1) your cousin is a guy, (2) you want to sound humble, and (3) you were talking about a foot race.

Those cues are invisible when you ask Google Translate to do its best translating "I beat my cousin" in a context-free vaccuum.

If I was starting an AI language learning app today (fore-shadowing), I would start by making AI more personalized and fun. I would also start with OpenAI's models. OpenAI deserves its flowers: They have low-latency transcription models, speech-to-text models, text-to-speech models, and up-to-date slang-aware translation models.

So the OpenAI models are pretty much all multi-modal, which is a great thing. But why is there no better app yet? It can't be the cost: Even the most expensive models only cost a couple dollars per million tokens. That's a lot of potential learning chapters.

## The world I wanted to build

After the RuneScape plugin, trying Duolingo (and friends), I thought I would make something new. I wanted to combine the likes of Club Penguin and Duolingo.

Club Penguin was a simple, enjoyable game that I played as a child: Walk and talk to others. You can also play small games like mancala to earn coins and dress up your character.

![alt text](image.png)

Why? Firstly, in a game like this, every message is recorded. AI would have complete context for better translation. Secondly, I saw a potentially valuable IP: modernizing the chat experience.

- The chat bar could accept speech-to-text
- The chat bar could force you to type properly in a specific language
- Speech bubbles could play sound using AI speech
- Speech bubbles could be bilingual or in a specific language
- Modern typing indicators and UX practice

and make no mistake, the text-to-speech models are *good*. A French person saying baguette sounds totally different from [Microsoft Sam](https://en.wikipedia.org/wiki/Microsoft_text-to-speech_voices).

For fun, here is an early vision I had of chat bubbles.

![bilingual chat bubbles](chat.png)

And here is an early vision I had of the chat bar.

![bilingual chat bar](chatbar.png)

The rooms would be themed with activities and inspire conversation, such as ordering pizza, fishing, or celebrating a birthday.

![Birthday](birthday.png)
![Fishing](fishing.png)

## Building, or not

For some reason I was determined that this game should use vector graphics to mimic the early 2000s Club Penguin style. [I wrote 86 pages trying to understand modern vector graphics](https://doi.org/10.71889/5fylantbak.29867612). Turns out that when Adobe killed Shockwave Flash (SWF) games they really left a black hole in its wake.

For the next years I think I learned everything *except a language* building this game. Instead I became an expert (with help) in very deep subjects like:

- Vector graphics (primitives, fonts, SVG, Lottie)
- Computer graphics
- Web Assembly and packaging
- The Bevy game engine
- User interfaces
- Web-specific networking (Websockets, WebRTC, and WebTransport)
- Frontend web development
- Infrastructure as code (Terraform, AWS)
- Business stuff (Starting an LLC, validating your idea, profiteering)

The list seriously goes on. I spent so much time in these communities that I am still trusted enough as a GitHub member of Rust, Bevy, Model Context Protocol, Trunk, and Linebender.

Eventually I ended up with this.

![alt text](image-1.png)

It actually worked end to end.

## Why I couldn't launch it

From 2020 to today, 6 years later, AI advanced so much that it completely outpaced my hobby time spent making this game. Truthfully, the joy of coding that hobby game went away. Now, if I wanted to build this game, it could probably be done *better* in a month by someone else, with little to no understanding of robust web networking, or compute-centric vector graphics.

I could've lived with that. But I waited too long to validate my idea. My game had an identity crisis: was it a language learning app? Was it a game? Eventually, I couldn't live with an "empty-world" problem in my head. I thought it would be difficult to find people to log into this game and learn a language with it. I slowly realizated that this entire project was just a romanticized journey that only existed in my head. Its chances were unlikely as a B2C product.

## Starting again

They say you can't fail at something unless you give up.

Well, I'm also stubborn. I think I will continue, but approaching it more from the product-side first. I would like to redo this whole thing with the chat platform coming first, completely forgoing the vector graphics and online world aspect. Just a chat platform like iMessage, but multi-modal and multi-lingual, maybe with a Lingodex or something.

Either way, baby steps. I started recreating *Netspeak*.

![Netspeak](netspeak.png)

If I make another blog about this in five years, just know I was serious.
