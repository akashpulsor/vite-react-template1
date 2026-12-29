// Hands-on tutorials for the source pages that people actually search for. Each one teaches the whole
// job on one worked example: get the file, log the moments, pick one, plan the hook, cut, crop, caption, export.
// The example sources are illustrative recordings made up for teaching; the platform facts are sourced.

const YT_ARCHIVE = "[YouTube Help: Archive live streams](https://support.google.com/youtube/answer/6247592)";
const YT_CLIPS = "[YouTube Help: Clips](https://support.google.com/youtube/answer/10332730)";
const YT_EDIT = "[YouTube Help: Edit into a Short](https://support.google.com/youtube/answer/12836917)";
const YT_LENGTH = "[YouTube Help: Shorts up to 3 minutes](https://support.google.com/youtube/answer/15424877)";
const MEET_TRANSCRIPT = "[Google Meet Help: Use transcripts](https://support.google.com/meet/answer/12849897)";
const MEET_RECORD = "[Google Meet Help: Record a video meeting](https://support.google.com/meet/answer/9308681)";
const TEAMS_TRANSCRIPT = "[Microsoft Support: Live transcripts in Teams](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b)";
const YT_DVR = "[YouTube Help: Turn on DVR on live streams](https://support.google.com/youtube/answer/9296823)";
const OBS_RECORD = "[OBS Knowledge Base: Standard Recording Output Guide](https://obsproject.com/kb/standard-recording-output-guide)";
const W3C_CAPTIONS = "[W3C WAI: Captions/Subtitles](https://www.w3.org/WAI/media/av/captions/)";

const liveStream = `## Live stream to Shorts: the quick answer

To turn a live stream into Shorts, download the full replay (or record it locally while you stream), log every moment that makes sense to someone who was not watching live, pick the one with a clear problem and payoff, move its strongest line to the very start as the hook, cut out the waiting and chat reading, crop to 9:16, burn in captions and export at 1080 by 1920. One strong 30 to 60 second clip beats ten weak ones.

## The method in one look

Turning a live stream into a Short is five decisions, made in this order:

1. Get the full replay file.
2. Log every moment that could stand alone, with timestamps.
3. Score the moments and pick one.
4. Plan the hook before you cut anything.
5. Cut, crop to vertical, caption, and export.

Most bad stream clips skip step 2 or step 4. The editor scrubs until something sounds loud, cuts it, and finds out afterwards that the clip only makes sense to people who were watching live.

The rest of this guide walks through all five steps on one example stream, so you can copy the process on your own.

## The example stream

To teach the method, we use one example: a two-hour Sunday live Q&A from a home coffee creator. Chat asks questions, the creator answers, brews on camera and reacts to viewers' photos. It is a typical talking-plus-demo stream, the hardest kind to clip because nothing explodes on screen.

| Detail | Value |
| --- | --- |
| Length | 2 h 04 min |
| Layout | Face camera on the left, overhead camera on the brewer on the right |
| Goal for the Short | Reach new viewers who have never seen the channel |
| Where it will be posted | YouTube Shorts, then Instagram Reels |

## Step 1: Get the full replay

On YouTube, a stream shorter than 12 hours can be archived automatically; a stream longer than 12 hours may not be captured at all (${YT_ARCHIVE}). Download the replay from YouTube Studio, or record locally while you stream so you always have a clean, full-quality copy.

Two shortcuts exist, and both are worth knowing:

- Viewers and you can make Clips of 5 to 60 seconds from a live stream, but only if the stream had DVR on; the clips appear once the stream ends and is uploaded as a video (${YT_CLIPS}). The Clips viewers make are a free map of what they found worth sharing.
- Edit into a Short turns up to 60 seconds of your own public long-form video into a Short inside YouTube (${YT_EDIT}). It is fast, but you cannot crop two cameras into one vertical layout or fix the captions the way you can in an editor.

Two settings before you go live make all of this easier:

- Turn on DVR. It lets viewers pause, rewind and continue during the stream, and it is what makes viewer Clips possible (${YT_DVR}).
- Record locally while you stream. OBS Studio can record at the same time as streaming (${OBS_RECORD}), which gives you a full-quality file without waiting for the platform's replay.

For this example we download the replay and edit it properly.

## Step 2: Log the moments

Watch the replay at 1.5x speed with a notepad open. Do not cut yet. Write one line for every moment where something could make sense to a stranger. Use three signals to find them faster:

- Chat spikes: a burst of messages usually means something happened on screen.
- Your own stream markers or the Clips viewers made.
- Moments where you changed tone: laughed, stopped mid-sentence, said "wait" or "here is the thing".

Here is the log for the example stream:

| # | Timestamp | What happens | Stands alone? |
| --- | --- | --- | --- |
| 1 | 0:04:10 | Intro, says what today's stream covers | No, it is setup |
| 2 | 0:18:35 | Viewer asks why their coffee tastes sour; creator explains under-extraction | Yes |
| 3 | 0:31:02 | Spills the kettle, laughs | Funny, but no point |
| 4 | 0:47:20 | Compares a blade grinder and a burr grinder grind on camera | Yes, visual |
| 5 | 1:02:44 | Reads a long list of channel news | No |
| 6 | 1:12:40 | Viewer says "my pour-over is bitter and sour at the same time"; creator says it is uneven grind, shows it, fixes it with one change | Yes, strongest |
| 7 | 1:35:15 | Reacts to a viewer's latte art photo | Only for regulars |
| 8 | 1:58:30 | Thanks the chat, ending | No |

Eight lines from two hours is normal. Most of a stream is connective tissue.

## Step 3: Score the moments and pick one

Score every "yes" moment against four questions. Give one point for each yes.

| Question | #2 Sour coffee | #4 Grinder compare | #6 Bitter and sour |
| --- | --- | --- | --- |
| Does a stranger understand it without the stream? | Yes | Yes | Yes |
| Is there a clear payoff (answer, result, reveal)? | Yes | Partly | Yes |
| Is there something to see, not just hear? | No | Yes | Yes |
| Can the first line work as a hook? | Partly | No | Yes |
| Score | 2.5 | 2.5 | 4 |

Moment 6 wins.

The core reason for this clip is that it carries a full problem, cause and fix in about 70 seconds. The problem is one thousands of people search for, and the fix is visible on camera. That is the test for every stream clip you make: one person's problem, solved on screen.

## Step 4: Plan the hook before cutting

The hook is the first line and the first frame. Write three options, then choose:

| Option | Hook | Verdict |
| --- | --- | --- |
| A | "Let's talk about grind size." | Topic, not a reason to stay. Rejected. |
| B | "Is your coffee bitter and sour at the same time?" | Names the viewer's exact problem. Kept as on-screen text. |
| C | "Your coffee is bitter and sour for one reason, and it is not the beans." | Problem plus a surprise. Chosen as the spoken first line. |

In the stream, the viewer asked the question and the creator answered 20 seconds later. For the Short, the creator's line "it is not the beans, it is your grind" moves to the very front, with option B on screen. The question then plays as the second beat. Moving the strongest line forward is the single most useful trick in stream clipping.

## Step 5: Cut the clip

Here is the edit decision list. The clip is not one continuous piece: it jumps over the parts where the creator reads chat.

| Short time | Source time | Shot | Why it is here |
| --- | --- | --- | --- |
| 0:00 to 0:03 | 1:13:01 to 1:13:04 | Face cam | Hook line: "it is not the beans, it is your grind" |
| 0:03 to 0:09 | 1:12:40 to 1:12:46 | Face cam with the question as text | The viewer's problem |
| 0:09 to 0:24 | 1:13:10 to 1:13:25 | Overhead cam | Shows the uneven grind: dust and boulders in one pile |
| 0:24 to 0:39 | 1:13:40 to 1:13:55 | Overhead cam | The one change: grind slightly coarser and shake the grounds level |
| 0:39 to 0:46 | 1:14:30 to 1:14:37 | Face cam | Tastes it, reacts |
| 0:46 to 0:50 | 1:14:41 to 1:14:45 | Face cam | Payoff line: "that is what it should taste like" |

Fifty seconds, six cuts. The parts the viewer never sees are the creator reading three other questions, a sponsor read and a 40-second wait while water boils.

## Step 6: Crop to vertical

The stream was 16:9 with two cameras side by side. For 9:16 there are two good layouts:

- Stacked: face cam in the top third, overhead cam in the bottom two thirds. Good when both the speaker and the object matter.
- Switching: full-height crop of one camera at a time, changing with each cut. Good when one camera clearly carries each beat.

This example uses switching, because each beat in the cut list already belongs to one camera. Keep faces and hands inside the centre of the frame, where on-screen buttons and captions will not cover them.

## Step 7: Captions, on-screen text and sound

- Burn in captions, two to four words at a time, placed in the middle third of the frame.
- Keep the hook text on screen for the first three seconds.
- Remove the stream's chat overlay and alerts; they are noise to a new viewer.
- Lower the stream music under the voice, or remove it if you do not own it.

Captions are not only for muted viewers. They are how people who are Deaf or hard of hearing follow the clip, and they help anyone who takes in written words better than audio (${W3C_CAPTIONS}).

## Step 8: Export and post

- Export at 1080 by 1920 pixels (9:16), which is the vertical frame at YouTube's maximum Shorts resolution of 1080p. Shorts can run up to 3 minutes (${YT_LENGTH}), but this one is complete at 50 seconds.
- Title it with the problem, not the stream name: "Bitter and sour coffee? Fix your grind".
- In the description, link the full stream, so viewers who liked the answer can find the rest.

## What to consider before converting a livestream to vertical

Check these before you cut, because each one can force a different clip choice:

| Consider | Why it matters | What to do |
| --- | --- | --- |
| Does the moment stand alone? | New viewers did not see the previous hour | Pick moments with their own question and payoff |
| Layout | A 16:9 stream with two cameras does not fit 9:16 | Choose stacked or switching crop per beat |
| Rights | Music, game footage, guests and other people's streams may not be yours to post | Remove music you do not own; ask guests; only clip other creators with permission |
| Length | Shorts can run up to 3 minutes, but stream moments drag | Cut waiting, chat reading and repeated points |
| Sound | Stream audio mixes voice, music, alerts and game sound | Put the voice first; remove alerts |
| Captions | Many viewers watch muted; captions are an accessibility need | Burn in captions and check names by ear |
| Where it links back | A good clip creates interest in the full stream | Link the full replay in the description |

## Other kinds of streams

The same five steps work on every stream type; only the signals and the core reason change.

### Gaming streams

| Step | Gaming version |
| --- | --- |
| Log | Chat spikes, kills, deaths, near misses, rage moments |
| Core reason | A clear before and after: "1 HP left, 3 enemies" and then the outcome |
| Hook | Start on the problem frame, for example the health bar at 1 HP, with text "This should not have worked" |
| Cut | 3 seconds of setup, the play, 2 seconds of reaction; cut everything after |
| Crop | Gameplay full screen with the face cam in a small box, or face cam on top for reaction-led clips |

### Music and K-pop streams

| Step | Music version |
| --- | --- |
| Log | Song changes, first notes of a well-known song, crowd or chat reactions, talk between songs |
| Core reason | One complete moment: a chorus, a dance break, or a story about a song |
| Hook | Start on the first line of the moment, with text naming the song or the moment |
| Rights | Only clip streams you own or have permission to clip; music in a Short has its own rights |

### Podcast and talk streams

| Step | Talk version |
| --- | --- |
| Log | Clear opinions, disagreements, stories with an ending, answers to listener questions |
| Core reason | One idea with its reason, stated in under a minute |
| Hook | The most quotable sentence, moved to the front |
| Crop | The speaker who is talking, switching on each change of speaker |

## Common mistakes when repurposing livestreams

- Starting the Short where the moment started in the stream, instead of with its best line.
- Keeping "chat, what do you think?" pauses.
- Posting a clip that needs the stream to make sense.
- Leaving chat overlays and follower alerts on screen.
- Cutting ten clips from one stream when two are strong.`;

const googleMeet = `## The method in one look

A Meet recording is slower than a live stream: people talk over each other, share screens and wait for slides. The way to a good Short is the same each time:

1. Find the recording and its transcript in Drive.
2. Search the transcript for the moment, instead of watching the whole call.
3. Check consent for everyone who will appear.
4. Plan the hook, then cut, crop the speaker or slide, caption and export.

We walk through it on one example.

## The example recording

To teach the method, we use one example: a 50-minute Meet workshop where a freelance designer teaches 12 students how to price a logo project. It was recorded with everyone's agreement.

| Detail | Value |
| --- | --- |
| Length | 50 min |
| Layout | Speaker tile, student tiles, a shared slide deck for 20 minutes |
| Goal for the Short | Show other freelancers one useful pricing lesson and invite them to the next workshop |

## Step 1: Find the recording and the transcript

The recording is saved to the organizer's Google Drive. From July 2026 new recordings go to the "Google Meet" folder; older ones are in "Meet Recordings" (${MEET_RECORD}). If transcripts were turned on, the transcript is a separate file in the same "Google Meet" folder, inside a sub-folder for the meeting. The host, co-hosts and the person who turned transcripts on get an email with a link (${MEET_TRANSCRIPT}).

Download the video. Open the transcript next to it.

## Step 2: Find the moment with the transcript

Do not watch 50 minutes. Search the transcript for words that mark a clear point:

- "the mistake", "the trick", "most people", "never", "always"
- a student's question: search for "?" or "how do I"
- numbers, rules and steps: "three", "first", "the rule is"

For the example workshop, the search gives these candidates:

| # | Time | What is said | Stands alone? |
| --- | --- | --- | --- |
| 1 | 06:12 | Speaker introduces the workshop | No, it is setup |
| 2 | 14:40 | Student: "Should I put my prices on my website?" Speaker answers with a clear yes-or-no rule and why | Yes, strongest |
| 3 | 22:05 | Speaker walks through a slide with a pricing table | Yes, but the slide is hard to read on a phone |
| 4 | 31:50 | Speaker tells a story about a client who haggled | Yes, but it runs 3 minutes |
| 5 | 44:30 | Q&A about invoices | Partly, too general |

## Step 3: Pick the moment and name its core reason

Moment 2 wins. Its core reason is that a real student asks a question thousands of freelancers have, and the answer is a rule you can repeat in one sentence. It also lasts only 55 seconds and does not need the slides.

Moment 3 is useful too, but only if you rebuild the slide as large on-screen text. That makes it a second Short, not this one.

## Step 4: Check consent before you edit

The student who asked the question is visible and audible. Before using the clip:

- Ask that student, in writing, if their question can appear publicly. If not, keep the audio of the question off the Short and put the question on screen as text instead.
- Crop or blur the other student tiles.
- Leave out the chat panel and any names in the tile labels.

A recording sitting in your Drive is not permission to post it.

## Step 5: Plan the hook

| Option | Hook | Verdict |
| --- | --- | --- |
| A | "Part of my pricing workshop." | Says where it came from, not why to watch. Rejected. |
| B | "Should freelancers show prices on their website?" | The exact question. Kept as on-screen text. |
| C | "Show a starting price, never a full price list." | The answer as a rule. Chosen as the spoken first line. |

The speaker says the rule at 15:20, about 40 seconds after the question. Move it to the front.

## Step 6: Cut the clip

| Short time | Source time | Shot | Why it is here |
| --- | --- | --- | --- |
| 0:00 to 0:04 | 15:20 to 15:24 | Speaker tile | The rule, as the hook |
| 0:04 to 0:09 | 14:40 to 14:45 | Question as text over the speaker, nodding | The student's question |
| 0:09 to 0:32 | 14:52 to 15:15 | Speaker tile | Why: a starting price filters bad leads without boxing you in |
| 0:32 to 0:44 | 15:28 to 15:40 | Speaker tile | Example wording: "Logo projects start at..." |
| 0:44 to 0:48 | 15:41 to 15:45 | Speaker tile | Closing line |

Remove every "um, let me just share my screen" and any wait for the slide to load.

## Step 7: Crop, caption and export

- Crop the speaker tile to 9:16. Meet tiles are often low resolution, so keep the crop to head and shoulders and do not zoom further.
- Burn in captions, but correct them by ear: transcripts get names and terms wrong.
- Raise the voice and remove keyboard noise; meeting audio is usually quiet and thin.
- Export at 1080 by 1920 pixels. Shorts can run up to 3 minutes (${YT_LENGTH}); this one is 48 seconds.
- End card or description: "Next workshop: link in description."

## Common mistakes

- Starting with the meeting greeting instead of the point.
- Posting student or client faces without asking.
- Keeping a shared slide nobody can read on a phone.
- Trusting the transcript for names and numbers.`;

const microsoftTeams = `## The method in one look

Teams recordings live in OneDrive or SharePoint, come with a downloadable transcript, and may expire. A good Short from one comes from the same five steps every time:

1. Find the recording before it expires and download the transcript.
2. Use the transcript timings to find the moment.
3. Get approval for what can leave the meeting.
4. Plan the hook.
5. Cut, make the screen share readable, caption and export.

We walk through it on one example.

## The example recording

To teach the method, we use one example: a 60-minute customer webinar run in Teams by a software company's support lead, "Setting up approvals". Half of it is screen share. Customers ask questions in chat and out loud.

| Detail | Value |
| --- | --- |
| Length | 60 min |
| Layout | Presenter camera plus a full-screen screen share |
| Goal for the Short | Help existing customers fix one common problem, and bring new viewers to the full webinar |

## Step 1: Find the recording and the transcript

For most meetings the recording is in the organizer's OneDrive; for channel meetings it is in the team's SharePoint site. When a recording expires depends on your organization's admin settings, and the owner has up to 90 days to recover it ([Microsoft Support: Record a meeting in Teams](https://support.microsoft.com/en-us/office/record-a-meeting-in-teams-34dfbe7f-b07d-4a27-b4c6-de62f1348c24)). Download what you need early.

The transcript is available in the meeting event after the call. Organizers and co-organizers can download it as a .docx or .vtt file: open the meeting chat, then Recap, then Transcript, then Download (${TEAMS_TRANSCRIPT}).

Download the .vtt. It has a timestamp on every line, so it works as a map of the whole hour.

## Step 2: Find the moment with the transcript

Search the .vtt for questions and for words that signal a fix: "stuck", "why does", "the reason is", "the setting". For the example webinar:

| # | Time | What happens | Stands alone? |
| --- | --- | --- | --- |
| 1 | 02:30 | Agenda slide | No |
| 2 | 11:15 | Walkthrough of creating an approval flow | Yes, but 8 minutes long |
| 3 | 27:48 | Customer: "Why do my approvals get stuck on pending?" Presenter shows the one setting that causes it and fixes it live | Yes, strongest |
| 4 | 39:10 | Roadmap slide with future features | No, internal and may change |
| 5 | 52:00 | Q&A on permissions | Partly |

## Step 3: Pick the moment and name its core reason

Moment 3 wins. Its core reason is that it shows a frustrating problem (approvals stuck on pending), its cause (one setting) and the fix, all on screen in about a minute. Customers with the same problem will watch to the end because the fix is the payoff.

Moment 4 is the one never to clip: roadmap promises taken out of a webinar become commitments in public.

## Step 4: Get approval before you edit

- The customer who asked is a named attendee. Show the question as on-screen text instead of using their voice, unless they agree in writing.
- Blur attendee names in the participant panel and the chat.
- Check the screen share for customer data, email addresses or internal tabs.
- Send the final cut to whoever owns customer communications before it goes public.

## Step 5: Plan the hook

| Option | Hook | Verdict |
| --- | --- | --- |
| A | "Clip from our approvals webinar." | Rejected: no reason to watch. |
| B | "Approvals stuck on pending?" | The exact problem. Kept as on-screen text. |
| C | "If your approvals are stuck on pending, check this one setting." | Problem plus promise. Chosen as the spoken first line. |

## Step 6: Cut the clip

| Short time | Source time | Shot | Why it is here |
| --- | --- | --- | --- |
| 0:00 to 0:04 | 28:20 to 28:24 | Presenter camera | Hook line |
| 0:04 to 0:12 | 27:48 to 27:56 | Screen share: an approval stuck on pending, question as text | The problem |
| 0:12 to 0:30 | 28:30 to 28:48 | Screen share, zoomed on the settings panel | The cause: the one setting |
| 0:30 to 0:45 | 29:05 to 29:20 | Screen share, zoomed | The fix, click by click |
| 0:45 to 0:52 | 29:40 to 29:47 | Screen share | The approval goes through |
| 0:52 to 0:56 | 29:50 to 29:54 | Presenter camera | "That is it" |

## Step 7: Make the screen share readable

A full desktop screen share is unreadable on a phone. For each screen-share shot, crop to the part that matters, the settings panel or the single button, and scale it up so the text is large. Add an arrow or a highlight box where the click happens. If the crop is too blurry, rebuild that beat with a fresh screen recording of the same steps.

## Step 8: Captions and export

- Use the .vtt as the starting point for captions, then correct product names by ear.
- Burn the captions in, two to four words at a time, above the bottom of the frame.
- Export at 1080 by 1920 pixels. Shorts can run up to 3 minutes (${YT_LENGTH}); this one is 56 seconds.
- Link the full webinar recording in the description for people who want the whole walkthrough.

## Common mistakes

- Waiting too long and losing the recording to the expiry policy.
- Clipping roadmap or pricing talk out of context.
- Posting full-desktop screen shares nobody can read.
- Using a customer's voice or name without asking.`;

export const shortsTutorials = {
  "turn-live-stream-into-shorts": liveStream,
  "turn-google-meet-recording-into-shorts": googleMeet,
  "turn-microsoft-teams-recording-into-shorts": microsoftTeams,
};
