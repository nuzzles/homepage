---
title: "Trying to deliver the world a better language-learning app"
description: "Years of trying, and failing, to develop a language-learning app I called Netspeak."
date: 2026-12-03
categories: ["ai", "netspeak"]
url: ai-language-learning/
draft: true
---

Like many people, I want to learn a new language. I am like many adult Americans, nerfed with low second-language proficiency. Unlike the Europeans, less than 20% of us speak a language other than English, and now, as an adult, I have a low tolerance for classical language lessons. I still hope there could be a more fun way to learn a language that fits me.

## Learning Danish through RuneScape

The first time I tried to seriously learn a language was in 2020, I wanted to learn Danish. I was playing the online game *OldSchool RuneScape* with some bi-lingual Danish speakers and thought, could I speak to them? Maybe I can learn some Danish.

A RuneScape client called *[RuneLite](https://runelite.net)* supported plugins, so I created an open-source plugin called *Chat Translator* to learn Danish. It was quite simple:

- Right click messages to translate to English
- Right click my chatbar to translate to Danish
- Help me type Danish

<figure class="evidence-figure">
    <video controls playsinline preload="metadata" width="426" style="max-width: 100%; height: auto" aria-labelledby="chat-translator-caption" src="{{< asset "assets/ai-language-learning/chat-translator.mp4" >}}"></video>
    <figcaption id="chat-translator-caption">Chat Translator turns the English "Good day!" greeting into Danish “God dag!”.</figcaption>
</figure>

This actually allowed me to talk to Danish only speakers, and pick up a little bit of Danish. The response to my [Reddit announcement](https://www.reddit.com/r/2007scape/comments/l9935w/i_released_the_chat_translator_plugin_on_the_rl/) was overwhelmingly positive, and encouraged me to pursue further language learning.

Well, that was six years ago, and where I should have stopped.

I will be your primary source for this opinion: Duolingo isn't teaching languages. Neither is Parrot, Babbel, or any other memorization, drilling-based game. If you have a 1,200 day streak on Duolingo right now, you'd probably agree it's a waste of time.

These apps are exceptional at making you *feel* like you are learning, but fall short in *actual learning*. Or maybe my brain works differently. To me, these context-free vocabulary content treadmills don't transfer to speaking a language.

## The new AI sandbox

Google Translate has trained everyone to think language translation *can't be good*. I think that is far from the truth. Google Translate would have a better reputation if it knew the context of what you wanted to say.

Imagine you ask Google to translate *"I beat my cousin"*. Let's unpack the issues there. If I heard this eavesdropping at a Café, I would have many questions: Is your cousin a guy or girl? Is this slang? Do you want to sound humble? When did this happen - past tense? Did you beat them in a foot race or beat them with a fish?

Context is necessary for correct translation, but absent when you ask Google Translate to do its best in a vaccuum.

If I was starting an AI language learning app today (fore-shadowing), I would start by making AI more personalized and fun. I would also recommend you start with OpenAI's models. OpenAI deserves its flowers: They have low-latency transcription models, speech-to-text models, multi-voice text-to-speech models, and up-to-date slang-aware translation models.

So the OpenAI models are pretty much all multi-modal, which is a great thing. But why is there no better language learning app yet? I don't know. Maybe people are trying, but it can't be the cost: Even the most expensive models only cost a couple dollars per million tokens. That's a lot of potential learning chapters.

## The world I wanted to build

After the RuneScape plugin and trying Duolingo et. al., I thought I would make something new. I wanted to combine the chat bar from my RuneScape plugin and the world of Club Penguin.

For a slice of my childhood, Club Penguin was *it!* - a simple, enjoyable walk and talk app that we played as children. You could also play small games like mancala to earn coins and dress up your character. It was very similar to [Habbo](https://www.habbo.com/), and another favorite of mine: [Puzzle Pirates](https://www.puzzlepirates.com/).

![alt text]({{< asset "assets/ai-language-learning/image.png" >}})

It the core, it was an [IRC](https://en.wikipedia.org/wiki/IRC) with tiny penguins.

Why? Firstly, in a game like this, every message is recorded. AI has more context for better translation: who a player is talking to, the messages before it, player genders, whether you are wearing suits or t-shirts, etc.

I wanted to modernizing the chat experience for language learning.

- The chat bar could accept speech-to-text
- The chat bar could force you to type properly in a specific language
- Speech bubbles could play sound using AI speech
- Speech bubbles could be bilingual or in a specific language
- Modern typing indicators and intent
- Modern UI and UX

Try to avoid your previous biases: these models are *good* now. The text-to-speech models don't sound like [Microsoft Sam](https://en.wikipedia.org/wiki/Microsoft_text-to-speech_voices) anymore.

For fun, here is an early vision I had of chat bubbles.

![bilingual chat bubbles]({{< asset "assets/ai-language-learning/chat.png" >}})

And here is an early vision I had of the chat bar, teaching you how to type a new phrase.

![bilingual chat bar]({{< asset "assets/ai-language-learning/chatbar.png" >}})

The room-based model of Club Penguin fit perfectly, since they can be themed with activities and inspire conversation, such as ordering pizza, fishing, or celebrating a birthday.

![Birthday]({{< asset "assets/ai-language-learning/birthday.png" >}})
![Fishing]({{< asset "assets/ai-language-learning/fishing.png" >}})

## Learning everything except French

For some reason I was determined that this game should use vector graphics to mimic the early 2000s Club Penguin style. [I ended up writing 86 pages trying to understand modern vector graphics](https://doi.org/10.71889/5fylantbak.29867612). Club Penguin was built on Adobe Shockwave Flash, which [was killed](https://caniuse.com/sr-flash). When that died, there was a black hole in its wake.

For the next years I think I learned everything *except a language* building this game. Instead I became an expert (with help) in very deep subjects like:

- Vector graphics (primitives, fonts, SVG, Lottie)
- Computer graphics
- Web Assembly and packaging
- The Bevy game engine
- User interfaces
- Web-specific networking (Websockets, WebRTC, and WebTransport)
- Frontend web development
- Authentication standards and integration (Cognito, OAuth, AD)
- Infrastructure as code (Terraform)
- Cloud platforms (AWS, specifically)
- Artificial intelligence (MCP, LLMs, etc.)
- Business stuff (Starting an LLC, validating your idea, profiteering)

The list goes on. I spent so much time in these communities that I now a member of Rust, Bevy, Model Context Protocol, Trunk, and Linebender. What I am most proud of is probably [bevy_vello](https://github.com/linebender/bevy_vello), an open-source vector graphic rendering integration for Bevy I authored, and a prototype of *Lottify* - a 3d animation to 2d lottie converter for game assets.

<table style="table-layout: fixed" aria-label="Converting a 3D game character to Lottie">
    <thead>
        <tr>
            <th scope="col">Before (3D model)</th>
            <th scope="col">After (2D Lottie)</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td><img src="{{< asset "assets/ai-language-learning/lottify-before.webp" >}}" width="898" height="900" alt="Dark blue character with a white belly and outstretched arms in the 3D editor." /></td>
            <td><img src="{{< asset "assets/ai-language-learning/lottify-after.webp" >}}" width="574" height="564" alt="The same character in bright blue, with its arms outstretched against a checkerboard background." /></td>
        </tr>
    </tbody>
</table>

<figure class="evidence-figure">
    <video controls playsinline preload="metadata" width="960" style="max-width: 100%; height: auto" aria-labelledby="lottify-caption" src="{{< asset "assets/ai-language-learning/lottify.mp4" >}}"></video>
    <figcaption id="lottify-caption">An old video of <i>Lottify</i>, a dev-tool that flattened 3d animation to 2d lottie.</figcaption>
</figure>

Eventually, I ended up with a working multiplayer game that looked like this.

<figure class="evidence-figure">
    <img src="{{< asset "assets/ai-language-learning/finished-website.png" >}}" alt="The finished room"." />
    <figcaption>A room with your player in it.</figcaption>
</figure>

<figure class="evidence-figure">
    <video controls playsinline preload="metadata" width="960" style="max-width: 100%; height: auto" aria-labelledby="chat-feedback-caption" src="{{< asset "assets/ai-language-learning/chat-feedback.mp4" >}}"></video>
    <figcaption id="chat-feedback-caption">The chat bar helps you say “I would like a coffee”.</figcaption>
</figure>


<figure class="evidence-figure">
    <video controls playsinline preload="metadata" width="420" style="max-width: 100%; height: auto" aria-labelledby="typing-indicator-caption" src="{{< asset "assets/ai-language-learning/typing-indicator.mp4" >}}"></video>
    <figcaption id="typing-indicator-caption">While you type, other players see your typing intent.</figcaption>
</figure>

<figure class="evidence-figure">
    <img src="{{< asset "assets/ai-language-learning/french-chat-bubble.png" >}}" alt="A multiplayer greeting”." />
    <figcaption>A character greets you in French (the language you are learning).</figcaption>
</figure>

<figure class="evidence-figure">
    <img src="{{< asset "assets/ai-language-learning/expanded-chat-translation.png" >}}" alt="Expanded chat entry showing the original “comment cava?”, the English “How are you?”, and the French “Comment ça va ?”." />
    <figcaption>The chat history could replay audio and show the originally sent text, preferred translation, and target translation.</figcaption>
</figure>

## Why I couldn't launch it

Six years have passed. The ChatGPT moment arrived in the middle, and now - years later, AI advanced so much that it has completely outpaced the hobby time I spent making this game. Truthfully, the joy of coding that hobby game went away. In a way, this blog post is a euology to that chapter I need to close. Now, if I wanted to build this game, it could probably be done *better* in a month by someone else, with little to no understanding of robust web networking, or compute-centric vector graphics.

I can live with that. I waited too long to validate my idea; I didn't approach this platform starting with the product. I learned from those mistakes.

The first mistake was an identity crisis: was the platform a language learning app? Was it a game? How can I launch an "empty-world"? How do I get those initial players on the game? These were hard questions to answer. I thought it would be difficult to find people to log into this game and learn a language with it. I slowly realizated that this entire project was a romanticized journey with a version of success that only existed in my head. It would need to be restarted with a budget for marketing, or be completely different.

## Starting again

They say you can't fail at something unless you give up.

I am trying a different approach, from the product-side first. I would like to redo this whole thing by validating the chat platform first, forgoing the vector graphics and online world aspect. Just a chat platform like iMessage, but multi-modal and multi-lingual, maybe with a Lingodex or something. We'll see, but I want to reinvest my time from user feedback this go round.

Either way, baby steps. Welcome back to life, *Netspeak*.

<figure class="evidence-figure">
    <img src="{{< asset "assets/ai-language-learning/netspeak.png" >}}" alt="Netspeak settings with English selected as the user's language and French as the language to learn." />
    <figcaption>The first screenshot of Netspeak (2).</figcaption>
</figure>

Hopefully I re-introduce vector graphic avatars and personality, but if I make another blog going full-circle in six years, just know I was serious.
