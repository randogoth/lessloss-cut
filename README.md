<div align="center">
	<br>
  <p><a href="https://losslesscut.app/"><img src="src/renderer/src/icon.svg" width="120" alt="LosslessCut" /></a></p>
  <p><a href="https://losslesscut.app/"><b>LesslossCut</b></a></p>
  The swiss army knife of <strike>lossless</strike> video/audio editing <i>with less loss</i>
	<br>
	<br>
  <p align="center"><img src="https://static.mifi.no/media/InHeghy_4DwVeujK/2000.jpg" width="600" alt="screenshot" /></p>
	<br>
	<br>
</div>

**This is a fork that adds lossy encoding for HAP, AV1, ProRes, DNxHR, QT PhotoJPEG, and QT Animation**

LesslossCut aims to be the ultimate cross platform FFmpeg GUI for extremely fast and lossless operations on video, audio, subtitle and other related media files.
The main feature is lossless trimming and cutting of video and audio files, which is great for saving space by rough-cutting your large video files taken from a video camera, GoPro, drone, etc. It lets you quickly extract the good parts from your videos and discard many gigabytes of data without doing a slow re-encode and thereby losing quality. There are also many more [use cases](https://losslesscut.app/docs/features#example-use-cases). Everything is extremely fast because it does an almost direct data copy, fueled by the awesome FFmpeg which does all the grunt work.

## Table of contents

- [Table of contents](#table-of-contents)
- [Features](#features)
- [Supported formats](#supported-formats)
- [Documentation](#documentation)
	- [Video demos](#video-demos)
- [Attributions](#attributions)

## Features

<!-- Highlights only, the full list is docs/features.md. Keep in sync with the homepage's (website/src/components/Home.tsx) -->
- Cut and trim video and audio losslessly, in seconds
- Merge cut segments, or whole files with identical codecs, losslessly
- Add, remove, replace or extract tracks: audio, subtitles and more
- Change the format (remux), for example from MKV to MP4, without re-encoding
- Segments, markers and tags, with import/export of chapters, CSV, EDL and more
- Detect scenes, black frames and silence, and split by them
- Edit metadata and rotation, and create chapters
- Opens almost any format, even ones your player can't play
- Snapshots and frame export, keyboard shortcuts, a [CLI](https://losslesscut.app/docs/cli) and an [HTTP API](https://losslesscut.app/docs/api)

**[All features and example use cases →](https://losslesscut.app/docs/features)**

See also the [Recipe cookbook](https://losslesscut.app/docs/recipes).

## Supported formats

LesslossCut uses the Chromium browser's HTML5 video player, and not all formats/codecs are [natively supported](https://www.chromium.org/audio-video). Generally, the following file formats work: `MP4`, `MOV`, `WebM`, `Matroska`, `OGG` and `WAV`. Audio codecs: `FLAC`, `MP3`, `Opus`, `PCM`, `Vorbis` and `AAC`. Video codecs: `H264`, `AV1`, `Theora`, `VP8`, `VP9` and `H265` (with hardware decoder). Learn the [difference between a codec and a format](https://losslesscut.app/docs#primer-videoaudio-codecs-vs-formats). Files with other codecs and formats are played through FFmpeg instead (*FFmpeg-assisted playback*), automatically when LesslossCut knows they're unsupported, or from `File` → *Convert to supported format*. The export is still done from the original file, so it's still lossless. This means you can open almost any file that FFmpeg can decode.

## Documentation

- Official website: [LosslessCut.app](https://losslesscut.app)
- **[Getting started](https://losslesscut.app/docs/getting-started)**
- [FAQ](https://losslesscut.app/docs/faq)
- [Usage documentation](https://losslesscut.app/docs)
- [Troubleshooting and known issues and limitations](https://losslesscut.app/docs/troubleshooting)
- [Contributing](CONTRIBUTING.md)

### Video demos

- [Common features](https://www.youtube.com/watch?v=pYHMxXy05Jg)
- [How to add a thumbnail / cover art to an MP4](https://www.youtube.com/watch?v=4pYJ93cn80E)
- [How to add multi-language audio to a video](https://www.youtube.com/watch?v=MRBGDsuw_WU)
- Your video here?

## Attributions
- Original upstream repo by [Mikael Finstad](https://github.com/mifi/)
- App icon made by [Dimi Kazak](http://www.flaticon.com/authors/dimi-kazak "Dimi Kazak") from [www.flaticon.com](http://www.flaticon.com "Flaticon") is licensed by [CC 3.0 BY](http://creativecommons.org/licenses/by/3.0/ "Creative Commons BY 3.0").
- [Lottie animation by Chris Gannon](https://lottiefiles.com/7077-magic-flow).
- Thanks to Adi Abinun and [@abdul-alhasany](https://github.com/mifi/lossless-cut/issues/2561) for UI work.
- Thanks to translators who helped translate the app. [You can too!](https://losslesscut.app/docs/translation)
- [Thanks to everyone for supporting](https://mifi.no/thanks/) my open source work 🙌

---

Made with ❤️ in [🇳🇴](https://www.youtube.com/watch?v=uQIv8Vo9_Jc)

[More apps by mifi.no](https://mifi.no/)