# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["beautifulsoup4==4.14.3", "lameenc==1.9.0", "mlx-audio==0.6.10", "mlx[cpu]==0.32.5"]
# ///
"""Synthesize one rendered Hugo post from stdin into an MP3."""
import json
from pathlib import Path
import re
import sys

from bs4 import BeautifulSoup
from huggingface_hub import snapshot_download
import lameenc
import mlx.core as mx
from mlx_audio.stt import load as load_aligner
from mlx_audio.tts.utils import load_model
import numpy as np
from scipy.signal import resample_poly

REFERENCE = Path(__file__).with_name("narrator-reference.wav")
REFERENCE_TEXT = ("For the first time, I am seeing the future of language learning with some real clarity and hope. "
                  "Like many people, I want to learn a new language.")


def paragraphs(post):
    yield post["title"]
    body = BeautifulSoup(post["html"], "html.parser")
    for node in body.select(
        "pre, .highlight, script, style, template, noscript, svg, iframe, audio, video, "
        "button, .heading-anchor, .footnotes, .footnote-ref, .mermaid-controls, "
        ".motion-replay-download, [hidden], [aria-hidden=true]"
    ):
        node.decompose()
    # An author's spoken alternative replaces the whole figure or table.
    # An empty alternative omits it from the recording only.
    for node in reversed(body.select("[data-narration]")):
        node.replace_with("\n\n" + node["data-narration"] + "\n\n")
    for image in body.find_all("img"):
        image.replace_with(image.get("alt", ""))
    for node in body.select("p, h1, h2, h3, h4, h5, h6, li, figcaption, br, tr, div"):
        node.insert_before("\n\n")
        node.insert_after("\n\n")
    for block in body.get_text().split("\n\n"):
        if text := " ".join(block.split()):
            yield text


def passages(paragraph):
    # Keep each inference short enough for both the decoder and forced aligner.
    words = paragraph.split()
    while len(words) > 55:
        stop = next((i for i in range(55, 14, -1) if re.search(r"[.!?,;:]$", words[i - 1])), 55)
        yield " ".join(words[:stop])
        words = words[stop:]
    yield " ".join(words)


def timed_passage(narrator, aligner, text):
    processor = aligner.aligner_processor
    written = [(word, processor.tokenize_space_lang(word)) for word in text.split()]
    if not any(tokens for _, tokens in written):
        return None
    limit = max(120, len(written) * 18)
    result, = narrator.generate(text=text, ref_audio=str(REFERENCE), ref_text=REFERENCE_TEXT,
                                lang_code="English", max_tokens=limit)
    if result.token_count >= limit:
        raise ValueError(f"Speech generation reached its limit while reading {text!r}")
    audio = np.asarray(result.audio)
    if result.sample_rate != 24000:
        raise ValueError(f"Unexpected Qwen sample rate: {result.sample_rate}")
    alignment = iter(aligner.generate(audio=resample_poly(audio, 2, 3), text=text, language="English"))
    cues = []
    duration = len(audio) / result.sample_rate
    for word, tokens in written:
        if not tokens:
            continue
        items = [next(alignment) for _ in tokens]
        if [item.text for item in items] != tokens:
            raise ValueError(f"Word timing mismatch at {word!r}")
        cues.append((word, min(items[0].start_time, duration), min(items[-1].end_time, duration)))
    if next(alignment, None) is not None:
        raise ValueError("Unexpected trailing alignment tokens")
    return audio, cues


def main():
    directory, output = map(Path, sys.argv[1:])
    cache = directory / "models"
    narrator = load_model(snapshot_download("mlx-community/Qwen3-TTS-12Hz-1.7B-Base-4bit",
                          revision="37e955a1deb861c088ae5f3a67043185f3d1a60c", cache_dir=cache))
    aligner = load_aligner(snapshot_download("mlx-community/Qwen3-ForcedAligner-0.6B-8bit",
                           revision="0e1a68e91d815300c7c9754b2a7639378b23db15", cache_dir=cache))
    mx.random.seed(0)
    sample_rate = 24000
    words = []
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_bit_rate(64)
    encoder.set_quality(2)
    samples = 0
    encoder.set_in_sample_rate(sample_rate)
    with output.open("wb") as file:
        for index, paragraph in enumerate(filter(None, paragraphs(json.load(sys.stdin)))):
            for part, text in enumerate(passages(paragraph)):
                result = timed_passage(narrator, aligner, text)
                if result is None:
                    continue
                audio, cues = result
                if samples and part == 0:
                    pause = sample_rate if index == 1 else sample_rate // 4
                    file.write(encoder.encode(bytes(pause * 2)))
                    samples += pause
                # Raw LAME MP3 has 576 encoder + 529 decoder samples of delay.
                offset = (samples + 1105) / sample_rate
                words.extend([word, round(1000 * (offset + start)), round(1000 * (offset + end))]
                             for word, start, end in cues)
                pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2")
                file.write(encoder.encode(pcm.tobytes()))
                samples += len(pcm)
        if not samples:
            raise ValueError("The narrator produced no speech")
        file.write(encoder.flush())
    output.with_suffix(".words.json").write_text(json.dumps(words, separators=(",", ":")))


if __name__ == "__main__":
    main()
