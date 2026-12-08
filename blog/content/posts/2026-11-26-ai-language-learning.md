---
title: "The world deserves a better language learning app"
description: "Years of trying and continuously learning, in pursuit of delivering the world a fun language-learning app prototype - Netspeak."
date: 2026-12-03
tags: ["ai", "netspeak"]
url: ai-language-learning/
---

For the first time, I am seeing the future of language learning with some real clarity and hope. Like many people, I want to learn a new language. Unfortunately, I have little tolerance for classical language lessons. I still hope there could be a more fun way for me to learn a language.

## Learning Danish through RuneScape

The first time I tried to seriously learn a language was in 2020. I wanted to learn Danish. I was playing the online game _Old School RuneScape_ with some bilingual Danish speakers and thought, _Could I speak to them in Danish? Maybe I can learn some._

A RuneScape client called _[RuneLite](https://runelite.net)_ supported plugins, so I created an open-source plugin called _Chat Translator_ to learn Danish. It was quite simple. With it, I could:

- Right-click messages to translate them into English
- Right-click my chat bar to translate what I'd typed into Danish
- Get help typing in Danish

{{< mp4-loop src="assets/ai-language-learning/chat-translator.mp4" width="426" height="134" narration="In the demo, Chat Translator turns the English greeting “Good day!” into the Danish greeting “God dag!”" >}}
Chat Translator turns the English greeting “Good day!” into the Danish greeting <span lang="da">“God dag!”</span>
{{< /mp4-loop >}}

This allowed me to talk to people who only spoke Danish and pick up a little bit of Danish. [I posted a Reddit announcement](https://www.reddit.com/r/2007scape/comments/l9935w/i_released_the_chat_translator_plugin_on_the_rl/) and the response was overwhelmingly positive, and encouraged me to tinker further with language learning.

That was six years ago, and I never stopped.

I will be another primary source for this opinion: Duolingo isn't successfully teaching languages. The same goes for Parrot, Babbel, or any other game built around memorization drills. If you have a 1,200-day streak on Duolingo right now, you'd probably agree you wasted most of your time.

These apps are exceptional at making you _feel_ like you are learning, but they fall short when it comes to _actual learning_. Or maybe my brain works differently. To me, the vocabulary I learn on these context-free content treadmills doesn't carry over into conversation.

I think that may begin to change, though, thanks in part to artificial intelligence.

## The new AI sandbox

Google Translate has trained people to think language translation _can't be good_, but that is far from the truth. Google Translate would have a better reputation if it knew the context of what you wanted to say. For example, _"I beat my cousin"_ is a problematic phrase to translate. I would have many questions: Is your cousin a guy or a girl? Is this slang? Do you want to sound humble? When did this happen? Is “beat” in the past tense? Did you beat them in a footrace or beat them with a fish?

Context is necessary for correct translation.

If I were starting or continuing AI language-learning apps today (foreshadowing), I would start by making AI more personalized and fun.

I would also advise you start with OpenAI's models. OpenAI deserves its flowers: text-to-speech models, transcription models, speech-to-text models, and up-to-date slang-aware models. And recently - OpenAI's newest _Live_ models, which are capable of speaking (and interrupting) in live conversations.

With this sandbox, why hasn't someone built a castle? It's not the cost. Even the most expensive models only cost a couple of dollars per million tokens. That's a lot of potential learning chapters. I'm inclined to say it's just a matter of time, and would require a team bigger than myself.

## The world I wanted to build

Obviously I have tried to build more. After building the RuneScape plugin and trying Duolingo and the like, I thought I would make something new. I wanted to combine the chat bar from my RuneScape plugin with the world of Club Penguin.

For a slice of my childhood, Club Penguin was _it!_ It was a simple, enjoyable game where we could walk around and talk. You could also play small games like mancala to earn coins and dress up your character. It was very similar to [Habbo](https://www.habbo.com/) and to another favorite of mine, [Puzzle Pirates](https://www.puzzlepirates.com/).

![Penguins gather in a café in Club Penguin, with chat messages floating above their heads.]({{% asset "assets/ai-language-learning/image.png" %}})

At its core, it was [IRC](https://en.wikipedia.org/wiki/IRC) with tiny penguins.

This idea, if made, is great for AI. In a game like this, every message is recorded, and AI has context for translation: who a player is talking to, what was said earlier, the players’ genders, whether they're wearing a t-shirt or a penguin tux.

I wanted to modernize the chat experience for language learning with a few ideas.

- The chat bar could accept speech-to-text
- The chat bar could force you to type properly in a specific language
- Speech bubbles could play sound using AI speech
- Speech bubbles could be bilingual or in a specific language
- Modern typing indicators and intent
- Modern UI and UX

And do, try and avoid your natural biases: these models are _good_ now if you test them. The text-to-speech models don't sound like [Microsoft Sam](https://en.wikipedia.org/wiki/Microsoft_text-to-speech_voices) anymore.

For fun, here is an early vision I had of chat bubbles.

![One speech bubble says “Hey!” and another pairs it with the French “Salut!” Both have a speaker icon.]({{% asset "assets/ai-language-learning/chat.png" %}})

And here is an early vision I had of how the chat bar could teach you to type a new phrase.

![The chat bar suggests formal and informal ways to finish a French greeting.]({{% asset "assets/ai-language-learning/chatbar.png" %}})

Club Penguin's room-based model fit perfectly. Each room could inspire conversation around an activity like ordering pizza, fishing, or celebrating a birthday.

![Two players stand beside a birthday cake and a game of Connect Four.]({{% asset "assets/ai-language-learning/birthday.png" %}})
![Two players fish together from the bank.]({{% asset "assets/ai-language-learning/fishing.png" %}})

## Learning everything except French

For some reason, I was determined that this game should use vector graphics to mimic Club Penguin's style from the early 2000s. [I ended up writing 86 pages trying to understand modern vector graphics](https://doi.org/10.71889/5fylantbak.29867612). Club Penguin was built on Adobe Shockwave Flash, which [was killed](https://caniuse.com/sr-flash). When that died, there was a black hole in its wake.

Over the next few years, I think I learned everything _except a language_ building this game. Instead, I became an expert (with help) in very deep subjects like:

- Vector graphics (primitives, fonts, SVG, Lottie)
- Computer graphics
- WebAssembly and packaging
- The Bevy game engine
- User interfaces
- Web-specific networking (WebSockets, WebRTC, and WebTransport)
- Frontend web development
- Authentication standards and integration (Cognito, OAuth, AD)
- Infrastructure as code (Terraform)
- Cloud platforms (AWS, specifically)
- Artificial intelligence (MCP, LLMs, etc.)
- Business stuff (starting an LLC, validating your idea, profiteering)

The list goes on. I spent so much time in these communities that I'm now a member of Rust, Bevy, Model Context Protocol, and Trunk, and maintainer of Linebender projects. I'm probably proudest of [bevy_vello](https://github.com/linebender/bevy_vello), an open-source integration I wrote for rendering vector graphics in Bevy, and my prototype of _Lottify_, a tool for converting 3D game animations to 2D Lottie files.

<table style="table-layout: fixed" aria-label="Converting a 3D game character to Lottie" data-narration="Before conversion, the dark blue 3D character stands with its arms outstretched. The 2D Lottie version keeps the same pose.">
    <thead>
        <tr>
            <th scope="col">Before (3D model)</th>
            <th scope="col">After (2D Lottie)</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td><img loading="lazy" src="{{< asset "assets/ai-language-learning/lottify-before.webp" >}}" width="898" height="900" alt="Dark blue character with a white belly and outstretched arms in the 3D editor." /></td>
            <td><img loading="lazy" src="{{< asset "assets/ai-language-learning/lottify-after.webp" >}}" width="574" height="564" alt="The same character in bright blue, with its arms outstretched against a checkerboard background." /></td>
        </tr>
    </tbody>
</table>

{{< mp4-loop src="assets/ai-language-learning/lottify.mp4" width="960" height="540" >}}
In the Lottify demo, the 3D character and its 2D animation turn and tilt their heads together.
{{< /mp4-loop >}}

Eventually, I ended up with a working multiplayer game that looked like this.

<figure class="evidence-figure">
    <img loading="lazy" src="{{< asset "assets/ai-language-learning/finished-website.png" >}}" alt="A blue avatar stands outside a café beside a pond and lounge chairs." />
    <figcaption data-narration="">A room with your player in it.</figcaption>
</figure>

{{< mp4-loop src="assets/ai-language-learning/chat-feedback.mp4" width="960" height="176" >}}
The chat bar shows the French for “I would like a coffee.” The player types <span lang="fr">“Je voudrais un café”</span> and sends it.
{{< /mp4-loop >}}

{{< mp4-loop src="assets/ai-language-learning/typing-indicator.mp4" width="420" height="172" >}}
While you type, other players see your typing intent.
{{< /mp4-loop >}}

<figure class="evidence-figure">
    <img loading="lazy" src="{{< asset "assets/ai-language-learning/french-chat-bubble.png" >}}" alt="Two green characters meet at a counter. One asks, “Comment ça va ?”" />
    <figcaption data-narration="">A character greets you in French (the language you are learning).</figcaption>
</figure>

<figure class="evidence-figure">
    <img loading="lazy" src="{{< asset "assets/ai-language-learning/expanded-chat-translation.png" >}}" alt="Expanded chat entry showing the original “comment cava?”, the English “How are you?”, and the French “Comment ça va ?”." />
    <figcaption data-narration="">The chat history could replay audio and show the originally sent text, preferred translation, and target translation.</figcaption>
</figure>

To summarize the important technical bits, I used the (Rust) bevy game engine, a custom vector graphics integration (bevy_vello), WebTransport for server-authoritative networking (through lightyear). The game compiled to WebAssembly and was packaged as an npm package, served under 5MB to browsers.

## Why I couldn't launch it

Six years have passed. The ChatGPT moment arrived in the middle, and now, years later, AI has advanced so much that it has completely outpaced the hobby time I spent making this game. Truthfully, the joy of coding that hobby game went away. In a way, this blog post is a chapter I need to close. Now I (or someone else) could probably build this game _better_ in a month, even with little to no understanding of robust web networking or compute-centric vector graphics.

I can live with that. I made mistakes. Took too long to validate my idea. I didn't start with the product-first when building a platform.

- Was the platform a language-learning app? Was it a game?
- How do I launch an "empty world"? How do I get those first players into the game?

These were hard questions to answer, and I slowly realized I didn't just want to recreate Club Penguin, I wanted to recreate being 12 again. This game has a version of success that existed in my head, but I wasn't talking to users. For something like this to be truly successful, it would be hard as a solo developer. I think I would need to reinvent.

## Starting again

They say you can't fail at something unless you give up.

I am trying a different approach now. I would like to redo this whole thing by validating the chat platform first, forgoing the vector graphics and online world aspect. Just a chat platform like iMessage, but multimodal and multilingual, maybe with a Lingodex or something. We'll see, but this time I want user feedback to guide how I spend my time.

Either way, baby steps. Welcome back to life, _Netspeak_.

<figure class="evidence-figure">
    <img loading="lazy" src="{{< asset "assets/ai-language-learning/netspeak.png" >}}" alt="Netspeak settings with English selected as the user's language and French as the language to learn." />
    <figcaption>The first screenshot of Netspeak (2).</figcaption>
</figure>

Hopefully, I'll bring back the vector avatars and their personality. I miss them. They gave soul. If I write another blog post about this in six years, just know I was serious.
