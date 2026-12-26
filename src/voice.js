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
    let prefix = '';
    let committed = '';

    function stop() {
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
      if (listening) {
        stop();
        return;
      }

      const target = getTarget?.();
      if (!target) return;
      prefix = target.value || '';
      committed = '';

      try {
        await requestMicPermission();
      } catch (err) {
        onNeedTabSetup?.(err);
        return;
      }

      try {
        rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = lang || navigator.language || 'en-US';

        rec.onstart = () => {
          listening = true;
          onStateChange?.(true);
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
          if (code === 'aborted') return;
          if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
            stop();
            onNeedTabSetup?.(new Error(code));
            return;
          }
          if (code === 'no-speech') return;
          onError?.(`Voice input stopped (${code || 'error'})`);
          stop();
        };

        rec.onend = () => {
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
        return listening ? stop() : start();
      },
      isListening() {
        return listening;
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
