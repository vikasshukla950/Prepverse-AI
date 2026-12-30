"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Video, VideoOff, Volume2, VolumeX, Clock, Send, PhoneOff, Play, Radio, ChevronDown } from "lucide-react";
import { API_BASE, fetchApi } from "@/lib/api";

const QUESTION_SECONDS = 120;
const formatTime = (seconds: number) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");

export default function FaceToFaceRoom() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState("");
  const [round, setRound] = useState(1);
  const [title, setTitle] = useState("Candidate Introduction & Background");
  const [remaining, setRemaining] = useState(QUESTION_SECONDS);
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState<{ speaker: string; text: string }[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [preparingVoice, setPreparingVoice] = useState(false);
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const [voiceEngine, setVoiceEngine] = useState("Neural voice");
  const [voice, setVoice] = useState(true);
  const [handsFree, setHandsFree] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [supported, setSupported] = useState(true);
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [notice, setNotice] = useState("");
  const [feedback, setFeedback] = useState<any>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const micStream = useRef<MediaStream | null>(null);
  const micContext = useRef<AudioContext | null>(null);
  const levelTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const captureGeneration = useRef(0);
  const recordingAction = useRef({ save: false, submit: false });
  const [transcribing, setTranscribing] = useState(false);
  const transcribingRef = useRef(false);
  const listeningRef = useRef(false);
  const handsFreeRef = useRef(true);
  const answerRef = useRef("");
  const silence = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitRef = useRef<(skip?: boolean) => void>(() => {});
  const timeoutHandled = useRef(false);
  const busyRef = useRef(false);
  const speechStarted = useRef(0);
  const duration = useRef(0);
  const speechToken = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const audioUrl = useRef<string | null>(null);
  const voiceRequest = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const fillerCount = (answer.match(/\b(um|uh|basically|you know|i mean)\b/gi) || []).length;
  const elapsedSpeech = duration.current + (speechStarted.current ? (Date.now() - speechStarted.current) / 1000 : 0);

  function stopListening(save = false, autoSubmit = false) {
    captureGeneration.current++;
    listeningRef.current = false;
    if (silence.current) clearTimeout(silence.current);
    if (levelTimer.current) clearInterval(levelTimer.current);
    levelTimer.current = null;
    if (speechStarted.current) {
      duration.current += (Date.now() - speechStarted.current) / 1000;
      speechStarted.current = 0;
    }
    recordingAction.current = { save, submit: autoSubmit };
    if (recorder.current && recorder.current.state !== "inactive") {
      try { recorder.current.stop(); } catch {}
    }
    micStream.current?.getTracks().forEach(t => t.stop());
    micStream.current = null;
    if (micContext.current) void micContext.current.close().catch(() => {});
    micContext.current = null;
    setListening(false);
    setMicLevel(0);
  }

  async function startListening() {
    if (listeningRef.current || transcribingRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setNotice("Microphone recording is unavailable in this browser. Open the room in Chrome or Edge, or type your answer.");
      return;
    }
    stopPlayback();
    const generation = ++captureGeneration.current;
    listeningRef.current = true;
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || generation !== captureGeneration.current) {
        media.getTracks().forEach(t => t.stop());
        return;
      }
      micStream.current = media;
      const capture = new MediaRecorder(media);
      recorder.current = capture;
      const chunks: BlobPart[] = [];
      recordingAction.current = { save: false, submit: false };
      capture.onerror = () => {
        stopListening();
        setNotice("Recording stopped unexpectedly. Press Speak answer to retry.");
      };
      capture.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      capture.onstop = async () => {
        const action = recordingAction.current;
        recorder.current = null;
        if (!action.save || !mounted.current) return;
        const blob = new Blob(chunks, { type: capture.mimeType || "audio/webm" });
        if (!blob.size) { setNotice("No audio was recorded. Please try again."); return; }
        transcribingRef.current = true;
        setTranscribing(true);
        try {
          const form = new FormData();
          form.append("audio", blob, "answer.webm");
          const auth = localStorage.getItem("prepverse_token");
          const response = await fetch(API_BASE + "/interview/transcribe", {
            method: "POST", body: form,
            headers: auth ? { Authorization: "Bearer " + auth } : {}
          });
          if (!response.ok) throw new Error("Transcription failed");
          const result = await response.json();
          if (!mounted.current) return;
          const text = String(result.text || "").trim();
          if (!text) { setNotice("No speech was detected. Please try again."); return; }
          answerRef.current = (answerRef.current + " " + text).trim();
          setAnswer(answerRef.current);
          setNotice("");
          if (action.submit && (handsFreeRef.current || timeoutHandled.current)) submitRef.current();
        } catch {
          if (mounted.current) setNotice("Local transcription failed. Try recording again or type your answer.");
        } finally {
          transcribingRef.current = false;
          if (mounted.current) setTranscribing(false);
        }
      };
      capture.start();
      speechStarted.current = Date.now();
      setListening(true);
      setNotice("");
      try {
        const context = new AudioContext();
        micContext.current = context;
        void context.resume().catch(() => {});
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        context.createMediaStreamSource(media).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        let heardSpeech = false;
        let lastSpeech = Date.now();
        levelTimer.current = setInterval(() => {
          analyser.getFloatTimeDomainData(samples);
          let energy = 0;
          for (let i = 0; i < samples.length; i++) energy += samples[i] * samples[i];
          const level = Math.sqrt(energy / samples.length);
          setMicLevel(Math.min(100, Math.round(level * 600)));
          if (level > 0.012) {
            heardSpeech = true;
            lastSpeech = Date.now();
          }
          const elapsed = Date.now() - speechStarted.current;
          if (handsFreeRef.current && heardSpeech && Date.now() - lastSpeech > 5000) stopListening(true, true);
          else if (elapsed > 120000) stopListening(true, handsFreeRef.current);
        }, 150);
      } catch {}
    } catch {
      listeningRef.current = false;
      micStream.current?.getTracks().forEach(t => t.stop());
      setListening(false);
      setNotice("Microphone access was unavailable. Allow microphone access in your browser or type your answer.");
    }
  }

  function stopPlayback() {
    speechToken.current++;
    voiceRequest.current?.abort();
    voiceRequest.current = null;
    if (audio.current) {
      audio.current.onended = null;
      audio.current.onerror = null;
      audio.current.pause();
      audio.current = null;
    }
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    audioUrl.current = null;
    window.speechSynthesis?.cancel();
    setPreparingVoice(false);
    setSpeaking(false);
    setPlaybackBlocked(false);
  }

  async function speak(text: string, autoListen = false) {
    stopListening();
    stopPlayback();
    const token = speechToken.current;
    if (!voice) {
      if (autoListen) startListening();
      return;
    }
    const finish = () => {
      if (token !== speechToken.current || !mounted.current) return;
      stopPlayback();
      if (autoListen && handsFreeRef.current) startListening();
    };
    const controller = new AbortController();
    voiceRequest.current = controller;
    setPreparingVoice(true);
    try {
      const auth = localStorage.getItem("prepverse_token");
      const response = await fetch(API_BASE + "/interview/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer " + auth } : {}) },
        body: JSON.stringify({ text }),
        signal: controller.signal
      });
      if (!response.ok) throw new Error("Neural voice unavailable");
      const blob = await response.blob();
      if (token !== speechToken.current) return;
      const url = URL.createObjectURL(blob);
      audioUrl.current = url;
      const player = new Audio(url);
      audio.current = player;
      player.onplaying = () => {
        if (token === speechToken.current) {
          setPreparingVoice(false);
          setSpeaking(true);
          setVoiceEngine("Neural voice");
        }
      };
      player.onended = finish;
      try {
        await player.play();
      } catch (error) {
        if (token !== speechToken.current) return;
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setPreparingVoice(false);
          setPlaybackBlocked(true);
          setVoiceEngine("Neural voice");
          return;
        }
        throw error;
      }
      return;
    } catch {
      if (token !== speechToken.current || controller.signal.aborted) return;
      if (audio.current) { audio.current.pause(); audio.current = null; }
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      audioUrl.current = null;
    }
    setPreparingVoice(false);
    if (!("speechSynthesis" in window)) {
      setNotice("Voice playback is unavailable. Read the question on screen.");
      finish();
      return;
    }
    setVoiceEngine("Browser voice");
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.86;
    utterance.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => /en[-_]IN/i.test(v.lang)) || voices.find(v => v.lang.startsWith("en") && /Natural|Google|Samantha/i.test(v.name)) || voices.find(v => v.lang.startsWith("en"));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => { if (token === speechToken.current) setSpeaking(true); };
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  }

  function playPreparedVoice() {
    const player = audio.current;
    if (!player) return;
    void player.play().then(() => setPlaybackBlocked(false)).catch(() => {
      setNotice("Audio playback is blocked. Check your browser’s sound settings.");
    });
  }

  useEffect(() => {
    mounted.current = true;
    try {
      const raw = sessionStorage.getItem("prepverse_active_interview");
      if (raw) {
        const data = JSON.parse(raw);
        setSession(data);
        setQuestion(data.first_question || "Tell me about yourself and a project you are proud of.");
        setRound(data.current_round || 1);
        setTitle(data.round_title || "Candidate Introduction & Background");
        setRemaining(Math.floor((data.duration_minutes || 30) * 60 / 5));
        setVoice(data.voiceModelEnabled !== false);
        setHistory([{ speaker: "AI Interviewer", text: data.first_question || "Tell me about yourself and a project you are proud of." }]);
      }
    } catch { setNotice("The interview session could not be loaded."); }
    setLoaded(true);
    setSupported(Boolean(navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined"));
    return () => {
      mounted.current = false;
      listeningRef.current = false;
      speechToken.current++;
      voiceRequest.current?.abort();
      audio.current?.pause();
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      if (silence.current) clearTimeout(silence.current);
      captureGeneration.current++;
      recordingAction.current = { save: false, submit: false };
      if (recorder.current && recorder.current.state !== "inactive") {
        try { recorder.current.stop(); } catch {}
      }
      micStream.current?.getTracks().forEach(t => t.stop());
      if (levelTimer.current) clearInterval(levelTimer.current);
      if (micContext.current) void micContext.current.close().catch(() => {});
      window.speechSynthesis?.cancel();
      stream.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!started || busy || complete || transcribing || preparingVoice || speaking || playbackBlocked || remaining <= 0) return;
    const timer = setInterval(() => setRemaining(n => Math.max(0, n - 1)), 1000);
    return () => clearInterval(timer);
  }, [started, busy, complete, transcribing, preparingVoice, speaking, playbackBlocked, remaining <= 0]);

  useEffect(() => {
    if (started && remaining === 0 && !busy && !complete && !timeoutHandled.current) {
      timeoutHandled.current = true;
      if (listeningRef.current) stopListening(true, true);
      else submitRef.current(true);
    }
  }, [remaining, started, busy, complete]);

  async function toggleCamera() {
    if (stream.current) {
      stream.current.getTracks().forEach(t => t.stop());
      stream.current = null;
      if (video.current) video.current.srcObject = null;
      setCameraOn(false);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Unavailable");
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (!mounted.current) { media.getTracks().forEach(t => t.stop()); return; }
      stream.current = media;
      if (video.current) video.current.srcObject = media;
      setCameraOn(true);
      setNotice("");
    } catch { setNotice("Camera access was unavailable. Check browser permissions to enable your preview."); }
  }

  async function submit(skip = false) {
    if (busyRef.current || complete || !session?.interview_id) return;
    const text = answerRef.current.trim();
    if (!text && !skip) return;
    busyRef.current = true;
    setBusy(true);
    stopListening();
    stopPlayback();
    const words = text ? text.split(/\s+/).length : 0;
    const fillers = (text.match(/\b(um|uh|basically|you know|i mean)\b/gi) || []).length;
    const seconds = Math.max(1, duration.current || 30);
    try {
      const res = await fetchApi("/interview/answer", {
        method: "POST",
        body: JSON.stringify({
          interview_id: session.interview_id, question_text: question,
          answer_text: text || "[No answer provided]", audio_duration_seconds: seconds,
          audio_metrics: { filler_words_detected: fillers, wpm: Math.round(words * 60 / seconds), word_count: words }
        })
      });
      const next = res.next_question;
      setFeedback(res.evaluation);
      setHistory(h => [...h, { speaker: "Student", text: text || "Question skipped" }, { speaker: "AI Interviewer", text: next }]);
      setQuestion(next);
      setRound(res.current_round || round + 1);
      setTitle(res.round_title || "Interview");
      answerRef.current = "";
      setAnswer("");
      duration.current = 0;
      timeoutHandled.current = false;
      setRemaining(Math.floor((session.duration_minutes || 30) * 60 / 5));
      setNotice("");
      if (res.is_final_round) {
        setComplete(true);
        handsFreeRef.current = false;
        setHandsFree(false);
        speak(next);
      } else speak(next, handsFreeRef.current);
    } catch {
      setNotice("Your answer could not be saved. Please try again.");
    } finally { busyRef.current = false; setBusy(false); }
  }
  submitRef.current = (skip = false) => { void submit(skip); };

  async function finishInterview() {
    if (!session?.interview_id || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    stopListening();
    stopPlayback();
    try {
      const res = await fetchApi("/interview/" + session.interview_id + "/end", { method: "POST" });
      stream.current?.getTracks().forEach(t => t.stop());
      sessionStorage.removeItem("prepverse_active_interview");
      router.push("/arena/report/" + (res.report_id || session.interview_id));
    } catch { setNotice("The report could not be generated. Please try again."); }
    finally { busyRef.current = false; setBusy(false); }
  }

  async function startInterview() {
    setStarted(true);
    setRemaining(Math.floor((session.duration_minutes || 30) * 60 / 5));
    if (handsFreeRef.current && supported) {
      try {
        const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        permissionStream.getTracks().forEach(track => track.stop());
      } catch {
        handsFreeRef.current = false;
        setHandsFree(false);
        setNotice("Microphone permission was denied. Allow it in your browser, then press Speak answer.");
      }
    }
    speak(question, handsFreeRef.current);
  }

  function toggleHandsFree() {
    const next = !handsFree;
    handsFreeRef.current = next;
    setHandsFree(next);
    if (!next) {
      if (listeningRef.current) stopListening(true);
    } else if (started && !speaking && !preparingVoice) startListening();
  }

  if (!loaded) return <main className="min-h-screen bg-slate-950 text-white p-8">Loading interview…</main>;
  if (!session?.interview_id) return <main className="min-h-screen bg-slate-950 text-white p-8">
    <h1 className="text-2xl font-bold">No active interview</h1>
    <button className="mt-4 rounded-xl bg-indigo-600 px-5 py-3" onClick={() => router.push("/arena")}>Go to interview setup</button>
  </main>;

  return <main className="min-h-screen bg-[#0b1220] text-slate-100">

    <header className="border-b border-slate-800 bg-slate-900/70">
      <div className="mx-auto max-w-6xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div><div className="text-xs font-semibold tracking-widest text-indigo-400">PREPVERSE AI · LIVE ROOM</div>
          <h1 className="text-xl font-bold">Face-to-face interview</h1>
          <p className="text-sm text-slate-400">{session.company} · {session.role}</p>
        </div>
        <div className="flex items-center gap-3">
          <select aria-label="Interview duration" value={session.duration_minutes || 30} className="rounded-xl bg-slate-800 p-2 text-sm"
            onChange={async e => {
              const minutes = Number(e.target.value);
              try {
                await fetchApi("/interview/" + session.interview_id + "/duration", {method: "POST", body: JSON.stringify({minutes})});
                setSession({...session, duration_minutes: minutes});
                setRemaining(Math.floor(minutes * 60 / 5));
                setNotice("");
              } catch { setNotice("Duration could not be updated."); }
            }}>
            <option value={15}>15 min</option><option value={30}>30 min</option><option value={60}>60 min</option>
          </select>
          <span className="flex items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 font-mono"><Clock size={16}/>{formatTime(remaining)}</span>
          <button onClick={finishInterview} disabled={busy} className="flex items-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold"><PhoneOff size={16}/> Finish</button>
        </div>
      </div>
    </header>
    <div className="mx-auto max-w-6xl px-5 py-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-xs uppercase tracking-wider text-indigo-400">Round {round} of 5</div><h2 className="font-semibold">{title}</h2></div>
        <div className="flex gap-1.5" aria-label={"Round " + round + " of 5"}>{[1,2,3,4,5].map(n => <span key={n} className={"h-2 w-8 rounded-full " + (n <= round ? "bg-indigo-500" : "bg-slate-700")}/>)}</div>
      </div>
      <section className="grid gap-4 md:grid-cols-2" aria-label="Face-to-face video panels">
        <div className={"relative aspect-[4/3] overflow-hidden rounded-2xl border-2 " + (speaking ? "border-indigo-400" : "border-slate-700")}>
          <div className="h-full w-full flex flex-col items-center justify-center gap-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950" aria-label="AI interviewer audio visualization">
            <div className="flex items-center gap-1.5 h-20" aria-hidden="true">
              {Array.from({length: 25}, (_, i) => <span key={i} className={"w-1.5 rounded-full bg-indigo-400 " + (speaking ? "animate-pulse" : "opacity-50")} style={{height: 12 + Math.abs(Math.sin(i * 1.7)) * 56, animationDelay: (i * 0.06) + "s"}}/>)}
            </div>
            <span className="text-sm text-indigo-200">{speaking ? "Interviewer speaking" : preparingVoice ? "Preparing audio" : "AI audio channel ready"}</span>
          </div>
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10 flex justify-between items-end">
            <div><div className="font-semibold">AI Interviewer</div><div className="text-xs text-slate-300">Voice channel</div></div>
            <span className="rounded-full bg-slate-950/70 px-3 py-1 text-xs flex items-center gap-1.5"><Radio size={13}/>{preparingVoice ? "Preparing voice" : speaking ? "Speaking" : "Ready"}</span>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-slate-700 bg-slate-900">
          <video ref={video} autoPlay muted playsInline className={"h-full w-full object-cover -scale-x-100 " + (cameraOn ? "" : "hidden")}/>
          {!cameraOn && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
            <VideoOff size={38}/><span className="text-sm">Camera preview is off</span>
            <button onClick={toggleCamera} className="rounded-lg bg-slate-700 px-4 py-2 text-sm">Enable camera</button>
          </div>}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10 flex justify-between items-end">
            <div><div className="font-semibold">You</div><div className="text-xs text-slate-300">Local camera preview</div></div>
            {listening && <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs">Listening</span>}
          </div>
        </div>
      </section>
      <div className="flex flex-wrap justify-center gap-2">
        <button onClick={toggleCamera} className="control">{cameraOn ? <Video size={17}/> : <VideoOff size={17}/>} {cameraOn ? "Camera on" : "Camera off"}</button>
        <button onClick={() => listening ? stopListening(true) : startListening()} disabled={!started || !supported || complete || transcribing} className="control">{listening ? <Mic size={17}/> : <MicOff size={17}/>} {transcribing ? "Transcribing…" : listening ? "Stop & transcribe" : "Speak answer"}</button>
        <button onClick={() => { setVoice(!voice); if (voice) stopPlayback(); }} className="control">{voice ? <Volume2 size={17}/> : <VolumeX size={17}/>} Voice {voice ? "on" : "off"}</button>
        <button onClick={toggleHandsFree} disabled={!supported || complete} className={"control " + (handsFree ? "!border-emerald-500 !text-emerald-300" : "")}>Hands-free {handsFree ? "on" : "off"}</button>
      </div>

      <p className="text-center text-xs text-slate-400">AI-generated interviewer voice · {voiceEngine}. Camera stays in your browser. Microphone recordings are transcribed by the local backend. Hands-free submits after a short pause.</p>
      {listening && <div role="status" className="rounded-xl border border-emerald-700 bg-emerald-950/40 p-4 space-y-2">
        <div className="font-semibold text-emerald-300">Recording your answer · Speak now</div>
        <div className="h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-emerald-400 transition-all" style={{width: micLevel + "%"}}/></div>
        <p className="text-xs text-slate-300">Pause for a few seconds to submit automatically, or press Stop & transcribe.</p>
      </div>}
      {notice && <p role="alert" className="rounded-xl bg-amber-950/60 border border-amber-800 p-3 text-sm text-amber-200">{notice}</p>}
      {feedback && <div className="rounded-xl border border-indigo-800 bg-indigo-950/40 p-4 text-sm">
        <strong>Previous answer · {feedback.score}% concept coverage</strong>
        <p className="text-slate-300 mt-1">{feedback.missing?.length ? "Try including " + feedback.missing.join(", ") + " with an example." : "You covered the expected concepts. Well done."}</p>
      </div>}
      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 space-y-4">
        {playbackBlocked && <button onClick={playPreparedVoice} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold flex items-center gap-2"><Play size={17}/> Play interviewer voice</button>}
        <div className="flex justify-between items-center gap-3"><span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Current question</span>
          <button disabled={!started || !voice} onClick={() => speak(question, handsFreeRef.current)} className="text-sm text-indigo-300 flex items-center gap-1"><Volume2 size={16}/> Replay</button>
        </div>
        <p className="text-lg leading-relaxed">{question}</p>
        {!started ? <div className="space-y-2"><button onClick={startInterview} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold flex items-center gap-2"><Play size={17}/> Start spoken interview</button><p className="text-xs text-slate-400">Allow microphone access. The interviewer will listen after each question.</p></div> :
          complete ? <button onClick={finishInterview} disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold">Generate report</button> :
          <><div className="flex flex-wrap items-center gap-3">
            <button onClick={() => listening ? stopListening(true) : startListening()} disabled={!supported || transcribing || busy || speaking || preparingVoice}
              className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold flex items-center gap-2 disabled:opacity-50">
              {listening ? <MicOff size={18}/> : <Mic size={18}/>} {transcribing ? "Transcribing…" : listening ? "Stop & transcribe" : "Speak answer"}
            </button>
            <span className="text-xs text-slate-400">Your spoken answer appears below after recording.</span>
          </div>
          <textarea rows={3} value={answer} onChange={e => { answerRef.current = e.target.value; setAnswer(e.target.value); }} placeholder={supported ? "Your spoken answer will appear here. You can edit it before submitting." : "Type your answer here…"} className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm focus:outline-indigo-500"/>
          <div className="flex flex-wrap gap-4 text-xs text-slate-400" aria-label="Answer metrics">
            <span>{wordCount} words</span><span>{fillerCount} fillers</span><span>{elapsedSpeech > 2 ? Math.round(wordCount * 60 / elapsedSpeech) + " WPM" : "WPM —"}</span>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <button onClick={() => void submit(true)} disabled={busy} className="text-sm text-slate-400">Skip question</button>
            <button onClick={() => void submit()} disabled={busy || listening || transcribing || !answer.trim()} className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold flex items-center gap-2 disabled:opacity-50"><Send size={16}/>{busy ? "Saving…" : "Submit answer"}</button>
          </div></>}
      </section>
      <details className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <summary className="cursor-pointer flex items-center gap-2 font-semibold"><ChevronDown size={16}/> Conversation transcript</summary>
        <div className="space-y-3 pt-4">{history.map((t,i) => <div key={i} className="text-sm"><div className="text-xs font-semibold text-indigo-400">{t.speaker}</div><p className="text-slate-300">{t.text}</p></div>)}</div>
      </details>
    </div>
  </main>;
}

