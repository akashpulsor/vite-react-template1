import { useCallback, useEffect, useRef, useState } from "react";
import { api, rupees } from "./inviteApi.js";
import { payWith } from "./razorpay.js";
import { studioStep } from "./funnel.js";
import { WANT_VIDEO_KEY } from "./price.js";
import { flash } from "./flash.jsx";
import { MAX_CAPTIONS, MAX_CAPTION_CHARS, captionsAt, cleanCaptions } from "./cardAutoplay.js";
import { captionIdeas, nextStart } from "./cardVideoIdeas.js";

/**
 * The card as a video. The phone plays the couple's own card by itself (envelope, then a slow
 * scroll), with their captions on top and their card's song under it: exactly what the video will
 * be. Editing and previewing are free; the video comes with the card video plans (chosen at Publish,
 * or a step up from the card's plan), then they make it, download it, and can edit and make it again.
 */
export default function CardVideoTab({ inv, run, busy, goTo, reload }) {
  // A card already on a plan steps up to the video plan here; a draft chooses it with its link at Publish.
  const onPlan = !!inv.plan;
  const [video, setVideo] = useState(null);
  const [captions, setCaptions] = useState([]);
  const [saved, setSaved] = useState(true);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const load = useCallback(() => api.cardVideo(inv.id).then((v) => { setVideo(v); setCaptions(v.captions || []); setSaved(true); return v; }), [inv.id]);
  useEffect(() => { load().catch((e) => setNote(e.message)); studioStep("card_video_open"); }, [load]);

  // While it is being made, look again every few seconds.
  useEffect(() => {
    if (video?.status !== "QUEUED") return undefined;
    const t = setInterval(() => api.cardVideo(inv.id).then((v) => setVideo((old) => ({ ...v, previewUrl: old?.previewUrl || v.previewUrl }))).catch(() => {}), 5000);
    return () => clearInterval(t);
  }, [video?.status, inv.id]);

  if (!video) return <p className="st-muted">{note || "Opening the video editor…"}</p>;
  const song = inv.media.find((m) => m.kind === "MUSIC");
  const edit = (list) => { setCaptions(list); setSaved(false); };
  const save = () => run(async () => { setVideo(await api.saveCardVideo(inv.id, cleanCaptions(captions)).then((v) => ({ ...v, previewUrl: video.previewUrl }))); setSaved(true); });
  const choosePlan = () => {
    studioStep("card_video_plan");
    try { sessionStorage.setItem(WANT_VIDEO_KEY, "1"); } catch { /* private mode */ }
    goTo("publish");
  };
  const pay = () => run(async () => {
    if (!saved) await api.saveCardVideo(inv.id, cleanCaptions(captions));
    const result = await payWith(await api.checkout(inv.id, "UPGRADE", "VIDEO"));
    if (!result) return;
    studioStep("card_video_paid");
    flash("Paid ✓ Your video is ready to download");
    await reload?.();
    await load(); // the video already made becomes downloadable
  }, false);
  const make = async () => {
    if (!saved) await api.saveCardVideo(inv.id, cleanCaptions(captions));
    const v = await api.makeCardVideo(inv.id, email.trim());
    setVideo((old) => ({ ...v, previewUrl: old.previewUrl }));
    setSaved(true);
    studioStep("card_video_make");
  };

  return (
    <div className="st-cv">
      <p className="st-muted">Your card as a video for WhatsApp status and family groups: it opens from its envelope and moves through your photos, functions and RSVP, with your words on screen and your card's song. Make it and watch it free; pay only to download it.</p>
      <div className="st-cv-grid">
        <CardVideoPhone previewUrl={video.previewUrl} captions={cleanCaptions(captions)} songUrl={song?.url} mark={video.paid ? null : "Preview"} />
        <div>
          <div className="st-card">
            <h3>Words on the video</h3>
            <p className="st-muted st-small">Each line shows from the second you choose, for as long as you choose. Press Replay on the phone to see them.</p>
            {captions.map((c, i) => (
              <div key={i} className="st-cv-row">
                <input value={c.text} maxLength={MAX_CAPTION_CHARS} placeholder="Your words" aria-label={`Caption ${i + 1}`}
                  onChange={(e) => edit(captions.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
                <label>from <input type="number" min="0" max="60" step="0.5" value={c.at} onChange={(e) => edit(captions.map((x, j) => (j === i ? { ...x, at: Number(e.target.value) } : x)))} /> s</label>
                <label>for <input type="number" min="1" max="10" step="0.5" value={c.for} onChange={(e) => edit(captions.map((x, j) => (j === i ? { ...x, for: Number(e.target.value) } : x)))} /> s</label>
                <button type="button" className="st-link" onClick={() => edit(captions.filter((_, j) => j !== i))} aria-label={`Remove caption ${i + 1}`}>Remove</button>
              </div>
            ))}
            {captions.length < MAX_CAPTIONS && (
              <div className="st-chips">
                {captionIdeas(inv, captions).map((idea) => (
                  <button key={idea.text} type="button" onClick={() => edit([...captions, idea])}>+ {idea.text}</button>
                ))}
                <button type="button" onClick={() => edit([...captions, { text: "", at: nextStart(captions), for: 3 }])}>+ Your own words</button>
              </div>
            )}
            <button type="button" className="st-secondary" disabled={busy || saved} onClick={save}>{saved ? "Saved" : "Save words"}</button>
          </div>

          <SongCard inv={inv} song={song} run={run} busy={busy} reload={reload} goTo={goTo} />

          <div className="st-card st-cv-make">
            <MakeAndDownload video={video} song={song} onPlan={onPlan} busy={busy} email={email} setEmail={setEmail}
              make={() => run(make, "Making your video ✓")} pay={onPlan ? pay : choosePlan} />
          </div>
          {note && <p className="st-error" role="alert">{note}</p>}
        </div>
      </div>
    </div>
  );
}

/** The video's song, right here: the card's saved song plays; with none (or to change it), upload one
 * without leaving the tab. The AI song stays in the Music tab. */
function SongCard({ inv, song, run, busy, reload, goTo }) {
  const fileRef = useRef(null);
  const upload = (file) => file && run(async () => { await api.uploadMusic(inv.id, file); await reload(); studioStep("card_video_song_upload"); }, "Song added ✓");
  return (
    <div className="st-card st-cv-song">
      <h3>Song</h3>
      {song
        ? <><p className="st-muted st-small">Your card's song plays under the video:</p><audio key={song.id} controls src={song.url} preload="metadata" style={{ width: "100%" }} /></>
        : <p className="st-muted st-small">No song yet, so the video would be silent. Upload one here.</p>}
      <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/aac,audio/ogg,.mp3,.m4a,.wav,.aac,.ogg" hidden
        onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="st-actions">
        <button type="button" className={song ? "st-secondary" : "st-primary"} disabled={busy} onClick={() => fileRef.current?.click()}>{song ? "Change song" : "Upload a song (MP3 / M4A)"}</button>
        <button type="button" className="st-link" onClick={() => goTo("music")}>Make one with AI →</button>
      </div>
      <p className="st-muted st-small">Up to 15 MB. Use music you have the right to share.</p>
    </div>
  );
}

/** "About a minute" from the server's estimate (videos are made one at a time). */
export function waitLabel(seconds) {
  if (!seconds || seconds < 75) return "about a minute";
  return `about ${Math.round(seconds / 60)} minutes`;
}

/**
 * Making and getting the video: 1. a song first if they want one, 2. make it free (we mail them when
 * it's ready), 3. watch it, 4. pay to download it (or download, once on a video plan).
 */
function MakeAndDownload({ video, song, onPlan, busy, email, setEmail, make, pay }) {
  const made = video.status === "DONE" && video.videoUrl;
  const canMake = video.rendersLeft > 0;
  return (
    <>
      {video.status === "QUEUED" && (
        <div className="st-cv-wait" role="status">
          <span className="st-spinner" aria-hidden="true" />
          <div>
            <b>Making your video: {waitLabel(video.waitSeconds)}</b>
            <p className="st-muted st-small">{video.notifyEmail ? `We'll email ${video.notifyEmail} when it's ready. ` : ""}You can leave this page; it keeps going.</p>
          </div>
        </div>
      )}
      {video.status === "FAILED" && <p className="st-error" role="alert">{video.error}</p>}

      {made && (
        <>
          <h3>Your video is ready 🎉</h3>
          <div className="st-cv-watch">
            <video src={video.videoUrl} controls playsInline className="st-video" controlsList={video.paid ? undefined : "nodownload"} onContextMenu={video.paid ? undefined : (e) => e.preventDefault()} />
            {!video.paid && <span className="st-cv-watch-mark" aria-hidden="true">Preview</span>}
          </div>
          {video.paid
            ? <a className="st-primary" href={video.downloadUrl} download="wedding-invitation-video.mp4" onClick={() => studioStep("card_video_download")}>Download for WhatsApp</a>
            : <>
                <button type="button" className="st-primary" disabled={busy} onClick={pay}>Pay {rupees(video.pricePaise)} &amp; download</button>
                <p className="st-muted st-small">{onPlan ? "Moves your card up to the card video plan: the download, guest management with each guest's name, and 5 makes in all." : "Comes with the card video plan: your link, guest management with each guest's name, this video to download, and 5 makes in all. You choose your link next."}</p>
              </>}
        </>
      )}

      {video.status !== "QUEUED" && (
        <>
          {!made && <h3>Make your video</h3>}
          {!made && <p className="st-muted st-small">720p vertical MP4, about 30 seconds. It takes {waitLabel(SECONDS_EACH)}. Watch it free; pay only to download.</p>}
          {!song && <p className="st-cv-nosong">No song yet, so the video would be silent. Add one in "Song" above.</p>}
          {!video.notifyEmail && canMake && (
            <label className="st-small">Email me when it's ready (optional)
              <input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
            </label>
          )}
          {canMake
            ? <button type="button" className={made ? "st-secondary" : "st-primary"} disabled={busy} onClick={make}>
                {made ? "Make it again with my changes" : video.status === "FAILED" ? "Try again" : "Make my video · free"} · {video.rendersLeft} left
              </button>
            : !video.paid && <p className="st-muted st-small">You've used your free makes. Pay to download this one and make it again.</p>}
        </>
      )}
    </>
  );
}

/** About how long one video takes (CardVideoService.SECONDS_EACH). */
const SECONDS_EACH = 60;

/** The card playing itself in a phone, the captions over it and the song under it, in step. */
function CardVideoPhone({ previewUrl, captions, songUrl, mark }) {
  const [round, setRound] = useState(0);
  const [second, setSecond] = useState(-1);
  const audio = useRef(null);
  const frame = useRef(null);
  useEffect(() => {
    let started = 0;
    let timer = 0;
    const onMessage = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "card-video-start") {
        started = performance.now();
        clearInterval(timer);
        timer = setInterval(() => setSecond((performance.now() - started) / 1000), 100);
        if (audio.current) { audio.current.currentTime = 0; audio.current.play().catch(() => { /* needs a tap first */ }); }
      }
      if (e.data?.type === "card-video-done") {
        clearInterval(timer);
        audio.current?.pause();
      }
    };
    window.addEventListener("message", onMessage);
    return () => { window.removeEventListener("message", onMessage); clearInterval(timer); audio.current?.pause(); };
  }, [round]);
  const showing = second >= 0 ? captionsAt(captions, second) : [];
  return (
    <div className="st-cv-phone-wrap">
      <div className="st-cv-phone">
        {previewUrl
          ? <iframe ref={frame} key={round} src={previewUrl} title="Your card playing as a video" />
          : <p className="st-muted">Preview unavailable</p>}
        <div className="st-cv-captions" aria-live="polite">{showing.map((c) => <span key={c.text + c.at}>{c.text}</span>)}</div>
        {/* Like the card's own preview: marked until it is paid for. */}
        {mark && <div className="st-watermark" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i}>{mark}</span>)}</div>}
      </div>
      {songUrl && <audio ref={audio} src={songUrl} preload="auto" />}
      <p className="st-muted st-small">
        <button type="button" className="st-link" onClick={() => { setSecond(-1); setRound(round + 1); }}>Replay</button>
        {second >= 0 && ` · ${Math.floor(second)} s`}
      </p>
    </div>
  );
}
