# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["beautifulsoup4==4.14.3", "lameenc==1.9.0", "piper-tts==1.9.0"]
# ///
"""Synthesize one rendered Hugo post from stdin into an MP3."""
import hashlib
import json
from pathlib import Path
import sys
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

from bs4 import BeautifulSoup
import lameenc
from piper_tts import PiperVoice

VOICE = "en_US-ljspeech-medium.onnx"
BASE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/7e394cbe8861b97c4b4bccbae60f2ce57dcd916f/en/en_US/ljspeech/medium/"


def model_file(directory, name, digest):
    path = directory / name
    if path.exists():
        with path.open("rb") as cached:
            if hashlib.file_digest(cached, "sha256").hexdigest() == digest:
                return path
    with urlopen(BASE_URL + name, timeout=120) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"Checksum mismatch for {name}")
    with NamedTemporaryFile(dir=directory, delete=False) as temp:
        temp.write(data)
    Path(temp.name).replace(path)
    return path


def paragraphs(post):
    yield post["title"]
    yield post["description"]
    body = BeautifulSoup(post["html"], "html.parser")
    for node in body.select(
        "pre, .highlight, script, style, template, noscript, svg, iframe, audio, video, "
        "button, .heading-anchor, .footnotes, .footnote-ref, .mermaid-controls, "
        ".motion-replay-download, [hidden], [aria-hidden=true]"
    ):
        node.decompose()
    for image in body.find_all("img"):
        image.replace_with(image.get("alt", ""))
    for node in body.select("p, h1, h2, h3, h4, h5, h6, li, figcaption, br, tr, div"):
        node.insert_before("\n\n")
        node.insert_after("\n\n")
    for block in body.get_text().split("\n\n"):
        if text := " ".join(block.split()):
            yield text


def main():
    directory, output = map(Path, sys.argv[1:])
    voice = PiperVoice.load(
        model_file(directory, VOICE, "6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22"),
        model_file(directory, VOICE + ".json", "141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860"),
    )
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(voice.config.sample_rate)
    encoder.set_bit_rate(64)
    encoder.set_quality(2)
    silence = bytes(voice.config.sample_rate // 4 * 2)
    samples = 0
    with output.open("wb") as file:
        for paragraph in filter(None, paragraphs(json.load(sys.stdin))):
            for chunk in voice.synthesize(paragraph):
                samples += len(chunk.audio_int16_bytes)
                file.write(encoder.encode(chunk.audio_int16_bytes))
                file.write(encoder.encode(silence))
        if not samples:
            raise ValueError("The narrator produced no speech")
        file.write(encoder.flush())


if __name__ == "__main__":
    main()
