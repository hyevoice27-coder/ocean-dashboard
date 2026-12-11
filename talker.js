(function () {
  'use strict';
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var mic = document.getElementById('talkerMic');
  var status = document.getElementById('talkerStatus');
  var lang = document.getElementById('talkerLang');
  var replay = document.getElementById('talkerReplay');
  var bubbles = document.getElementById('talkerBubbles');
  var recognition = Recognition ? new Recognition() : null;
  var lastText = '';
  var listening = false;
  var speaking = false;

  function setStatus(message) { status.textContent = message; }
  function stop() {
    if (recognition && listening) recognition.abort();
    listening = false;
    mic.classList.remove('listening');
  }
  function speak(text) {
    if (!window.speechSynthesis) { setStatus('이 기기에서는 음성 재생을 사용할 수 없어.'); return; }
    stop();
    window.speechSynthesis.cancel();
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang.value;
    utterance.rate = 0.9;
    speaking = true;
    mic.disabled = true;
    setStatus('말하는 중이야…');
    utterance.onend = utterance.onerror = function () {
      speaking = false;
      mic.disabled = false;
      setStatus('다시 말해 볼래?');
    };
    window.speechSynthesis.speak(utterance);
  }
  if (!recognition) {
    mic.disabled = true;
    setStatus('이 브라우저는 음성 인식을 지원하지 않아. 다른 브라우저에서 열어 줘.');
  } else {
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = function (event) {
      var result = event.results[event.resultIndex];
      if (!result) return;
      setStatus(result.isFinal ? '잘 들었어!' : '듣고 있어… ' + result[0].transcript);
      if (!result.isFinal) return;
      lastText = result[0].transcript.trim();
      if (!lastText) return;
      var bubble = document.createElement('p');
      bubble.className = 'talker-bubble';
      bubble.textContent = lastText;
      bubbles.appendChild(bubble);
      replay.disabled = false;
    };
    recognition.onerror = function (event) {
      if (event.error === 'aborted') return;
      setStatus(event.error === 'not-allowed' ? '마이크 권한을 허용해 줘.' : '잘 못 들었어. 마이크를 누르고 다시 말해 줘!');
    };
    recognition.onend = function () {
      listening = false;
      mic.classList.remove('listening');
      if (!lastText && !speaking && status.textContent.indexOf('권한') < 0) setStatus('잘 못 들었어. 마이크를 누르고 다시 말해 줘!');
    };
    mic.addEventListener('click', function () {
      if (listening) { stop(); setStatus('다시 말하려면 마이크를 눌러 줘.'); return; }
      if (speaking) return;
      lastText = '';
      recognition.lang = lang.value;
      try {
        recognition.start();
        listening = true;
        mic.classList.add('listening');
        setStatus('듣고 있어… 가까이서 편하게 말해 줘!');
      } catch (error) { setStatus('잠시 후 다시 눌러 줘.'); }
    });
  }
  replay.addEventListener('click', function () { if (lastText) speak(lastText); });
  document.getElementById('talkerClear').addEventListener('click', function () {
    stop();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    bubbles.replaceChildren();
    lastText = '';
    replay.disabled = true;
    mic.disabled = !recognition;
    setStatus('마이크를 눌러 이야기해 봐!');
  });
  document.addEventListener('click', function (event) {
    var tab = event.target.closest('[data-action="tab"]');
    if (tab && tab.getAttribute('data-view') !== 'talker') {
      stop();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      bubbles.replaceChildren();
      lastText = '';
      replay.disabled = true;
      speaking = false;
      mic.disabled = !recognition;
    }
  });
  window.addEventListener('pagehide', function () {
    stop();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  });
})();
