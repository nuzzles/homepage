# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["beautifulsoup4==4.14.3", "lameenc==1.9.0", "kokoro-onnx==0.6.1", "onnx==1.19.1"]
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
import numpy as np
import onnx
import phonemizer
from kokoro_onnx import Kokoro

VOICE = "bm_george"
BASE_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"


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


def timed_model(source, directory):
    # This pinned export uses the per-token frame counts internally to expand
    # the encoder output. Expose the same counts to Kokoro.create_timed().
    model = onnx.load(source)
    model.graph.node.append(onnx.helper.make_node("Identity", ["/encoder/Gather_output_0"], ["duration"]))
    model.graph.output.append(onnx.helper.make_tensor_value_info("duration", onnx.TensorProto.INT64, [None]))
    path = directory / "timed.onnx"
    onnx.save(model, path)
    return path


def timed_paragraph(narrator, paragraph):
    words = paragraph.split()
    # Keep the written word associated with its phonemes, including expansions
    # such as numbers. Synthesize the complete phrase in one pass.
    pronunciations = phonemizer.phonemize(words, "en-gb", preserve_punctuation=True,
                                          with_stress=True, strip=True, preserve_empty_lines=True)
    parts = [narrator.tokenizer.known(p).strip() for p in pronunciations]
    phrase = " ".join(filter(None, parts))
    if not phrase:
        return None
    audio, rate, timings = narrator.create_timed(phrase, VOICE, is_phonemes=True)
    sounds = [t for t in timings if not t.phoneme.isspace()]
    cues, index = [], 0
    for word, part in zip(words, parts, strict=True):
        count = len("".join(part.split()))
        if count:
            segment = sounds[index:index + count]
            if "".join(t.phoneme for t in segment) != "".join(part.split()):
                raise ValueError(f"Word timing mismatch at {word!r}")
            cues.append((word, segment[0].start, segment[-1].end))
            index += count
    return audio, rate, cues


def main():
    directory, output = map(Path, sys.argv[1:])
    narrator = Kokoro(
        str(timed_model(model_file(directory, "kokoro-v1.0.int8.onnx", "6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb"), output.parent)),
        str(model_file(directory, "voices-v1.0.bin", "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d")),
    )
    (output.parent / "timed.onnx").unlink()
    words = []
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_bit_rate(64)
    encoder.set_quality(2)
    samples = 0
    with output.open("wb") as file:
        for index, paragraph in enumerate(filter(None, paragraphs(json.load(sys.stdin)))):
            result = timed_paragraph(narrator, paragraph)
            if result is None:
                continue
            audio, sample_rate, cues = result
            if not samples:
                encoder.set_in_sample_rate(sample_rate)
            else:
                pause_seconds = 1.0 if index == 1 else 0.25
                pause = round(sample_rate * pause_seconds)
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
