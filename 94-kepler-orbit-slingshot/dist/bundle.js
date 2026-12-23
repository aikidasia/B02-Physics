(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-YoNiK8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-YoNiK8/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio/SoundManager.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    initialized = false;
    unlocked = false;
    muted = false;
    init(initialMuted = false) {
      if (this.initialized) return;
      this.initialized = true;
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/ambient_orbit.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const sfxConfig = {
        thruster_burn: 0.55,
        shutter_snap: 0.72,
        flare_warn: 0.45,
        flare_gust: 0.52,
        transfer_chime: 0.6,
        ui_click: 0.35,
        mission_complete: 0.65,
        mission_fail: 0.55
      };
      Object.keys(sfxConfig).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [`assets/audio/${key}.wav`],
          volume: sfxConfig[key],
          preload: true
        });
      });
    }
    unlockAndStartBgm() {
      if (!this.initialized) this.init(this.muted);
      if (!this.unlocked) {
        this.unlocked = true;
        try {
          if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
            void import_howler.Howler.ctx.resume();
          }
        } catch {
        }
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    }
    play(key) {
      if (!this.initialized || this.muted || !this.unlocked) return;
      const sound = this.sfx[key];
      if (sound) {
        sound.play();
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("starfield_indigo", "assets/backgrounds/starfield_indigo.png");
      this.load.image("planet_cyan", "assets/sprites/planet_cyan.png");
      this.load.image("planet_gold", "assets/sprites/planet_gold.png");
      this.load.image("planet_violet", "assets/sprites/planet_violet.png");
      this.load.image("moon_ice", "assets/sprites/moon_ice.png");
      this.load.image("moon_amber", "assets/sprites/moon_amber.png");
      this.load.image("probe", "assets/sprites/probe.png");
    }
    create() {
      soundManager.init();
      const launchOrbital = () => {
        this.scene.start("OrbitalScene");
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(launchOrbital).catch(launchOrbital);
      } else {
        launchOrbital();
      }
    }
  };

  // src/scenes/OrbitalScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/missions.ts
  var UPGRADE_CATALOG = [
    {
      key: "efficiency",
      name: "Ion-Pulse Nozzles",
      desc: "Reduces propellant burned per \u0394v impulse by 15% per tier for longer orbital maneuvering.",
      baseCost: 120,
      costStep: 110,
      maxLevel: 3
    },
    {
      key: "flareShield",
      name: "Mag-Flare Stabilizers",
      desc: "Cuts solar flare gust deflection by 22% per tier and speeds burn recovery.",
      baseCost: 110,
      costStep: 100,
      maxLevel: 3
    },
    {
      key: "opticsTank",
      name: "Wide-Field Optics & Tank",
      desc: "+15 max propellant and +12% moon photography capture radius per tier.",
      baseCost: 130,
      costStep: 120,
      maxLevel: 3
    }
  ];
  function getUpgradeCost(item, currentLevel) {
    return item.baseCost + currentLevel * item.costStep;
  }
  var MISSIONS = [
    {
      index: 0,
      code: "MISSION 01",
      title: "Elliptical Insertion & Equal Areas",
      planetName: "Aurelia Prime",
      planetKey: "planet_cyan",
      planetRadius: 46,
      mu: 22e5,
      maxFuel: 100,
      // Starts on a high circular orbit (r = 250, vc = sqrt(2200000/250) = 93.81)
      initialPos: { x: 250, y: 0 },
      initialVel: { x: 0, y: -93.8 },
      moons: [
        {
          id: "vesper",
          name: "Vesper",
          spriteKey: "moon_ice",
          orbitRadius: 145,
          initialAngle: 2.35,
          radius: 17,
          captureRadius: 48
        },
        {
          id: "lyra",
          name: "Lyra",
          spriteKey: "moon_amber",
          orbitRadius: 275,
          initialAngle: -1.15,
          radius: 19,
          captureRadius: 50
        }
      ],
      flare: {
        enabled: false,
        interval: 999,
        warningDuration: 3,
        gustDuration: 2,
        acceleration: 0
      },
      briefing: "Burn retrograde to drop periapsis near Vesper, watch equal-area wedges widen at periapsis, then swing out to photograph Lyra.",
      rewardCredits: 160
    },
    {
      index: 1,
      code: "MISSION 02",
      title: "Hohmann Transfer Window",
      planetName: "Helios Minor",
      planetKey: "planet_gold",
      planetRadius: 50,
      mu: 24e5,
      maxFuel: 110,
      // Low parking orbit (r = 132, vc = sqrt(2400000/132) = 134.84)
      initialPos: { x: 132, y: 0 },
      initialVel: { x: 0, y: -134.8 },
      moons: [
        {
          id: "nyx",
          name: "Nyx",
          spriteKey: "moon_ice",
          orbitRadius: 215,
          initialAngle: 1.9,
          radius: 17,
          captureRadius: 46
        },
        {
          id: "caelum",
          name: "Caelum",
          spriteKey: "moon_amber",
          orbitRadius: 315,
          initialAngle: -0.65,
          radius: 20,
          captureRadius: 50
        }
      ],
      flare: {
        enabled: true,
        interval: 15,
        warningDuration: 3,
        gustDuration: 2.6,
        acceleration: 18
      },
      briefing: "Use Kepler's 3rd Law (T \u221D a^3/2) to time prograde Hohmann transfers to Nyx and Caelum while correcting for mild solar flare gusts.",
      rewardCredits: 210
    },
    {
      index: 2,
      code: "MISSION 03",
      title: "Solar Flare Gauntlet",
      planetName: "Obsidian IV",
      planetKey: "planet_cyan",
      planetRadius: 46,
      mu: 25e5,
      maxFuel: 120,
      // Mid circular orbit (r = 200, vc = sqrt(2500000/200) = 111.8)
      initialPos: { x: 200, y: 0 },
      initialVel: { x: 0, y: -111.8 },
      moons: [
        {
          id: "io-prime",
          name: "Io-Prime",
          spriteKey: "moon_amber",
          orbitRadius: 132,
          initialAngle: 3,
          radius: 16,
          captureRadius: 45
        },
        {
          id: "tethys-b",
          name: "Tethys-B",
          spriteKey: "moon_ice",
          orbitRadius: 225,
          initialAngle: -1.6,
          radius: 18,
          captureRadius: 46
        },
        {
          id: "aether",
          name: "Aether",
          spriteKey: "moon_amber",
          orbitRadius: 310,
          initialAngle: 0.85,
          radius: 19,
          captureRadius: 48
        }
      ],
      flare: {
        enabled: true,
        interval: 10.5,
        warningDuration: 2.8,
        gustDuration: 2.8,
        acceleration: 28
      },
      briefing: "Frequent solar flare gusts will push your probe off course. Fire crisp correction burns to photograph all three moons.",
      rewardCredits: 260
    },
    {
      index: 3,
      code: "MISSION 04",
      title: "Multi-Moon Resonance",
      planetName: "Sovereign IX",
      planetKey: "planet_violet",
      planetRadius: 52,
      mu: 28e5,
      maxFuel: 130,
      // Starts on an exciting elliptical transfer orbit (r=150, v=150 -> ap ~ 275)
      initialPos: { x: 150, y: 0 },
      initialVel: { x: 0, y: -152 },
      moons: [
        // 1 : 2 : 4 Keplerian period resonance (a2 = a1 * 2^(2/3), a3 = a1 * 4^(2/3))
        {
          id: "echo-1",
          name: "Echo-I",
          spriteKey: "moon_ice",
          orbitRadius: 130,
          initialAngle: 2.1,
          radius: 16,
          captureRadius: 45
        },
        {
          id: "echo-2",
          name: "Echo-II",
          spriteKey: "moon_amber",
          orbitRadius: 206,
          initialAngle: -0.9,
          radius: 18,
          captureRadius: 47
        },
        {
          id: "echo-3",
          name: "Echo-III",
          spriteKey: "moon_ice",
          orbitRadius: 327,
          initialAngle: 0.45,
          radius: 20,
          captureRadius: 50
        }
      ],
      flare: {
        enabled: true,
        interval: 12,
        warningDuration: 2.8,
        gustDuration: 2.8,
        acceleration: 25
      },
      briefing: "Three moons locked in 1:2:4 Keplerian resonance! Ride elliptical transfers through solar flares to photograph every moon.",
      rewardCredits: 320
    }
  ];

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameEvents = new eventemitter3_default();

  // src/platform.ts
  var SAVE_KEY = "kepler_orbit_save_v1";
  var memStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedMission: 0,
    credits: 0,
    highScore: 0,
    upgrades: {
      efficiency: 0,
      flareShield: 0,
      opticsTank: 0
    },
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const u = r.upgrades && typeof r.upgrades === "object" ? r.upgrades : {};
    const clampLvl = (v) => Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0;
    return {
      schemaVersion: 1,
      unlockedMission: Number.isFinite(r.unlockedMission) ? Math.max(0, Math.min(3, Math.floor(r.unlockedMission))) : 0,
      credits: Number.isFinite(r.credits) ? Math.max(0, Math.floor(r.credits)) : 0,
      highScore: Number.isFinite(r.highScore) ? Math.max(0, Math.floor(r.highScore)) : 0,
      upgrades: {
        efficiency: clampLvl(u.efficiency),
        flareShield: clampLvl(u.flareShield),
        opticsTank: clampLvl(u.opticsTank)
      },
      muted: Boolean(r.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        return sanitizeSave(raw);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) return sanitizeSave(JSON.parse(rawStr));
    } catch {
      const fallback = memStore.get(SAVE_KEY);
      if (fallback) return sanitizeSave(JSON.parse(fallback));
    }
    return structuredClone(DEFAULT_SAVE);
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    const serialized = JSON.stringify(clean);
    memStore.set(SAVE_KEY, serialized);
    try {
      window.localStorage.setItem(SAVE_KEY, serialized);
    } catch {
    }
  }
  function registerAutoSave(getter) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getter()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/physics/orbital.ts
  function gravityAccel(x, y, mu, extX = 0, extY = 0) {
    const r2 = x * x + y * y;
    const r = Math.sqrt(Math.max(r2, 1e-4));
    const invR3 = 1 / (r * r * r);
    return {
      x: -mu * x * invR3 + extX,
      y: -mu * y * invR3 + extY
    };
  }
  function stepRK4(pos, vel, mu, dt, extAccel = { x: 0, y: 0 }) {
    const a1 = gravityAccel(pos.x, pos.y, mu, extAccel.x, extAccel.y);
    const k1x = vel.x;
    const k1y = vel.y;
    const k1vx = a1.x;
    const k1vy = a1.y;
    const x2 = pos.x + 0.5 * dt * k1x;
    const y2 = pos.y + 0.5 * dt * k1y;
    const vx2 = vel.x + 0.5 * dt * k1vx;
    const vy2 = vel.y + 0.5 * dt * k1vy;
    const a2 = gravityAccel(x2, y2, mu, extAccel.x, extAccel.y);
    const k2x = vx2;
    const k2y = vy2;
    const k2vx = a2.x;
    const k2vy = a2.y;
    const x3 = pos.x + 0.5 * dt * k2x;
    const y3 = pos.y + 0.5 * dt * k2y;
    const vx3 = vel.x + 0.5 * dt * k2vx;
    const vy3 = vel.y + 0.5 * dt * k2vy;
    const a3 = gravityAccel(x3, y3, mu, extAccel.x, extAccel.y);
    const k3x = vx3;
    const k3y = vy3;
    const k3vx = a3.x;
    const k3vy = a3.y;
    const x4 = pos.x + dt * k3x;
    const y4 = pos.y + dt * k3y;
    const vx4 = vel.x + dt * k3vx;
    const vy4 = vel.y + dt * k3vy;
    const a4 = gravityAccel(x4, y4, mu, extAccel.x, extAccel.y);
    const k4x = vx4;
    const k4y = vy4;
    const k4vx = a4.x;
    const k4vy = a4.y;
    return {
      pos: {
        x: pos.x + dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x),
        y: pos.y + dt / 6 * (k1y + 2 * k2y + 2 * k3y + k4y)
      },
      vel: {
        x: vel.x + dt / 6 * (k1vx + 2 * k2vx + 2 * k3vx + k4vx),
        y: vel.y + dt / 6 * (k1vy + 2 * k2vy + 2 * k3vy + k4vy)
      }
    };
  }
  function computeOrbitalElements(pos, vel, mu) {
    const r = Math.hypot(pos.x, pos.y);
    const v2 = vel.x * vel.x + vel.y * vel.y;
    const speed = Math.sqrt(v2);
    const energy = 0.5 * v2 - mu / Math.max(r, 1e-3);
    const h = pos.x * vel.y - pos.y * vel.x;
    const ex = vel.y * h / mu - pos.x / Math.max(r, 1e-3);
    const ey = -vel.x * h / mu - pos.y / Math.max(r, 1e-3);
    const e = Math.hypot(ex, ey);
    const isBound = energy < -1e-3 && e < 0.995;
    const a = Math.abs(energy) > 1e-5 ? -mu / (2 * energy) : Infinity;
    const p = h * h / mu;
    const periapsis = p / (1 + e);
    const apoapsis = isBound ? a * (1 + e) : Infinity;
    const period = isBound && a > 0 ? 2 * Math.PI * Math.sqrt(a * a * a / mu) : Infinity;
    const argPeriapsis = Math.atan2(ey, ex);
    return {
      r,
      speed,
      energy,
      angularMomentum: h,
      eccentricity: e,
      eccVec: { x: ex, y: ey },
      semiMajorAxis: a,
      periapsis,
      apoapsis,
      period,
      argPeriapsis,
      isBound,
      sweepRate: Math.abs(h) * 0.5
    };
  }
  function sampleBoundEllipse(el, segments = 128) {
    if (!el.isBound || !Number.isFinite(el.semiMajorAxis) || el.semiMajorAxis <= 0) {
      return [];
    }
    const a = el.semiMajorAxis;
    const e = Math.min(el.eccentricity, 0.985);
    const b = a * Math.sqrt(Math.max(1 - e * e, 1e-5));
    const c = a * e;
    const cosW = Math.cos(el.argPeriapsis);
    const sinW = Math.sin(el.argPeriapsis);
    const cx = -c * cosW;
    const cy = -c * sinW;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
      const E = i / segments * Math.PI * 2;
      const lx = a * Math.cos(E);
      const ly = b * Math.sin(E);
      pts.push({
        x: cx + lx * cosW - ly * sinW,
        y: cy + lx * sinW + ly * cosW
      });
    }
    return pts;
  }
  function predictTrajectoryPoints(pos, vel, mu, planetRadius, maxSteps = 160, stepDt = 0.08) {
    const pts = [{ x: pos.x, y: pos.y }];
    let p = { x: pos.x, y: pos.y };
    let v = { x: vel.x, y: vel.y };
    let impactsPlanet = false;
    for (let i = 0; i < maxSteps; i++) {
      const next = stepRK4(p, v, mu, stepDt);
      p = next.pos;
      v = next.vel;
      pts.push(p);
      const r = Math.hypot(p.x, p.y);
      if (r <= planetRadius + 6) {
        impactsPlanet = true;
        break;
      }
      if (r > 900) break;
    }
    return { points: pts, impactsPlanet };
  }
  function computeMoonState(moon, simTime, mu) {
    const r = moon.orbitRadius;
    const omega = Math.sqrt(mu / (r * r * r));
    const period = 2 * Math.PI / omega;
    const angle = moon.initialAngle - omega * simTime;
    return {
      x: r * Math.cos(angle),
      y: r * Math.sin(angle),
      angle,
      period
    };
  }
  function computeWedgeArea(points) {
    if (points.length < 2) return 0;
    let area = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      area += Math.abs(p0.x * p1.y - p0.y * p1.x) * 0.5;
    }
    return area;
  }

  // src/scenes/OrbitalScene.ts
  var FIXED_DT = 1 / 120;
  var WEDGE_INTERVAL = 1.05;
  var MAX_WEDGES = 7;
  var QUICK_BURN_DV = 20;
  var MAX_DRAG_DV = 78;
  var ESCAPE_RADIUS = 640;
  var OrbitalScene = class extends import_phaser2.default.Scene {
    bgImage;
    gridGfx;
    wedgeGfx;
    orbitGfx;
    fxGfx;
    planetSprite;
    probeSprite;
    moonSprites = [];
    moonLabels = [];
    peLabel;
    apLabel;
    dragInfoLabel;
    shutterOverlay;
    // Simulation state
    mode = "title";
    save = structuredClone(DEFAULT_SAVE);
    missionIndex = 0;
    mission = MISSIONS[0];
    score = 0;
    probePos = { x: 250, y: 0 };
    probeVel = { x: 0, y: -93.8 };
    fuel = 100;
    maxFuel = 100;
    simTime = 0;
    accumulator = 0;
    timeWarp = 1;
    userPaused = false;
    modalPaused = false;
    fuelEmptyTimer = 0;
    missionCompletePending = false;
    missionCompleteTimer = 0;
    moons = [];
    wedges = [];
    currentWedgePoints = [];
    wedgeTimer = 0;
    wedgeColorToggle = 0;
    probeTrail = [];
    // Solar flare state
    flareCycleTimer = 0;
    flarePhase = "idle";
    flareDir = { x: 1, y: 0 };
    flareStreaks = [];
    // Signature bullet-time glowing arc state
    bulletTimeTimer = 0;
    glowArcPoints = [];
    glowArcProgress = 0;
    shutterFlashAlpha = 0;
    // Slingshot aiming & quick-burn preview
    isDragging = false;
    dragStartScreen = { x: 0, y: 0 };
    dragDeltaV = { x: 0, y: 0 };
    hoverQuickBurn = null;
    burnRecoveryCooldown = 0;
    // Particles & floating callouts
    particles = [];
    hudEmitTimer = 0;
    baseZoom = 1;
    gamepadBurnLatched = false;
    gamepadWarpLatched = false;
    // Cleanup handles
    unsubscribeAutoSave = null;
    boundHandlers = [];
    constructor() {
      super({ key: "OrbitalScene" });
    }
    init() {
      this.mode = "title";
      this.accumulator = 0;
      this.timeWarp = 1;
      this.userPaused = false;
      this.modalPaused = false;
      this.isDragging = false;
      this.dragDeltaV = { x: 0, y: 0 };
      this.hoverQuickBurn = null;
      this.missionCompletePending = false;
      this.missionCompleteTimer = 0;
      this.bulletTimeTimer = 0;
      this.glowArcPoints = [];
      this.shutterFlashAlpha = 0;
      this.particles = [];
      this.flareStreaks = [];
      this.moonSprites = [];
      this.moonLabels = [];
      this.boundHandlers = [];
    }
    create() {
      this.bgImage = this.add.image(0, 0, "starfield_indigo").setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.wedgeGfx = this.add.graphics().setDepth(4);
      this.orbitGfx = this.add.graphics().setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(14);
      this.planetSprite = this.add.image(0, 0, "planet_cyan").setOrigin(0.5, 0.5).setDepth(8);
      this.probeSprite = this.add.image(250, 0, "probe").setOrigin(0.5, 0.5).setDepth(12);
      const labelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#7CEBFF",
        stroke: "#070B1E",
        strokeThickness: 4
      };
      this.peLabel = this.add.text(0, 0, "Pe", labelStyle).setOrigin(0.5, 1.3).setDepth(16).setVisible(false);
      this.apLabel = this.add.text(0, 0, "Ap", { ...labelStyle, color: "#FDE68A" }).setOrigin(0.5, 1.3).setDepth(16).setVisible(false);
      this.dragInfoLabel = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#FDE68A",
        backgroundColor: "rgba(7, 11, 30, 0.85)",
        padding: { x: 7, y: 4 }
      }).setOrigin(0.5, 1.5).setDepth(18).setVisible(false);
      this.shutterOverlay = this.add.rectangle(0, 0, 2e3, 2e3, 16777215, 0).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(30);
      void loadSaveData().then((loaded) => {
        this.save = loaded;
        soundManager.setMuted(this.save.muted);
        gameEvents.emit("save:updated", this.save);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      this.loadMission(0, true);
      this.applyResponsiveLayout();
      const onResize = () => this.applyResponsiveLayout();
      this.scale.on("resize", onResize);
      this.boundHandlers.push(() => this.scale.off("resize", onResize));
      this.bindInput();
      this.bindUiEvents();
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        this.boundHandlers.forEach((fn) => fn());
        this.boundHandlers = [];
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
    }
    applyResponsiveLayout() {
      const w = this.scale.width || window.innerWidth || 1280;
      const h = this.scale.height || window.innerHeight || 720;
      const zoomX = w / 860;
      const zoomY = h / 740;
      this.baseZoom = import_phaser2.default.Math.Clamp(Math.min(zoomX, zoomY), 0.45, 1.35);
      const cam = this.cameras.main;
      if (cam) {
        cam.setZoom(this.baseZoom);
        cam.centerOn(0, 0);
      }
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / 2048;
        const scaleY = h / 1024;
        const cover = Math.max(scaleX, scaleY) / Math.max(this.baseZoom, 0.25);
        this.bgImage.setScale(cover * 1.06);
      }
      if (this.shutterOverlay) {
        this.shutterOverlay.setPosition(w * 0.5, h * 0.5);
        this.shutterOverlay.setSize(w / Math.max(this.baseZoom, 0.25) + 200, h / Math.max(this.baseZoom, 0.25) + 200);
      }
    }
    bindInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.mode !== "playing" || this.modalPaused) return;
        soundManager.unlockAndStartBgm();
        this.isDragging = true;
        this.dragStartScreen = { x: pointer.x, y: pointer.y };
        this.dragDeltaV = { x: 0, y: 0 };
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || this.mode !== "playing") return;
        const dx = pointer.x - this.dragStartScreen.x;
        const dy = pointer.y - this.dragStartScreen.y;
        const dist = Math.hypot(dx, dy);
        const maxPixels = 135;
        const scale = Math.min(dist, maxPixels) / maxPixels;
        const dvMag = scale * MAX_DRAG_DV;
        if (dist > 6) {
          this.dragDeltaV = {
            x: dx / dist * dvMag,
            y: dy / dist * dvMag
          };
        } else {
          this.dragDeltaV = { x: 0, y: 0 };
        }
      });
      const finishDrag = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.dragInfoLabel.setVisible(false);
        const mag = Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y);
        if (this.mode === "playing" && mag >= 5) {
          this.executeBurn(this.dragDeltaV);
        }
        this.dragDeltaV = { x: 0, y: 0 };
      };
      this.input.on("pointerup", finishDrag);
      this.input.on("pointerupoutside", finishDrag);
      const onKeyDown = (ev) => {
        if (this.mode !== "playing") return;
        if (ev.code === "Space") {
          ev.preventDefault();
          this.userPaused = !this.userPaused;
          this.timeWarp = this.userPaused ? 0 : Math.max(1, this.timeWarp || 1);
          soundManager.play("ui_click");
        } else if (ev.code === "Digit1") {
          this.setWarp(1);
        } else if (ev.code === "Digit2") {
          this.setWarp(2);
        } else if (ev.code === "Digit3" || ev.code === "Digit4") {
          this.setWarp(4);
        } else if (ev.code === "KeyR") {
          this.loadMission(this.missionIndex, false);
        } else if (ev.code === "KeyW" || ev.code === "ArrowUp") {
          this.executeQuickBurn("prograde");
        } else if (ev.code === "KeyS" || ev.code === "ArrowDown") {
          this.executeQuickBurn("retrograde");
        } else if (ev.code === "KeyD" || ev.code === "ArrowRight") {
          this.executeQuickBurn("radialOut");
        } else if (ev.code === "KeyA" || ev.code === "ArrowLeft") {
          this.executeQuickBurn("radialIn");
        }
      };
      window.addEventListener("keydown", onKeyDown);
      this.boundHandlers.push(() => window.removeEventListener("keydown", onKeyDown));
    }
    bindUiEvents() {
      const onStart = () => {
        this.mode = "playing";
        this.loadMission(this.missionIndex, false);
        this.emitTelemetry();
      };
      const onWarp = (warp) => this.setWarp(warp);
      const onQuickBurn = (dir) => this.executeQuickBurn(dir);
      const onQuickBurnPreview = (dir) => {
        this.hoverQuickBurn = dir;
      };
      const onReset = () => {
        this.mode = "playing";
        this.loadMission(this.missionIndex, false);
      };
      const onNextMission = () => {
        const next = (this.missionIndex + 1) % MISSIONS.length;
        this.mode = "playing";
        this.loadMission(next, false);
      };
      const onReplay = () => {
        this.mode = "playing";
        this.loadMission(this.missionIndex, false);
      };
      const onBuyUpgrade = (key) => {
        const item = UPGRADE_CATALOG.find((u) => u.key === key);
        if (!item) return;
        const lvl = this.save.upgrades[key];
        if (lvl >= item.maxLevel) return;
        const cost = getUpgradeCost(item, lvl);
        if (this.save.credits < cost) return;
        this.save.credits -= cost;
        this.save.upgrades[key] = lvl + 1;
        void persistSaveData(this.save);
        gameEvents.emit("save:updated", this.save);
      };
      const onToggleMute = () => {
        this.save.muted = soundManager.toggleMute();
        void persistSaveData(this.save);
        gameEvents.emit("save:updated", this.save);
      };
      const onPauseToggle = (paused) => {
        this.modalPaused = paused;
      };
      gameEvents.on("ui:start", onStart);
      gameEvents.on("ui:warp", onWarp);
      gameEvents.on("ui:quickBurn", onQuickBurn);
      gameEvents.on("ui:quickBurnPreview", onQuickBurnPreview);
      gameEvents.on("ui:reset", onReset);
      gameEvents.on("ui:nextMission", onNextMission);
      gameEvents.on("ui:replayMission", onReplay);
      gameEvents.on("ui:buyUpgrade", onBuyUpgrade);
      gameEvents.on("ui:toggleMute", onToggleMute);
      gameEvents.on("ui:pauseToggle", onPauseToggle);
      this.boundHandlers.push(() => {
        gameEvents.off("ui:start", onStart);
        gameEvents.off("ui:warp", onWarp);
        gameEvents.off("ui:quickBurn", onQuickBurn);
        gameEvents.off("ui:quickBurnPreview", onQuickBurnPreview);
        gameEvents.off("ui:reset", onReset);
        gameEvents.off("ui:nextMission", onNextMission);
        gameEvents.off("ui:replayMission", onReplay);
        gameEvents.off("ui:buyUpgrade", onBuyUpgrade);
        gameEvents.off("ui:toggleMute", onToggleMute);
        gameEvents.off("ui:pauseToggle", onPauseToggle);
      });
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 1,
          mission: 0,
          fuel: 100,
          moonsCaptured: 0,
          moonsTotal: 2,
          player: { x: 250, y: 0, vx: 0, vy: -93.8 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds / FIXED_DT));
          for (let i = 0; i < steps; i++) {
            this.stepPhysics(FIXED_DT);
          }
          this.renderScene();
          this.syncWindowState();
        },
        pause: () => {
          this.userPaused = true;
          this.timeWarp = 0;
        },
        resume: () => {
          this.userPaused = false;
          this.timeWarp = 1;
        },
        startMission: (index) => {
          this.mode = "playing";
          this.loadMission(import_phaser2.default.Math.Clamp(index, 0, MISSIONS.length - 1), false);
        },
        applyQuickBurn: (dir) => {
          this.executeQuickBurn(dir);
        }
      };
      this.syncWindowState();
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.mode === "debrief" ? "gameover" : this.mode;
      window.game.state.score = this.score;
      window.game.state.lives = this.fuel > 0 ? 1 : 0;
      window.game.state.mission = this.missionIndex;
      window.game.state.fuel = Math.round(this.fuel * 10) / 10;
      window.game.state.moonsCaptured = this.moons.filter((m) => m.photographed).length;
      window.game.state.moonsTotal = this.moons.length;
      window.game.state.player = {
        x: Math.round(this.probePos.x * 10) / 10,
        y: Math.round(this.probePos.y * 10) / 10,
        vx: Math.round(this.probeVel.x * 10) / 10,
        vy: Math.round(this.probeVel.y * 10) / 10
      };
    }
    setWarp(warp) {
      this.timeWarp = warp;
      this.userPaused = warp === 0;
      this.emitTelemetry();
    }
    getEfficiencyMultiplier() {
      return Math.pow(0.85, this.save.upgrades.efficiency);
    }
    getFlareDeflectionMultiplier() {
      return Math.pow(0.78, this.save.upgrades.flareShield);
    }
    getCaptureRadiusMultiplier() {
      return 1 + this.save.upgrades.opticsTank * 0.12;
    }
    getBurnFuelCost(dvMagnitude) {
      return dvMagnitude * 0.42 * this.getEfficiencyMultiplier();
    }
    loadMission(index, attractMode) {
      this.missionIndex = index;
      this.mission = MISSIONS[index];
      this.maxFuel = this.mission.maxFuel + this.save.upgrades.opticsTank * 15;
      this.fuel = this.maxFuel;
      this.simTime = 0;
      this.accumulator = 0;
      this.timeWarp = 1;
      this.userPaused = false;
      this.fuelEmptyTimer = 0;
      this.missionCompletePending = false;
      this.missionCompleteTimer = 0;
      this.bulletTimeTimer = 0;
      this.glowArcPoints = [];
      this.shutterFlashAlpha = 0;
      this.burnRecoveryCooldown = 0;
      if (attractMode) {
        this.probePos = { x: 265, y: 0 };
        this.probeVel = { x: 0, y: -71.5 };
      } else {
        this.probePos = { ...this.mission.initialPos };
        this.probeVel = { ...this.mission.initialVel };
      }
      this.planetSprite.setTexture(this.mission.planetKey);
      const planetScale = this.mission.planetRadius * 2 / 242;
      this.planetSprite.setScale(planetScale);
      this.probeSprite.setScale(44 / 220);
      this.moonSprites.forEach((s) => s.destroy());
      this.moonLabels.forEach((l) => l.destroy());
      this.moonSprites = [];
      this.moonLabels = [];
      this.moons = this.mission.moons.map((def) => {
        const st = computeMoonState(def, 0, this.mission.mu);
        const sprite = this.add.image(st.x, st.y, def.spriteKey).setOrigin(0.5, 0.5).setDepth(10);
        sprite.setScale(def.radius * 2 / 232);
        this.moonSprites.push(sprite);
        const label = this.add.text(st.x, st.y + def.radius + 14, def.name.toUpperCase(), {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "11px",
          color: "#EBF4FF",
          stroke: "#070B1E",
          strokeThickness: 3
        }).setOrigin(0.5, 0.5).setDepth(15);
        this.moonLabels.push(label);
        return {
          ...def,
          x: st.x,
          y: st.y,
          angle: st.angle,
          period: st.period,
          photographed: false,
          lockProgress: 0,
          flashAlpha: 0
        };
      });
      this.wedges = [];
      this.currentWedgePoints = [{ ...this.probePos }];
      this.wedgeTimer = 0;
      this.wedgeColorToggle = 0;
      this.probeTrail = [{ ...this.probePos }];
      this.particles = [];
      this.flareCycleTimer = this.mission.flare.enabled ? this.mission.flare.interval * 0.55 : 999;
      this.flarePhase = "idle";
      this.flareStreaks = [];
      this.drawStaticGrid();
      this.renderScene();
      this.emitTelemetry();
      this.syncWindowState();
    }
    drawStaticGrid() {
      this.gridGfx.clear();
      const rings = [100, 175, 250, 325, 400];
      this.gridGfx.lineStyle(1, 2505848, 0.28);
      for (const r of rings) {
        this.gridGfx.strokeCircle(0, 0, r);
      }
      this.gridGfx.lineStyle(1, 1978468, 0.22);
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = deg * Math.PI / 180;
        this.gridGfx.beginPath();
        this.gridGfx.moveTo(Math.cos(rad) * 60, Math.sin(rad) * 60);
        this.gridGfx.lineTo(Math.cos(rad) * 430, Math.sin(rad) * 430);
        this.gridGfx.strokePath();
      }
    }
    computeQuickBurnVector(dir) {
      const vMag = Math.max(Math.hypot(this.probeVel.x, this.probeVel.y), 1e-3);
      const rMag = Math.max(Math.hypot(this.probePos.x, this.probePos.y), 1e-3);
      const proX = this.probeVel.x / vMag;
      const proY = this.probeVel.y / vMag;
      const radX = this.probePos.x / rMag;
      const radY = this.probePos.y / rMag;
      switch (dir) {
        case "prograde":
          return { x: proX * QUICK_BURN_DV, y: proY * QUICK_BURN_DV };
        case "retrograde":
          return { x: -proX * QUICK_BURN_DV, y: -proY * QUICK_BURN_DV };
        case "radialOut":
          return { x: radX * QUICK_BURN_DV, y: radY * QUICK_BURN_DV };
        case "radialIn":
          return { x: -radX * QUICK_BURN_DV, y: -radY * QUICK_BURN_DV };
      }
    }
    executeQuickBurn(dir) {
      if (this.mode !== "playing" || this.modalPaused) return;
      if (this.burnRecoveryCooldown > 0) return;
      const dv = this.computeQuickBurnVector(dir);
      this.executeBurn(dv);
    }
    executeBurn(dv) {
      const mag = Math.hypot(dv.x, dv.y);
      if (mag < 2) return;
      const cost = this.getBurnFuelCost(mag);
      if (this.fuel <= 0.1) return;
      const ratio = cost > this.fuel ? this.fuel / cost : 1;
      const appliedDv = { x: dv.x * ratio, y: dv.y * ratio };
      this.fuel = Math.max(0, this.fuel - cost * ratio);
      this.probeVel.x += appliedDv.x;
      this.probeVel.y += appliedDv.y;
      this.burnRecoveryCooldown = Math.max(0.06, 0.22 - this.save.upgrades.flareShield * 0.05);
      this.currentWedgePoints = [{ ...this.probePos }];
      this.wedgeTimer = 0;
      const dirX = appliedDv.x / Math.max(mag * ratio, 1e-3);
      const dirY = appliedDv.y / Math.max(mag * ratio, 1e-3);
      for (let i = 0; i < 18; i++) {
        const spread = (Math.random() - 0.5) * 0.7;
        const cos = Math.cos(spread);
        const sin = Math.sin(spread);
        const ex = -(dirX * cos - dirY * sin);
        const ey = -(dirX * sin + dirY * cos);
        const spd = 45 + Math.random() * 95;
        this.particles.push({
          x: this.probePos.x - dirX * 14,
          y: this.probePos.y - dirY * 14,
          vx: this.probeVel.x * 0.25 + ex * spd,
          vy: this.probeVel.y * 0.25 + ey * spd,
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65,
          size: 2.2 + Math.random() * 2.6,
          color: i % 3 === 0 ? 16498468 : 3725813
        });
      }
      soundManager.play("thruster_burn");
      this.emitTelemetry();
    }
    pollHardwareGamepad() {
      if (this.mode !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      const mag = Math.hypot(ax, ay);
      if (mag > 0.25) {
        this.dragDeltaV = { x: ax * MAX_DRAG_DV, y: ay * MAX_DRAG_DV };
        if (pad.buttons[0]?.pressed && !this.gamepadBurnLatched) {
          this.gamepadBurnLatched = true;
          this.executeBurn(this.dragDeltaV);
          this.dragDeltaV = { x: 0, y: 0 };
        }
      } else if (!this.isDragging) {
        this.dragDeltaV = { x: 0, y: 0 };
      }
      if (!pad.buttons[0]?.pressed) this.gamepadBurnLatched = false;
      if (pad.buttons[2]?.pressed && !this.gamepadWarpLatched) {
        this.gamepadWarpLatched = true;
        const nextWarp = this.timeWarp === 1 ? 2 : this.timeWarp === 2 ? 4 : 1;
        this.setWarp(nextWarp);
      } else if (!pad.buttons[2]?.pressed) {
        this.gamepadWarpLatched = false;
      }
    }
    update(_time, deltaMs) {
      const dtReal = Math.min(deltaMs / 1e3, 0.05);
      this.pollHardwareGamepad();
      if (this.burnRecoveryCooldown > 0) {
        this.burnRecoveryCooldown = Math.max(0, this.burnRecoveryCooldown - dtReal);
      }
      if (this.shutterFlashAlpha > 0) {
        this.shutterFlashAlpha = Math.max(0, this.shutterFlashAlpha - dtReal * 2.4);
      }
      if (this.bulletTimeTimer > 0) {
        this.bulletTimeTimer = Math.max(0, this.bulletTimeTimer - dtReal);
        this.glowArcProgress = Math.min(1, this.glowArcProgress + dtReal * 1.45);
      }
      this.planetSprite.rotation += dtReal * 0.07;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dtReal;
        p.y += p.vy * dtReal;
        p.life -= dtReal;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      if (this.missionCompletePending) {
        this.missionCompleteTimer -= dtReal;
        if (this.missionCompleteTimer <= 0) {
          this.missionCompletePending = false;
          this.finalizeMissionComplete();
        }
      }
      let timeScale = 0;
      if (this.mode === "title") {
        timeScale = 1;
      } else if (this.mode === "playing" && !this.userPaused && !this.modalPaused) {
        if (this.bulletTimeTimer > 0) {
          timeScale = 0.25;
        } else if (this.isDragging) {
          timeScale = 0.14;
        } else {
          timeScale = this.timeWarp;
        }
      }
      if (timeScale > 0) {
        this.accumulator += dtReal * timeScale;
        const maxSteps = 24;
        let steps = 0;
        while (this.accumulator >= FIXED_DT && steps < maxSteps) {
          this.stepPhysics(FIXED_DT);
          this.accumulator -= FIXED_DT;
          steps++;
        }
      }
      this.renderScene();
      this.hudEmitTimer += dtReal;
      if (this.hudEmitTimer >= 0.065) {
        this.hudEmitTimer = 0;
        this.emitTelemetry();
        this.syncWindowState();
      }
    }
    stepPhysics(dt) {
      this.simTime += dt;
      let extAccel = { x: 0, y: 0 };
      if (this.mode === "playing" && this.mission.flare.enabled && !this.missionCompletePending) {
        this.flareCycleTimer -= dt;
        if (this.flarePhase === "idle" && this.flareCycleTimer <= this.mission.flare.warningDuration) {
          this.flarePhase = "warning";
          const angle = Math.random() * Math.PI * 2;
          this.flareDir = { x: Math.cos(angle), y: Math.sin(angle) };
          soundManager.play("flare_warn");
        } else if (this.flarePhase === "warning" && this.flareCycleTimer <= 0) {
          this.flarePhase = "active";
          this.flareCycleTimer = this.mission.flare.gustDuration;
          soundManager.play("flare_gust");
          this.spawnFlareStreaks();
        } else if (this.flarePhase === "active") {
          const strength = this.mission.flare.acceleration * this.getFlareDeflectionMultiplier();
          extAccel = { x: this.flareDir.x * strength, y: this.flareDir.y * strength };
          this.updateFlareStreaks(dt);
          if (this.flareCycleTimer <= 0) {
            this.flarePhase = "idle";
            this.flareCycleTimer = this.mission.flare.interval;
            this.flareStreaks = [];
          }
        }
      }
      const next = stepRK4(this.probePos, this.probeVel, this.mission.mu, dt, extAccel);
      this.probePos = next.pos;
      this.probeVel = next.vel;
      this.wedgeTimer += dt;
      const lastPt = this.currentWedgePoints[this.currentWedgePoints.length - 1];
      if (!lastPt || Math.hypot(this.probePos.x - lastPt.x, this.probePos.y - lastPt.y) > 4.5) {
        this.currentWedgePoints.push({ ...this.probePos });
      }
      if (this.wedgeTimer >= WEDGE_INTERVAL) {
        this.currentWedgePoints.push({ ...this.probePos });
        const area = computeWedgeArea(this.currentWedgePoints);
        this.wedges.push({
          points: this.currentWedgePoints,
          area,
          duration: this.wedgeTimer,
          colorIndex: this.wedgeColorToggle % 2
        });
        if (this.wedges.length > MAX_WEDGES) {
          this.wedges.shift();
        }
        this.wedgeColorToggle++;
        this.currentWedgePoints = [{ ...this.probePos }];
        this.wedgeTimer = 0;
      }
      const lastTrail = this.probeTrail[this.probeTrail.length - 1];
      if (!lastTrail || Math.hypot(this.probePos.x - lastTrail.x, this.probePos.y - lastTrail.y) > 5) {
        this.probeTrail.push({ ...this.probePos });
        if (this.probeTrail.length > 75) this.probeTrail.shift();
      }
      const captureMult = this.getCaptureRadiusMultiplier();
      for (let i = 0; i < this.moons.length; i++) {
        const m = this.moons[i];
        const st = computeMoonState(m, this.simTime, this.mission.mu);
        m.x = st.x;
        m.y = st.y;
        m.angle = st.angle;
        m.period = st.period;
        if (m.flashAlpha > 0) {
          m.flashAlpha = Math.max(0, m.flashAlpha - dt * 1.6);
        }
        if (this.mode === "playing" && !m.photographed && !this.missionCompletePending) {
          const dist = Math.hypot(this.probePos.x - m.x, this.probePos.y - m.y);
          const effRadius = m.captureRadius * captureMult;
          if (dist <= effRadius) {
            this.captureMoonPhoto(m);
          }
        }
      }
      if (this.mode === "playing" && !this.missionCompletePending) {
        const r = Math.hypot(this.probePos.x, this.probePos.y);
        if (r <= this.mission.planetRadius + 7) {
          this.triggerMissionFailed("ATMOSPHERIC ENTRY", `Probe impacted ${this.mission.planetName}. Keep periapsis (Pe) above ${this.mission.planetRadius + 12} km.`);
          return;
        }
        if (r >= ESCAPE_RADIUS) {
          this.triggerMissionFailed("ESCAPE TRAJECTORY", "Probe drifted beyond deep-space telemetry range. Burn retrograde to stay bound.");
          return;
        }
        if (this.fuel <= 0.1) {
          this.fuelEmptyTimer += dt;
          if (this.fuelEmptyTimer >= 10) {
            this.triggerMissionFailed("PROPELLANT DEPLETED", "Out of fuel with target moons still unphotographed. Try smaller Hohmann burns!");
          }
        }
      }
    }
    captureMoonPhoto(moon) {
      moon.photographed = true;
      moon.flashAlpha = 1;
      this.shutterFlashAlpha = 0.48;
      this.score += 250;
      this.bulletTimeTimer = 0.85;
      this.glowArcProgress = 0;
      const el = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);
      if (el.isBound) {
        this.glowArcPoints = sampleBoundEllipse(el, 96);
      } else {
        this.glowArcPoints = predictTrajectoryPoints(this.probePos, this.probeVel, this.mission.mu, this.mission.planetRadius, 80, 0.06).points;
      }
      soundManager.play("shutter_snap");
      soundManager.play("transfer_chime");
      try {
        navigator.vibrate?.(18);
      } catch {
      }
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2;
        const spd = 35 + Math.random() * 65;
        this.particles.push({
          x: moon.x,
          y: moon.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.65 + Math.random() * 0.35,
          maxLife: 1,
          size: 2.5 + Math.random() * 2.5,
          color: i % 2 === 0 ? 3462041 : 16639626
        });
      }
      const banner = this.add.text(moon.x, moon.y - moon.radius - 18, `\u2605 ${moon.name.toUpperCase()} CAPTURED!`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#A7F3D0",
        stroke: "#070B1E",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.tweens.add({
        targets: banner,
        y: banner.y - 36,
        alpha: 0,
        duration: 1400,
        ease: "Cubic.easeOut",
        onComplete: () => banner.destroy()
      });
      this.emitTelemetry();
      if (this.moons.every((m) => m.photographed)) {
        this.missionCompletePending = true;
        this.missionCompleteTimer = 1.05;
      }
    }
    finalizeMissionComplete() {
      this.mode = "debrief";
      const fuelPct = this.fuel / Math.max(this.maxFuel, 1) * 100;
      const fuelBonus = Math.round(fuelPct * 4);
      const scoreEarned = 500 + fuelBonus;
      const creditsEarned = this.mission.rewardCredits + Math.round(fuelPct * 0.8);
      this.score += scoreEarned;
      this.save.credits += creditsEarned;
      this.save.highScore = Math.max(this.save.highScore, this.score);
      this.save.unlockedMission = Math.max(this.save.unlockedMission, Math.min(MISSIONS.length - 1, this.missionIndex + 1));
      void persistSaveData(this.save);
      soundManager.play("mission_complete");
      gameEvents.emit("save:updated", this.save);
      gameEvents.emit("mission:complete", {
        missionIndex: this.missionIndex,
        missionTitle: this.mission.title,
        fuelRemainingPct: fuelPct,
        creditsEarned,
        scoreEarned,
        totalScore: this.score,
        save: this.save,
        isFinalMission: this.missionIndex === MISSIONS.length - 1
      });
      this.syncWindowState();
    }
    triggerMissionFailed(title, reason) {
      this.mode = "gameover";
      soundManager.play("mission_fail");
      gameEvents.emit("mission:failed", { title, reason });
      this.syncWindowState();
    }
    spawnFlareStreaks() {
      this.flareStreaks = [];
      const perpX = -this.flareDir.y;
      const perpY = this.flareDir.x;
      for (let i = 0; i < 28; i++) {
        const lateral = (Math.random() - 0.5) * 780;
        const along = -480 - Math.random() * 340;
        this.flareStreaks.push({
          x: this.flareDir.x * along + perpX * lateral,
          y: this.flareDir.y * along + perpY * lateral,
          speed: 420 + Math.random() * 260,
          length: 55 + Math.random() * 70,
          alpha: 0.35 + Math.random() * 0.45
        });
      }
    }
    updateFlareStreaks(dt) {
      const perpX = -this.flareDir.y;
      const perpY = this.flareDir.x;
      for (const s of this.flareStreaks) {
        s.x += this.flareDir.x * s.speed * dt;
        s.y += this.flareDir.y * s.speed * dt;
        const proj = s.x * this.flareDir.x + s.y * this.flareDir.y;
        if (proj > 520) {
          const lateral = (Math.random() - 0.5) * 780;
          s.x = this.flareDir.x * -500 + perpX * lateral;
          s.y = this.flareDir.y * -500 + perpY * lateral;
        }
      }
    }
    renderScene() {
      const el = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);
      this.wedgeGfx.clear();
      const allWedges = this.wedges.map((w, idx) => ({
        points: w.points,
        colorIndex: w.colorIndex,
        alpha: 0.08 + (idx + 1) / Math.max(this.wedges.length, 1) * 0.14
      }));
      if (this.currentWedgePoints.length >= 2) {
        allWedges.push({
          points: [...this.currentWedgePoints, this.probePos],
          colorIndex: this.wedgeColorToggle % 2,
          alpha: 0.24
        });
      }
      for (const w of allWedges) {
        if (w.points.length < 2) continue;
        const color = w.colorIndex === 0 ? 2282478 : 16498468;
        this.wedgeGfx.fillStyle(color, w.alpha);
        this.wedgeGfx.beginPath();
        this.wedgeGfx.moveTo(0, 0);
        for (const pt of w.points) {
          this.wedgeGfx.lineTo(pt.x, pt.y);
        }
        this.wedgeGfx.closePath();
        this.wedgeGfx.fillPath();
        this.wedgeGfx.lineStyle(1, color, w.alpha * 1.6);
        const first = w.points[0];
        this.wedgeGfx.beginPath();
        this.wedgeGfx.moveTo(0, 0);
        this.wedgeGfx.lineTo(first.x, first.y);
        this.wedgeGfx.strokePath();
      }
      this.orbitGfx.clear();
      const haloColor = this.mission.planetKey === "planet_gold" ? 16498468 : this.mission.planetKey === "planet_violet" ? 11032055 : 3725813;
      this.orbitGfx.fillStyle(haloColor, 0.12);
      this.orbitGfx.fillCircle(0, 0, this.mission.planetRadius + 15);
      this.orbitGfx.lineStyle(1.5, haloColor, 0.42);
      this.orbitGfx.strokeCircle(0, 0, this.mission.planetRadius + 7);
      const captureMult = this.getCaptureRadiusMultiplier();
      const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 5e-3);
      for (let i = 0; i < this.moons.length; i++) {
        const m = this.moons[i];
        const ringColor = m.photographed ? 3462041 : 6333946;
        this.orbitGfx.lineStyle(1.2, ringColor, m.photographed ? 0.25 : 0.34);
        this.orbitGfx.strokeCircle(0, 0, m.orbitRadius);
        this.moonSprites[i].setPosition(m.x, m.y);
        this.moonLabels[i].setPosition(m.x, m.y + m.radius + 14);
        this.moonLabels[i].setColor(m.photographed ? "#6EE7B7" : "#EBF4FF");
        const effCap = m.captureRadius * captureMult;
        if (!m.photographed) {
          this.orbitGfx.lineStyle(1.8, 16498468, 0.45 + pulse * 0.35);
          this.orbitGfx.strokeCircle(m.x, m.y, effCap);
          this.orbitGfx.fillStyle(16498468, 0.06 + pulse * 0.04);
          this.orbitGfx.fillCircle(m.x, m.y, effCap);
        } else {
          this.orbitGfx.lineStyle(1.5, 3462041, 0.55);
          this.orbitGfx.strokeCircle(m.x, m.y, m.radius + 8);
        }
        if (m.flashAlpha > 0) {
          this.orbitGfx.lineStyle(3, 16777215, m.flashAlpha);
          this.orbitGfx.strokeCircle(m.x, m.y, effCap * (1.25 - m.flashAlpha * 0.25));
        }
      }
      this.drawTrajectory(el, this.probePos, this.probeVel, 3725813, 2.2, 0.82, false);
      if (this.probeTrail.length > 2) {
        for (let i = 1; i < this.probeTrail.length; i++) {
          const a = i / this.probeTrail.length * 0.65;
          this.orbitGfx.lineStyle(2.5, 8186879, a);
          this.orbitGfx.beginPath();
          this.orbitGfx.moveTo(this.probeTrail[i - 1].x, this.probeTrail[i - 1].y);
          this.orbitGfx.lineTo(this.probeTrail[i].x, this.probeTrail[i].y);
          this.orbitGfx.strokePath();
        }
      }
      if (this.mode === "playing" && el.isBound && el.eccentricity > 0.03) {
        const peX = Math.cos(el.argPeriapsis) * el.periapsis;
        const peY = Math.sin(el.argPeriapsis) * el.periapsis;
        const apX = -Math.cos(el.argPeriapsis) * el.apoapsis;
        const apY = -Math.sin(el.argPeriapsis) * el.apoapsis;
        this.orbitGfx.fillStyle(3725813, 1);
        this.orbitGfx.fillCircle(peX, peY, 4.5);
        this.peLabel.setPosition(peX, peY - 4).setText(`Pe ${Math.round(el.periapsis)}`).setVisible(true);
        if (el.apoapsis < 560) {
          this.orbitGfx.fillStyle(16498468, 1);
          this.orbitGfx.fillCircle(apX, apY, 4.5);
          this.apLabel.setPosition(apX, apY - 4).setText(`Ap ${Math.round(el.apoapsis)}`).setVisible(true);
        } else {
          this.apLabel.setVisible(false);
        }
      } else {
        this.peLabel.setVisible(false);
        this.apLabel.setVisible(false);
      }
      let previewDv = null;
      if (this.isDragging && Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y) >= 5) {
        previewDv = this.dragDeltaV;
      } else if (this.hoverQuickBurn && this.mode === "playing") {
        previewDv = this.computeQuickBurnVector(this.hoverQuickBurn);
      } else if (Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y) >= 5) {
        previewDv = this.dragDeltaV;
      }
      if (previewDv) {
        const dvMag = Math.hypot(previewDv.x, previewDv.y);
        const cost = this.getBurnFuelCost(dvMag);
        const ratio = cost > this.fuel ? this.fuel / Math.max(cost, 1e-3) : 1;
        const postVel = {
          x: this.probeVel.x + previewDv.x * ratio,
          y: this.probeVel.y + previewDv.y * ratio
        };
        const postEl = computeOrbitalElements(this.probePos, postVel, this.mission.mu);
        this.drawTrajectory(postEl, this.probePos, postVel, 16498468, 2.4, 0.92, true);
        const arrowLen = Math.min(110, dvMag * 1.45);
        const ax = this.probePos.x + previewDv.x / dvMag * arrowLen;
        const ay = this.probePos.y + previewDv.y / dvMag * arrowLen;
        this.orbitGfx.lineStyle(3, 16639626, 0.95);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(this.probePos.x, this.probePos.y);
        this.orbitGfx.lineTo(ax, ay);
        this.orbitGfx.strokePath();
        this.orbitGfx.fillStyle(16498468, 1);
        this.orbitGfx.fillCircle(ax, ay, 5);
        const fuelPctCost = cost * ratio / Math.max(this.maxFuel, 1) * 100;
        const predT = postEl.isBound ? `T ${postEl.period.toFixed(1)}s` : "ESCAPE";
        this.dragInfoLabel.setPosition(ax, ay - 10).setText(`\u0394v ${Math.round(dvMag * ratio)} \u2022 -${fuelPctCost.toFixed(0)}% Fuel \u2022 ${predT}`).setVisible(true);
      } else {
        this.dragInfoLabel.setVisible(false);
      }
      this.fxGfx.clear();
      if (this.bulletTimeTimer > 0 && this.glowArcPoints.length > 4) {
        const total = this.glowArcPoints.length;
        const head = Math.floor(this.glowArcProgress * total);
        const tail = Math.max(0, head - 28);
        for (let i = tail + 1; i < Math.min(head, total); i++) {
          const frac = (i - tail) / Math.max(head - tail, 1);
          this.fxGfx.lineStyle(5 * frac + 1.5, 16639626, frac * 0.95);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(this.glowArcPoints[i - 1].x, this.glowArcPoints[i - 1].y);
          this.fxGfx.lineTo(this.glowArcPoints[i].x, this.glowArcPoints[i].y);
          this.fxGfx.strokePath();
        }
      }
      if (this.flarePhase === "warning") {
        const p = 0.5 + 0.5 * Math.sin(this.time.now * 0.015);
        const originX = -this.flareDir.x * 340;
        const originY = -this.flareDir.y * 340;
        const tipX = -this.flareDir.x * 265;
        const tipY = -this.flareDir.y * 265;
        this.fxGfx.lineStyle(4, 16478597, 0.55 + p * 0.45);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(originX, originY);
        this.fxGfx.lineTo(tipX, tipY);
        this.fxGfx.strokePath();
        this.fxGfx.fillStyle(16478597, 0.85);
        this.fxGfx.fillCircle(tipX, tipY, 7);
      } else if (this.flarePhase === "active") {
        for (const s of this.flareStreaks) {
          this.fxGfx.lineStyle(2.4, 16486972, s.alpha);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(s.x, s.y);
          this.fxGfx.lineTo(s.x - this.flareDir.x * s.length, s.y - this.flareDir.y * s.length);
          this.fxGfx.strokePath();
        }
      }
      for (const p of this.particles) {
        const a = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.size * a + 0.6);
      }
      this.probeSprite.setPosition(this.probePos.x, this.probePos.y);
      if (previewDv && Math.hypot(previewDv.x, previewDv.y) > 4) {
        this.probeSprite.rotation = Math.atan2(previewDv.y, previewDv.x);
      } else {
        this.probeSprite.rotation = Math.atan2(this.probeVel.y, this.probeVel.x);
      }
      this.shutterOverlay.setAlpha(this.shutterFlashAlpha);
    }
    drawTrajectory(el, pos, vel, color, lineWidth, alpha, dashed) {
      let pts;
      let impacts = false;
      if (el.isBound && el.periapsis > this.mission.planetRadius + 6 && el.apoapsis < 1200) {
        pts = sampleBoundEllipse(el, 112);
      } else {
        const pred = predictTrajectoryPoints(pos, vel, this.mission.mu, this.mission.planetRadius, 120, 0.08);
        pts = pred.points;
        impacts = pred.impactsPlanet;
      }
      if (pts.length < 2) return;
      const strokeColor = impacts ? 16478597 : color;
      if (!dashed) {
        this.orbitGfx.lineStyle(lineWidth + 3.5, strokeColor, alpha * 0.16);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) this.orbitGfx.lineTo(pts[i].x, pts[i].y);
        this.orbitGfx.strokePath();
        this.orbitGfx.lineStyle(lineWidth, strokeColor, alpha);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) this.orbitGfx.lineTo(pts[i].x, pts[i].y);
        this.orbitGfx.strokePath();
      } else {
        this.orbitGfx.lineStyle(lineWidth, strokeColor, alpha);
        for (let i = 0; i < pts.length - 1; i += 2) {
          this.orbitGfx.beginPath();
          this.orbitGfx.moveTo(pts[i].x, pts[i].y);
          this.orbitGfx.lineTo(pts[i + 1].x, pts[i + 1].y);
          this.orbitGfx.strokePath();
        }
      }
    }
    emitTelemetry() {
      const elements = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);
      const quickBurnFuelCostPct = this.getBurnFuelCost(QUICK_BURN_DV) / Math.max(this.maxFuel, 1) * 100;
      gameEvents.emit("telemetry:update", {
        screen: this.mode,
        missionIndex: this.missionIndex,
        missionCode: this.mission.code,
        missionTitle: this.mission.title,
        score: this.score,
        fuel: this.fuel,
        maxFuel: this.maxFuel,
        timeWarp: this.userPaused ? 0 : this.timeWarp,
        elements,
        moons: this.moons.map((m) => ({
          id: m.id,
          name: m.name,
          photographed: m.photographed
        })),
        flarePhase: this.flarePhase,
        flareCountdown: Math.max(0, this.flareCycleTimer),
        quickBurnFuelCostPct
      });
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    debriefOverlay = document.getElementById("debrief-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    helpOverlay = document.getElementById("help-overlay");
    missionKicker = document.getElementById("hud-mission-kicker");
    missionTitle = document.getElementById("hud-mission-title");
    moonBadges = document.getElementById("hud-moon-badges");
    flareBanner = document.getElementById("flare-banner");
    flareBannerText = document.getElementById("flare-banner-text");
    fuelPct = document.getElementById("hud-fuel-pct");
    fuelBar = document.getElementById("hud-fuel-bar");
    peVal = document.getElementById("hud-pe");
    apVal = document.getElementById("hud-ap");
    periodVal = document.getElementById("hud-period");
    sweepVal = document.getElementById("hud-sweep");
    burnCostLabel = document.getElementById("hud-burn-cost");
    controlHint = document.getElementById("hud-control-hint");
    btnMute = document.getElementById("btn-mute");
    warpButtons = Array.from(document.querySelectorAll(".warp-btn"));
    burnButtons = Array.from(document.querySelectorAll(".burn-btn"));
    debriefKicker = document.getElementById("debrief-kicker");
    debriefTitle = document.getElementById("debrief-title");
    debriefStats = document.getElementById("debrief-stats");
    debriefCredits = document.getElementById("debrief-credits");
    upgradeGrid = document.getElementById("upgrade-grid");
    btnNextMission = document.getElementById("btn-next-mission");
    gameoverTitle = document.getElementById("gameover-title");
    gameoverReason = document.getElementById("gameover-reason");
    lastMoonKey = "";
    currentSave = null;
    started = false;
    constructor() {
      this.updateDeviceCopy();
      this.bindDomEvents();
      this.bindGameEvents();
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      this.controlHint.textContent = isCoarse ? "Drag on chart to plot \u0394v burn \u2022 Tap burn pad for quick impulse" : "Drag on chart to plot \u0394v burn \u2022 1/2/3 Warp \u2022 Space Pause \u2022 R Reset";
    }
    bindDomEvents() {
      const startBtn = document.getElementById("btn-start-game");
      const triggerStart = () => {
        if (this.started) return;
        this.started = true;
        soundManager.unlockAndStartBgm();
        soundManager.play("ui_click");
        this.titleOverlay.classList.remove("visible");
        this.uiLayer.style.display = "flex";
        gameEvents.emit("ui:start");
      };
      startBtn.addEventListener("click", triggerStart);
      this.titleOverlay.addEventListener("pointerdown", (e) => {
        if (e.target === this.titleOverlay) {
          triggerStart();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (!this.started && (e.code === "Enter" || e.code === "Space")) {
          e.preventDefault();
          triggerStart();
        }
      });
      this.warpButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          soundManager.unlockAndStartBgm();
          soundManager.play("ui_click");
          const warp = Number(btn.dataset.warp ?? 1);
          gameEvents.emit("ui:warp", warp);
        });
      });
      this.burnButtons.forEach((btn) => {
        const dir = btn.dataset.burn;
        btn.addEventListener("pointerenter", () => {
          gameEvents.emit("ui:quickBurnPreview", dir);
        });
        btn.addEventListener("pointerleave", () => {
          gameEvents.emit("ui:quickBurnPreview", null);
        });
        btn.addEventListener("click", () => {
          soundManager.unlockAndStartBgm();
          gameEvents.emit("ui:quickBurn", dir);
        });
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("ui_click");
        this.gameoverOverlay.classList.remove("visible");
        this.debriefOverlay.classList.remove("visible");
        gameEvents.emit("ui:reset");
      });
      this.btnMute.addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        gameEvents.emit("ui:toggleMute");
      });
      document.getElementById("btn-help").addEventListener("click", () => {
        soundManager.unlockAndStartBgm();
        soundManager.play("ui_click");
        this.helpOverlay.classList.add("visible");
        gameEvents.emit("ui:pauseToggle", true);
      });
      document.getElementById("btn-close-help").addEventListener("click", () => {
        soundManager.play("ui_click");
        this.helpOverlay.classList.remove("visible");
        gameEvents.emit("ui:pauseToggle", false);
      });
      this.btnNextMission.addEventListener("click", () => {
        soundManager.play("ui_click");
        this.debriefOverlay.classList.remove("visible");
        gameEvents.emit("ui:nextMission");
      });
      document.getElementById("btn-replay-mission").addEventListener("click", () => {
        soundManager.play("ui_click");
        this.debriefOverlay.classList.remove("visible");
        gameEvents.emit("ui:replayMission");
      });
      document.getElementById("btn-retry-mission").addEventListener("click", () => {
        soundManager.play("ui_click");
        this.gameoverOverlay.classList.remove("visible");
        gameEvents.emit("ui:reset");
      });
    }
    bindGameEvents() {
      gameEvents.on("telemetry:update", (snap) => this.renderTelemetry(snap));
      gameEvents.on("save:updated", (save) => {
        this.currentSave = save;
        this.btnMute.textContent = save.muted ? "SFX OFF" : "SFX ON";
        if (this.debriefOverlay.classList.contains("visible")) {
          this.renderUpgrades(save);
        }
      });
      gameEvents.on("mission:complete", (payload) => {
        this.currentSave = payload.save;
        this.debriefKicker.textContent = payload.isFinalMission ? "ALL SECTORS SURVEYED" : `MISSION 0${payload.missionIndex + 1} CLEARED`;
        this.debriefTitle.textContent = payload.missionTitle;
        this.debriefStats.innerHTML = `
        <span>Fuel Left: <strong>${Math.round(payload.fuelRemainingPct)}%</strong></span>
        <span>Mission Score: <strong>+${payload.scoreEarned}</strong></span>
        <span>Credits Earned: <strong>+${payload.creditsEarned}</strong></span>
      `;
        this.btnNextMission.textContent = payload.isFinalMission ? "NEW CAMPAIGN" : "NEXT MISSION";
        this.renderUpgrades(payload.save);
        this.debriefOverlay.classList.add("visible");
      });
      gameEvents.on("mission:failed", (payload) => {
        this.gameoverTitle.textContent = payload.title;
        this.gameoverReason.textContent = payload.reason;
        this.gameoverOverlay.classList.add("visible");
      });
    }
    renderTelemetry(snap) {
      this.missionKicker.textContent = snap.missionCode;
      this.missionTitle.textContent = snap.missionTitle;
      const moonKey = snap.moons.map((m) => `${m.id}:${m.photographed ? 1 : 0}`).join("|");
      if (moonKey !== this.lastMoonKey) {
        this.lastMoonKey = moonKey;
        this.moonBadges.innerHTML = snap.moons.map(
          (m) => `
          <span class="moon-badge ${m.photographed ? "captured" : ""}">
            <span class="dot"></span>
            <span>${m.name} ${m.photographed ? "\u2713" : ""}</span>
          </span>`
        ).join("");
      }
      const pct = Math.max(0, Math.min(100, snap.fuel / Math.max(snap.maxFuel, 1) * 100));
      this.fuelPct.textContent = `${Math.round(pct)}%`;
      this.fuelBar.style.width = `${pct.toFixed(1)}%`;
      this.fuelBar.classList.toggle("low", pct < 22);
      const el = snap.elements;
      this.peVal.textContent = Number.isFinite(el.periapsis) ? `${Math.round(el.periapsis)} km` : "ESC";
      this.apVal.textContent = el.isBound && Number.isFinite(el.apoapsis) ? `${Math.round(el.apoapsis)} km` : "ESC";
      this.periodVal.textContent = el.isBound && Number.isFinite(el.period) ? `${el.period.toFixed(1)} s` : "UNBOUND";
      this.sweepVal.textContent = `${(el.sweepRate / 1e3).toFixed(1)}k`;
      this.burnCostLabel.textContent = `-${snap.quickBurnFuelCostPct.toFixed(0)}%`;
      this.warpButtons.forEach((btn) => {
        const w = Number(btn.dataset.warp ?? 1);
        btn.classList.toggle("active", w === snap.timeWarp);
      });
      if (snap.flarePhase === "warning") {
        this.flareBanner.classList.add("visible");
        this.flareBannerText.textContent = `SOLAR FLARE IN ${snap.flareCountdown.toFixed(1)}s`;
      } else if (snap.flarePhase === "active") {
        this.flareBanner.classList.add("visible");
        this.flareBannerText.textContent = "SOLAR FLARE GUST ACTIVE!";
      } else {
        this.flareBanner.classList.remove("visible");
      }
    }
    renderUpgrades(save) {
      this.debriefCredits.textContent = `${save.credits}`;
      this.upgradeGrid.innerHTML = "";
      for (const item of UPGRADE_CATALOG) {
        const lvl = save.upgrades[item.key];
        const maxed = lvl >= item.maxLevel;
        const cost = getUpgradeCost(item, lvl);
        const canAfford = !maxed && save.credits >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        card.innerHTML = `
        <div>
          <div class="upgrade-name">${item.name}</div>
          <div class="upgrade-lvl">Tier ${lvl} / ${item.maxLevel}</div>
          <div class="upgrade-desc">${item.desc}</div>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = "upgrade-buy-btn";
        btn.disabled = !canAfford;
        btn.textContent = maxed ? "MAX TIER" : `EQUIP (${cost} CR)`;
        btn.addEventListener("click", () => {
          soundManager.play("ui_click");
          gameEvents.emit("ui:buyUpgrade", item.key);
        });
        card.appendChild(btn);
        this.upgradeGrid.appendChild(card);
      }
    }
  };

  // src/main.ts
  new HudController();
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#070B1E",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, OrbitalScene]
  };
  var game = new import_phaser3.default.Game(config);
  window.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
  });
  var main_default = game;
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVlvTmlLOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0Jvb3RTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8vU291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JiaXRhbFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL21pc3Npb25zLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2V2ZW50cy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3BoeXNpY3Mvb3JiaXRhbC50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBPcmJpdGFsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PcmJpdGFsU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5cbi8vIEluaXRpYWxpemUgZGllZ2V0aWMgSFRNTC9DU1MgSFVEIG92ZXJsYXkgY29udHJvbGxlclxubmV3IEh1ZENvbnRyb2xsZXIoKTtcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcwQjFFJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBPcmJpdGFsU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG59KTtcblxuZXhwb3J0IGRlZmF1bHQgZ2FtZTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyZmllbGRfaW5kaWdvJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdGFyZmllbGRfaW5kaWdvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhbmV0X2N5YW4nLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X2N5YW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwbGFuZXRfZ29sZCcsICdhc3NldHMvc3ByaXRlcy9wbGFuZXRfZ29sZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYW5ldF92aW9sZXQnLCAnYXNzZXRzL3Nwcml0ZXMvcGxhbmV0X3Zpb2xldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vb25faWNlJywgJ2Fzc2V0cy9zcHJpdGVzL21vb25faWNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9vbl9hbWJlcicsICdhc3NldHMvc3ByaXRlcy9tb29uX2FtYmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvYmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJvYmUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHNvdW5kTWFuYWdlci5pbml0KCk7XG4gICAgY29uc3QgbGF1bmNoT3JiaXRhbCA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ09yYml0YWxTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LnRoZW4obGF1bmNoT3JiaXRhbCkuY2F0Y2gobGF1bmNoT3JiaXRhbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGxhdW5jaE9yYml0YWwoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG50eXBlIFNmeEtleSA9XG4gIHwgJ3RocnVzdGVyX2J1cm4nXG4gIHwgJ3NodXR0ZXJfc25hcCdcbiAgfCAnZmxhcmVfd2FybidcbiAgfCAnZmxhcmVfZ3VzdCdcbiAgfCAndHJhbnNmZXJfY2hpbWUnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICdtaXNzaW9uX2NvbXBsZXRlJ1xuICB8ICdtaXNzaW9uX2ZhaWwnO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4S2V5LCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5pdChpbml0aWFsTXV0ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmluaXRpYWxpemVkKSByZXR1cm47XG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9hbWJpZW50X29yYml0Lm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBzZnhDb25maWc6IFJlY29yZDxTZnhLZXksIG51bWJlcj4gPSB7XG4gICAgICB0aHJ1c3Rlcl9idXJuOiAwLjU1LFxuICAgICAgc2h1dHRlcl9zbmFwOiAwLjcyLFxuICAgICAgZmxhcmVfd2FybjogMC40NSxcbiAgICAgIGZsYXJlX2d1c3Q6IDAuNTIsXG4gICAgICB0cmFuc2Zlcl9jaGltZTogMC42LFxuICAgICAgdWlfY2xpY2s6IDAuMzUsXG4gICAgICBtaXNzaW9uX2NvbXBsZXRlOiAwLjY1LFxuICAgICAgbWlzc2lvbl9mYWlsOiAwLjU1LFxuICAgIH07XG5cbiAgICAoT2JqZWN0LmtleXMoc2Z4Q29uZmlnKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtgYXNzZXRzL2F1ZGlvLyR7a2V5fS53YXZgXSxcbiAgICAgICAgdm9sdW1lOiBzZnhDb25maWdba2V5XSxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pbml0aWFsaXplZCkgdGhpcy5pbml0KHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBhdXRvcGxheSByZXN1bWUgZXJyb3JzXG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5pdGlhbGl6ZWQgfHwgdGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhba2V5XTtcbiAgICBpZiAoc291bmQpIHtcbiAgICAgIHNvdW5kLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgSG93bGVyLm11dGUobXV0ZWQpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmRNYW5hZ2VyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE1JU1NJT05TLCBVUEdSQURFX0NBVEFMT0csIGdldFVwZ3JhZGVDb3N0IH0gZnJvbSAnLi4vZGF0YS9taXNzaW9ucyc7XG5pbXBvcnQgeyBCdXJuRGlyZWN0aW9uLCBnYW1lRXZlbnRzIH0gZnJvbSAnLi4vZXZlbnRzJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgY29tcHV0ZU1vb25TdGF0ZSxcbiAgY29tcHV0ZU9yYml0YWxFbGVtZW50cyxcbiAgY29tcHV0ZVdlZGdlQXJlYSxcbiAgcHJlZGljdFRyYWplY3RvcnlQb2ludHMsXG4gIHNhbXBsZUJvdW5kRWxsaXBzZSxcbiAgc3RlcFJLNCxcbn0gZnJvbSAnLi4vcGh5c2ljcy9vcmJpdGFsJztcbmltcG9ydCB7XG4gIEVxdWFsQXJlYVdlZGdlLFxuICBNaXNzaW9uRGVmLFxuICBNb29uUnVudGltZSxcbiAgT3JiaXRhbEVsZW1lbnRzLFxuICBTYXZlRGF0YSxcbiAgVXBncmFkZUxldmVscyxcbiAgVmVjMixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsYXJlU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5jb25zdCBGSVhFRF9EVCA9IDEgLyAxMjA7XG5jb25zdCBXRURHRV9JTlRFUlZBTCA9IDEuMDU7IC8vIHNpbSBzZWNvbmRzIHBlciBlcXVhbC1hcmVhIHdlZGdlXG5jb25zdCBNQVhfV0VER0VTID0gNztcbmNvbnN0IFFVSUNLX0JVUk5fRFYgPSAyMDsgLy8gd29ybGQgdW5pdHMgLyBzXG5jb25zdCBNQVhfRFJBR19EViA9IDc4O1xuY29uc3QgRVNDQVBFX1JBRElVUyA9IDY0MDtcblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdlZGdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yYml0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYW5ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9iZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtb29uU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBtb29uTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgcGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFwTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkcmFnSW5mb0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2h1dHRlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBtb2RlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2RlYnJpZWYnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBtaXNzaW9uSW5kZXggPSAwO1xuICBwcml2YXRlIG1pc3Npb246IE1pc3Npb25EZWYgPSBNSVNTSU9OU1swXTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG5cbiAgcHJpdmF0ZSBwcm9iZVBvczogVmVjMiA9IHsgeDogMjUwLCB5OiAwIH07XG4gIHByaXZhdGUgcHJvYmVWZWw6IFZlYzIgPSB7IHg6IDAsIHk6IC05My44IH07XG4gIHByaXZhdGUgZnVlbCA9IDEwMDtcbiAgcHJpdmF0ZSBtYXhGdWVsID0gMTAwO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGFjY3VtdWxhdG9yID0gMDtcbiAgcHJpdmF0ZSB0aW1lV2FycCA9IDE7XG4gIHByaXZhdGUgdXNlclBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1vZGFsUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZnVlbEVtcHR5VGltZXIgPSAwO1xuICBwcml2YXRlIG1pc3Npb25Db21wbGV0ZVBlbmRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtaXNzaW9uQ29tcGxldGVUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBtb29uczogTW9vblJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIHdlZGdlczogRXF1YWxBcmVhV2VkZ2VbXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRXZWRnZVBvaW50czogVmVjMltdID0gW107XG4gIHByaXZhdGUgd2VkZ2VUaW1lciA9IDA7XG4gIHByaXZhdGUgd2VkZ2VDb2xvclRvZ2dsZSA9IDA7XG4gIHByaXZhdGUgcHJvYmVUcmFpbDogVmVjMltdID0gW107XG5cbiAgLy8gU29sYXIgZmxhcmUgc3RhdGVcbiAgcHJpdmF0ZSBmbGFyZUN5Y2xlVGltZXIgPSAwO1xuICBwcml2YXRlIGZsYXJlUGhhc2U6ICdpZGxlJyB8ICd3YXJuaW5nJyB8ICdhY3RpdmUnID0gJ2lkbGUnO1xuICBwcml2YXRlIGZsYXJlRGlyOiBWZWMyID0geyB4OiAxLCB5OiAwIH07XG4gIHByaXZhdGUgZmxhcmVTdHJlYWtzOiBGbGFyZVN0cmVha1tdID0gW107XG5cbiAgLy8gU2lnbmF0dXJlIGJ1bGxldC10aW1lIGdsb3dpbmcgYXJjIHN0YXRlXG4gIHByaXZhdGUgYnVsbGV0VGltZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnbG93QXJjUG9pbnRzOiBWZWMyW10gPSBbXTtcbiAgcHJpdmF0ZSBnbG93QXJjUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNodXR0ZXJGbGFzaEFscGhhID0gMDtcblxuICAvLyBTbGluZ3Nob3QgYWltaW5nICYgcXVpY2stYnVybiBwcmV2aWV3XG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFNjcmVlbjogVmVjMiA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGRyYWdEZWx0YVY6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBob3ZlclF1aWNrQnVybjogQnVybkRpcmVjdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1cm5SZWNvdmVyeUNvb2xkb3duID0gMDtcblxuICAvLyBQYXJ0aWNsZXMgJiBmbG9hdGluZyBjYWxsb3V0c1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGh1ZEVtaXRUaW1lciA9IDA7XG4gIHByaXZhdGUgYmFzZVpvb20gPSAxO1xuICBwcml2YXRlIGdhbWVwYWRCdXJuTGF0Y2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRXYXJwTGF0Y2hlZCA9IGZhbHNlO1xuXG4gIC8vIENsZWFudXAgaGFuZGxlc1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvdW5kSGFuZGxlcnM6IEFycmF5PCgpID0+IHZvaWQ+ID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPcmJpdGFsU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLmFjY3VtdWxhdG9yID0gMDtcbiAgICB0aGlzLnRpbWVXYXJwID0gMTtcbiAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1vZGFsUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnRGVsdGFWID0geyB4OiAwLCB5OiAwIH07XG4gICAgdGhpcy5ob3ZlclF1aWNrQnVybiA9IG51bGw7XG4gICAgdGhpcy5taXNzaW9uQ29tcGxldGVQZW5kaW5nID0gZmFsc2U7XG4gICAgdGhpcy5taXNzaW9uQ29tcGxldGVUaW1lciA9IDA7XG4gICAgdGhpcy5idWxsZXRUaW1lVGltZXIgPSAwO1xuICAgIHRoaXMuZ2xvd0FyY1BvaW50cyA9IFtdO1xuICAgIHRoaXMuc2h1dHRlckZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5mbGFyZVN0cmVha3MgPSBbXTtcbiAgICB0aGlzLm1vb25TcHJpdGVzID0gW107XG4gICAgdGhpcy5tb29uTGFiZWxzID0gW107XG4gICAgdGhpcy5ib3VuZEhhbmRsZXJzID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEJhY2tncm91bmQgc3RhcmZpZWxkIHBpbm5lZCB0byBjYW1lcmEgdmlld3BvcnRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RhcmZpZWxkX2luZGlnbycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDApO1xuXG4gICAgLy8gTGF5ZXJlZCB2ZWN0b3Igc3Rhci1jaGFydCBncmFwaGljc1xuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy53ZWRnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5vcmJpdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gQ2VudHJhbCBwbGFuZXQgJiBwcm9iZSBzcHJpdGVzXG4gICAgdGhpcy5wbGFuZXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGxhbmV0X2N5YW4nKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDgpO1xuICAgIHRoaXMucHJvYmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgyNTAsIDAsICdwcm9iZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gSW4td29ybGQgYXBzaXMgJiBidXJuIHByZXZpZXcgbGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyM3Q0VCRkYnLFxuICAgICAgc3Ryb2tlOiAnIzA3MEIxRScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfTtcbiAgICB0aGlzLnBlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQZScsIGxhYmVsU3R5bGUpLnNldE9yaWdpbigwLjUsIDEuMykuc2V0RGVwdGgoMTYpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYXBMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQXAnLCB7IC4uLmxhYmVsU3R5bGUsIGNvbG9yOiAnI0ZERTY4QScgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxLjMpXG4gICAgICAuc2V0RGVwdGgoMTYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5kcmFnSW5mb0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI0ZERTY4QScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNywgMTEsIDMwLCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxLjUpXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDYW1lcmEgc2h1dHRlciBmbGFzaCBvdmVybGF5XG4gICAgdGhpcy5zaHV0dGVyT3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDIwMDAsIDIwMDAsIDB4ZmZmZmZmLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBMb2FkIHNhdmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZSA9IGxvYWRlZDtcbiAgICAgIHNvdW5kTWFuYWdlci5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzYXZlOnVwZGF0ZWQnLCB0aGlzLnNhdmUpO1xuICAgIH0pO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcblxuICAgIC8vIExvYWQgTWlzc2lvbiAxIGluIGxpdmUgYXR0cmFjdC1tb2RlIGVsbGlwdGljYWwgb3JiaXQgYmVoaW5kIHRpdGxlIG92ZXJsYXlcbiAgICB0aGlzLmxvYWRNaXNzaW9uKDAsIHRydWUpO1xuXG4gICAgLy8gTGF5b3V0ICYgcmVzaXplIGhhbmRsaW5nXG4gICAgdGhpcy5hcHBseVJlc3BvbnNpdmVMYXlvdXQoKTtcbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHRoaXMuYXBwbHlSZXNwb25zaXZlTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuYm91bmRIYW5kbGVycy5wdXNoKCgpID0+IHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSkpO1xuXG4gICAgLy8gQmluZCBwb2ludGVyLCBrZXlib2FyZCwgYW5kIFVJIGV2ZW50c1xuICAgIHRoaXMuYmluZElucHV0KCk7XG4gICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG5cbiAgICAvLyBDbGVhbnVwIG9uIHNodXRkb3duIHNvIHNjZW5lIHJlc3RhcnRzIG5ldmVyIGxlYWtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYm91bmRIYW5kbGVycy5mb3JFYWNoKChmbikgPT4gZm4oKSk7XG4gICAgICB0aGlzLmJvdW5kSGFuZGxlcnMgPSBbXTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5UmVzcG9uc2l2ZUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwO1xuXG4gICAgLy8gRml0IGEgfjgwMHg3NDAgb3JiaXRhbCBjaGFydCBjb21mb3J0YWJseSB3aXRoIEhVRCBicmVhdGhpbmcgcm9vbVxuICAgIGNvbnN0IHpvb21YID0gdyAvIDg2MDtcbiAgICBjb25zdCB6b29tWSA9IGggLyA3NDA7XG4gICAgdGhpcy5iYXNlWm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHpvb21YLCB6b29tWSksIDAuNDUsIDEuMzUpO1xuXG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKGNhbSkge1xuICAgICAgY2FtLnNldFpvb20odGhpcy5iYXNlWm9vbSk7XG4gICAgICBjYW0uY2VudGVyT24oMCwgMCk7XG4gICAgfVxuXG4gICAgLy8gQ292ZXIgZnVsbCB2aWV3cG9ydCB3aXRoIHN0YXJmaWVsZCBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIDIwNDg7XG4gICAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICAgIC8vIFNpbmNlIHNjcm9sbEZhY3RvciBpcyAwLCBQaGFzZXIgYXBwbGllcyBjYW1lcmEgem9vbSB0byBzY3JvbGxGYWN0b3IoMCkgb2JqZWN0cyBhcm91bmQgY2FtZXJhIGNlbnRlcjtcbiAgICAgIC8vIGRpdmlkZSBieSB6b29tIHNvIHRoZSBzdGFyZmllbGQgZmlsbHMgdGhlIHNjcmVlbiBjbGVhbmx5IGF0IGFueSB6b29tIVxuICAgICAgY29uc3QgY292ZXIgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkgLyBNYXRoLm1heCh0aGlzLmJhc2Vab29tLCAwLjI1KTtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShjb3ZlciAqIDEuMDYpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNodXR0ZXJPdmVybGF5KSB7XG4gICAgICB0aGlzLnNodXR0ZXJPdmVybGF5LnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgdGhpcy5zaHV0dGVyT3ZlcmxheS5zZXRTaXplKHcgLyBNYXRoLm1heCh0aGlzLmJhc2Vab29tLCAwLjI1KSArIDIwMCwgaCAvIE1hdGgubWF4KHRoaXMuYmFzZVpvb20sIDAuMjUpICsgMjAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubW9kYWxQYXVzZWQpIHJldHVybjtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0U2NyZWVuID0geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICAgICAgdGhpcy5kcmFnRGVsdGFWID0geyB4OiAwLCB5OiAwIH07XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgdGhpcy5tb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIC8vIERpcmVjdCBwdWxsLWluLXRocnVzdC1kaXJlY3Rpb24gYWltaW5nXG4gICAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0U2NyZWVuLng7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0U2NyZWVuLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbWF4UGl4ZWxzID0gMTM1O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1pbihkaXN0LCBtYXhQaXhlbHMpIC8gbWF4UGl4ZWxzO1xuICAgICAgY29uc3QgZHZNYWcgPSBzY2FsZSAqIE1BWF9EUkFHX0RWO1xuICAgICAgaWYgKGRpc3QgPiA2KSB7XG4gICAgICAgIHRoaXMuZHJhZ0RlbHRhViA9IHtcbiAgICAgICAgICB4OiAoZHggLyBkaXN0KSAqIGR2TWFnLFxuICAgICAgICAgIHk6IChkeSAvIGRpc3QpICogZHZNYWcsXG4gICAgICAgIH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRyYWdEZWx0YVYgPSB7IHg6IDAsIHk6IDAgfTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbmlzaERyYWcgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmRyYWdJbmZvTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KHRoaXMuZHJhZ0RlbHRhVi54LCB0aGlzLmRyYWdEZWx0YVYueSk7XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAncGxheWluZycgJiYgbWFnID49IDUpIHtcbiAgICAgICAgdGhpcy5leGVjdXRlQnVybih0aGlzLmRyYWdEZWx0YVYpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnRGVsdGFWID0geyB4OiAwLCB5OiAwIH07XG4gICAgfTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIGZpbmlzaERyYWcpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCBmaW5pc2hEcmFnKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgY29uc3Qgb25LZXlEb3duID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudXNlclBhdXNlZCA9ICF0aGlzLnVzZXJQYXVzZWQ7XG4gICAgICAgIHRoaXMudGltZVdhcnAgPSB0aGlzLnVzZXJQYXVzZWQgPyAwIDogTWF0aC5tYXgoMSwgdGhpcy50aW1lV2FycCB8fCAxKTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDEnKSB7XG4gICAgICAgIHRoaXMuc2V0V2FycCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MicpIHtcbiAgICAgICAgdGhpcy5zZXRXYXJwKDIpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQzJyB8fCBldi5jb2RlID09PSAnRGlnaXQ0Jykge1xuICAgICAgICB0aGlzLnNldFdhcnAoNCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4LCBmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlXJyB8fCBldi5jb2RlID09PSAnQXJyb3dVcCcpIHtcbiAgICAgICAgdGhpcy5leGVjdXRlUXVpY2tCdXJuKCdwcm9ncmFkZScpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5UycgfHwgZXYuY29kZSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgICAgdGhpcy5leGVjdXRlUXVpY2tCdXJuKCdyZXRyb2dyYWRlJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlEJyB8fCBldi5jb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgdGhpcy5leGVjdXRlUXVpY2tCdXJuKCdyYWRpYWxPdXQnKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUEnIHx8IGV2LmNvZGUgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIHRoaXMuZXhlY3V0ZVF1aWNrQnVybigncmFkaWFsSW4nKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB0aGlzLmJvdW5kSGFuZGxlcnMucHVzaCgoKSA9PiB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uS2V5RG93bikpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVWlFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgb25TdGFydCA9ICgpID0+IHtcbiAgICAgIHRoaXMubW9kZSA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXgsIGZhbHNlKTtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH07XG4gICAgY29uc3Qgb25XYXJwID0gKHdhcnA6IG51bWJlcikgPT4gdGhpcy5zZXRXYXJwKHdhcnApO1xuICAgIGNvbnN0IG9uUXVpY2tCdXJuID0gKGRpcjogQnVybkRpcmVjdGlvbikgPT4gdGhpcy5leGVjdXRlUXVpY2tCdXJuKGRpcik7XG4gICAgY29uc3Qgb25RdWlja0J1cm5QcmV2aWV3ID0gKGRpcjogQnVybkRpcmVjdGlvbiB8IG51bGwpID0+IHtcbiAgICAgIHRoaXMuaG92ZXJRdWlja0J1cm4gPSBkaXI7XG4gICAgfTtcbiAgICBjb25zdCBvblJlc2V0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5tb2RlID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5sb2FkTWlzc2lvbih0aGlzLm1pc3Npb25JbmRleCwgZmFsc2UpO1xuICAgIH07XG4gICAgY29uc3Qgb25OZXh0TWlzc2lvbiA9ICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHQgPSAodGhpcy5taXNzaW9uSW5kZXggKyAxKSAlIE1JU1NJT05TLmxlbmd0aDtcbiAgICAgIHRoaXMubW9kZSA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMubG9hZE1pc3Npb24obmV4dCwgZmFsc2UpO1xuICAgIH07XG4gICAgY29uc3Qgb25SZXBsYXkgPSAoKSA9PiB7XG4gICAgICB0aGlzLm1vZGUgPSAncGxheWluZyc7XG4gICAgICB0aGlzLmxvYWRNaXNzaW9uKHRoaXMubWlzc2lvbkluZGV4LCBmYWxzZSk7XG4gICAgfTtcbiAgICBjb25zdCBvbkJ1eVVwZ3JhZGUgPSAoa2V5OiBrZXlvZiBVcGdyYWRlTGV2ZWxzKSA9PiB7XG4gICAgICBjb25zdCBpdGVtID0gVVBHUkFERV9DQVRBTE9HLmZpbmQoKHUpID0+IHUua2V5ID09PSBrZXkpO1xuICAgICAgaWYgKCFpdGVtKSByZXR1cm47XG4gICAgICBjb25zdCBsdmwgPSB0aGlzLnNhdmUudXBncmFkZXNba2V5XTtcbiAgICAgIGlmIChsdmwgPj0gaXRlbS5tYXhMZXZlbCkgcmV0dXJuO1xuICAgICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGl0ZW0sIGx2bCk7XG4gICAgICBpZiAodGhpcy5zYXZlLmNyZWRpdHMgPCBjb3N0KSByZXR1cm47XG4gICAgICB0aGlzLnNhdmUuY3JlZGl0cyAtPSBjb3N0O1xuICAgICAgdGhpcy5zYXZlLnVwZ3JhZGVzW2tleV0gPSBsdmwgKyAxO1xuICAgICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgnc2F2ZTp1cGRhdGVkJywgdGhpcy5zYXZlKTtcbiAgICB9O1xuICAgIGNvbnN0IG9uVG9nZ2xlTXV0ZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuc2F2ZS5tdXRlZCA9IHNvdW5kTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCdzYXZlOnVwZGF0ZWQnLCB0aGlzLnNhdmUpO1xuICAgIH07XG4gICAgY29uc3Qgb25QYXVzZVRvZ2dsZSA9IChwYXVzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIHRoaXMubW9kYWxQYXVzZWQgPSBwYXVzZWQ7XG4gICAgfTtcblxuICAgIGdhbWVFdmVudHMub24oJ3VpOnN0YXJ0Jywgb25TdGFydCk7XG4gICAgZ2FtZUV2ZW50cy5vbigndWk6d2FycCcsIG9uV2FycCk7XG4gICAgZ2FtZUV2ZW50cy5vbigndWk6cXVpY2tCdXJuJywgb25RdWlja0J1cm4pO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOnF1aWNrQnVyblByZXZpZXcnLCBvblF1aWNrQnVyblByZXZpZXcpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOnJlc2V0Jywgb25SZXNldCk7XG4gICAgZ2FtZUV2ZW50cy5vbigndWk6bmV4dE1pc3Npb24nLCBvbk5leHRNaXNzaW9uKTtcbiAgICBnYW1lRXZlbnRzLm9uKCd1aTpyZXBsYXlNaXNzaW9uJywgb25SZXBsYXkpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOmJ1eVVwZ3JhZGUnLCBvbkJ1eVVwZ3JhZGUpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOnRvZ2dsZU11dGUnLCBvblRvZ2dsZU11dGUpO1xuICAgIGdhbWVFdmVudHMub24oJ3VpOnBhdXNlVG9nZ2xlJywgb25QYXVzZVRvZ2dsZSk7XG5cbiAgICB0aGlzLmJvdW5kSGFuZGxlcnMucHVzaCgoKSA9PiB7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6c3RhcnQnLCBvblN0YXJ0KTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTp3YXJwJywgb25XYXJwKTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTpxdWlja0J1cm4nLCBvblF1aWNrQnVybik7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cXVpY2tCdXJuUHJldmlldycsIG9uUXVpY2tCdXJuUHJldmlldyk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cmVzZXQnLCBvblJlc2V0KTtcbiAgICAgIGdhbWVFdmVudHMub2ZmKCd1aTpuZXh0TWlzc2lvbicsIG9uTmV4dE1pc3Npb24pO1xuICAgICAgZ2FtZUV2ZW50cy5vZmYoJ3VpOnJlcGxheU1pc3Npb24nLCBvblJlcGxheSk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6YnV5VXBncmFkZScsIG9uQnV5VXBncmFkZSk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6dG9nZ2xlTXV0ZScsIG9uVG9nZ2xlTXV0ZSk7XG4gICAgICBnYW1lRXZlbnRzLm9mZigndWk6cGF1c2VUb2dnbGUnLCBvblBhdXNlVG9nZ2xlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgbWlzc2lvbjogMCxcbiAgICAgICAgZnVlbDogMTAwLFxuICAgICAgICBtb29uc0NhcHR1cmVkOiAwLFxuICAgICAgICBtb29uc1RvdGFsOiAyLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMjUwLCB5OiAwLCB2eDogMCwgdnk6IC05My44IH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gRklYRURfRFQpKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwUGh5c2ljcyhGSVhFRF9EVCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJTY2VuZSgpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudXNlclBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudGltZVdhcnAgPSAwO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy50aW1lV2FycCA9IDE7XG4gICAgICB9LFxuICAgICAgc3RhcnRNaXNzaW9uOiAoaW5kZXg6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLm1vZGUgPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZE1pc3Npb24oUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXgsIDAsIE1JU1NJT05TLmxlbmd0aCAtIDEpLCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgYXBwbHlRdWlja0J1cm46IChkaXIpID0+IHtcbiAgICAgICAgdGhpcy5leGVjdXRlUXVpY2tCdXJuKGRpcik7XG4gICAgICB9LFxuICAgIH07XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLm1vZGUgPT09ICdkZWJyaWVmJyA/ICdnYW1lb3ZlcicgOiB0aGlzLm1vZGU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gdGhpcy5mdWVsID4gMCA/IDEgOiAwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1pc3Npb24gPSB0aGlzLm1pc3Npb25JbmRleDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5mdWVsID0gTWF0aC5yb3VuZCh0aGlzLmZ1ZWwgKiAxMCkgLyAxMDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5tb29uc0NhcHR1cmVkID0gdGhpcy5tb29ucy5maWx0ZXIoKG0pID0+IG0ucGhvdG9ncmFwaGVkKS5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9vbnNUb3RhbCA9IHRoaXMubW9vbnMubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wcm9iZVBvcy54ICogMTApIC8gMTAsXG4gICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucHJvYmVQb3MueSAqIDEwKSAvIDEwLFxuICAgICAgdng6IE1hdGgucm91bmQodGhpcy5wcm9iZVZlbC54ICogMTApIC8gMTAsXG4gICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnByb2JlVmVsLnkgKiAxMCkgLyAxMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRXYXJwKHdhcnA6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZVdhcnAgPSB3YXJwO1xuICAgIHRoaXMudXNlclBhdXNlZCA9IHdhcnAgPT09IDA7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIGdldEVmZmljaWVuY3lNdWx0aXBsaWVyKCk6IG51bWJlciB7XG4gICAgLy8gRWFjaCBlZmZpY2llbmN5IHVwZ3JhZGUgY3V0cyBmdWVsIGNvbnN1bXB0aW9uIGJ5IDE1JVxuICAgIHJldHVybiBNYXRoLnBvdygwLjg1LCB0aGlzLnNhdmUudXBncmFkZXMuZWZmaWNpZW5jeSk7XG4gIH1cblxuICBwcml2YXRlIGdldEZsYXJlRGVmbGVjdGlvbk11bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICAvLyBFYWNoIGZsYXJlIHNoaWVsZCB1cGdyYWRlIGN1dHMgZmxhcmUgYWNjZWxlcmF0aW9uIGJ5IDIyJVxuICAgIHJldHVybiBNYXRoLnBvdygwLjc4LCB0aGlzLnNhdmUudXBncmFkZXMuZmxhcmVTaGllbGQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDYXB0dXJlUmFkaXVzTXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIHJldHVybiAxICsgdGhpcy5zYXZlLnVwZ3JhZGVzLm9wdGljc1RhbmsgKiAwLjEyO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCdXJuRnVlbENvc3QoZHZNYWduaXR1ZGU6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIGR2TWFnbml0dWRlICogMC40MiAqIHRoaXMuZ2V0RWZmaWNpZW5jeU11bHRpcGxpZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE1pc3Npb24oaW5kZXg6IG51bWJlciwgYXR0cmFjdE1vZGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IGluZGV4O1xuICAgIHRoaXMubWlzc2lvbiA9IE1JU1NJT05TW2luZGV4XTtcblxuICAgIHRoaXMubWF4RnVlbCA9IHRoaXMubWlzc2lvbi5tYXhGdWVsICsgdGhpcy5zYXZlLnVwZ3JhZGVzLm9wdGljc1RhbmsgKiAxNTtcbiAgICB0aGlzLmZ1ZWwgPSB0aGlzLm1heEZ1ZWw7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmFjY3VtdWxhdG9yID0gMDtcbiAgICB0aGlzLnRpbWVXYXJwID0gMTtcbiAgICB0aGlzLnVzZXJQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZ1ZWxFbXB0eVRpbWVyID0gMDtcbiAgICB0aGlzLm1pc3Npb25Db21wbGV0ZVBlbmRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLm1pc3Npb25Db21wbGV0ZVRpbWVyID0gMDtcbiAgICB0aGlzLmJ1bGxldFRpbWVUaW1lciA9IDA7XG4gICAgdGhpcy5nbG93QXJjUG9pbnRzID0gW107XG4gICAgdGhpcy5zaHV0dGVyRmxhc2hBbHBoYSA9IDA7XG4gICAgdGhpcy5idXJuUmVjb3ZlcnlDb29sZG93biA9IDA7XG5cbiAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIHN0YXJ0IG9uIGEgZHJhbWF0aWMgZWxsaXB0aWNhbCBvcmJpdCBzbyBLZXBsZXIncyAybmQgTGF3IHdlZGdlcyBzaGluZSBpbW1lZGlhdGVseSFcbiAgICBpZiAoYXR0cmFjdE1vZGUpIHtcbiAgICAgIHRoaXMucHJvYmVQb3MgPSB7IHg6IDI2NSwgeTogMCB9O1xuICAgICAgdGhpcy5wcm9iZVZlbCA9IHsgeDogMCwgeTogLTcxLjUgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcm9iZVBvcyA9IHsgLi4udGhpcy5taXNzaW9uLmluaXRpYWxQb3MgfTtcbiAgICAgIHRoaXMucHJvYmVWZWwgPSB7IC4uLnRoaXMubWlzc2lvbi5pbml0aWFsVmVsIH07XG4gICAgfVxuXG4gICAgLy8gUGxhbmV0IHNwcml0ZSAmIHNjYWxlIChiYXNlIHNwcml0ZSBib2R5IGlzIH4yNDRweCBpbnNpZGUgMjU2cHgpXG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0VGV4dHVyZSh0aGlzLm1pc3Npb24ucGxhbmV0S2V5KTtcbiAgICBjb25zdCBwbGFuZXRTY2FsZSA9ICh0aGlzLm1pc3Npb24ucGxhbmV0UmFkaXVzICogMikgLyAyNDI7XG4gICAgdGhpcy5wbGFuZXRTcHJpdGUuc2V0U2NhbGUocGxhbmV0U2NhbGUpO1xuXG4gICAgLy8gUHJvYmUgc3ByaXRlIHNjYWxlICh+NDJweCBsb25nIG9uIHN0YXIgY2hhcnQpXG4gICAgdGhpcy5wcm9iZVNwcml0ZS5zZXRTY2FsZSg0NCAvIDIyMCk7XG5cbiAgICAvLyBSZWJ1aWxkIG1vb24gc3ByaXRlcyAmIGxhYmVsc1xuICAgIHRoaXMubW9vblNwcml0ZXMuZm9yRWFjaCgocykgPT4gcy5kZXN0cm95KCkpO1xuICAgIHRoaXMubW9vbkxhYmVscy5mb3JFYWNoKChsKSA9PiBsLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5tb29uU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubW9vbkxhYmVscyA9IFtdO1xuXG4gICAgdGhpcy5tb29ucyA9IHRoaXMubWlzc2lvbi5tb29ucy5tYXAoKGRlZikgPT4ge1xuICAgICAgY29uc3Qgc3QgPSBjb21wdXRlTW9vblN0YXRlKGRlZiwgMCwgdGhpcy5taXNzaW9uLm11KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHN0LngsIHN0LnksIGRlZi5zcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICAgICAgc3ByaXRlLnNldFNjYWxlKChkZWYucmFkaXVzICogMikgLyAyMzIpO1xuICAgICAgdGhpcy5tb29uU3ByaXRlcy5wdXNoKHNwcml0ZSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3QueCwgc3QueSArIGRlZi5yYWRpdXMgKyAxNCwgZGVmLm5hbWUudG9VcHBlckNhc2UoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNFQkY0RkYnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNzBCMUUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE1KTtcbiAgICAgIHRoaXMubW9vbkxhYmVscy5wdXNoKGxhYmVsKTtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgLi4uZGVmLFxuICAgICAgICB4OiBzdC54LFxuICAgICAgICB5OiBzdC55LFxuICAgICAgICBhbmdsZTogc3QuYW5nbGUsXG4gICAgICAgIHBlcmlvZDogc3QucGVyaW9kLFxuICAgICAgICBwaG90b2dyYXBoZWQ6IGZhbHNlLFxuICAgICAgICBsb2NrUHJvZ3Jlc3M6IDAsXG4gICAgICAgIGZsYXNoQWxwaGE6IDAsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgLy8gUmVzZXQgd2VkZ2VzICYgdHJhaWxcbiAgICB0aGlzLndlZGdlcyA9IFtdO1xuICAgIHRoaXMuY3VycmVudFdlZGdlUG9pbnRzID0gW3sgLi4udGhpcy5wcm9iZVBvcyB9XTtcbiAgICB0aGlzLndlZGdlVGltZXIgPSAwO1xuICAgIHRoaXMud2VkZ2VDb2xvclRvZ2dsZSA9IDA7XG4gICAgdGhpcy5wcm9iZVRyYWlsID0gW3sgLi4udGhpcy5wcm9iZVBvcyB9XTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuXG4gICAgLy8gUmVzZXQgc29sYXIgZmxhcmUgY3ljbGVcbiAgICB0aGlzLmZsYXJlQ3ljbGVUaW1lciA9IHRoaXMubWlzc2lvbi5mbGFyZS5lbmFibGVkID8gdGhpcy5taXNzaW9uLmZsYXJlLmludGVydmFsICogMC41NSA6IDk5OTtcbiAgICB0aGlzLmZsYXJlUGhhc2UgPSAnaWRsZSc7XG4gICAgdGhpcy5mbGFyZVN0cmVha3MgPSBbXTtcblxuICAgIHRoaXMuZHJhd1N0YXRpY0dyaWQoKTtcbiAgICB0aGlzLnJlbmRlclNjZW5lKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY0dyaWQoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkR2Z4LmNsZWFyKCk7XG4gICAgLy8gQ29uY2VudHJpYyBhc3Ryb2R5bmFtaWMgcmFuZ2UgcmluZ3NcbiAgICBjb25zdCByaW5ncyA9IFsxMDAsIDE3NSwgMjUwLCAzMjUsIDQwMF07XG4gICAgdGhpcy5ncmlkR2Z4LmxpbmVTdHlsZSgxLCAweDI2M2M3OCwgMC4yOCk7XG4gICAgZm9yIChjb25zdCByIG9mIHJpbmdzKSB7XG4gICAgICB0aGlzLmdyaWRHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHIpO1xuICAgIH1cbiAgICAvLyBTdWJ0bGUgMzAtZGVncmVlIHJhZGlhbCBzdGFyLWNoYXJ0IHNwb2tlc1xuICAgIHRoaXMuZ3JpZEdmeC5saW5lU3R5bGUoMSwgMHgxZTMwNjQsIDAuMjIpO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDMwKSB7XG4gICAgICBjb25zdCByYWQgPSAoZGVnICogTWF0aC5QSSkgLyAxODA7XG4gICAgICB0aGlzLmdyaWRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmdyaWRHZngubW92ZVRvKE1hdGguY29zKHJhZCkgKiA2MCwgTWF0aC5zaW4ocmFkKSAqIDYwKTtcbiAgICAgIHRoaXMuZ3JpZEdmeC5saW5lVG8oTWF0aC5jb3MocmFkKSAqIDQzMCwgTWF0aC5zaW4ocmFkKSAqIDQzMCk7XG4gICAgICB0aGlzLmdyaWRHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVF1aWNrQnVyblZlY3RvcihkaXI6IEJ1cm5EaXJlY3Rpb24pOiBWZWMyIHtcbiAgICBjb25zdCB2TWFnID0gTWF0aC5tYXgoTWF0aC5oeXBvdCh0aGlzLnByb2JlVmVsLngsIHRoaXMucHJvYmVWZWwueSksIDFlLTMpO1xuICAgIGNvbnN0IHJNYWcgPSBNYXRoLm1heChNYXRoLmh5cG90KHRoaXMucHJvYmVQb3MueCwgdGhpcy5wcm9iZVBvcy55KSwgMWUtMyk7XG4gICAgY29uc3QgcHJvWCA9IHRoaXMucHJvYmVWZWwueCAvIHZNYWc7XG4gICAgY29uc3QgcHJvWSA9IHRoaXMucHJvYmVWZWwueSAvIHZNYWc7XG4gICAgY29uc3QgcmFkWCA9IHRoaXMucHJvYmVQb3MueCAvIHJNYWc7XG4gICAgY29uc3QgcmFkWSA9IHRoaXMucHJvYmVQb3MueSAvIHJNYWc7XG5cbiAgICBzd2l0Y2ggKGRpcikge1xuICAgICAgY2FzZSAncHJvZ3JhZGUnOlxuICAgICAgICByZXR1cm4geyB4OiBwcm9YICogUVVJQ0tfQlVSTl9EViwgeTogcHJvWSAqIFFVSUNLX0JVUk5fRFYgfTtcbiAgICAgIGNhc2UgJ3JldHJvZ3JhZGUnOlxuICAgICAgICByZXR1cm4geyB4OiAtcHJvWCAqIFFVSUNLX0JVUk5fRFYsIHk6IC1wcm9ZICogUVVJQ0tfQlVSTl9EViB9O1xuICAgICAgY2FzZSAncmFkaWFsT3V0JzpcbiAgICAgICAgcmV0dXJuIHsgeDogcmFkWCAqIFFVSUNLX0JVUk5fRFYsIHk6IHJhZFkgKiBRVUlDS19CVVJOX0RWIH07XG4gICAgICBjYXNlICdyYWRpYWxJbic6XG4gICAgICAgIHJldHVybiB7IHg6IC1yYWRYICogUVVJQ0tfQlVSTl9EViwgeTogLXJhZFkgKiBRVUlDS19CVVJOX0RWIH07XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleGVjdXRlUXVpY2tCdXJuKGRpcjogQnVybkRpcmVjdGlvbik6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLm1vZGFsUGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYnVyblJlY292ZXJ5Q29vbGRvd24gPiAwKSByZXR1cm47XG4gICAgY29uc3QgZHYgPSB0aGlzLmNvbXB1dGVRdWlja0J1cm5WZWN0b3IoZGlyKTtcbiAgICB0aGlzLmV4ZWN1dGVCdXJuKGR2KTtcbiAgfVxuXG4gIHByaXZhdGUgZXhlY3V0ZUJ1cm4oZHY6IFZlYzIpOiB2b2lkIHtcbiAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KGR2LngsIGR2LnkpO1xuICAgIGlmIChtYWcgPCAyKSByZXR1cm47XG5cbiAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRCdXJuRnVlbENvc3QobWFnKTtcbiAgICBpZiAodGhpcy5mdWVsIDw9IDAuMSkgcmV0dXJuO1xuXG4gICAgY29uc3QgcmF0aW8gPSBjb3N0ID4gdGhpcy5mdWVsID8gdGhpcy5mdWVsIC8gY29zdCA6IDE7XG4gICAgY29uc3QgYXBwbGllZER2ID0geyB4OiBkdi54ICogcmF0aW8sIHk6IGR2LnkgKiByYXRpbyB9O1xuICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbCAtIGNvc3QgKiByYXRpbyk7XG5cbiAgICB0aGlzLnByb2JlVmVsLnggKz0gYXBwbGllZER2Lng7XG4gICAgdGhpcy5wcm9iZVZlbC55ICs9IGFwcGxpZWREdi55O1xuXG4gICAgLy8gRmFzdGVyIGJ1cm4gcmVjb3Zlcnkgd2l0aCBmbGFyZVNoaWVsZCB1cGdyYWRlXG4gICAgdGhpcy5idXJuUmVjb3ZlcnlDb29sZG93biA9IE1hdGgubWF4KDAuMDYsIDAuMjIgLSB0aGlzLnNhdmUudXBncmFkZXMuZmxhcmVTaGllbGQgKiAwLjA1KTtcblxuICAgIC8vIENsZWFyIG9sZCB3ZWRnZXMgc2xpZ2h0bHkgc28gbmV3IG9yYml0YWwgc3dlZXAgcmF0ZSBzdGFuZHMgb3V0IGNsZWFubHlcbiAgICB0aGlzLmN1cnJlbnRXZWRnZVBvaW50cyA9IFt7IC4uLnRoaXMucHJvYmVQb3MgfV07XG4gICAgdGhpcy53ZWRnZVRpbWVyID0gMDtcblxuICAgIC8vIFNwYXduIGx1bWlub3VzIHRocnVzdGVyIGV4aGF1c3QgYnVyc3Qgb3Bwb3NpdGUgdGhydXN0IHZlY3RvclxuICAgIGNvbnN0IGRpclggPSBhcHBsaWVkRHYueCAvIE1hdGgubWF4KG1hZyAqIHJhdGlvLCAxZS0zKTtcbiAgICBjb25zdCBkaXJZID0gYXBwbGllZER2LnkgLyBNYXRoLm1heChtYWcgKiByYXRpbywgMWUtMyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjc7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhzcHJlYWQpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oc3ByZWFkKTtcbiAgICAgIGNvbnN0IGV4ID0gLShkaXJYICogY29zIC0gZGlyWSAqIHNpbik7XG4gICAgICBjb25zdCBleSA9IC0oZGlyWCAqIHNpbiArIGRpclkgKiBjb3MpO1xuICAgICAgY29uc3Qgc3BkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5wcm9iZVBvcy54IC0gZGlyWCAqIDE0LFxuICAgICAgICB5OiB0aGlzLnByb2JlUG9zLnkgLSBkaXJZICogMTQsXG4gICAgICAgIHZ4OiB0aGlzLnByb2JlVmVsLnggKiAwLjI1ICsgZXggKiBzcGQsXG4gICAgICAgIHZ5OiB0aGlzLnByb2JlVmVsLnkgKiAwLjI1ICsgZXkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICBtYXhMaWZlOiAwLjY1LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi42LFxuICAgICAgICBjb2xvcjogaSAlIDMgPT09IDAgPyAweGZiYmYyNCA6IDB4MzhkOWY1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ3RocnVzdGVyX2J1cm4nKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAncGxheWluZycgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgY29uc3QgbWFnID0gTWF0aC5oeXBvdChheCwgYXkpO1xuICAgIGlmIChtYWcgPiAwLjI1KSB7XG4gICAgICB0aGlzLmRyYWdEZWx0YVYgPSB7IHg6IGF4ICogTUFYX0RSQUdfRFYsIHk6IGF5ICogTUFYX0RSQUdfRFYgfTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCAmJiAhdGhpcy5nYW1lcGFkQnVybkxhdGNoZWQpIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQnVybkxhdGNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmV4ZWN1dGVCdXJuKHRoaXMuZHJhZ0RlbHRhVik7XG4gICAgICAgIHRoaXMuZHJhZ0RlbHRhViA9IHsgeDogMCwgeTogMCB9O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgdGhpcy5kcmFnRGVsdGFWID0geyB4OiAwLCB5OiAwIH07XG4gICAgfVxuICAgIGlmICghcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHRoaXMuZ2FtZXBhZEJ1cm5MYXRjaGVkID0gZmFsc2U7XG5cbiAgICBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQgJiYgIXRoaXMuZ2FtZXBhZFdhcnBMYXRjaGVkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRXYXJwTGF0Y2hlZCA9IHRydWU7XG4gICAgICBjb25zdCBuZXh0V2FycCA9IHRoaXMudGltZVdhcnAgPT09IDEgPyAyIDogdGhpcy50aW1lV2FycCA9PT0gMiA/IDQgOiAxO1xuICAgICAgdGhpcy5zZXRXYXJwKG5leHRXYXJwKTtcbiAgICB9IGVsc2UgaWYgKCFwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy5nYW1lcGFkV2FycExhdGNoZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0UmVhbCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjA1KTtcblxuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuXG4gICAgLy8gQ29vbGRvd25zICYgVkZYIHRpbWVyc1xuICAgIGlmICh0aGlzLmJ1cm5SZWNvdmVyeUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5idXJuUmVjb3ZlcnlDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuYnVyblJlY292ZXJ5Q29vbGRvd24gLSBkdFJlYWwpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zaHV0dGVyRmxhc2hBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuc2h1dHRlckZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnNodXR0ZXJGbGFzaEFscGhhIC0gZHRSZWFsICogMi40KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYnVsbGV0VGltZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5idWxsZXRUaW1lVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJ1bGxldFRpbWVUaW1lciAtIGR0UmVhbCk7XG4gICAgICB0aGlzLmdsb3dBcmNQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuZ2xvd0FyY1Byb2dyZXNzICsgZHRSZWFsICogMS40NSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHBsYW5ldCByb3RhdGlvblxuICAgIHRoaXMucGxhbmV0U3ByaXRlLnJvdGF0aW9uICs9IGR0UmVhbCAqIDAuMDc7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0UmVhbDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHRSZWFsO1xuICAgICAgcC5saWZlIC09IGR0UmVhbDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFBlbmRpbmcgbWlzc2lvbiBjb21wbGV0ZSBjZWxlYnJhdGlvbiBkZWxheVxuICAgIGlmICh0aGlzLm1pc3Npb25Db21wbGV0ZVBlbmRpbmcpIHtcbiAgICAgIHRoaXMubWlzc2lvbkNvbXBsZXRlVGltZXIgLT0gZHRSZWFsO1xuICAgICAgaWYgKHRoaXMubWlzc2lvbkNvbXBsZXRlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLm1pc3Npb25Db21wbGV0ZVBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5maW5hbGl6ZU1pc3Npb25Db21wbGV0ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvbXB1dGUgZWZmZWN0aXZlIHNpbXVsYXRpb24gdGltZSBzY2FsZVxuICAgIGxldCB0aW1lU2NhbGUgPSAwO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRpbWVTY2FsZSA9IDEuMDtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnVzZXJQYXVzZWQgJiYgIXRoaXMubW9kYWxQYXVzZWQpIHtcbiAgICAgIGlmICh0aGlzLmJ1bGxldFRpbWVUaW1lciA+IDApIHtcbiAgICAgICAgdGltZVNjYWxlID0gMC4yNTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5pc0RyYWdnaW5nKSB7XG4gICAgICAgIHRpbWVTY2FsZSA9IDAuMTQ7IC8vIFRhY3RpY2FsIHNsb3ctbW90aW9uIHdoaWxlIGFpbWluZyBzbGluZ3Nob3QgYnVyblxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGltZVNjYWxlID0gdGhpcy50aW1lV2FycDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGltZVNjYWxlID4gMCkge1xuICAgICAgdGhpcy5hY2N1bXVsYXRvciArPSBkdFJlYWwgKiB0aW1lU2NhbGU7XG4gICAgICBjb25zdCBtYXhTdGVwcyA9IDI0O1xuICAgICAgbGV0IHN0ZXBzID0gMDtcbiAgICAgIHdoaWxlICh0aGlzLmFjY3VtdWxhdG9yID49IEZJWEVEX0RUICYmIHN0ZXBzIDwgbWF4U3RlcHMpIHtcbiAgICAgICAgdGhpcy5zdGVwUGh5c2ljcyhGSVhFRF9EVCk7XG4gICAgICAgIHRoaXMuYWNjdW11bGF0b3IgLT0gRklYRURfRFQ7XG4gICAgICAgIHN0ZXBzKys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJTY2VuZSgpO1xuXG4gICAgLy8gVGhyb3R0bGVkIEhVRCB0ZWxlbWV0cnkgdXBkYXRlICh+MTUgSHopXG4gICAgdGhpcy5odWRFbWl0VGltZXIgKz0gZHRSZWFsO1xuICAgIGlmICh0aGlzLmh1ZEVtaXRUaW1lciA+PSAwLjA2NSkge1xuICAgICAgdGhpcy5odWRFbWl0VGltZXIgPSAwO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFBoeXNpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIDEuIFVwZGF0ZSBTb2xhciBGbGFyZSBjeWNsZSAocGxheWluZyBtb2RlIG9ubHkpXG4gICAgbGV0IGV4dEFjY2VsOiBWZWMyID0geyB4OiAwLCB5OiAwIH07XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubWlzc2lvbi5mbGFyZS5lbmFibGVkICYmICF0aGlzLm1pc3Npb25Db21wbGV0ZVBlbmRpbmcpIHtcbiAgICAgIHRoaXMuZmxhcmVDeWNsZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2lkbGUnICYmIHRoaXMuZmxhcmVDeWNsZVRpbWVyIDw9IHRoaXMubWlzc2lvbi5mbGFyZS53YXJuaW5nRHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5mbGFyZVBoYXNlID0gJ3dhcm5pbmcnO1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgdGhpcy5mbGFyZURpciA9IHsgeDogTWF0aC5jb3MoYW5nbGUpLCB5OiBNYXRoLnNpbihhbmdsZSkgfTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ2ZsYXJlX3dhcm4nKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5mbGFyZVBoYXNlID09PSAnd2FybmluZycgJiYgdGhpcy5mbGFyZUN5Y2xlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmZsYXJlUGhhc2UgPSAnYWN0aXZlJztcbiAgICAgICAgdGhpcy5mbGFyZUN5Y2xlVGltZXIgPSB0aGlzLm1pc3Npb24uZmxhcmUuZ3VzdER1cmF0aW9uO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgnZmxhcmVfZ3VzdCcpO1xuICAgICAgICB0aGlzLnNwYXduRmxhcmVTdHJlYWtzKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgY29uc3Qgc3RyZW5ndGggPSB0aGlzLm1pc3Npb24uZmxhcmUuYWNjZWxlcmF0aW9uICogdGhpcy5nZXRGbGFyZURlZmxlY3Rpb25NdWx0aXBsaWVyKCk7XG4gICAgICAgIGV4dEFjY2VsID0geyB4OiB0aGlzLmZsYXJlRGlyLnggKiBzdHJlbmd0aCwgeTogdGhpcy5mbGFyZURpci55ICogc3RyZW5ndGggfTtcbiAgICAgICAgdGhpcy51cGRhdGVGbGFyZVN0cmVha3MoZHQpO1xuICAgICAgICBpZiAodGhpcy5mbGFyZUN5Y2xlVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmxhcmVQaGFzZSA9ICdpZGxlJztcbiAgICAgICAgICB0aGlzLmZsYXJlQ3ljbGVUaW1lciA9IHRoaXMubWlzc2lvbi5mbGFyZS5pbnRlcnZhbDtcbiAgICAgICAgICB0aGlzLmZsYXJlU3RyZWFrcyA9IFtdO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU3RlcCBwcm9iZSB2aWEgUks0IGludmVyc2Utc3F1YXJlIGdyYXZpdHlcbiAgICBjb25zdCBuZXh0ID0gc3RlcFJLNCh0aGlzLnByb2JlUG9zLCB0aGlzLnByb2JlVmVsLCB0aGlzLm1pc3Npb24ubXUsIGR0LCBleHRBY2NlbCk7XG4gICAgdGhpcy5wcm9iZVBvcyA9IG5leHQucG9zO1xuICAgIHRoaXMucHJvYmVWZWwgPSBuZXh0LnZlbDtcblxuICAgIC8vIDMuIFJlY29yZCBlcXVhbC1hcmVhIHdlZGdlIHN3ZWVwIChLZXBsZXIncyAybmQgTGF3KVxuICAgIHRoaXMud2VkZ2VUaW1lciArPSBkdDtcbiAgICBjb25zdCBsYXN0UHQgPSB0aGlzLmN1cnJlbnRXZWRnZVBvaW50c1t0aGlzLmN1cnJlbnRXZWRnZVBvaW50cy5sZW5ndGggLSAxXTtcbiAgICBpZiAoIWxhc3RQdCB8fCBNYXRoLmh5cG90KHRoaXMucHJvYmVQb3MueCAtIGxhc3RQdC54LCB0aGlzLnByb2JlUG9zLnkgLSBsYXN0UHQueSkgPiA0LjUpIHtcbiAgICAgIHRoaXMuY3VycmVudFdlZGdlUG9pbnRzLnB1c2goeyAuLi50aGlzLnByb2JlUG9zIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy53ZWRnZVRpbWVyID49IFdFREdFX0lOVEVSVkFMKSB7XG4gICAgICB0aGlzLmN1cnJlbnRXZWRnZVBvaW50cy5wdXNoKHsgLi4udGhpcy5wcm9iZVBvcyB9KTtcbiAgICAgIGNvbnN0IGFyZWEgPSBjb21wdXRlV2VkZ2VBcmVhKHRoaXMuY3VycmVudFdlZGdlUG9pbnRzKTtcbiAgICAgIHRoaXMud2VkZ2VzLnB1c2goe1xuICAgICAgICBwb2ludHM6IHRoaXMuY3VycmVudFdlZGdlUG9pbnRzLFxuICAgICAgICBhcmVhLFxuICAgICAgICBkdXJhdGlvbjogdGhpcy53ZWRnZVRpbWVyLFxuICAgICAgICBjb2xvckluZGV4OiB0aGlzLndlZGdlQ29sb3JUb2dnbGUgJSAyLFxuICAgICAgfSk7XG4gICAgICBpZiAodGhpcy53ZWRnZXMubGVuZ3RoID4gTUFYX1dFREdFUykge1xuICAgICAgICB0aGlzLndlZGdlcy5zaGlmdCgpO1xuICAgICAgfVxuICAgICAgdGhpcy53ZWRnZUNvbG9yVG9nZ2xlKys7XG4gICAgICB0aGlzLmN1cnJlbnRXZWRnZVBvaW50cyA9IFt7IC4uLnRoaXMucHJvYmVQb3MgfV07XG4gICAgICB0aGlzLndlZGdlVGltZXIgPSAwO1xuICAgIH1cblxuICAgIC8vIDQuIFJlY29yZCBzaG9ydCBsdW1pbm91cyB3YWtlIHRyYWlsXG4gICAgY29uc3QgbGFzdFRyYWlsID0gdGhpcy5wcm9iZVRyYWlsW3RoaXMucHJvYmVUcmFpbC5sZW5ndGggLSAxXTtcbiAgICBpZiAoIWxhc3RUcmFpbCB8fCBNYXRoLmh5cG90KHRoaXMucHJvYmVQb3MueCAtIGxhc3RUcmFpbC54LCB0aGlzLnByb2JlUG9zLnkgLSBsYXN0VHJhaWwueSkgPiA1KSB7XG4gICAgICB0aGlzLnByb2JlVHJhaWwucHVzaCh7IC4uLnRoaXMucHJvYmVQb3MgfSk7XG4gICAgICBpZiAodGhpcy5wcm9iZVRyYWlsLmxlbmd0aCA+IDc1KSB0aGlzLnByb2JlVHJhaWwuc2hpZnQoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgbW9vbnMgYWxvbmcgZXhhY3QgS2VwbGVyaWFuIDNyZC1MYXcgb3JiaXRzXG4gICAgY29uc3QgY2FwdHVyZU11bHQgPSB0aGlzLmdldENhcHR1cmVSYWRpdXNNdWx0aXBsaWVyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm1vb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb29uc1tpXTtcbiAgICAgIGNvbnN0IHN0ID0gY29tcHV0ZU1vb25TdGF0ZShtLCB0aGlzLnNpbVRpbWUsIHRoaXMubWlzc2lvbi5tdSk7XG4gICAgICBtLnggPSBzdC54O1xuICAgICAgbS55ID0gc3QueTtcbiAgICAgIG0uYW5nbGUgPSBzdC5hbmdsZTtcbiAgICAgIG0ucGVyaW9kID0gc3QucGVyaW9kO1xuICAgICAgaWYgKG0uZmxhc2hBbHBoYSA+IDApIHtcbiAgICAgICAgbS5mbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgbS5mbGFzaEFscGhhIC0gZHQgKiAxLjYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBwaG90b2dyYXBoeSBjYXB0dXJlIGR1cmluZyBnYW1lcGxheVxuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gJ3BsYXlpbmcnICYmICFtLnBob3RvZ3JhcGhlZCAmJiAhdGhpcy5taXNzaW9uQ29tcGxldGVQZW5kaW5nKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHRoaXMucHJvYmVQb3MueCAtIG0ueCwgdGhpcy5wcm9iZVBvcy55IC0gbS55KTtcbiAgICAgICAgY29uc3QgZWZmUmFkaXVzID0gbS5jYXB0dXJlUmFkaXVzICogY2FwdHVyZU11bHQ7XG4gICAgICAgIGlmIChkaXN0IDw9IGVmZlJhZGl1cykge1xuICAgICAgICAgIHRoaXMuY2FwdHVyZU1vb25QaG90byhtKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIENoZWNrIHBsYW5ldCBjb2xsaXNpb24sIGRlZXAtc3BhY2UgZXNjYXBlLCBvciBmdWVsIGRlcGxldGlvbiBsb3NzXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm1pc3Npb25Db21wbGV0ZVBlbmRpbmcpIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLmh5cG90KHRoaXMucHJvYmVQb3MueCwgdGhpcy5wcm9iZVBvcy55KTtcbiAgICAgIGlmIChyIDw9IHRoaXMubWlzc2lvbi5wbGFuZXRSYWRpdXMgKyA3KSB7XG4gICAgICAgIHRoaXMudHJpZ2dlck1pc3Npb25GYWlsZWQoJ0FUTU9TUEhFUklDIEVOVFJZJywgYFByb2JlIGltcGFjdGVkICR7dGhpcy5taXNzaW9uLnBsYW5ldE5hbWV9LiBLZWVwIHBlcmlhcHNpcyAoUGUpIGFib3ZlICR7dGhpcy5taXNzaW9uLnBsYW5ldFJhZGl1cyArIDEyfSBrbS5gKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHIgPj0gRVNDQVBFX1JBRElVUykge1xuICAgICAgICB0aGlzLnRyaWdnZXJNaXNzaW9uRmFpbGVkKCdFU0NBUEUgVFJBSkVDVE9SWScsICdQcm9iZSBkcmlmdGVkIGJleW9uZCBkZWVwLXNwYWNlIHRlbGVtZXRyeSByYW5nZS4gQnVybiByZXRyb2dyYWRlIHRvIHN0YXkgYm91bmQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmZ1ZWwgPD0gMC4xKSB7XG4gICAgICAgIHRoaXMuZnVlbEVtcHR5VGltZXIgKz0gZHQ7XG4gICAgICAgIC8vIEdpdmUgMTAgc2ltIHNlY29uZHMgb2YgY29hc3RpbmcgYWZ0ZXIgZnVlbCBydW5zIG91dCBpbiBjYXNlIHRoZSBwcm9iZSBpcyBhbHJlYWR5IGxpbmVkIHVwIHRvIHBhc3MgdGhlIGZpbmFsIG1vb24hXG4gICAgICAgIGlmICh0aGlzLmZ1ZWxFbXB0eVRpbWVyID49IDEwLjApIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJNaXNzaW9uRmFpbGVkKCdQUk9QRUxMQU5UIERFUExFVEVEJywgJ091dCBvZiBmdWVsIHdpdGggdGFyZ2V0IG1vb25zIHN0aWxsIHVucGhvdG9ncmFwaGVkLiBUcnkgc21hbGxlciBIb2htYW5uIGJ1cm5zIScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjYXB0dXJlTW9vblBob3RvKG1vb246IE1vb25SdW50aW1lKTogdm9pZCB7XG4gICAgbW9vbi5waG90b2dyYXBoZWQgPSB0cnVlO1xuICAgIG1vb24uZmxhc2hBbHBoYSA9IDEuMDtcbiAgICB0aGlzLnNodXR0ZXJGbGFzaEFscGhhID0gMC40ODtcbiAgICB0aGlzLnNjb3JlICs9IDI1MDtcblxuICAgIC8vIFNpZ25hdHVyZSBNb21lbnQ6IEJ1bGxldC10aW1lICsgZ2xvd2luZyB0cmFqZWN0b3J5IGFyYyFcbiAgICB0aGlzLmJ1bGxldFRpbWVUaW1lciA9IDAuODU7XG4gICAgdGhpcy5nbG93QXJjUHJvZ3Jlc3MgPSAwO1xuICAgIGNvbnN0IGVsID0gY29tcHV0ZU9yYml0YWxFbGVtZW50cyh0aGlzLnByb2JlUG9zLCB0aGlzLnByb2JlVmVsLCB0aGlzLm1pc3Npb24ubXUpO1xuICAgIGlmIChlbC5pc0JvdW5kKSB7XG4gICAgICB0aGlzLmdsb3dBcmNQb2ludHMgPSBzYW1wbGVCb3VuZEVsbGlwc2UoZWwsIDk2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nbG93QXJjUG9pbnRzID0gcHJlZGljdFRyYWplY3RvcnlQb2ludHModGhpcy5wcm9iZVBvcywgdGhpcy5wcm9iZVZlbCwgdGhpcy5taXNzaW9uLm11LCB0aGlzLm1pc3Npb24ucGxhbmV0UmFkaXVzLCA4MCwgMC4wNikucG9pbnRzO1xuICAgIH1cblxuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdzaHV0dGVyX3NuYXAnKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgndHJhbnNmZXJfY2hpbWUnKTtcbiAgICB0cnkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgdW5zdXBwb3J0ZWQgaGFwdGljc1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IHN0YXIgYnVyc3QgcGFydGljbGVzIGFyb3VuZCBtb29uXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgLyAyNCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IG1vb24ueCxcbiAgICAgICAgeTogbW9vbi55LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCxcbiAgICAgICAgbGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAxLjAsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IDB4MzRkMzk5IDogMHhmZGU2OGEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBpbi13b3JsZCBwaG90byBiYW5uZXJcbiAgICBjb25zdCBiYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobW9vbi54LCBtb29uLnkgLSBtb29uLnJhZGl1cyAtIDE4LCBgXHUyNjA1ICR7bW9vbi5uYW1lLnRvVXBwZXJDYXNlKCl9IENBUFRVUkVEIWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjQTdGM0QwJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MEIxRScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBiYW5uZXIsXG4gICAgICB5OiBiYW5uZXIueSAtIDM2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTQwMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJhbm5lci5kZXN0cm95KCksXG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcblxuICAgIC8vIENoZWNrIGlmIGFsbCBtb29ucyBhcmUgbm93IHBob3RvZ3JhcGhlZFxuICAgIGlmICh0aGlzLm1vb25zLmV2ZXJ5KChtKSA9PiBtLnBob3RvZ3JhcGhlZCkpIHtcbiAgICAgIHRoaXMubWlzc2lvbkNvbXBsZXRlUGVuZGluZyA9IHRydWU7XG4gICAgICB0aGlzLm1pc3Npb25Db21wbGV0ZVRpbWVyID0gMS4wNTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmFsaXplTWlzc2lvbkNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9ICdkZWJyaWVmJztcbiAgICBjb25zdCBmdWVsUGN0ID0gKHRoaXMuZnVlbCAvIE1hdGgubWF4KHRoaXMubWF4RnVlbCwgMSkpICogMTAwO1xuICAgIGNvbnN0IGZ1ZWxCb251cyA9IE1hdGgucm91bmQoZnVlbFBjdCAqIDQpO1xuICAgIGNvbnN0IHNjb3JlRWFybmVkID0gNTAwICsgZnVlbEJvbnVzO1xuICAgIGNvbnN0IGNyZWRpdHNFYXJuZWQgPSB0aGlzLm1pc3Npb24ucmV3YXJkQ3JlZGl0cyArIE1hdGgucm91bmQoZnVlbFBjdCAqIDAuOCk7XG5cbiAgICB0aGlzLnNjb3JlICs9IHNjb3JlRWFybmVkO1xuICAgIHRoaXMuc2F2ZS5jcmVkaXRzICs9IGNyZWRpdHNFYXJuZWQ7XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZS51bmxvY2tlZE1pc3Npb24gPSBNYXRoLm1heCh0aGlzLnNhdmUudW5sb2NrZWRNaXNzaW9uLCBNYXRoLm1pbihNSVNTSU9OUy5sZW5ndGggLSAxLCB0aGlzLm1pc3Npb25JbmRleCArIDEpKTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuXG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ21pc3Npb25fY29tcGxldGUnKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3NhdmU6dXBkYXRlZCcsIHRoaXMuc2F2ZSk7XG4gICAgZ2FtZUV2ZW50cy5lbWl0KCdtaXNzaW9uOmNvbXBsZXRlJywge1xuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIG1pc3Npb25UaXRsZTogdGhpcy5taXNzaW9uLnRpdGxlLFxuICAgICAgZnVlbFJlbWFpbmluZ1BjdDogZnVlbFBjdCxcbiAgICAgIGNyZWRpdHNFYXJuZWQsXG4gICAgICBzY29yZUVhcm5lZCxcbiAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzYXZlOiB0aGlzLnNhdmUsXG4gICAgICBpc0ZpbmFsTWlzc2lvbjogdGhpcy5taXNzaW9uSW5kZXggPT09IE1JU1NJT05TLmxlbmd0aCAtIDEsXG4gICAgfSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1pc3Npb25GYWlsZWQodGl0bGU6IHN0cmluZywgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSAnZ2FtZW92ZXInO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdtaXNzaW9uX2ZhaWwnKTtcbiAgICBnYW1lRXZlbnRzLmVtaXQoJ21pc3Npb246ZmFpbGVkJywgeyB0aXRsZSwgcmVhc29uIH0pO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxhcmVTdHJlYWtzKCk6IHZvaWQge1xuICAgIHRoaXMuZmxhcmVTdHJlYWtzID0gW107XG4gICAgY29uc3QgcGVycFggPSAtdGhpcy5mbGFyZURpci55O1xuICAgIGNvbnN0IHBlcnBZID0gdGhpcy5mbGFyZURpci54O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgbGF0ZXJhbCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDc4MDtcbiAgICAgIGNvbnN0IGFsb25nID0gLTQ4MCAtIE1hdGgucmFuZG9tKCkgKiAzNDA7XG4gICAgICB0aGlzLmZsYXJlU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgeDogdGhpcy5mbGFyZURpci54ICogYWxvbmcgKyBwZXJwWCAqIGxhdGVyYWwsXG4gICAgICAgIHk6IHRoaXMuZmxhcmVEaXIueSAqIGFsb25nICsgcGVycFkgKiBsYXRlcmFsLFxuICAgICAgICBzcGVlZDogNDIwICsgTWF0aC5yYW5kb20oKSAqIDI2MCxcbiAgICAgICAgbGVuZ3RoOiA1NSArIE1hdGgucmFuZG9tKCkgKiA3MCxcbiAgICAgICAgYWxwaGE6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmxhcmVTdHJlYWtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwZXJwWCA9IC10aGlzLmZsYXJlRGlyLnk7XG4gICAgY29uc3QgcGVycFkgPSB0aGlzLmZsYXJlRGlyLng7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuZmxhcmVTdHJlYWtzKSB7XG4gICAgICBzLnggKz0gdGhpcy5mbGFyZURpci54ICogcy5zcGVlZCAqIGR0O1xuICAgICAgcy55ICs9IHRoaXMuZmxhcmVEaXIueSAqIHMuc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHByb2ogPSBzLnggKiB0aGlzLmZsYXJlRGlyLnggKyBzLnkgKiB0aGlzLmZsYXJlRGlyLnk7XG4gICAgICBpZiAocHJvaiA+IDUyMCkge1xuICAgICAgICBjb25zdCBsYXRlcmFsID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzgwO1xuICAgICAgICBzLnggPSB0aGlzLmZsYXJlRGlyLnggKiAtNTAwICsgcGVycFggKiBsYXRlcmFsO1xuICAgICAgICBzLnkgPSB0aGlzLmZsYXJlRGlyLnkgKiAtNTAwICsgcGVycFkgKiBsYXRlcmFsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSBjb21wdXRlT3JiaXRhbEVsZW1lbnRzKHRoaXMucHJvYmVQb3MsIHRoaXMucHJvYmVWZWwsIHRoaXMubWlzc2lvbi5tdSk7XG5cbiAgICAvLyAxLiBSZW5kZXIgS2VwbGVyJ3MgMm5kIExhdyBTaGFkZWQgRXF1YWwtQXJlYSBXZWRnZXNcbiAgICB0aGlzLndlZGdlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgYWxsV2VkZ2VzOiBBcnJheTx7IHBvaW50czogVmVjMltdOyBjb2xvckluZGV4OiBudW1iZXI7IGFscGhhOiBudW1iZXIgfT4gPSB0aGlzLndlZGdlcy5tYXAoKHcsIGlkeCkgPT4gKHtcbiAgICAgIHBvaW50czogdy5wb2ludHMsXG4gICAgICBjb2xvckluZGV4OiB3LmNvbG9ySW5kZXgsXG4gICAgICBhbHBoYTogMC4wOCArICgoaWR4ICsgMSkgLyBNYXRoLm1heCh0aGlzLndlZGdlcy5sZW5ndGgsIDEpKSAqIDAuMTQsXG4gICAgfSkpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRXZWRnZVBvaW50cy5sZW5ndGggPj0gMikge1xuICAgICAgYWxsV2VkZ2VzLnB1c2goe1xuICAgICAgICBwb2ludHM6IFsuLi50aGlzLmN1cnJlbnRXZWRnZVBvaW50cywgdGhpcy5wcm9iZVBvc10sXG4gICAgICAgIGNvbG9ySW5kZXg6IHRoaXMud2VkZ2VDb2xvclRvZ2dsZSAlIDIsXG4gICAgICAgIGFscGhhOiAwLjI0LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCB3IG9mIGFsbFdlZGdlcykge1xuICAgICAgaWYgKHcucG9pbnRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY29sb3IgPSB3LmNvbG9ySW5kZXggPT09IDAgPyAweDIyZDNlZSA6IDB4ZmJiZjI0O1xuICAgICAgdGhpcy53ZWRnZUdmeC5maWxsU3R5bGUoY29sb3IsIHcuYWxwaGEpO1xuICAgICAgdGhpcy53ZWRnZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMud2VkZ2VHZngubW92ZVRvKDAsIDApO1xuICAgICAgZm9yIChjb25zdCBwdCBvZiB3LnBvaW50cykge1xuICAgICAgICB0aGlzLndlZGdlR2Z4LmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2VkZ2VHZnguY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLndlZGdlR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIFN1YnRsZSByYWRpYWwgc3Bva2UgZWRnZVxuICAgICAgdGhpcy53ZWRnZUdmeC5saW5lU3R5bGUoMSwgY29sb3IsIHcuYWxwaGEgKiAxLjYpO1xuICAgICAgY29uc3QgZmlyc3QgPSB3LnBvaW50c1swXTtcbiAgICAgIHRoaXMud2VkZ2VHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLndlZGdlR2Z4Lm1vdmVUbygwLCAwKTtcbiAgICAgIHRoaXMud2VkZ2VHZngubGluZVRvKGZpcnN0LngsIGZpcnN0LnkpO1xuICAgICAgdGhpcy53ZWRnZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gUmVuZGVyIE9yYml0cywgTW9vbiBSZWZlcmVuY2UgUmluZ3MsIFByZWRpY3RlZCBUcmFqZWN0b3J5LCBhbmQgQXBzaWRlc1xuICAgIHRoaXMub3JiaXRHZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSBwbGFuZXQgYXRtb3NwaGVyaWMgb3V0ZXIgaGFsb1xuICAgIGNvbnN0IGhhbG9Db2xvciA9XG4gICAgICB0aGlzLm1pc3Npb24ucGxhbmV0S2V5ID09PSAncGxhbmV0X2dvbGQnXG4gICAgICAgID8gMHhmYmJmMjRcbiAgICAgICAgOiB0aGlzLm1pc3Npb24ucGxhbmV0S2V5ID09PSAncGxhbmV0X3Zpb2xldCdcbiAgICAgICAgPyAweGE4NTVmN1xuICAgICAgICA6IDB4MzhkOWY1O1xuICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKGhhbG9Db2xvciwgMC4xMik7XG4gICAgdGhpcy5vcmJpdEdmeC5maWxsQ2lyY2xlKDAsIDAsIHRoaXMubWlzc2lvbi5wbGFuZXRSYWRpdXMgKyAxNSk7XG4gICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMS41LCBoYWxvQ29sb3IsIDAuNDIpO1xuICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHRoaXMubWlzc2lvbi5wbGFuZXRSYWRpdXMgKyA3KTtcblxuICAgIC8vIE1vb24gS2VwbGVyaWFuIHJlZmVyZW5jZSBvcmJpdHMgJiBjYXB0dXJlIHJpbmdzXG4gICAgY29uc3QgY2FwdHVyZU11bHQgPSB0aGlzLmdldENhcHR1cmVSYWRpdXNNdWx0aXBsaWVyKCk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5tb29ucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbSA9IHRoaXMubW9vbnNbaV07XG4gICAgICBjb25zdCByaW5nQ29sb3IgPSBtLnBob3RvZ3JhcGhlZCA/IDB4MzRkMzk5IDogMHg2MGE1ZmE7XG4gICAgICB0aGlzLm9yYml0R2Z4LmxpbmVTdHlsZSgxLjIsIHJpbmdDb2xvciwgbS5waG90b2dyYXBoZWQgPyAwLjI1IDogMC4zNCk7XG4gICAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCBtLm9yYml0UmFkaXVzKTtcblxuICAgICAgLy8gVXBkYXRlIG1vb24gc3ByaXRlICYgbGFiZWwgcG9zaXRpb25cbiAgICAgIHRoaXMubW9vblNwcml0ZXNbaV0uc2V0UG9zaXRpb24obS54LCBtLnkpO1xuICAgICAgdGhpcy5tb29uTGFiZWxzW2ldLnNldFBvc2l0aW9uKG0ueCwgbS55ICsgbS5yYWRpdXMgKyAxNCk7XG4gICAgICB0aGlzLm1vb25MYWJlbHNbaV0uc2V0Q29sb3IobS5waG90b2dyYXBoZWQgPyAnIzZFRTdCNycgOiAnI0VCRjRGRicpO1xuXG4gICAgICAvLyBQaG90b2dyYXBoeSBjYXB0dXJlIHdpbmRvdyByaW5nXG4gICAgICBjb25zdCBlZmZDYXAgPSBtLmNhcHR1cmVSYWRpdXMgKiBjYXB0dXJlTXVsdDtcbiAgICAgIGlmICghbS5waG90b2dyYXBoZWQpIHtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMS44LCAweGZiYmYyNCwgMC40NSArIHB1bHNlICogMC4zNSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKG0ueCwgbS55LCBlZmZDYXApO1xuICAgICAgICB0aGlzLm9yYml0R2Z4LmZpbGxTdHlsZSgweGZiYmYyNCwgMC4wNiArIHB1bHNlICogMC4wNCk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguZmlsbENpcmNsZShtLngsIG0ueSwgZWZmQ2FwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKDEuNSwgMHgzNGQzOTksIDAuNTUpO1xuICAgICAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZUNpcmNsZShtLngsIG0ueSwgbS5yYWRpdXMgKyA4KTtcbiAgICAgIH1cblxuICAgICAgaWYgKG0uZmxhc2hBbHBoYSA+IDApIHtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUoMywgMHhmZmZmZmYsIG0uZmxhc2hBbHBoYSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlQ2lyY2xlKG0ueCwgbS55LCBlZmZDYXAgKiAoMS4yNSAtIG0uZmxhc2hBbHBoYSAqIDAuMjUpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHByb2JlIG9yYml0YWwgdHJhamVjdG9yeSAobHVtaW5vdXMgY3lhbilcbiAgICB0aGlzLmRyYXdUcmFqZWN0b3J5KGVsLCB0aGlzLnByb2JlUG9zLCB0aGlzLnByb2JlVmVsLCAweDM4ZDlmNSwgMi4yLCAwLjgyLCBmYWxzZSk7XG5cbiAgICAvLyBQcm9iZSB3YWtlIHRyYWlsXG4gICAgaWYgKHRoaXMucHJvYmVUcmFpbC5sZW5ndGggPiAyKSB7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMucHJvYmVUcmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgLyB0aGlzLnByb2JlVHJhaWwubGVuZ3RoKSAqIDAuNjU7XG4gICAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKDIuNSwgMHg3Y2ViZmYsIGEpO1xuICAgICAgICB0aGlzLm9yYml0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm9yYml0R2Z4Lm1vdmVUbyh0aGlzLnByb2JlVHJhaWxbaSAtIDFdLngsIHRoaXMucHJvYmVUcmFpbFtpIC0gMV0ueSk7XG4gICAgICAgIHRoaXMub3JiaXRHZngubGluZVRvKHRoaXMucHJvYmVUcmFpbFtpXS54LCB0aGlzLnByb2JlVHJhaWxbaV0ueSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwc2lkZXMgbWFya2VycyAoUGUgLyBBcCkgZm9yIGN1cnJlbnQgYm91bmQgb3JiaXQgKGhpZGRlbiBvbiB0aXRsZSBvdmVybGF5KVxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdwbGF5aW5nJyAmJiBlbC5pc0JvdW5kICYmIGVsLmVjY2VudHJpY2l0eSA+IDAuMDMpIHtcbiAgICAgIGNvbnN0IHBlWCA9IE1hdGguY29zKGVsLmFyZ1BlcmlhcHNpcykgKiBlbC5wZXJpYXBzaXM7XG4gICAgICBjb25zdCBwZVkgPSBNYXRoLnNpbihlbC5hcmdQZXJpYXBzaXMpICogZWwucGVyaWFwc2lzO1xuICAgICAgY29uc3QgYXBYID0gLU1hdGguY29zKGVsLmFyZ1BlcmlhcHNpcykgKiBlbC5hcG9hcHNpcztcbiAgICAgIGNvbnN0IGFwWSA9IC1NYXRoLnNpbihlbC5hcmdQZXJpYXBzaXMpICogZWwuYXBvYXBzaXM7XG5cbiAgICAgIHRoaXMub3JiaXRHZnguZmlsbFN0eWxlKDB4MzhkOWY1LCAxKTtcbiAgICAgIHRoaXMub3JiaXRHZnguZmlsbENpcmNsZShwZVgsIHBlWSwgNC41KTtcbiAgICAgIHRoaXMucGVMYWJlbC5zZXRQb3NpdGlvbihwZVgsIHBlWSAtIDQpLnNldFRleHQoYFBlICR7TWF0aC5yb3VuZChlbC5wZXJpYXBzaXMpfWApLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIGlmIChlbC5hcG9hcHNpcyA8IDU2MCkge1xuICAgICAgICB0aGlzLm9yYml0R2Z4LmZpbGxTdHlsZSgweGZiYmYyNCwgMSk7XG4gICAgICAgIHRoaXMub3JiaXRHZnguZmlsbENpcmNsZShhcFgsIGFwWSwgNC41KTtcbiAgICAgICAgdGhpcy5hcExhYmVsLnNldFBvc2l0aW9uKGFwWCwgYXBZIC0gNCkuc2V0VGV4dChgQXAgJHtNYXRoLnJvdW5kKGVsLmFwb2Fwc2lzKX1gKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hcExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBlTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmFwTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gMy4gUHJlZGljdGVkIFBvc3QtQnVybiBUcmFqZWN0b3J5IChEcmFnIEFpbWluZyBPUiBIb3ZlciBRdWljay1CdXJuIFByZXZpZXcpXG4gICAgbGV0IHByZXZpZXdEdjogVmVjMiB8IG51bGwgPSBudWxsO1xuICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcgJiYgTWF0aC5oeXBvdCh0aGlzLmRyYWdEZWx0YVYueCwgdGhpcy5kcmFnRGVsdGFWLnkpID49IDUpIHtcbiAgICAgIHByZXZpZXdEdiA9IHRoaXMuZHJhZ0RlbHRhVjtcbiAgICB9IGVsc2UgaWYgKHRoaXMuaG92ZXJRdWlja0J1cm4gJiYgdGhpcy5tb2RlID09PSAncGxheWluZycpIHtcbiAgICAgIHByZXZpZXdEdiA9IHRoaXMuY29tcHV0ZVF1aWNrQnVyblZlY3Rvcih0aGlzLmhvdmVyUXVpY2tCdXJuKTtcbiAgICB9IGVsc2UgaWYgKE1hdGguaHlwb3QodGhpcy5kcmFnRGVsdGFWLngsIHRoaXMuZHJhZ0RlbHRhVi55KSA+PSA1KSB7XG4gICAgICBwcmV2aWV3RHYgPSB0aGlzLmRyYWdEZWx0YVY7XG4gICAgfVxuXG4gICAgaWYgKHByZXZpZXdEdikge1xuICAgICAgY29uc3QgZHZNYWcgPSBNYXRoLmh5cG90KHByZXZpZXdEdi54LCBwcmV2aWV3RHYueSk7XG4gICAgICBjb25zdCBjb3N0ID0gdGhpcy5nZXRCdXJuRnVlbENvc3QoZHZNYWcpO1xuICAgICAgY29uc3QgcmF0aW8gPSBjb3N0ID4gdGhpcy5mdWVsID8gdGhpcy5mdWVsIC8gTWF0aC5tYXgoY29zdCwgMWUtMykgOiAxO1xuICAgICAgY29uc3QgcG9zdFZlbCA9IHtcbiAgICAgICAgeDogdGhpcy5wcm9iZVZlbC54ICsgcHJldmlld0R2LnggKiByYXRpbyxcbiAgICAgICAgeTogdGhpcy5wcm9iZVZlbC55ICsgcHJldmlld0R2LnkgKiByYXRpbyxcbiAgICAgIH07XG4gICAgICBjb25zdCBwb3N0RWwgPSBjb21wdXRlT3JiaXRhbEVsZW1lbnRzKHRoaXMucHJvYmVQb3MsIHBvc3RWZWwsIHRoaXMubWlzc2lvbi5tdSk7XG4gICAgICB0aGlzLmRyYXdUcmFqZWN0b3J5KHBvc3RFbCwgdGhpcy5wcm9iZVBvcywgcG9zdFZlbCwgMHhmYmJmMjQsIDIuNCwgMC45MiwgdHJ1ZSk7XG5cbiAgICAgIC8vIEx1bWlub3VzIGJ1cm4gdmVjdG9yIGFycm93IGZyb20gcHJvYmVcbiAgICAgIGNvbnN0IGFycm93TGVuID0gTWF0aC5taW4oMTEwLCBkdk1hZyAqIDEuNDUpO1xuICAgICAgY29uc3QgYXggPSB0aGlzLnByb2JlUG9zLnggKyAocHJldmlld0R2LnggLyBkdk1hZykgKiBhcnJvd0xlbjtcbiAgICAgIGNvbnN0IGF5ID0gdGhpcy5wcm9iZVBvcy55ICsgKHByZXZpZXdEdi55IC8gZHZNYWcpICogYXJyb3dMZW47XG4gICAgICB0aGlzLm9yYml0R2Z4LmxpbmVTdHlsZSgzLCAweGZkZTY4YSwgMC45NSk7XG4gICAgICB0aGlzLm9yYml0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5tb3ZlVG8odGhpcy5wcm9iZVBvcy54LCB0aGlzLnByb2JlUG9zLnkpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5saW5lVG8oYXgsIGF5KTtcbiAgICAgIHRoaXMub3JiaXRHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5maWxsU3R5bGUoMHhmYmJmMjQsIDEpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5maWxsQ2lyY2xlKGF4LCBheSwgNSk7XG5cbiAgICAgIGNvbnN0IGZ1ZWxQY3RDb3N0ID0gKChjb3N0ICogcmF0aW8pIC8gTWF0aC5tYXgodGhpcy5tYXhGdWVsLCAxKSkgKiAxMDA7XG4gICAgICBjb25zdCBwcmVkVCA9IHBvc3RFbC5pc0JvdW5kID8gYFQgJHtwb3N0RWwucGVyaW9kLnRvRml4ZWQoMSl9c2AgOiAnRVNDQVBFJztcbiAgICAgIHRoaXMuZHJhZ0luZm9MYWJlbFxuICAgICAgICAuc2V0UG9zaXRpb24oYXgsIGF5IC0gMTApXG4gICAgICAgIC5zZXRUZXh0KGBcdTAzOTR2ICR7TWF0aC5yb3VuZChkdk1hZyAqIHJhdGlvKX0gXHUyMDIyIC0ke2Z1ZWxQY3RDb3N0LnRvRml4ZWQoMCl9JSBGdWVsIFx1MjAyMiAke3ByZWRUfWApXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYWdJbmZvTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gRlggTGF5ZXI6IFNpZ25hdHVyZSBHbG93aW5nIEFyYywgU29sYXIgRmxhcmUgV2FybmluZy9TdHJlYWtzLCBQYXJ0aWNsZXNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBTaWduYXR1cmUgTW9tZW50OiBHbG93aW5nIGFyYyByYWNpbmcgYWxvbmcgdHJhamVjdG9yeSBkdXJpbmcgYnVsbGV0LXRpbWVcbiAgICBpZiAodGhpcy5idWxsZXRUaW1lVGltZXIgPiAwICYmIHRoaXMuZ2xvd0FyY1BvaW50cy5sZW5ndGggPiA0KSB7XG4gICAgICBjb25zdCB0b3RhbCA9IHRoaXMuZ2xvd0FyY1BvaW50cy5sZW5ndGg7XG4gICAgICBjb25zdCBoZWFkID0gTWF0aC5mbG9vcih0aGlzLmdsb3dBcmNQcm9ncmVzcyAqIHRvdGFsKTtcbiAgICAgIGNvbnN0IHRhaWwgPSBNYXRoLm1heCgwLCBoZWFkIC0gMjgpO1xuICAgICAgZm9yIChsZXQgaSA9IHRhaWwgKyAxOyBpIDwgTWF0aC5taW4oaGVhZCwgdG90YWwpOyBpKyspIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IChpIC0gdGFpbCkgLyBNYXRoLm1heChoZWFkIC0gdGFpbCwgMSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDUgKiBmcmFjICsgMS41LCAweGZkZTY4YSwgZnJhYyAqIDAuOTUpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyh0aGlzLmdsb3dBcmNQb2ludHNbaSAtIDFdLngsIHRoaXMuZ2xvd0FyY1BvaW50c1tpIC0gMV0ueSk7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHRoaXMuZ2xvd0FyY1BvaW50c1tpXS54LCB0aGlzLmdsb3dBcmNQb2ludHNbaV0ueSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNvbGFyIEZsYXJlIHZpc3VhbCBkaXJlY3Rpb25hbCBpbmRpY2F0b3IgJiBwbGFzbWEgc3RyZWFrc1xuICAgIGlmICh0aGlzLmZsYXJlUGhhc2UgPT09ICd3YXJuaW5nJykge1xuICAgICAgY29uc3QgcCA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxNSk7XG4gICAgICBjb25zdCBvcmlnaW5YID0gLXRoaXMuZmxhcmVEaXIueCAqIDM0MDtcbiAgICAgIGNvbnN0IG9yaWdpblkgPSAtdGhpcy5mbGFyZURpci55ICogMzQwO1xuICAgICAgY29uc3QgdGlwWCA9IC10aGlzLmZsYXJlRGlyLnggKiAyNjU7XG4gICAgICBjb25zdCB0aXBZID0gLXRoaXMuZmxhcmVEaXIueSAqIDI2NTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4ZmI3MTg1LCAwLjU1ICsgcCAqIDAuNDUpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKG9yaWdpblgsIG9yaWdpblkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8odGlwWCwgdGlwWSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmI3MTg1LCAwLjg1KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZSh0aXBYLCB0aXBZLCA3KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmVQaGFzZSA9PT0gJ2FjdGl2ZScpIHtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmZsYXJlU3RyZWFrcykge1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjQsIDB4ZmI5MjNjLCBzLmFscGhhKTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8ocy54LCBzLnkpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhzLnggLSB0aGlzLmZsYXJlRGlyLnggKiBzLmxlbmd0aCwgcy55IC0gdGhpcy5mbGFyZURpci55ICogcy5sZW5ndGgpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqIGEgKyAwLjYpO1xuICAgIH1cblxuICAgIC8vIFByb2JlIHBvc2l0aW9uICYgaGVhZGluZ1xuICAgIHRoaXMucHJvYmVTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wcm9iZVBvcy54LCB0aGlzLnByb2JlUG9zLnkpO1xuICAgIGlmIChwcmV2aWV3RHYgJiYgTWF0aC5oeXBvdChwcmV2aWV3RHYueCwgcHJldmlld0R2LnkpID4gNCkge1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5yb3RhdGlvbiA9IE1hdGguYXRhbjIocHJldmlld0R2LnksIHByZXZpZXdEdi54KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcm9iZVNwcml0ZS5yb3RhdGlvbiA9IE1hdGguYXRhbjIodGhpcy5wcm9iZVZlbC55LCB0aGlzLnByb2JlVmVsLngpO1xuICAgIH1cblxuICAgIC8vIENhbWVyYSBzaHV0dGVyIG92ZXJsYXkgZmxhc2hcbiAgICB0aGlzLnNodXR0ZXJPdmVybGF5LnNldEFscGhhKHRoaXMuc2h1dHRlckZsYXNoQWxwaGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhamVjdG9yeShcbiAgICBlbDogT3JiaXRhbEVsZW1lbnRzLFxuICAgIHBvczogVmVjMixcbiAgICB2ZWw6IFZlYzIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBsaW5lV2lkdGg6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIGRhc2hlZDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBsZXQgcHRzOiBWZWMyW107XG4gICAgbGV0IGltcGFjdHMgPSBmYWxzZTtcblxuICAgIGlmIChlbC5pc0JvdW5kICYmIGVsLnBlcmlhcHNpcyA+IHRoaXMubWlzc2lvbi5wbGFuZXRSYWRpdXMgKyA2ICYmIGVsLmFwb2Fwc2lzIDwgMTIwMCkge1xuICAgICAgcHRzID0gc2FtcGxlQm91bmRFbGxpcHNlKGVsLCAxMTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcmVkID0gcHJlZGljdFRyYWplY3RvcnlQb2ludHMocG9zLCB2ZWwsIHRoaXMubWlzc2lvbi5tdSwgdGhpcy5taXNzaW9uLnBsYW5ldFJhZGl1cywgMTIwLCAwLjA4KTtcbiAgICAgIHB0cyA9IHByZWQucG9pbnRzO1xuICAgICAgaW1wYWN0cyA9IHByZWQuaW1wYWN0c1BsYW5ldDtcbiAgICB9XG5cbiAgICBpZiAocHRzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICBjb25zdCBzdHJva2VDb2xvciA9IGltcGFjdHMgPyAweGZiNzE4NSA6IGNvbG9yO1xuXG4gICAgaWYgKCFkYXNoZWQpIHtcbiAgICAgIC8vIFNvZnQgb3V0ZXIgZ2xvdyArIGNyaXNwIGNvcmVcbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKGxpbmVXaWR0aCArIDMuNSwgc3Ryb2tlQ29sb3IsIGFscGhhICogMC4xNik7XG4gICAgICB0aGlzLm9yYml0R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB0aGlzLm9yYml0R2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgdGhpcy5vcmJpdEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMub3JiaXRHZngubGluZVN0eWxlKGxpbmVXaWR0aCwgc3Ryb2tlQ29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMub3JiaXRHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLm9yYml0R2Z4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHRoaXMub3JiaXRHZngubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICB0aGlzLm9yYml0R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vcmJpdEdmeC5saW5lU3R5bGUobGluZVdpZHRoLCBzdHJva2VDb2xvciwgYWxwaGEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSArPSAyKSB7XG4gICAgICAgIHRoaXMub3JiaXRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMub3JiaXRHZngubW92ZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICAgIHRoaXMub3JiaXRHZngubGluZVRvKHB0c1tpICsgMV0ueCwgcHRzW2kgKyAxXS55KTtcbiAgICAgICAgdGhpcy5vcmJpdEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IGVsZW1lbnRzID0gY29tcHV0ZU9yYml0YWxFbGVtZW50cyh0aGlzLnByb2JlUG9zLCB0aGlzLnByb2JlVmVsLCB0aGlzLm1pc3Npb24ubXUpO1xuICAgIGNvbnN0IHF1aWNrQnVybkZ1ZWxDb3N0UGN0ID0gKHRoaXMuZ2V0QnVybkZ1ZWxDb3N0KFFVSUNLX0JVUk5fRFYpIC8gTWF0aC5tYXgodGhpcy5tYXhGdWVsLCAxKSkgKiAxMDA7XG5cbiAgICBnYW1lRXZlbnRzLmVtaXQoJ3RlbGVtZXRyeTp1cGRhdGUnLCB7XG4gICAgICBzY3JlZW46IHRoaXMubW9kZSxcbiAgICAgIG1pc3Npb25JbmRleDogdGhpcy5taXNzaW9uSW5kZXgsXG4gICAgICBtaXNzaW9uQ29kZTogdGhpcy5taXNzaW9uLmNvZGUsXG4gICAgICBtaXNzaW9uVGl0bGU6IHRoaXMubWlzc2lvbi50aXRsZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgZnVlbDogdGhpcy5mdWVsLFxuICAgICAgbWF4RnVlbDogdGhpcy5tYXhGdWVsLFxuICAgICAgdGltZVdhcnA6IHRoaXMudXNlclBhdXNlZCA/IDAgOiB0aGlzLnRpbWVXYXJwLFxuICAgICAgZWxlbWVudHMsXG4gICAgICBtb29uczogdGhpcy5tb29ucy5tYXAoKG0pID0+ICh7XG4gICAgICAgIGlkOiBtLmlkLFxuICAgICAgICBuYW1lOiBtLm5hbWUsXG4gICAgICAgIHBob3RvZ3JhcGhlZDogbS5waG90b2dyYXBoZWQsXG4gICAgICB9KSksXG4gICAgICBmbGFyZVBoYXNlOiB0aGlzLmZsYXJlUGhhc2UsXG4gICAgICBmbGFyZUNvdW50ZG93bjogTWF0aC5tYXgoMCwgdGhpcy5mbGFyZUN5Y2xlVGltZXIpLFxuICAgICAgcXVpY2tCdXJuRnVlbENvc3RQY3QsXG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNaXNzaW9uRGVmLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVDYXRhbG9nSXRlbSB7XG4gIGtleToga2V5b2YgVXBncmFkZUxldmVscztcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjOiBzdHJpbmc7XG4gIGJhc2VDb3N0OiBudW1iZXI7XG4gIGNvc3RTdGVwOiBudW1iZXI7XG4gIG1heExldmVsOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX0NBVEFMT0c6IFVwZ3JhZGVDYXRhbG9nSXRlbVtdID0gW1xuICB7XG4gICAga2V5OiAnZWZmaWNpZW5jeScsXG4gICAgbmFtZTogJ0lvbi1QdWxzZSBOb3p6bGVzJyxcbiAgICBkZXNjOiAnUmVkdWNlcyBwcm9wZWxsYW50IGJ1cm5lZCBwZXIgXHUwMzk0diBpbXB1bHNlIGJ5IDE1JSBwZXIgdGllciBmb3IgbG9uZ2VyIG9yYml0YWwgbWFuZXV2ZXJpbmcuJyxcbiAgICBiYXNlQ29zdDogMTIwLFxuICAgIGNvc3RTdGVwOiAxMTAsXG4gICAgbWF4TGV2ZWw6IDMsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdmbGFyZVNoaWVsZCcsXG4gICAgbmFtZTogJ01hZy1GbGFyZSBTdGFiaWxpemVycycsXG4gICAgZGVzYzogJ0N1dHMgc29sYXIgZmxhcmUgZ3VzdCBkZWZsZWN0aW9uIGJ5IDIyJSBwZXIgdGllciBhbmQgc3BlZWRzIGJ1cm4gcmVjb3ZlcnkuJyxcbiAgICBiYXNlQ29zdDogMTEwLFxuICAgIGNvc3RTdGVwOiAxMDAsXG4gICAgbWF4TGV2ZWw6IDMsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdvcHRpY3NUYW5rJyxcbiAgICBuYW1lOiAnV2lkZS1GaWVsZCBPcHRpY3MgJiBUYW5rJyxcbiAgICBkZXNjOiAnKzE1IG1heCBwcm9wZWxsYW50IGFuZCArMTIlIG1vb24gcGhvdG9ncmFwaHkgY2FwdHVyZSByYWRpdXMgcGVyIHRpZXIuJyxcbiAgICBiYXNlQ29zdDogMTMwLFxuICAgIGNvc3RTdGVwOiAxMjAsXG4gICAgbWF4TGV2ZWw6IDMsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VXBncmFkZUNvc3QoaXRlbTogVXBncmFkZUNhdGFsb2dJdGVtLCBjdXJyZW50TGV2ZWw6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBpdGVtLmJhc2VDb3N0ICsgY3VycmVudExldmVsICogaXRlbS5jb3N0U3RlcDtcbn1cblxuZXhwb3J0IGNvbnN0IE1JU1NJT05TOiBNaXNzaW9uRGVmW10gPSBbXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICBjb2RlOiAnTUlTU0lPTiAwMScsXG4gICAgdGl0bGU6ICdFbGxpcHRpY2FsIEluc2VydGlvbiAmIEVxdWFsIEFyZWFzJyxcbiAgICBwbGFuZXROYW1lOiAnQXVyZWxpYSBQcmltZScsXG4gICAgcGxhbmV0S2V5OiAncGxhbmV0X2N5YW4nLFxuICAgIHBsYW5ldFJhZGl1czogNDYsXG4gICAgbXU6IDJfMjAwXzAwMCxcbiAgICBtYXhGdWVsOiAxMDAsXG4gICAgLy8gU3RhcnRzIG9uIGEgaGlnaCBjaXJjdWxhciBvcmJpdCAociA9IDI1MCwgdmMgPSBzcXJ0KDIyMDAwMDAvMjUwKSA9IDkzLjgxKVxuICAgIGluaXRpYWxQb3M6IHsgeDogMjUwLCB5OiAwIH0sXG4gICAgaW5pdGlhbFZlbDogeyB4OiAwLCB5OiAtOTMuOCB9LFxuICAgIG1vb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndmVzcGVyJyxcbiAgICAgICAgbmFtZTogJ1Zlc3BlcicsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25faWNlJyxcbiAgICAgICAgb3JiaXRSYWRpdXM6IDE0NSxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiAyLjM1LFxuICAgICAgICByYWRpdXM6IDE3LFxuICAgICAgICBjYXB0dXJlUmFkaXVzOiA0OCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbHlyYScsXG4gICAgICAgIG5hbWU6ICdMeXJhJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9hbWJlcicsXG4gICAgICAgIG9yYml0UmFkaXVzOiAyNzUsXG4gICAgICAgIGluaXRpYWxBbmdsZTogLTEuMTUsXG4gICAgICAgIHJhZGl1czogMTksXG4gICAgICAgIGNhcHR1cmVSYWRpdXM6IDUwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZsYXJlOiB7XG4gICAgICBlbmFibGVkOiBmYWxzZSxcbiAgICAgIGludGVydmFsOiA5OTksXG4gICAgICB3YXJuaW5nRHVyYXRpb246IDMsXG4gICAgICBndXN0RHVyYXRpb246IDIsXG4gICAgICBhY2NlbGVyYXRpb246IDAsXG4gICAgfSxcbiAgICBicmllZmluZzogJ0J1cm4gcmV0cm9ncmFkZSB0byBkcm9wIHBlcmlhcHNpcyBuZWFyIFZlc3Blciwgd2F0Y2ggZXF1YWwtYXJlYSB3ZWRnZXMgd2lkZW4gYXQgcGVyaWFwc2lzLCB0aGVuIHN3aW5nIG91dCB0byBwaG90b2dyYXBoIEx5cmEuJyxcbiAgICByZXdhcmRDcmVkaXRzOiAxNjAsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBjb2RlOiAnTUlTU0lPTiAwMicsXG4gICAgdGl0bGU6ICdIb2htYW5uIFRyYW5zZmVyIFdpbmRvdycsXG4gICAgcGxhbmV0TmFtZTogJ0hlbGlvcyBNaW5vcicsXG4gICAgcGxhbmV0S2V5OiAncGxhbmV0X2dvbGQnLFxuICAgIHBsYW5ldFJhZGl1czogNTAsXG4gICAgbXU6IDJfNDAwXzAwMCxcbiAgICBtYXhGdWVsOiAxMTAsXG4gICAgLy8gTG93IHBhcmtpbmcgb3JiaXQgKHIgPSAxMzIsIHZjID0gc3FydCgyNDAwMDAwLzEzMikgPSAxMzQuODQpXG4gICAgaW5pdGlhbFBvczogeyB4OiAxMzIsIHk6IDAgfSxcbiAgICBpbml0aWFsVmVsOiB7IHg6IDAsIHk6IC0xMzQuOCB9LFxuICAgIG1vb25zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbnl4JyxcbiAgICAgICAgbmFtZTogJ055eCcsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25faWNlJyxcbiAgICAgICAgb3JiaXRSYWRpdXM6IDIxNSxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiAxLjksXG4gICAgICAgIHJhZGl1czogMTcsXG4gICAgICAgIGNhcHR1cmVSYWRpdXM6IDQ2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYWVsdW0nLFxuICAgICAgICBuYW1lOiAnQ2FlbHVtJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9hbWJlcicsXG4gICAgICAgIG9yYml0UmFkaXVzOiAzMTUsXG4gICAgICAgIGluaXRpYWxBbmdsZTogLTAuNjUsXG4gICAgICAgIHJhZGl1czogMjAsXG4gICAgICAgIGNhcHR1cmVSYWRpdXM6IDUwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZsYXJlOiB7XG4gICAgICBlbmFibGVkOiB0cnVlLFxuICAgICAgaW50ZXJ2YWw6IDE1LjAsXG4gICAgICB3YXJuaW5nRHVyYXRpb246IDMuMCxcbiAgICAgIGd1c3REdXJhdGlvbjogMi42LFxuICAgICAgYWNjZWxlcmF0aW9uOiAxOCxcbiAgICB9LFxuICAgIGJyaWVmaW5nOiAnVXNlIEtlcGxlclxcJ3MgM3JkIExhdyAoVCBcdTIyMUQgYV4zLzIpIHRvIHRpbWUgcHJvZ3JhZGUgSG9obWFubiB0cmFuc2ZlcnMgdG8gTnl4IGFuZCBDYWVsdW0gd2hpbGUgY29ycmVjdGluZyBmb3IgbWlsZCBzb2xhciBmbGFyZSBndXN0cy4nLFxuICAgIHJld2FyZENyZWRpdHM6IDIxMCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGNvZGU6ICdNSVNTSU9OIDAzJyxcbiAgICB0aXRsZTogJ1NvbGFyIEZsYXJlIEdhdW50bGV0JyxcbiAgICBwbGFuZXROYW1lOiAnT2JzaWRpYW4gSVYnLFxuICAgIHBsYW5ldEtleTogJ3BsYW5ldF9jeWFuJyxcbiAgICBwbGFuZXRSYWRpdXM6IDQ2LFxuICAgIG11OiAyXzUwMF8wMDAsXG4gICAgbWF4RnVlbDogMTIwLFxuICAgIC8vIE1pZCBjaXJjdWxhciBvcmJpdCAociA9IDIwMCwgdmMgPSBzcXJ0KDI1MDAwMDAvMjAwKSA9IDExMS44KVxuICAgIGluaXRpYWxQb3M6IHsgeDogMjAwLCB5OiAwIH0sXG4gICAgaW5pdGlhbFZlbDogeyB4OiAwLCB5OiAtMTExLjggfSxcbiAgICBtb29uczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2lvLXByaW1lJyxcbiAgICAgICAgbmFtZTogJ0lvLVByaW1lJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9hbWJlcicsXG4gICAgICAgIG9yYml0UmFkaXVzOiAxMzIsXG4gICAgICAgIGluaXRpYWxBbmdsZTogMy4wLFxuICAgICAgICByYWRpdXM6IDE2LFxuICAgICAgICBjYXB0dXJlUmFkaXVzOiA0NSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndGV0aHlzLWInLFxuICAgICAgICBuYW1lOiAnVGV0aHlzLUInLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2ljZScsXG4gICAgICAgIG9yYml0UmFkaXVzOiAyMjUsXG4gICAgICAgIGluaXRpYWxBbmdsZTogLTEuNixcbiAgICAgICAgcmFkaXVzOiAxOCxcbiAgICAgICAgY2FwdHVyZVJhZGl1czogNDYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FldGhlcicsXG4gICAgICAgIG5hbWU6ICdBZXRoZXInLFxuICAgICAgICBzcHJpdGVLZXk6ICdtb29uX2FtYmVyJyxcbiAgICAgICAgb3JiaXRSYWRpdXM6IDMxMCxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiAwLjg1LFxuICAgICAgICByYWRpdXM6IDE5LFxuICAgICAgICBjYXB0dXJlUmFkaXVzOiA0OCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmbGFyZToge1xuICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgIGludGVydmFsOiAxMC41LFxuICAgICAgd2FybmluZ0R1cmF0aW9uOiAyLjgsXG4gICAgICBndXN0RHVyYXRpb246IDIuOCxcbiAgICAgIGFjY2VsZXJhdGlvbjogMjgsXG4gICAgfSxcbiAgICBicmllZmluZzogJ0ZyZXF1ZW50IHNvbGFyIGZsYXJlIGd1c3RzIHdpbGwgcHVzaCB5b3VyIHByb2JlIG9mZiBjb3Vyc2UuIEZpcmUgY3Jpc3AgY29ycmVjdGlvbiBidXJucyB0byBwaG90b2dyYXBoIGFsbCB0aHJlZSBtb29ucy4nLFxuICAgIHJld2FyZENyZWRpdHM6IDI2MCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIGNvZGU6ICdNSVNTSU9OIDA0JyxcbiAgICB0aXRsZTogJ011bHRpLU1vb24gUmVzb25hbmNlJyxcbiAgICBwbGFuZXROYW1lOiAnU292ZXJlaWduIElYJyxcbiAgICBwbGFuZXRLZXk6ICdwbGFuZXRfdmlvbGV0JyxcbiAgICBwbGFuZXRSYWRpdXM6IDUyLFxuICAgIG11OiAyXzgwMF8wMDAsXG4gICAgbWF4RnVlbDogMTMwLFxuICAgIC8vIFN0YXJ0cyBvbiBhbiBleGNpdGluZyBlbGxpcHRpY2FsIHRyYW5zZmVyIG9yYml0IChyPTE1MCwgdj0xNTAgLT4gYXAgfiAyNzUpXG4gICAgaW5pdGlhbFBvczogeyB4OiAxNTAsIHk6IDAgfSxcbiAgICBpbml0aWFsVmVsOiB7IHg6IDAsIHk6IC0xNTIuMCB9LFxuICAgIG1vb25zOiBbXG4gICAgICAvLyAxIDogMiA6IDQgS2VwbGVyaWFuIHBlcmlvZCByZXNvbmFuY2UgKGEyID0gYTEgKiAyXigyLzMpLCBhMyA9IGExICogNF4oMi8zKSlcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlY2hvLTEnLFxuICAgICAgICBuYW1lOiAnRWNoby1JJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9pY2UnLFxuICAgICAgICBvcmJpdFJhZGl1czogMTMwLFxuICAgICAgICBpbml0aWFsQW5nbGU6IDIuMSxcbiAgICAgICAgcmFkaXVzOiAxNixcbiAgICAgICAgY2FwdHVyZVJhZGl1czogNDUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VjaG8tMicsXG4gICAgICAgIG5hbWU6ICdFY2hvLUlJJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnbW9vbl9hbWJlcicsXG4gICAgICAgIG9yYml0UmFkaXVzOiAyMDYsXG4gICAgICAgIGluaXRpYWxBbmdsZTogLTAuOSxcbiAgICAgICAgcmFkaXVzOiAxOCxcbiAgICAgICAgY2FwdHVyZVJhZGl1czogNDcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2VjaG8tMycsXG4gICAgICAgIG5hbWU6ICdFY2hvLUlJSScsXG4gICAgICAgIHNwcml0ZUtleTogJ21vb25faWNlJyxcbiAgICAgICAgb3JiaXRSYWRpdXM6IDMyNyxcbiAgICAgICAgaW5pdGlhbEFuZ2xlOiAwLjQ1LFxuICAgICAgICByYWRpdXM6IDIwLFxuICAgICAgICBjYXB0dXJlUmFkaXVzOiA1MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmbGFyZToge1xuICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgIGludGVydmFsOiAxMi4wLFxuICAgICAgd2FybmluZ0R1cmF0aW9uOiAyLjgsXG4gICAgICBndXN0RHVyYXRpb246IDIuOCxcbiAgICAgIGFjY2VsZXJhdGlvbjogMjUsXG4gICAgfSxcbiAgICBicmllZmluZzogJ1RocmVlIG1vb25zIGxvY2tlZCBpbiAxOjI6NCBLZXBsZXJpYW4gcmVzb25hbmNlISBSaWRlIGVsbGlwdGljYWwgdHJhbnNmZXJzIHRocm91Z2ggc29sYXIgZmxhcmVzIHRvIHBob3RvZ3JhcGggZXZlcnkgbW9vbi4nLFxuICAgIHJld2FyZENyZWRpdHM6IDMyMCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFNhdmVEYXRhLCBUZWxlbWV0cnlTbmFwc2hvdCwgVXBncmFkZUxldmVscyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgdHlwZSBCdXJuRGlyZWN0aW9uID0gJ3Byb2dyYWRlJyB8ICdyZXRyb2dyYWRlJyB8ICdyYWRpYWxPdXQnIHwgJ3JhZGlhbEluJztcblxuZXhwb3J0IGludGVyZmFjZSBHYW1lRXZlbnRzIHtcbiAgJ3RlbGVtZXRyeTp1cGRhdGUnOiAoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpID0+IHZvaWQ7XG4gICdtaXNzaW9uOmNvbXBsZXRlJzogKHBheWxvYWQ6IHtcbiAgICBtaXNzaW9uSW5kZXg6IG51bWJlcjtcbiAgICBtaXNzaW9uVGl0bGU6IHN0cmluZztcbiAgICBmdWVsUmVtYWluaW5nUGN0OiBudW1iZXI7XG4gICAgY3JlZGl0c0Vhcm5lZDogbnVtYmVyO1xuICAgIHNjb3JlRWFybmVkOiBudW1iZXI7XG4gICAgdG90YWxTY29yZTogbnVtYmVyO1xuICAgIHNhdmU6IFNhdmVEYXRhO1xuICAgIGlzRmluYWxNaXNzaW9uOiBib29sZWFuO1xuICB9KSA9PiB2b2lkO1xuICAnbWlzc2lvbjpmYWlsZWQnOiAocGF5bG9hZDogeyB0aXRsZTogc3RyaW5nOyByZWFzb246IHN0cmluZyB9KSA9PiB2b2lkO1xuICAndWk6c3RhcnQnOiAoKSA9PiB2b2lkO1xuICAndWk6d2FycCc6ICh3YXJwOiBudW1iZXIpID0+IHZvaWQ7XG4gICd1aTpxdWlja0J1cm4nOiAoZGlyOiBCdXJuRGlyZWN0aW9uKSA9PiB2b2lkO1xuICAndWk6cXVpY2tCdXJuUHJldmlldyc6IChkaXI6IEJ1cm5EaXJlY3Rpb24gfCBudWxsKSA9PiB2b2lkO1xuICAndWk6cmVzZXQnOiAoKSA9PiB2b2lkO1xuICAndWk6bmV4dE1pc3Npb24nOiAoKSA9PiB2b2lkO1xuICAndWk6cmVwbGF5TWlzc2lvbic6ICgpID0+IHZvaWQ7XG4gICd1aTpidXlVcGdyYWRlJzogKGtleToga2V5b2YgVXBncmFkZUxldmVscykgPT4gdm9pZDtcbiAgJ3VpOnRvZ2dsZU11dGUnOiAoKSA9PiB2b2lkO1xuICAndWk6cGF1c2VUb2dnbGUnOiAocGF1c2VkOiBib29sZWFuKSA9PiB2b2lkO1xuICAnc2F2ZTp1cGRhdGVkJzogKHNhdmU6IFNhdmVEYXRhKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgZ2FtZUV2ZW50cyA9IG5ldyBFdmVudEVtaXR0ZXI8R2FtZUV2ZW50cz4oKTtcbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdrZXBsZXJfb3JiaXRfc2F2ZV92MSc7XG5jb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZE1pc3Npb246IDAsXG4gIGNyZWRpdHM6IDAsXG4gIGhpZ2hTY29yZTogMCxcbiAgdXBncmFkZXM6IHtcbiAgICBlZmZpY2llbmN5OiAwLFxuICAgIGZsYXJlU2hpZWxkOiAwLFxuICAgIG9wdGljc1Rhbms6IDAsXG4gIH0sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IHIgPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHUgPSAoci51cGdyYWRlcyAmJiB0eXBlb2Ygci51cGdyYWRlcyA9PT0gJ29iamVjdCcgPyByLnVwZ3JhZGVzIDoge30pIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBjbGFtcEx2bCA9ICh2OiB1bmtub3duKSA9PiAoTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5mbG9vcih2IGFzIG51bWJlcikpKSA6IDApO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZE1pc3Npb246IE51bWJlci5pc0Zpbml0ZShyLnVubG9ja2VkTWlzc2lvbilcbiAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5mbG9vcihyLnVubG9ja2VkTWlzc2lvbiBhcyBudW1iZXIpKSlcbiAgICAgIDogMCxcbiAgICBjcmVkaXRzOiBOdW1iZXIuaXNGaW5pdGUoci5jcmVkaXRzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioci5jcmVkaXRzIGFzIG51bWJlcikpIDogMCxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHIuaGlnaFNjb3JlIGFzIG51bWJlcikpIDogMCxcbiAgICB1cGdyYWRlczoge1xuICAgICAgZWZmaWNpZW5jeTogY2xhbXBMdmwodS5lZmZpY2llbmN5KSxcbiAgICAgIGZsYXJlU2hpZWxkOiBjbGFtcEx2bCh1LmZsYXJlU2hpZWxkKSxcbiAgICAgIG9wdGljc1Rhbms6IGNsYW1wTHZsKHUub3B0aWNzVGFuayksXG4gICAgfSxcbiAgICBtdXRlZDogQm9vbGVhbihyLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdGltZW91dCA9IG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDUwMCkpO1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksIHRpbWVvdXRdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmF3KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBjb25zdCByYXdTdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpO1xuICAgIGlmIChyYXdTdHIpIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShyYXdTdHIpKTtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgZmFsbGJhY2sgPSBtZW1TdG9yZS5nZXQoU0FWRV9LRVkpO1xuICAgIGlmIChmYWxsYmFjaykgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKGZhbGxiYWNrKSk7XG4gIH1cbiAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgSVBDIGZhaWx1cmVcbiAgICB9XG4gIH1cbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KGNsZWFuKTtcbiAgbWVtU3RvcmUuc2V0KFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBzYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0dGVyOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXR0ZXIoKSkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBNb29uRGVmLCBPcmJpdGFsRWxlbWVudHMsIFZlYzIgfSBmcm9tICcuLi90eXBlcyc7XG5cbi8qKlxuICogSW52ZXJzZS1zcXVhcmUgZ3Jhdml0YXRpb25hbCBhY2NlbGVyYXRpb246IGEgPSAtbXUgKiByX3ZlYyAvIHxyfF4zICsgZXh0ZXJuYWxBY2NlbFxuICovXG5leHBvcnQgZnVuY3Rpb24gZ3Jhdml0eUFjY2VsKHg6IG51bWJlciwgeTogbnVtYmVyLCBtdTogbnVtYmVyLCBleHRYID0gMCwgZXh0WSA9IDApOiBWZWMyIHtcbiAgY29uc3QgcjIgPSB4ICogeCArIHkgKiB5O1xuICBjb25zdCByID0gTWF0aC5zcXJ0KE1hdGgubWF4KHIyLCAxZS00KSk7XG4gIGNvbnN0IGludlIzID0gMSAvIChyICogciAqIHIpO1xuICByZXR1cm4ge1xuICAgIHg6IC1tdSAqIHggKiBpbnZSMyArIGV4dFgsXG4gICAgeTogLW11ICogeSAqIGludlIzICsgZXh0WSxcbiAgfTtcbn1cblxuLyoqXG4gKiA0dGgtT3JkZXIgUnVuZ2UtS3V0dGEgKFJLNCkgc3RlcCBmb3IgaGlnaC1wcmVjaXNpb24gZW5lcmd5ICYgYW5ndWxhciBtb21lbnR1bSBjb25zZXJ2YXRpb24uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzdGVwUks0KFxuICBwb3M6IFZlYzIsXG4gIHZlbDogVmVjMixcbiAgbXU6IG51bWJlcixcbiAgZHQ6IG51bWJlcixcbiAgZXh0QWNjZWw6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfVxuKTogeyBwb3M6IFZlYzI7IHZlbDogVmVjMiB9IHtcbiAgY29uc3QgYTEgPSBncmF2aXR5QWNjZWwocG9zLngsIHBvcy55LCBtdSwgZXh0QWNjZWwueCwgZXh0QWNjZWwueSk7XG4gIGNvbnN0IGsxeCA9IHZlbC54O1xuICBjb25zdCBrMXkgPSB2ZWwueTtcbiAgY29uc3QgazF2eCA9IGExLng7XG4gIGNvbnN0IGsxdnkgPSBhMS55O1xuXG4gIGNvbnN0IHgyID0gcG9zLnggKyAwLjUgKiBkdCAqIGsxeDtcbiAgY29uc3QgeTIgPSBwb3MueSArIDAuNSAqIGR0ICogazF5O1xuICBjb25zdCB2eDIgPSB2ZWwueCArIDAuNSAqIGR0ICogazF2eDtcbiAgY29uc3QgdnkyID0gdmVsLnkgKyAwLjUgKiBkdCAqIGsxdnk7XG4gIGNvbnN0IGEyID0gZ3Jhdml0eUFjY2VsKHgyLCB5MiwgbXUsIGV4dEFjY2VsLngsIGV4dEFjY2VsLnkpO1xuICBjb25zdCBrMnggPSB2eDI7XG4gIGNvbnN0IGsyeSA9IHZ5MjtcbiAgY29uc3QgazJ2eCA9IGEyLng7XG4gIGNvbnN0IGsydnkgPSBhMi55O1xuXG4gIGNvbnN0IHgzID0gcG9zLnggKyAwLjUgKiBkdCAqIGsyeDtcbiAgY29uc3QgeTMgPSBwb3MueSArIDAuNSAqIGR0ICogazJ5O1xuICBjb25zdCB2eDMgPSB2ZWwueCArIDAuNSAqIGR0ICogazJ2eDtcbiAgY29uc3QgdnkzID0gdmVsLnkgKyAwLjUgKiBkdCAqIGsydnk7XG4gIGNvbnN0IGEzID0gZ3Jhdml0eUFjY2VsKHgzLCB5MywgbXUsIGV4dEFjY2VsLngsIGV4dEFjY2VsLnkpO1xuICBjb25zdCBrM3ggPSB2eDM7XG4gIGNvbnN0IGszeSA9IHZ5MztcbiAgY29uc3QgazN2eCA9IGEzLng7XG4gIGNvbnN0IGszdnkgPSBhMy55O1xuXG4gIGNvbnN0IHg0ID0gcG9zLnggKyBkdCAqIGszeDtcbiAgY29uc3QgeTQgPSBwb3MueSArIGR0ICogazN5O1xuICBjb25zdCB2eDQgPSB2ZWwueCArIGR0ICogazN2eDtcbiAgY29uc3Qgdnk0ID0gdmVsLnkgKyBkdCAqIGszdnk7XG4gIGNvbnN0IGE0ID0gZ3Jhdml0eUFjY2VsKHg0LCB5NCwgbXUsIGV4dEFjY2VsLngsIGV4dEFjY2VsLnkpO1xuICBjb25zdCBrNHggPSB2eDQ7XG4gIGNvbnN0IGs0eSA9IHZ5NDtcbiAgY29uc3QgazR2eCA9IGE0Lng7XG4gIGNvbnN0IGs0dnkgPSBhNC55O1xuXG4gIHJldHVybiB7XG4gICAgcG9zOiB7XG4gICAgICB4OiBwb3MueCArIChkdCAvIDYpICogKGsxeCArIDIgKiBrMnggKyAyICogazN4ICsgazR4KSxcbiAgICAgIHk6IHBvcy55ICsgKGR0IC8gNikgKiAoazF5ICsgMiAqIGsyeSArIDIgKiBrM3kgKyBrNHkpLFxuICAgIH0sXG4gICAgdmVsOiB7XG4gICAgICB4OiB2ZWwueCArIChkdCAvIDYpICogKGsxdnggKyAyICogazJ2eCArIDIgKiBrM3Z4ICsgazR2eCksXG4gICAgICB5OiB2ZWwueSArIChkdCAvIDYpICogKGsxdnkgKyAyICogazJ2eSArIDIgKiBrM3Z5ICsgazR2eSksXG4gICAgfSxcbiAgfTtcbn1cblxuLyoqXG4gKiBBbmFseXRpYyBLZXBsZXJpYW4gb3JiaXRhbCBlbGVtZW50cyBmcm9tIHN0YXRlIHZlY3RvcnMgKHIsIHYpIGFyb3VuZCBjZW50cmFsIGJvZHkgbXUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlT3JiaXRhbEVsZW1lbnRzKHBvczogVmVjMiwgdmVsOiBWZWMyLCBtdTogbnVtYmVyKTogT3JiaXRhbEVsZW1lbnRzIHtcbiAgY29uc3QgciA9IE1hdGguaHlwb3QocG9zLngsIHBvcy55KTtcbiAgY29uc3QgdjIgPSB2ZWwueCAqIHZlbC54ICsgdmVsLnkgKiB2ZWwueTtcbiAgY29uc3Qgc3BlZWQgPSBNYXRoLnNxcnQodjIpO1xuXG4gIC8vIFNwZWNpZmljIG9yYml0YWwgZW5lcmd5OiBlcHMgPSB2XjIgLyAyIC0gbXUgLyByXG4gIGNvbnN0IGVuZXJneSA9IDAuNSAqIHYyIC0gbXUgLyBNYXRoLm1heChyLCAxZS0zKTtcblxuICAvLyBTcGVjaWZpYyBhbmd1bGFyIG1vbWVudHVtIHNjYWxhciAoei1jb21wb25lbnQpOiBoID0geCp2eSAtIHkqdnhcbiAgY29uc3QgaCA9IHBvcy54ICogdmVsLnkgLSBwb3MueSAqIHZlbC54O1xuXG4gIC8vIEVjY2VudHJpY2l0eSB2ZWN0b3I6IGVfdmVjID0gKHYgeCBoX3ZlYykgLyBtdSAtIHJfdmVjIC8gclxuICAvLyBJbiAyRCB3aXRoIGhfdmVjID0gKDAsIDAsIGgpOiB2IHggaF92ZWMgPSAodnkgKiBoLCAtdnggKiBoKVxuICBjb25zdCBleCA9ICh2ZWwueSAqIGgpIC8gbXUgLSBwb3MueCAvIE1hdGgubWF4KHIsIDFlLTMpO1xuICBjb25zdCBleSA9ICgtdmVsLnggKiBoKSAvIG11IC0gcG9zLnkgLyBNYXRoLm1heChyLCAxZS0zKTtcbiAgY29uc3QgZSA9IE1hdGguaHlwb3QoZXgsIGV5KTtcblxuICBjb25zdCBpc0JvdW5kID0gZW5lcmd5IDwgLTFlLTMgJiYgZSA8IDAuOTk1O1xuICBjb25zdCBhID0gTWF0aC5hYnMoZW5lcmd5KSA+IDFlLTUgPyAtbXUgLyAoMiAqIGVuZXJneSkgOiBJbmZpbml0eTtcblxuICAvLyBTZW1pLWxhdHVzIHJlY3R1bSBwID0gaF4yIC8gbXUgLT4gYWNjdXJhdGUgcGVyaWFwc2lzIGV2ZW4gZm9yIG5lYXItcGFyYWJvbGljXG4gIGNvbnN0IHAgPSAoaCAqIGgpIC8gbXU7XG4gIGNvbnN0IHBlcmlhcHNpcyA9IHAgLyAoMSArIGUpO1xuICBjb25zdCBhcG9hcHNpcyA9IGlzQm91bmQgPyBhICogKDEgKyBlKSA6IEluZmluaXR5O1xuXG4gIC8vIEtlcGxlcidzIDNyZCBMYXc6IFQgPSAyICogcGkgKiBzcXJ0KGFeMyAvIG11KVxuICBjb25zdCBwZXJpb2QgPSBpc0JvdW5kICYmIGEgPiAwID8gMiAqIE1hdGguUEkgKiBNYXRoLnNxcnQoKGEgKiBhICogYSkgLyBtdSkgOiBJbmZpbml0eTtcbiAgY29uc3QgYXJnUGVyaWFwc2lzID0gTWF0aC5hdGFuMihleSwgZXgpO1xuXG4gIHJldHVybiB7XG4gICAgcixcbiAgICBzcGVlZCxcbiAgICBlbmVyZ3ksXG4gICAgYW5ndWxhck1vbWVudHVtOiBoLFxuICAgIGVjY2VudHJpY2l0eTogZSxcbiAgICBlY2NWZWM6IHsgeDogZXgsIHk6IGV5IH0sXG4gICAgc2VtaU1ham9yQXhpczogYSxcbiAgICBwZXJpYXBzaXMsXG4gICAgYXBvYXBzaXMsXG4gICAgcGVyaW9kLFxuICAgIGFyZ1BlcmlhcHNpcyxcbiAgICBpc0JvdW5kLFxuICAgIHN3ZWVwUmF0ZTogTWF0aC5hYnMoaCkgKiAwLjUsXG4gIH07XG59XG5cbi8qKlxuICogU2FtcGxlIGNsb3NlZCBlbGxpcHNlIHBvaW50cyBhbmFseXRpY2FsbHkgZm9yIGNyaXNwLCB6ZXJvLWppdHRlciBvcmJpdGFsIHJlbmRlcmluZy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNhbXBsZUJvdW5kRWxsaXBzZShlbDogT3JiaXRhbEVsZW1lbnRzLCBzZWdtZW50cyA9IDEyOCk6IFZlYzJbXSB7XG4gIGlmICghZWwuaXNCb3VuZCB8fCAhTnVtYmVyLmlzRmluaXRlKGVsLnNlbWlNYWpvckF4aXMpIHx8IGVsLnNlbWlNYWpvckF4aXMgPD0gMCkge1xuICAgIHJldHVybiBbXTtcbiAgfVxuICBjb25zdCBhID0gZWwuc2VtaU1ham9yQXhpcztcbiAgY29uc3QgZSA9IE1hdGgubWluKGVsLmVjY2VudHJpY2l0eSwgMC45ODUpO1xuICBjb25zdCBiID0gYSAqIE1hdGguc3FydChNYXRoLm1heCgxIC0gZSAqIGUsIDFlLTUpKTtcbiAgY29uc3QgYyA9IGEgKiBlOyAvLyBmb2N1cyBvZmZzZXQgZnJvbSBjZW50ZXJcbiAgY29uc3QgY29zVyA9IE1hdGguY29zKGVsLmFyZ1BlcmlhcHNpcyk7XG4gIGNvbnN0IHNpblcgPSBNYXRoLnNpbihlbC5hcmdQZXJpYXBzaXMpO1xuXG4gIC8vIENlbnRlciBvZiBlbGxpcHNlIHJlbGF0aXZlIHRvIGZvY3VzIGF0ICgwLDApIGlzIGF0IC1jIGFsb25nIHBlcmlhcHNpcyBkaXJlY3Rpb25cbiAgY29uc3QgY3ggPSAtYyAqIGNvc1c7XG4gIGNvbnN0IGN5ID0gLWMgKiBzaW5XO1xuXG4gIGNvbnN0IHB0czogVmVjMltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ21lbnRzOyBpKyspIHtcbiAgICBjb25zdCBFID0gKGkgLyBzZWdtZW50cykgKiBNYXRoLlBJICogMjtcbiAgICBjb25zdCBseCA9IGEgKiBNYXRoLmNvcyhFKTtcbiAgICBjb25zdCBseSA9IGIgKiBNYXRoLnNpbihFKTtcbiAgICBwdHMucHVzaCh7XG4gICAgICB4OiBjeCArIGx4ICogY29zVyAtIGx5ICogc2luVyxcbiAgICAgIHk6IGN5ICsgbHggKiBzaW5XICsgbHkgKiBjb3NXLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiBwdHM7XG59XG5cbi8qKlxuICogRm9yd2FyZCBSSzQgdHJhamVjdG9yeSBwcmV2aWV3IGZvciB1bmJvdW5kL2h5cGVyYm9saWMgb3IgcGxhbmV0LWltcGFjdCBwYXRocy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHByZWRpY3RUcmFqZWN0b3J5UG9pbnRzKFxuICBwb3M6IFZlYzIsXG4gIHZlbDogVmVjMixcbiAgbXU6IG51bWJlcixcbiAgcGxhbmV0UmFkaXVzOiBudW1iZXIsXG4gIG1heFN0ZXBzID0gMTYwLFxuICBzdGVwRHQgPSAwLjA4XG4pOiB7IHBvaW50czogVmVjMltdOyBpbXBhY3RzUGxhbmV0OiBib29sZWFuIH0ge1xuICBjb25zdCBwdHM6IFZlYzJbXSA9IFt7IHg6IHBvcy54LCB5OiBwb3MueSB9XTtcbiAgbGV0IHAgPSB7IHg6IHBvcy54LCB5OiBwb3MueSB9O1xuICBsZXQgdiA9IHsgeDogdmVsLngsIHk6IHZlbC55IH07XG4gIGxldCBpbXBhY3RzUGxhbmV0ID0gZmFsc2U7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBtYXhTdGVwczsgaSsrKSB7XG4gICAgY29uc3QgbmV4dCA9IHN0ZXBSSzQocCwgdiwgbXUsIHN0ZXBEdCk7XG4gICAgcCA9IG5leHQucG9zO1xuICAgIHYgPSBuZXh0LnZlbDtcbiAgICBwdHMucHVzaChwKTtcbiAgICBjb25zdCByID0gTWF0aC5oeXBvdChwLngsIHAueSk7XG4gICAgaWYgKHIgPD0gcGxhbmV0UmFkaXVzICsgNikge1xuICAgICAgaW1wYWN0c1BsYW5ldCA9IHRydWU7XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaWYgKHIgPiA5MDApIGJyZWFrO1xuICB9XG4gIHJldHVybiB7IHBvaW50czogcHRzLCBpbXBhY3RzUGxhbmV0IH07XG59XG5cbi8qKlxuICogRXhhY3QgS2VwbGVyaWFuIG1vb24gbW90aW9uOiBhbmd1bGFyIHNwZWVkID0gc3FydChtdSAvIHJeMykgLT4gVCA9IDIqcGkqc3FydChyXjMgLyBtdSkuXG4gKiBDb3VudGVyLWNsb2Nrd2lzZSBpbiBzY3JlZW4gc3BhY2UgKG5lZ2F0aXZlIGFuZ2xlIHJhdGUgYmVjYXVzZSArWSBpcyBkb3duKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVNb29uU3RhdGUobW9vbjogTW9vbkRlZiwgc2ltVGltZTogbnVtYmVyLCBtdTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYW5nbGU6IG51bWJlcjsgcGVyaW9kOiBudW1iZXIgfSB7XG4gIGNvbnN0IHIgPSBtb29uLm9yYml0UmFkaXVzO1xuICBjb25zdCBvbWVnYSA9IE1hdGguc3FydChtdSAvIChyICogciAqIHIpKTtcbiAgY29uc3QgcGVyaW9kID0gKDIgKiBNYXRoLlBJKSAvIG9tZWdhO1xuICBjb25zdCBhbmdsZSA9IG1vb24uaW5pdGlhbEFuZ2xlIC0gb21lZ2EgKiBzaW1UaW1lO1xuICByZXR1cm4ge1xuICAgIHg6IHIgKiBNYXRoLmNvcyhhbmdsZSksXG4gICAgeTogciAqIE1hdGguc2luKGFuZ2xlKSxcbiAgICBhbmdsZSxcbiAgICBwZXJpb2QsXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgZXhhY3Qgc3dlcHQgdHJpYW5nbGUtZmFuIGFyZWEgZnJvbSB0aGUgcGxhbmV0IG9yaWdpbiAoMCwwKSBhY3Jvc3MgYSBwb2x5bGluZS5cbiAqIERlbW9uc3RyYXRlcyBLZXBsZXIncyAybmQgTGF3OiBlcXVhbCBhcmVhcyBpbiBlcXVhbCB0aW1lIGludGVydmFscy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVXZWRnZUFyZWEocG9pbnRzOiBWZWMyW10pOiBudW1iZXIge1xuICBpZiAocG9pbnRzLmxlbmd0aCA8IDIpIHJldHVybiAwO1xuICBsZXQgYXJlYSA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IHAwID0gcG9pbnRzW2ldO1xuICAgIGNvbnN0IHAxID0gcG9pbnRzW2kgKyAxXTtcbiAgICBhcmVhICs9IE1hdGguYWJzKHAwLnggKiBwMS55IC0gcDAueSAqIHAxLngpICogMC41O1xuICB9XG4gIHJldHVybiBhcmVhO1xufVxuIiwgImltcG9ydCB7IEJ1cm5EaXJlY3Rpb24sIGdhbWVFdmVudHMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHsgZ2V0VXBncmFkZUNvc3QsIFVQR1JBREVfQ0FUQUxPRyB9IGZyb20gJy4uL2RhdGEvbWlzc2lvbnMnO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IFNhdmVEYXRhLCBUZWxlbWV0cnlTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZGVicmllZk92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1vdmVybGF5JykhO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICBwcml2YXRlIGhlbHBPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtb3ZlcmxheScpITtcblxuICBwcml2YXRlIG1pc3Npb25LaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW1pc3Npb24ta2lja2VyJykhO1xuICBwcml2YXRlIG1pc3Npb25UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi10aXRsZScpITtcbiAgcHJpdmF0ZSBtb29uQmFkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb29uLWJhZGdlcycpITtcbiAgcHJpdmF0ZSBmbGFyZUJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmbGFyZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgZmxhcmVCYW5uZXJUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsYXJlLWJhbm5lci10ZXh0JykhO1xuXG4gIHByaXZhdGUgZnVlbFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZnVlbC1wY3QnKSE7XG4gIHByaXZhdGUgZnVlbEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZnVlbC1iYXInKSE7XG4gIHByaXZhdGUgcGVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBlJykhO1xuICBwcml2YXRlIGFwVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcCcpITtcbiAgcHJpdmF0ZSBwZXJpb2RWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBlcmlvZCcpITtcbiAgcHJpdmF0ZSBzd2VlcFZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3dlZXAnKSE7XG4gIHByaXZhdGUgYnVybkNvc3RMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVybi1jb3N0JykhO1xuICBwcml2YXRlIGNvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb250cm9sLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHdhcnBCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLndhcnAtYnRuJykpO1xuICBwcml2YXRlIGJ1cm5CdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmJ1cm4tYnRuJykpO1xuXG4gIHByaXZhdGUgZGVicmllZktpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWtpY2tlcicpITtcbiAgcHJpdmF0ZSBkZWJyaWVmVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi10aXRsZScpITtcbiAgcHJpdmF0ZSBkZWJyaWVmU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVicmllZi1zdGF0cycpITtcbiAgcHJpdmF0ZSBkZWJyaWVmQ3JlZGl0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWJyaWVmLWNyZWRpdHMnKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICBwcml2YXRlIGJ0bk5leHRNaXNzaW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LW1pc3Npb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGdhbWVvdmVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItdGl0bGUnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJSZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItcmVhc29uJykhO1xuXG4gIHByaXZhdGUgbGFzdE1vb25LZXkgPSAnJztcbiAgcHJpdmF0ZSBjdXJyZW50U2F2ZTogU2F2ZURhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5iaW5kRG9tRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kR2FtZUV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ0RyYWcgb24gY2hhcnQgdG8gcGxvdCBcdTAzOTR2IGJ1cm4gXHUyMDIyIFRhcCBidXJuIHBhZCBmb3IgcXVpY2sgaW1wdWxzZSdcbiAgICAgIDogJ0RyYWcgb24gY2hhcnQgdG8gcGxvdCBcdTAzOTR2IGJ1cm4gXHUyMDIyIDEvMi8zIFdhcnAgXHUyMDIyIFNwYWNlIFBhdXNlIFx1MjAyMiBSIFJlc2V0JztcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcbiAgICBjb25zdCB0cmlnZ2VyU3RhcnQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGFydGVkKSByZXR1cm47XG4gICAgICB0aGlzLnN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudWlMYXllci5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpzdGFydCcpO1xuICAgIH07XG5cbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTdGFydCk7XG5cbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wIG9uIHRvdWNoL21vYmlsZSBvciBwcmVzc2luZyBFbnRlci9TcGFjZVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdHJpZ2dlclN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc3RhcnRlZCAmJiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0cmlnZ2VyU3RhcnQoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFdhcnAgYnV0dG9uc1xuICAgIHRoaXMud2FycEJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgY29uc3Qgd2FycCA9IE51bWJlcihidG4uZGF0YXNldC53YXJwID8/IDEpO1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOndhcnAnLCB3YXJwKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUXVpY2sgYnVybiBidXR0b25zIHdpdGggaG92ZXIgcHJldmlld1xuICAgIHRoaXMuYnVybkJ1dHRvbnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBjb25zdCBkaXIgPSBidG4uZGF0YXNldC5idXJuIGFzIEJ1cm5EaXJlY3Rpb247XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmVudGVyJywgKCkgPT4ge1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnF1aWNrQnVyblByZXZpZXcnLCBkaXIpO1xuICAgICAgfSk7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnF1aWNrQnVyblByZXZpZXcnLCBudWxsKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpxdWlja0J1cm4nLCBkaXIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgdXRpbGl0aWVzXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmRlYnJpZWZPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6cmVzZXQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTp0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhlbHAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnBhdXNlVG9nZ2xlJywgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWhlbHAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuaGVscE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgZ2FtZUV2ZW50cy5lbWl0KCd1aTpwYXVzZVRvZ2dsZScsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIERlYnJpZWYgLyBHYW1lT3ZlciBidXR0b25zXG4gICAgdGhpcy5idG5OZXh0TWlzc2lvbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5kZWJyaWVmT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOm5leHRNaXNzaW9uJyk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1taXNzaW9uJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmRlYnJpZWZPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIGdhbWVFdmVudHMuZW1pdCgndWk6cmVwbGF5TWlzc2lvbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeS1taXNzaW9uJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOnJlc2V0Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHYW1lRXZlbnRzKCk6IHZvaWQge1xuICAgIGdhbWVFdmVudHMub24oJ3RlbGVtZXRyeTp1cGRhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXJUZWxlbWV0cnkoc25hcCkpO1xuXG4gICAgZ2FtZUV2ZW50cy5vbignc2F2ZTp1cGRhdGVkJywgKHNhdmUpID0+IHtcbiAgICAgIHRoaXMuY3VycmVudFNhdmUgPSBzYXZlO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc2F2ZS5tdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgICAgaWYgKHRoaXMuZGVicmllZk92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCd2aXNpYmxlJykpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlcyhzYXZlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGdhbWVFdmVudHMub24oJ21pc3Npb246Y29tcGxldGUnLCAocGF5bG9hZCkgPT4ge1xuICAgICAgdGhpcy5jdXJyZW50U2F2ZSA9IHBheWxvYWQuc2F2ZTtcbiAgICAgIHRoaXMuZGVicmllZktpY2tlci50ZXh0Q29udGVudCA9IHBheWxvYWQuaXNGaW5hbE1pc3Npb25cbiAgICAgICAgPyAnQUxMIFNFQ1RPUlMgU1VSVkVZRUQnXG4gICAgICAgIDogYE1JU1NJT04gMCR7cGF5bG9hZC5taXNzaW9uSW5kZXggKyAxfSBDTEVBUkVEYDtcbiAgICAgIHRoaXMuZGVicmllZlRpdGxlLnRleHRDb250ZW50ID0gcGF5bG9hZC5taXNzaW9uVGl0bGU7XG4gICAgICB0aGlzLmRlYnJpZWZTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPkZ1ZWwgTGVmdDogPHN0cm9uZz4ke01hdGgucm91bmQocGF5bG9hZC5mdWVsUmVtYWluaW5nUGN0KX0lPC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8c3Bhbj5NaXNzaW9uIFNjb3JlOiA8c3Ryb25nPiske3BheWxvYWQuc2NvcmVFYXJuZWR9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgICA8c3Bhbj5DcmVkaXRzIEVhcm5lZDogPHN0cm9uZz4rJHtwYXlsb2FkLmNyZWRpdHNFYXJuZWR9PC9zdHJvbmc+PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIHRoaXMuYnRuTmV4dE1pc3Npb24udGV4dENvbnRlbnQgPSBwYXlsb2FkLmlzRmluYWxNaXNzaW9uID8gJ05FVyBDQU1QQUlHTicgOiAnTkVYVCBNSVNTSU9OJztcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMocGF5bG9hZC5zYXZlKTtcbiAgICAgIHRoaXMuZGVicmllZk92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0pO1xuXG4gICAgZ2FtZUV2ZW50cy5vbignbWlzc2lvbjpmYWlsZWQnLCAocGF5bG9hZCkgPT4ge1xuICAgICAgdGhpcy5nYW1lb3ZlclRpdGxlLnRleHRDb250ZW50ID0gcGF5bG9hZC50aXRsZTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJSZWFzb24udGV4dENvbnRlbnQgPSBwYXlsb2FkLnJlYXNvbjtcbiAgICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGVsZW1ldHJ5KHNuYXA6IFRlbGVtZXRyeVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uS2lja2VyLnRleHRDb250ZW50ID0gc25hcC5taXNzaW9uQ29kZTtcbiAgICB0aGlzLm1pc3Npb25UaXRsZS50ZXh0Q29udGVudCA9IHNuYXAubWlzc2lvblRpdGxlO1xuXG4gICAgY29uc3QgbW9vbktleSA9IHNuYXAubW9vbnMubWFwKChtKSA9PiBgJHttLmlkfToke20ucGhvdG9ncmFwaGVkID8gMSA6IDB9YCkuam9pbignfCcpO1xuICAgIGlmIChtb29uS2V5ICE9PSB0aGlzLmxhc3RNb29uS2V5KSB7XG4gICAgICB0aGlzLmxhc3RNb29uS2V5ID0gbW9vbktleTtcbiAgICAgIHRoaXMubW9vbkJhZGdlcy5pbm5lckhUTUwgPSBzbmFwLm1vb25zXG4gICAgICAgIC5tYXAoXG4gICAgICAgICAgKG0pID0+IGBcbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1vb24tYmFkZ2UgJHttLnBob3RvZ3JhcGhlZCA/ICdjYXB0dXJlZCcgOiAnJ31cIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZG90XCI+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4+JHttLm5hbWV9ICR7bS5waG90b2dyYXBoZWQgPyAnXHUyNzEzJyA6ICcnfTwvc3Bhbj5cbiAgICAgICAgICA8L3NwYW4+YFxuICAgICAgICApXG4gICAgICAgIC5qb2luKCcnKTtcbiAgICB9XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzbmFwLmZ1ZWwgLyBNYXRoLm1heChzbmFwLm1heEZ1ZWwsIDEpKSAqIDEwMCkpO1xuICAgIHRoaXMuZnVlbFBjdC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQocGN0KX0lYDtcbiAgICB0aGlzLmZ1ZWxCYXIuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmZ1ZWxCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgcGN0IDwgMjIpO1xuXG4gICAgY29uc3QgZWwgPSBzbmFwLmVsZW1lbnRzO1xuICAgIHRoaXMucGVWYWwudGV4dENvbnRlbnQgPSBOdW1iZXIuaXNGaW5pdGUoZWwucGVyaWFwc2lzKSA/IGAke01hdGgucm91bmQoZWwucGVyaWFwc2lzKX0ga21gIDogJ0VTQyc7XG4gICAgdGhpcy5hcFZhbC50ZXh0Q29udGVudCA9IGVsLmlzQm91bmQgJiYgTnVtYmVyLmlzRmluaXRlKGVsLmFwb2Fwc2lzKSA/IGAke01hdGgucm91bmQoZWwuYXBvYXBzaXMpfSBrbWAgOiAnRVNDJztcbiAgICB0aGlzLnBlcmlvZFZhbC50ZXh0Q29udGVudCA9IGVsLmlzQm91bmQgJiYgTnVtYmVyLmlzRmluaXRlKGVsLnBlcmlvZCkgPyBgJHtlbC5wZXJpb2QudG9GaXhlZCgxKX0gc2AgOiAnVU5CT1VORCc7XG4gICAgdGhpcy5zd2VlcFZhbC50ZXh0Q29udGVudCA9IGAkeyhlbC5zd2VlcFJhdGUgLyAxMDAwKS50b0ZpeGVkKDEpfWtgO1xuICAgIHRoaXMuYnVybkNvc3RMYWJlbC50ZXh0Q29udGVudCA9IGAtJHtzbmFwLnF1aWNrQnVybkZ1ZWxDb3N0UGN0LnRvRml4ZWQoMCl9JWA7XG5cbiAgICB0aGlzLndhcnBCdXR0b25zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdyA9IE51bWJlcihidG4uZGF0YXNldC53YXJwID8/IDEpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHcgPT09IHNuYXAudGltZVdhcnApO1xuICAgIH0pO1xuXG4gICAgaWYgKHNuYXAuZmxhcmVQaGFzZSA9PT0gJ3dhcm5pbmcnKSB7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuZmxhcmVCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gYFNPTEFSIEZMQVJFIElOICR7c25hcC5mbGFyZUNvdW50ZG93bi50b0ZpeGVkKDEpfXNgO1xuICAgIH0gZWxzZSBpZiAoc25hcC5mbGFyZVBoYXNlID09PSAnYWN0aXZlJykge1xuICAgICAgdGhpcy5mbGFyZUJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyVGV4dC50ZXh0Q29udGVudCA9ICdTT0xBUiBGTEFSRSBHVVNUIEFDVElWRSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZsYXJlQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVzKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5kZWJyaWVmQ3JlZGl0cy50ZXh0Q29udGVudCA9IGAke3NhdmUuY3JlZGl0c31gO1xuICAgIHRoaXMudXBncmFkZUdyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgVVBHUkFERV9DQVRBTE9HKSB7XG4gICAgICBjb25zdCBsdmwgPSBzYXZlLnVwZ3JhZGVzW2l0ZW0ua2V5XTtcbiAgICAgIGNvbnN0IG1heGVkID0gbHZsID49IGl0ZW0ubWF4TGV2ZWw7XG4gICAgICBjb25zdCBjb3N0ID0gZ2V0VXBncmFkZUNvc3QoaXRlbSwgbHZsKTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9ICFtYXhlZCAmJiBzYXZlLmNyZWRpdHMgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLW5hbWVcIj4ke2l0ZW0ubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1sdmxcIj5UaWVyICR7bHZsfSAvICR7aXRlbS5tYXhMZXZlbH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1kZXNjXCI+JHtpdGVtLmRlc2N9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3VwZ3JhZGUtYnV5LWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gbWF4ZWQgPyAnTUFYIFRJRVInIDogYEVRVUlQICgke2Nvc3R9IENSKWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICBnYW1lRXZlbnRzLmVtaXQoJ3VpOmJ1eVVwZ3JhZGUnLCBpdGVtLmtleSk7XG4gICAgICB9KTtcblxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy51cGdyYWRlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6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QUFPO0FBQ0wsYUFBSyxZQUFZLFVBQVUsT0FBTyxTQUFTO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLE1BQXNCO0FBQzNDLFdBQUssZUFBZSxjQUFjLEdBQUcsS0FBSyxPQUFPO0FBQ2pELFdBQUssWUFBWSxZQUFZO0FBRTdCLGlCQUFXLFFBQVEsaUJBQWlCO0FBQ2xDLGNBQU0sTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ2xDLGNBQU0sUUFBUSxPQUFPLEtBQUs7QUFDMUIsY0FBTSxPQUFPLGVBQWUsTUFBTSxHQUFHO0FBQ3JDLGNBQU0sWUFBWSxDQUFDLFNBQVMsS0FBSyxXQUFXO0FBRTVDLGNBQU0sT0FBTyxTQUFTLGNBQWMsS0FBSztBQUN6QyxhQUFLLFlBQVk7QUFDakIsYUFBSyxZQUFZO0FBQUE7QUFBQSxzQ0FFZSxLQUFLLElBQUk7QUFBQSwwQ0FDTCxHQUFHLE1BQU0sS0FBSyxRQUFRO0FBQUEsc0NBQzFCLEtBQUssSUFBSTtBQUFBO0FBQUE7QUFJekMsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksWUFBWTtBQUNoQixZQUFJLFdBQVcsQ0FBQztBQUNoQixZQUFJLGNBQWMsUUFBUSxhQUFhLFVBQVUsSUFBSTtBQUNyRCxZQUFJLGlCQUFpQixTQUFTLE1BQU07QUFDbEMsdUJBQWEsS0FBSyxVQUFVO0FBQzVCLHFCQUFXLEtBQUssaUJBQWlCLEtBQUssR0FBRztBQUFBLFFBQzNDLENBQUM7QUFFRCxhQUFLLFlBQVksR0FBRztBQUNwQixhQUFLLFlBQVksWUFBWSxJQUFJO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FUelFBLE1BQUksY0FBYztBQUVsQixNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLE9BQU8sT0FBTyxjQUFjO0FBQUEsTUFDNUIsUUFBUSxPQUFPLGVBQWU7QUFBQSxJQUNoQztBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVk7QUFBQSxFQUNqQztBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQU8saUJBQWlCLG9CQUFvQixDQUFDLFVBQVU7QUFDckQsVUFBTSxlQUFlO0FBQUEsRUFDdkIsQ0FBQztBQUVELE1BQU8sZUFBUTsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
