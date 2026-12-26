/* deskpap Voice Typing — shared Web Speech helper for Popup, Side Panel & Full Desk */
(function (global) {
  'use strict';

  const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;

  function isSupported() {
    return Boolean(SpeechRec);
  }

  function joinSpeech(prefix, spoken) {
    const cleanSpoken = String(spoken || '').trimStart();
    if (!prefix) return cleanSpoken;
    if (!cleanSpoken) return prefix;
    return prefix + (/\s$/.test(prefix) ? '' : ' ') + cleanSpoken;
  }

  async function requestMicPermission() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone API unavailable');
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return true;
  }

  function createSession({ lang = 'en-US', getTarget, onUpdate, onStateChange, onNeedTabSetup, onError }) {
    let rec = null;
    let listening = false;
    let starting = false;
    let cancelled = false;
    let prefix = '';
    let committed = '';

    function stop() {
      cancelled = true;
      starting = false;
      if (rec) {
        const current = rec;
        rec = null;
        try { current.stop(); } catch (e) {}
      }
      if (listening) {
        listening = false;
        onStateChange?.(false);
      }
    }

    async function start() {
      if (!SpeechRec) {
        onError?.('Voice typing is not supported in this Chrome window');
        return;
      }
      if (listening || starting) {
        stop();
        return;
      }

      const target = getTarget?.();
      if (!target) return;
      starting = true;
      cancelled = false;
      prefix = target.value || '';
      committed = '';

      try {
        await requestMicPermission();
      } catch (err) {
        starting = false;
        if (cancelled) return;
        const name = err && err.name ? String(err.name) : '';
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          onError?.('No microphone found on this device');
        } else {
          onNeedTabSetup?.(err);
        }
        return;
      }

      if (cancelled) {
        starting = false;
        return;
      }

      try {
        rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = lang || navigator.language || 'en-US';

        rec.onstart = () => {
          starting = false;
          listening = true;
          onStateChange?.(true);
          getTarget?.()?.focus();
        };

        rec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0] ? event.results[i][0].transcript : '';
            if (event.results[i].isFinal) {
              const piece = transcript.trim();
              if (piece) {
                committed += (committed ? ' ' : '') + piece;
              }
            } else {
              interim += transcript;
            }
          }
          const spoken = committed + (interim.trim() ? (committed ? ' ' : '') + interim.trimStart() : '');
          const combined = joinSpeech(prefix, spoken);
          const el = getTarget?.();
          if (el) {
            el.value = combined;
            onUpdate?.(el, combined);
          }
        };

        rec.onerror = (event) => {
          const code = event && event.error;
          if (code === 'aborted' || code === 'no-speech') return;
          if (code === 'audio-capture') {
            stop();
            onError?.('No working microphone detected');
            return;
          }
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            stop();
            onNeedTabSetup?.(new Error(code));
            return;
          }
          onError?.(`Voice input stopped (${code || 'error'})`);
          stop();
        };

        rec.onend = () => {
          starting = false;
          rec = null;
          if (listening) {
            listening = false;
            onStateChange?.(false);
          }
        };

        rec.start();
      } catch (err) {
        stop();
        onError?.(err.message || 'Could not start voice typing');
      }
    }

    return {
      start,
      stop,
      toggle(nextLang) {
        if (nextLang) lang = nextLang;
        return (listening || starting) ? stop() : start();
      },
      isListening() {
        return listening || starting;
      },
      setLang(nextLang) {
        if (nextLang) lang = nextLang;
      }
    };
  }

  global.DeskpapVoice = {
    isSupported,
    requestMicPermission,
    createSession
  };
})(typeof window !== 'undefined' ? window : self);
