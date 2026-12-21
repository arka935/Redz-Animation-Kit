## B1. Talking-head recut

### What it does
Turns raw talking-head footage (one screen recording or main camera with the good mic, plus optional extra camera
clips of the same session) into a tight edit: only the sentences the video needs, each from its last clean take, no
restarts, stutters, inhales, fillers or dead air, joins that never click, picture frame-exact to the audio.
Inputs: the raw files, a one-line goal ("keep the tutorial, drop the warm-up"), optional spoken orders inside the
recording. Output: `edit.mp4` (or one file per camera angle on the same timeline), `edit.wav` (32-bit float master),
`script.md` (what was kept), a short report. Optional: captions or a lower third over the edit, YouTube chapters.

### Numbers
| Property | Value |
|---|---|
| Analysis audio | master track decoded to 48 kHz float (cuts) and 16 kHz mono 16-bit (transcriber); 8 kHz copies for sync |
| Loudness envelope | RMS per 10 ms frame, in dBFS |
| Speech threshold | -55 dBFS if the mic is noise-gated (20th percentile of frames <= -100 dB); otherwise min(-40, p20 + 15) dB |
| Utterances | regions above threshold; gaps < 300 ms merged; blips < 80 ms dropped |
| Transcription | each utterance on its own, 0.5 s padding, with forced alignment: about 20 ms word times |
| "Audible" in cut logic | -50 dBFS on the 10 ms envelope |
| Word start | soft onset (f, s, th, h at -60 to -45 dB) kept up to 150 ms before the aligned start; else last -50 dB moment within 100 ms; a steady hiss into the word kept up to 250 ms |
| Mouth click | burst <= 20 ms then a dip >= 8 dB to <= -45 dB before a non-plosive word: start at the dip (p t k b d g keep their burst) |
| Word end | over after >= 40 ms below -50 dB; a release burst <= 50 ms (the t of "can't") stays; new sound >= 60 ms rising >= 10 dB over the dip = cut at the dip |
| Drawn-out tail | followed up to 0.45 s past the aligned end, then until it drops under -45 dB; hard limit 0.8 s or 20 ms before the next word |
| Cut point | moved to the quietest 10 ms frame in the search window (100 ms before a word, +-30 to 50 ms after one) |
| Gaps inside a kept sentence | removed only if > 150 ms or holding >= 80 ms of sound that is no kept word |
| Joins | 20 ms equal-power (sine/cosine) crossfade, every join |
| Click scan | flag a join if the biggest sample step from 4 ms before to 25 ms after it exceeds 1.5 x the edit's 99.9th-percentile step |
| Numbers in speech | need >= 0.12 s per spoken syllable; shorter = the aligner lost them, take the sound between the neighbours |
| Last-take rule | a later take with >= 0.85 text similarity within the next 60 utterances wins |
| Playback kept on screen | 8 to 15 s, only what is shown; > 15 s needs a written reason; never > 25 s |
| Script check fail | >= 120 ms of audible sound that belongs to no kept word; any filler or doubled word heard on read-back |
| Camera sync | locate with 30 s envelope windows, refine with 3 s windows; reject points > 60 ms off the trend (speaker playback arrives 150 to 200 ms late) |
| Camera drift | fit only on clips with >= 600 s of points; typical -40 to -55 ppm (114 ms over 51 min seen) |
| Lipsync gate | 300 to 3400 Hz band-pass, 2 ms envelope, +-50 ms search, spans >= 2.5 s; every span within half a camera frame (16.7 ms at 29.97 fps); a constant 5 ms clip median is normal |
| Video | span i covers output frames round(o_i x fps) to round(o_(i+1) x fps) on one absolute grid; x264 CRF 16 (or hardware CQ 18), source fps and size; 24-bit PCM audio |
| Real results (for sanity) | 51:15 to 27:30; 39:07 to 20:04; 64:21 to 13:35; 25:41 to 13:56; lipsync within about +-14 ms |
| Chapters | first at 00:00, >= 10 s apart, times from the FINAL export; tags <= 500 characters |
| Overlay captions (optional) | 1080p: 2 to 4 words, bold sans 64 px, white `#FFFFFF`, 6 px stroke `#111111`, centre at 78 % of height (own choice); 4K: double |

### Method
1. Probe every file (`ffprobe`: duration, fps, variable frame rate, audio tracks, bitrate). List stray files. Never
   modify the originals; work in `work/`.
2. Extract the master audio (48 kHz float + 16 kHz mono). Build the 10 ms envelope, choose the threshold, cut the
   recording into utterances. A local voice-activity model is optional and only a second opinion: it mis-handles
   restarts and quiet word endings, the envelope decides.
3. Transcribe EVERY utterance on its own with the local Whisper-style transcriber (see K3) and word timestamps.
   Never trust one full-file pass: it silently drops whole passages and can repeat a sentence over silence.
   Load the model once for all utterances. Spell digits as spoken before aligning.
4. Extra cameras: find each clip in the master by envelope correlation, fit offset + drift per clip, mark warm-up
   clips that match nothing and report them.
5. Write `script.md` by reading the transcript in order (chunks of about 80 lines): one line per sentence the video
   needs, from its last clean take, only the words you mean. Select, never filter: anything not listed is gone.
   Apply the viewer test to every line (would the viewer miss it?): drop echoes, thinking aloud, waiting commentary,
   reactions that state nothing, fragments, a transition said twice. Never drop facts, numbers, prices, offers or
   calls to action. Spoken orders in the recording ("cut this whole part") are obeyed.
6. Turn the script into a cut list: find each line's words, read every edge from the waveform with the rules in
   the table, snap cuts to the quietest frame. Refuse earlier takes, reused words and out-of-order lines.
7. Render the audio with 20 ms crossfades, then read it back: transcribe the edit in chunks and compare with the
   script; scan for unaccounted sound and clicks. Fix only through `script.md`, never by hand-nudging joins.
8. Render the video per span on the absolute frame grid, concat losslessly, mux the edited audio. Frame count must
   equal round(duration x fps) exactly.
9. Lipsync gate per camera, then a contact sheet (4 points across the edit, plus 0.5 s either side of every camera
   switch). Look at it.
10. Optional overlays: transcribe the finished edit for word times (see K4), build an overlay page and composite it
   (step 11). Optional chapters from the final export.
11. Overlay compositing (no alpha output in the tools): for flat captions and lower thirds, the page fills the
   `film` canvas with key green `#00FF00` and draws solid shapes only (no soft shadows, no blur, a 6 px dark stroke
   instead); render it and key it over the edit with ffmpeg. For glass cards or soft shadows use the B2 plate
   method on just that time window.

Cut list shape (seconds in the source; `o` = start in the output, each join overlaps 0.020 s):
```json
{ "fps": 30, "xfade": 0.020,
  "spans": [ { "src": 12.415, "end": 19.880, "o": 0.000,  "line": "U18 | I built the whole deck in one night." },
             { "src": 23.105, "end": 27.640, "o": 7.445,  "line": "U21 | Then the real work started." } ] }
```
Per-span video on the absolute grid, then lossless concat and mux (frames k0 = round(o x fps), n = next k0 - k0):
```bash
ffmpeg -ss 12.415 -i raw.mp4 -frames:v 224 -an -c:v libx264 -crf 16 -pix_fmt yuv420p -r 30 seg/0001.mp4
printf "file 'seg/%s'\n" $(ls seg) > list.txt
ffmpeg -f concat -safe 0 -i list.txt -i edit.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s24le edit.mov
```
Keying flat overlays over the edit:
```bash
ffmpeg -i edit.mov -i overlay.mp4 -filter_complex "[1:v]colorkey=0x00FF00:0.30:0.04[k];[0:v][k]overlay=0:0" -c:a copy edit_captioned.mov
```

### Shot cards

#### P65 Full tutorial recut
- Makes: a tight, verified edit of a raw tutorial recording with every restart and dead stretch removed
- Route: ffmpeg + overlay page
- Settings: source resolution and fps, 20 ms crossfades, -55 dBFS gated threshold, playback <= 15 s, no overlays

~~~text
Make a finished edit of my raw recording: [FILES: tutorial_raw.mp4 (screen + good mic) and cam_a.mp4, cam_b.mp4]. Goal: [GOAL: a 15 to 20 minute tutorial on building a budget spreadsheet, drop the warm-up chatter].
What to make: one edited screen file and one continuous facecam file, same length, same start, plus a 32-bit float WAV master and script.md.
Look: picture untouched, source resolution and frame rate, no zooms, no transitions, hard cuts only. Encode x264 CRF 16, 24-bit PCM audio.
Scene / Shots: build the edit script-first. Read the whole per-utterance transcript in order and list only the sentences the viewer needs, each from its LAST clean take, only the words I meant. Drop echoes, thinking aloud, waiting commentary, reactions that say nothing, fragments, transitions said twice, other-language lines, off-mic talk. Keep every fact, number, price and call to action. Obey spoken orders in the recording such as "cut this part". Keep screen playback only for what must be seen, 8 to 15 s each.
Motion: none. Every cut sits on the quietest 10 ms frame near a word edge; never clip a word ending or a soft first sound; remove in-sentence gaps over 150 ms; 20 ms equal-power crossfade at every join.
Words on screen: none.
Sound: speech threshold -55 dBFS if my mic is gated, else 15 dB over the noise floor. No music, no effects, no loudness change.
Checks: before rendering video, read the edit back against script.md and fail on any filler, doubled word or more than 120 ms of sound that is no kept word; scan every join for clicks. After rendering, frame counts must equal duration x fps exactly, lipsync of each camera within half a frame, and show me a contact sheet of 4 points plus every camera switch. Report raw length to edited length, takes used, playback kept, factual slips you noticed but did not fix.
~~~

#### P66 Short clip with captions
- Makes: a 45 to 60 s vertical clip cut from one long talk, with burned word captions and a name plate
- Route: ffmpeg + overlay page
- Settings: 1080x1920, 30 fps, 45 to 60 s, centre crop of the speaker, keyed caption overlay

~~~text
Make a 45 to 60 second vertical clip from my long recording [FILE: garden_talk.mp4] about [MOMENT: why I stopped watering my tomatoes every day].
What to make: 1080x1920 at 30 fps, the speaker centre-cropped from the 16:9 source (crop 608x1080 around the face, scale to 1080x1920), one MP4 with sound.
Look: footage untouched apart from the crop. Hard cuts only, no zoom bounce, no shake, no transitions.
Scene / Shots: find the strongest continuous answer to the moment above. Open on the sentence that states the point, then the reasons, then one closing line. Use each sentence's last clean take, only the words meant; remove restarts, ums, inhales and pauses over 150 ms with 20 ms crossfades at every join, cuts on the quietest 10 ms frame. Never cut a word ending.
Motion: captions swap instantly on each word group, no pop or bounce. A name plate enters at 1.0 s: a 260x10 px accent rule `#34C759` grows from the left in 0.6 s, the name slides up from a mask in 0.7 s, decelerating; it leaves upward at 5.0 s in 0.45 s, accelerating.
Words on screen: captions 2 to 4 words each, bold sans 64 px white `#FFFFFF` with a 6 px `#111111` stroke, centred at 78 % of the height, each group on screen 3 frames before its first word, held until the next group, cleared after a pause over 0.7 s. Name plate text: [NAME: Mara Ellison, allotment grower], 72 px bold over 40 px medium `#E5E5EA`, left edge at x 80, y 1500. No soft shadows, solid shapes only so the overlay keys cleanly.
Sound: original voice only, levelled to about -14 LUFS, true peak -1 dBTP. No music.
Checks: show me one test frame at 2.0 s with the plate and a caption before rendering, and a 12-frame sheet of the final. No caption may cover the mouth; no green fringe on caption edges.
~~~

### Known traps
| What went wrong | Do this instead |
|---|---|
| Whisper word stamps had no gaps; 51 min grouped into 38 "phrases" | Cut points come from the waveform envelope; the transcriber only supplies words |
| A full-file transcription repeated one sentence about 20 times over silence and dropped 488 words of a 64-min file | Transcribe every utterance separately; a full pass is only a coverage report |
| Restarts inside one breath survived a silence-based cut (5 to 9 per project) | Script-first: only listed words exist, then read the edit back against the script |
| The aligner showed one "their" for "their their" | End the kept word at the dip when new sustained sound (>= 10 dB rise) follows |
| "you can't" became "you can", "fix" lost its f | Read edges from waveform shape: keep release bursts <= 50 ms, soft onsets from -60 dB, tails up to 0.45 s |
| Numbers clipped in an approved edit ("five point five" became "five", 8 of 22 numbers) | Align numbers in spoken form; a number shorter than 0.12 s per syllable takes the sound between its neighbours |
| Needed sentences dropped because their numbers kept failing a check | Never trade content for a pass; stop and report the line with evidence |
| A lip smack kept before "So"; the long s of "super" lost 85 ms | Mouth-click rule (start at the dip after a <= 20 ms burst); keep a steady hiss into the word up to 250 ms |
| Clicks at joins inside continuous speech | Do not split a sentence unless the gap is > 150 ms or holds >= 80 ms of stray sound |
| One huge ffmpeg select expression with 448 terms failed to parse; trim + concat drifted half a frame per cut | Render each span on the absolute frame grid, concat losslessly, frame counts must match exactly |
| Cluster of sync points at a constant -170 ms | Desktop audio is recorded digitally while the camera hears speakers late: keep voice points only, reject > 60 ms off trend |
| Drift estimates from -79 to +17 ppm on short clips | Fit drift only on clips with >= 600 s of points; short clips take the median |
| Lipsync check showed +-100 ms on half the spans | It compared against a stale render; always regenerate the reference from the current audio |
| 89 s and 2 x 57 s playback blocks kept whole read as dead air | Playback 8 to 15 s, only what is shown; refuse > 25 s |
| A re-cut reused old segment files with a new span list | Sign the segment folder with a hash of the cut list and wipe it when the cut changes |

### Ship check
- [ ] Originals untouched (sizes and timestamps unchanged); everything written under `work/` and the output folder.
- [ ] `script.md` read as flowing text once more: no echo, no waiting talk, every fact and number still present.
- [ ] Cut list refused nothing silently: no earlier takes, no reused words, lines in recording order.
- [ ] Read-back of the edit: zero fillers, zero doubled words, no stretch >= 120 ms of sound outside kept words.
- [ ] Click scan: no flag inside any 20 ms crossfade.
- [ ] Every number in the script audible in full (spot-listen list in the report).
- [ ] Video frame count = round(audio duration x fps) exactly, for every output file.
- [ ] Each camera clip: lipsync spans within 16.7 ms (at 29.97 fps) of the clip median.
- [ ] Contact sheet read: facecam present where expected, same framing across switches, screen matches the words.
- [ ] Playback blocks 8 to 15 s each (any longer has a written reason, none over 25 s).
- [ ] Captions (if any): test frame at 2.0 s viewed, no green fringe, nothing over the mouth, groups 2 to 4 words.
- [ ] Final file probed: duration, fps, audio present, decodes end to end without errors.
- [ ] Report: raw to edited length and percent, takes used, playback kept, slips worth a listen.
