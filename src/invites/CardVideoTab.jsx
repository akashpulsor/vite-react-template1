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
    flash("Paid ✓");
    await reload?.();
    await make();
  }, false);
  const make = async () => {
    if (!saved) await api.saveCardVideo(inv.id, cleanCaptions(captions));
    const v = await api.makeCardVideo(inv.id);
    setVideo((old) => ({ ...v, previewUrl: old.previewUrl }));
    setSaved(true);
    studioStep("card_video_make");
  };

  return (
    <div className="st-cv">
      <p className="st-muted">Your card as a video for WhatsApp status and family groups: it opens from its envelope and moves through your photos, functions and RSVP, with your words on screen and your card's song. Preview and edit it free; it comes with the card video plans.</p>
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

          <div className="st-card">
            <h3>Music</h3>
            {song
              ? <p className="st-muted st-small">Your card's song plays under the video, faded in and out.</p>
              : <p className="st-muted st-small">No song yet: the video will be silent. Upload your own{inv.plan === "VIDEO_MUSIC" ? ", or have one made with AI" : ""}.</p>}
            <button type="button" className="st-link" onClick={() => goTo("music")}>{song ? "Change the song" : "Add a song"}</button>
          </div>

          <div className="st-card">
            {!video.paid && (
              <>
                <h3>Card video · {rupees(video.pricePaise)}{onPlan ? " more" : ""}</h3>
                <p className="st-muted st-small">{onPlan
                  ? "Moves your card up to the card video plan: guest management with each guest's name, and this video."
                  : "Your card at your own link, guest management with each guest's name on their card, and this video. With a song made for you with AI, choose card video + AI song."}</p>
                <p className="st-muted st-small">720p vertical MP4, about 30 seconds, ready in a few minutes. You can change the words or song and make it again up to {video.rendersLeft} times.</p>
                {onPlan
                  ? <button type="button" className="st-primary" disabled={busy} onClick={pay}>Pay {rupees(video.pricePaise)} and make my video</button>
                  : <button type="button" className="st-primary" disabled={busy} onClick={choosePlan}>Choose the video plan and my link</button>}
              </>
            )}
            {video.paid && video.status === "QUEUED" && <p><span className="st-tag st-queued">making</span> Your video is being made. It takes a few minutes; you can leave this page.</p>}
            {video.paid && video.status === "FAILED" && <p className="st-error" role="alert">{video.error}</p>}
            {video.paid && video.status === "DONE" && video.videoUrl && (
              <>
                <h3>Your video is ready 🎉</h3>
                <video src={video.videoUrl} controls playsInline className="st-video" />
                <a className="st-primary" href={video.videoUrl} download="wedding-invitation-video.mp4" onClick={() => studioStep("card_video_download")}>Download for WhatsApp</a>
              </>
            )}
            {video.paid && video.status !== "QUEUED" && (
              <button type="button" className={video.status === "DONE" ? "st-secondary" : "st-primary"} disabled={busy || video.rendersLeft < 1}
                onClick={() => run(make, "Making your video ✓")}>
                {video.status === "DONE" ? "Make it again with my changes" : video.status === "FAILED" ? "Try again" : "Make my video"}
                {video.status !== "DRAFT" && ` · ${video.rendersLeft} left`}
              </button>
            )}
          </div>
          {note && <p className="st-error" role="alert">{note}</p>}
        </div>
      </div>
    </div>
  );
}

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
