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

  // ../tmp/pf-build-phaser-shim-VVuDcc/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VVuDcc/phaser-global-shim.cjs"(exports, module) {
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
          _releaseHtml5Audio: function(audio2) {
            var self = this || Howler3;
            if (audio2._unlocked) {
              self._html5AudioPool.push(audio2);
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

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    lastOilTime = 0;
    init(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      if (!this.bgm) {
        this.bgm = new import_howler.Howl({
          src: ["assets/audio/bgm_warehouse.mp3"],
          loop: true,
          volume: 0.28,
          preload: true
        });
      }
      const names = [
        "elastic_bounce",
        "magnetic_lock",
        "crate_collect",
        "oil_slide",
        "launch",
        "wall_bump",
        "ui_click",
        "level_complete"
      ];
      for (const name of names) {
        if (!this.sfx[name]) {
          this.sfx[name] = new import_howler.Howl({
            src: [`assets/audio/${name}.wav`],
            volume: name === "ui_click" ? 0.35 : name === "oil_slide" ? 0.32 : 0.55,
            preload: true
          });
        }
      }
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
        if (this.bgm && !this.bgm.playing() && !this.muted) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(name, rate = 1, volumeScale = 1) {
      if (this.muted || !this.unlocked) return;
      const now = performance.now();
      if (name === "oil_slide") {
        if (now - this.lastOilTime < 380) return;
        this.lastOilTime = now;
      }
      const sound = this.sfx[name];
      if (!sound) return;
      const id = sound.play();
      sound.rate(Math.max(0.7, Math.min(1.4, rate)), id);
      const baseVol = name === "ui_click" ? 0.35 : name === "oil_slide" ? 0.32 : 0.55;
      sound.volume(Math.min(1, baseVol * volumeScale), id);
    }
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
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
  var audio = new AudioManager();

  // src/platform.ts
  var STORAGE_KEY = "bumper_bot_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestUnlocked: 1,
    completedLevels: [],
    bestScore: 0,
    muted: false
  };
  var memStore = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    return memStore.has(key) ? memStore.get(key) : fallback;
  }
  function writeLocalFallback(key, value) {
    memStore.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const obj = raw;
    const completed = Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((n) => Number.isFinite(n) && n >= 1 && n <= 5) : [];
    return {
      schemaVersion: 1,
      highestUnlocked: typeof obj.highestUnlocked === "number" && Number.isFinite(obj.highestUnlocked) ? Math.max(1, Math.min(5, Math.floor(obj.highestUnlocked))) : 1,
      completedLevels: Array.from(new Set(completed)),
      bestScore: typeof obj.bestScore === "number" && Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) return sanitizeSave(result);
      } catch {
      }
    }
    return sanitizeSave(readLocalFallback(STORAGE_KEY, DEFAULT_SAVE));
  }
  async function saveProgress(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(STORAGE_KEY, clean);
        return;
      } catch {
      }
    }
    writeLocalFallback(STORAGE_KEY, clean);
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getSave()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function hideTouchGamepad() {
    window.pillowfort?.gamepad?.setControls(null);
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("warehouse_floor", "assets/backgrounds/warehouse_floor.png");
      this.load.image("bot_elastic", "assets/sprites/bot_elastic.png");
      this.load.image("bot_magnetic", "assets/sprites/bot_magnetic.png");
      this.load.image("bot_relay", "assets/sprites/bot_relay.png");
      this.load.image("crate_target", "assets/sprites/crate_target.png");
      this.load.image("crate_heavy", "assets/sprites/crate_heavy.png");
      this.load.image("oil_slick", "assets/sprites/oil_slick.png");
      this.load.image("collection_bay", "assets/sprites/collection_bay.png");
    }
    create() {
      hideTouchGamepad();
      const floorTex = this.textures.get("warehouse_floor");
      const src = floorTex?.source?.[0];
      if (src?.setWrapMode) {
        src.setWrapMode(import_phaser.default.Textures.WrapMode.REPEAT, import_phaser.default.Textures.WrapMode.REPEAT);
      } else if (src?.glTexture) {
        src.glTexture.wrapS = import_phaser.default.Textures.WrapMode.REPEAT;
        src.glTexture.wrapT = import_phaser.default.Textures.WrapMode.REPEAT;
      }
      audio.init(false);
      this.registry.set("saveData", {
        schemaVersion: 1,
        highestUnlocked: 1,
        completedLevels: [],
        bestScore: 0,
        muted: false
      });
      void loadSaveData().then((save) => {
        this.registry.set("saveData", save);
        audio.setMuted(save.muted);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "Elastic Transfer",
      subtitle: "Equal-Mass Momentum Conservation",
      hint: "Elastic Ring: A head-on hit between equal masses transfers 100% of velocity!",
      maxShots: 3,
      defaultMode: "elastic",
      defaultTreads: false,
      defaultAim: { x: 250, y: 0 },
      bodies: [
        { id: "bot_1", kind: "player", x: 185, y: 270, mass: 2, radius: 28, mode: "elastic" },
        { id: "crate_1", kind: "crate", x: 470, y: 270, mass: 2, radius: 28 }
      ],
      bays: [
        { id: "Bay A", x: 755, y: 270, size: 78 }
      ],
      oils: [],
      walls: [
        { x: 420, y: 115, w: 110, h: 22 },
        { x: 420, y: 403, w: 110, h: 22 }
      ]
    },
    {
      id: 2,
      name: "Magnetic Coupler",
      subtitle: "Perfectly Inelastic Center-of-Mass Lock",
      hint: "Heavy bot (4kg) + Elastic launches crate too fast over oil! Switch to Magnetic Coupler.",
      maxShots: 3,
      defaultMode: "magnetic",
      defaultTreads: false,
      defaultAim: { x: 310, y: 0 },
      bodies: [
        { id: "bot_1", kind: "player", x: 165, y: 270, mass: 4, radius: 31, mode: "magnetic" },
        { id: "crate_1", kind: "crate", x: 405, y: 270, mass: 2, radius: 27 }
      ],
      bays: [
        { id: "Bay A", x: 645, y: 270, size: 80 }
      ],
      oils: [
        { id: "oil_1", x: 775, y: 270, rx: 95, ry: 68, rotation: 0.1, driftAngle: 0.25 }
      ],
      walls: [
        { x: 24, y: 110, w: 912, h: 18 },
        { x: 24, y: 412, w: 912, h: 18 }
      ]
    },
    {
      id: 3,
      name: "Relay Ricochet",
      subtitle: "Two-Stage Elastic Chain Reaction",
      hint: "Use Elastic mode to strike the Relay Bot at an angle and bank the crate into Bay A.",
      maxShots: 3,
      defaultMode: "elastic",
      defaultTreads: false,
      defaultAim: { x: 320, y: -105 },
      bodies: [
        { id: "bot_1", kind: "player", x: 155, y: 375, mass: 2, radius: 28, mode: "elastic" },
        { id: "relay_1", kind: "relay", x: 445, y: 275, mass: 2, radius: 28, mode: "elastic" },
        { id: "crate_1", kind: "crate", x: 600, y: 180, mass: 2, radius: 28 }
      ],
      bays: [
        { id: "Bay A", x: 785, y: 155, size: 80 }
      ],
      oils: [
        { id: "oil_1", x: 540, y: 395, rx: 105, ry: 55, rotation: -0.18, driftAngle: 1.4 }
      ],
      walls: [
        { x: 300, y: 24, w: 26, h: 205 },
        { x: 625, y: 290, w: 26, h: 226 }
      ]
    },
    {
      id: 4,
      name: "Oil Slick Calibration",
      subtitle: "High-Traction Treads & Heavy Cargo",
      hint: "Equip High-Traction Treads to cross the oil slick cleanly and push the 5kg Heavy Crate!",
      maxShots: 3,
      defaultMode: "elastic",
      defaultTreads: true,
      defaultAim: { x: 420, y: 0 },
      bodies: [
        { id: "bot_1", kind: "player", x: 140, y: 270, mass: 4, radius: 31, mode: "elastic" },
        { id: "crate_heavy_1", kind: "heavy_crate", x: 555, y: 270, mass: 5, radius: 32 }
      ],
      bays: [
        { id: "Bay A", x: 805, y: 270, size: 82 }
      ],
      oils: [
        { id: "oil_1", x: 350, y: 270, rx: 120, ry: 78, rotation: 0.08, driftAngle: 1.55 }
      ],
      walls: [
        { x: 240, y: 115, w: 220, h: 20 },
        { x: 240, y: 405, w: 220, h: 20 }
      ]
    },
    {
      id: 5,
      name: "Dual Bay Automation",
      subtitle: "Full Warehouse Calibration",
      hint: "Dock both crates! Use Elastic hits or Magnetic Coupler + Treads across multiple launches.",
      maxShots: 4,
      defaultMode: "elastic",
      defaultTreads: true,
      defaultAim: { x: 310, y: -115 },
      bodies: [
        { id: "bot_1", kind: "player", x: 155, y: 270, mass: 3, radius: 29, mode: "elastic" },
        { id: "crate_1", kind: "crate", x: 430, y: 165, mass: 2, radius: 27 },
        { id: "crate_heavy_2", kind: "heavy_crate", x: 450, y: 375, mass: 4, radius: 31 }
      ],
      bays: [
        { id: "Bay A", x: 775, y: 145, size: 80 },
        { id: "Bay B", x: 775, y: 395, size: 82 }
      ],
      oils: [
        { id: "oil_1", x: 615, y: 155, rx: 88, ry: 55, rotation: 0.12, driftAngle: -1.35 },
        { id: "oil_2", x: 310, y: 355, rx: 85, ry: 52, rotation: -0.15, driftAngle: 1.45 }
      ],
      walls: [
        { x: 480, y: 256, w: 240, h: 28 }
      ]
    }
  ];

  // src/physics.ts
  var ARENA_WIDTH = 960;
  var ARENA_HEIGHT = 540;
  var WALL_THICKNESS = 24;
  var PX_PER_METER = 50;
  var FLOOR_FRICTION_DECAY = 0.24;
  var OIL_FRICTION_DECAY = 0.03;
  var TREADS_OIL_FRICTION_DECAY = 0.34;
  var FLOOR_LINEAR_DECEL = 16;
  var OIL_LINEAR_DECEL = 2;
  var TREADS_OIL_LINEAR_DECEL = 22;
  var STOP_SPEED_EPS = 6.5;
  var PhysicsWorld = class {
    bodies = [];
    bays = [];
    oils = [];
    walls = [];
    clusterCounter = 0;
    reset(bodies, bays, oils, walls) {
      this.bodies = bodies;
      this.bays = bays;
      this.oils = oils;
      this.walls = walls;
      this.clusterCounter = 0;
    }
    getClusterGroups() {
      const map = /* @__PURE__ */ new Map();
      const singles = [];
      for (const b of this.bodies) {
        if (b.collected) continue;
        if (b.clusterId) {
          let list = map.get(b.clusterId);
          if (!list) {
            list = [];
            map.set(b.clusterId, list);
          }
          list.push(b);
        } else {
          singles.push({
            id: `single_${b.id}`,
            members: [b],
            totalMass: b.mass,
            vx: b.vx,
            vy: b.vy,
            hasMagnetic: b.mode === "magnetic",
            hasTreads: b.treads
          });
        }
      }
      const groups = [...singles];
      for (const [cid, members] of map.entries()) {
        let totalMass = 0;
        let hasMagnetic = false;
        let hasTreads = false;
        for (const m of members) {
          totalMass += m.mass;
          if (m.mode === "magnetic") hasMagnetic = true;
          if (m.treads) hasTreads = true;
        }
        groups.push({
          id: cid,
          members,
          totalMass,
          vx: members[0].vx,
          vy: members[0].vy,
          hasMagnetic,
          hasTreads
        });
      }
      return groups;
    }
    isAnyMoving() {
      for (const b of this.bodies) {
        if (b.collected) continue;
        if (Math.hypot(b.vx, b.vy) > STOP_SPEED_EPS) return true;
      }
      return false;
    }
    getTotalMomentum() {
      let px = 0;
      let py = 0;
      for (const b of this.bodies) {
        if (b.collected) continue;
        px += b.mass * (b.vx / PX_PER_METER);
        py += b.mass * (b.vy / PX_PER_METER);
      }
      return { px, py, mag: Math.hypot(px, py) };
    }
    getTotalKE() {
      let ke = 0;
      for (const b of this.bodies) {
        if (b.collected) continue;
        const v = Math.hypot(b.vx, b.vy) / PX_PER_METER;
        ke += 0.5 * b.mass * v * v;
      }
      return ke;
    }
    isPointInOil(x, y) {
      for (const oil of this.oils) {
        const dx = x - oil.x;
        const dy = y - oil.y;
        const c = Math.cos(-oil.rotation);
        const s = Math.sin(-oil.rotation);
        const lx = dx * c - dy * s;
        const ly = dx * s + dy * c;
        const norm = lx * lx / (oil.rx * oil.rx) + ly * ly / (oil.ry * oil.ry);
        if (norm <= 1) return oil;
      }
      return null;
    }
    step(dt) {
      const events = [];
      const substeps = 4;
      const subDt = dt / substeps;
      for (let s = 0; s < substeps; s++) {
        this.stepSub(subDt, events);
      }
      return events;
    }
    stepSub(dt, events) {
      const groups = this.getClusterGroups();
      for (const g of groups) {
        let anyOnOil = false;
        let oilRef = null;
        for (const m of g.members) {
          const hitOil = this.isPointInOil(m.x, m.y);
          const wasOnOil = m.onOil;
          m.onOil = hitOil !== null;
          if (hitOil) {
            anyOnOil = true;
            oilRef = hitOil;
            if (!wasOnOil && Math.hypot(g.vx, g.vy) > 45) {
              events.push({
                type: "oil",
                x: m.x,
                y: m.y,
                impulse: Math.hypot(g.vx, g.vy),
                bodyAId: m.id,
                summary: g.hasTreads ? "TREADS ENGAGED: Oil traction stabilized" : "OIL SLICK: Low friction \u2014 skidding!"
              });
            }
          }
        }
        let vx = g.vx;
        let vy = g.vy;
        let speed = Math.hypot(vx, vy);
        if (speed > 1e-3) {
          if (anyOnOil && !g.hasTreads && oilRef && speed > 30) {
            const slipStrength = 135 * dt;
            vx += Math.cos(oilRef.driftAngle) * slipStrength;
            vy += Math.sin(oilRef.driftAngle) * slipStrength;
            speed = Math.hypot(vx, vy);
          }
          const decay = anyOnOil ? g.hasTreads ? TREADS_OIL_FRICTION_DECAY : OIL_FRICTION_DECAY : FLOOR_FRICTION_DECAY;
          const linDecel = anyOnOil ? g.hasTreads ? TREADS_OIL_LINEAR_DECEL : OIL_LINEAR_DECEL : FLOOR_LINEAR_DECEL;
          const expFactor = Math.exp(-decay * dt);
          const newSpeed = Math.max(0, speed * expFactor - linDecel * dt);
          if (newSpeed <= STOP_SPEED_EPS) {
            vx = 0;
            vy = 0;
          } else {
            const ratio = newSpeed / speed;
            vx *= ratio;
            vy *= ratio;
          }
        } else {
          vx = 0;
          vy = 0;
        }
        g.vx = vx;
        g.vy = vy;
        for (const m of g.members) {
          m.vx = vx;
          m.vy = vy;
          m.x += vx * dt;
          m.y += vy * dt;
          if (Math.hypot(vx, vy) > 12) {
            m.angle = Math.atan2(vy, vx);
          }
        }
      }
      this.resolveWallCollisions(events);
      this.resolveBodyCollisions(events);
      this.checkCollectionBays(events);
    }
    setClusterVelocity(body, vx, vy) {
      if (!body.clusterId) {
        body.vx = vx;
        body.vy = vy;
        return;
      }
      for (const b of this.bodies) {
        if (b.clusterId === body.clusterId && !b.collected) {
          b.vx = vx;
          b.vy = vy;
        }
      }
    }
    translateCluster(body, dx, dy) {
      if (!body.clusterId) {
        body.x += dx;
        body.y += dy;
        return;
      }
      for (const b of this.bodies) {
        if (b.clusterId === body.clusterId && !b.collected) {
          b.x += dx;
          b.y += dy;
        }
      }
    }
    getClusterMass(body) {
      if (!body.clusterId) return body.mass;
      let total = 0;
      for (const b of this.bodies) {
        if (b.clusterId === body.clusterId && !b.collected) total += b.mass;
      }
      return total;
    }
    clusterHasMagnetic(body) {
      if (!body.clusterId) return body.mode === "magnetic";
      for (const b of this.bodies) {
        if (b.clusterId === body.clusterId && !b.collected && b.mode === "magnetic") {
          return true;
        }
      }
      return false;
    }
    resolveWallCollisions(events) {
      const minX = WALL_THICKNESS;
      const maxX = ARENA_WIDTH - WALL_THICKNESS;
      const minY = WALL_THICKNESS;
      const maxY = ARENA_HEIGHT - WALL_THICKNESS;
      for (const b of this.bodies) {
        if (b.collected) continue;
        if (b.x - b.radius < minX) {
          const pen = minX - (b.x - b.radius);
          this.translateCluster(b, pen, 0);
          if (b.vx < 0) {
            const imp = Math.abs(b.vx) * this.getClusterMass(b);
            this.setClusterVelocity(b, -b.vx * 0.94, b.vy);
            if (imp > 40) {
              events.push({
                type: "wall",
                x: minX,
                y: b.y,
                impulse: imp,
                bodyAId: b.id,
                summary: "WALL REBOUND"
              });
            }
          }
        } else if (b.x + b.radius > maxX) {
          const pen = b.x + b.radius - maxX;
          this.translateCluster(b, -pen, 0);
          if (b.vx > 0) {
            const imp = Math.abs(b.vx) * this.getClusterMass(b);
            this.setClusterVelocity(b, -b.vx * 0.94, b.vy);
            if (imp > 40) {
              events.push({
                type: "wall",
                x: maxX,
                y: b.y,
                impulse: imp,
                bodyAId: b.id,
                summary: "WALL REBOUND"
              });
            }
          }
        }
        if (b.y - b.radius < minY) {
          const pen = minY - (b.y - b.radius);
          this.translateCluster(b, 0, pen);
          if (b.vy < 0) {
            const imp = Math.abs(b.vy) * this.getClusterMass(b);
            this.setClusterVelocity(b, b.vx, -b.vy * 0.94);
            if (imp > 40) {
              events.push({
                type: "wall",
                x: b.x,
                y: minY,
                impulse: imp,
                bodyAId: b.id,
                summary: "WALL REBOUND"
              });
            }
          }
        } else if (b.y + b.radius > maxY) {
          const pen = b.y + b.radius - maxY;
          this.translateCluster(b, 0, -pen);
          if (b.vy > 0) {
            const imp = Math.abs(b.vy) * this.getClusterMass(b);
            this.setClusterVelocity(b, b.vx, -b.vy * 0.94);
            if (imp > 40) {
              events.push({
                type: "wall",
                x: b.x,
                y: maxY,
                impulse: imp,
                bodyAId: b.id,
                summary: "WALL REBOUND"
              });
            }
          }
        }
        for (const w of this.walls) {
          const closestX = Math.max(w.x, Math.min(b.x, w.x + w.w));
          const closestY = Math.max(w.y, Math.min(b.y, w.y + w.h));
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          const distSq = dx * dx + dy * dy;
          if (distSq < b.radius * b.radius) {
            const dist = Math.sqrt(distSq);
            let nx = 0;
            let ny = 0;
            let pen = 0;
            if (dist > 1e-4) {
              nx = dx / dist;
              ny = dy / dist;
              pen = b.radius - dist;
            } else {
              const dl = Math.abs(b.x - w.x);
              const dr = Math.abs(w.x + w.w - b.x);
              const dt2 = Math.abs(b.y - w.y);
              const db = Math.abs(w.y + w.h - b.y);
              const m = Math.min(dl, dr, dt2, db);
              if (m === dl) {
                nx = -1;
                pen = b.radius + dl;
              } else if (m === dr) {
                nx = 1;
                pen = b.radius + dr;
              } else if (m === dt2) {
                ny = -1;
                pen = b.radius + dt2;
              } else {
                ny = 1;
                pen = b.radius + db;
              }
            }
            this.translateCluster(b, nx * pen, ny * pen);
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
              const imp = Math.abs(vn) * this.getClusterMass(b);
              const nvx = b.vx - 1.94 * vn * nx;
              const nvy = b.vy - 1.94 * vn * ny;
              this.setClusterVelocity(b, nvx, nvy);
              if (imp > 40) {
                events.push({
                  type: "wall",
                  x: closestX,
                  y: closestY,
                  impulse: imp,
                  bodyAId: b.id,
                  summary: "BARRIER DEFLECTION"
                });
              }
            }
          }
        }
      }
    }
    resolveBodyCollisions(events) {
      const n = this.bodies.length;
      for (let i = 0; i < n; i++) {
        const a = this.bodies[i];
        if (a.collected) continue;
        for (let j = i + 1; j < n; j++) {
          const b = this.bodies[j];
          if (b.collected) continue;
          if (a.clusterId && a.clusterId === b.clusterId) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq >= minDist * minDist) continue;
          const dist = Math.sqrt(distSq) || 1e-3;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          const mA = this.getClusterMass(a);
          const mB = this.getClusterMass(b);
          const totalM = mA + mB;
          const sepA = overlap * (mB / totalM);
          const sepB = overlap * (mA / totalM);
          this.translateCluster(a, -nx * sepA, -ny * sepA);
          this.translateCluster(b, nx * sepB, ny * sepB);
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal > 0) continue;
          const contactX = a.x + nx * a.radius;
          const contactY = a.y + ny * a.radius;
          const isMagnetic = this.clusterHasMagnetic(a) || this.clusterHasMagnetic(b);
          if (isMagnetic) {
            const vcmX = (mA * a.vx + mB * b.vx) / totalM;
            const vcmY = (mA * a.vy + mB * b.vy) / totalM;
            const vcmMag = Math.hypot(vcmX, vcmY) / PX_PER_METER;
            const imp = Math.abs(velAlongNormal) * (mA * mB / totalM);
            const newClusterId = a.clusterId || b.clusterId || `cluster_${++this.clusterCounter}`;
            const oldA = a.clusterId;
            const oldB = b.clusterId;
            a.clusterId = newClusterId;
            b.clusterId = newClusterId;
            for (const body of this.bodies) {
              if (oldA && body.clusterId === oldA || oldB && body.clusterId === oldB) {
                body.clusterId = newClusterId;
              }
            }
            this.setClusterVelocity(a, vcmX, vcmY);
            events.push({
              type: "magnetic",
              x: contactX,
              y: contactY,
              impulse: imp,
              bodyAId: a.id,
              bodyBId: b.id,
              vCm: vcmMag,
              summary: `MAGNETIC LOCK (${mA}+${mB}=${totalM}kg) \u2192 v_cm = ${vcmMag.toFixed(1)} m/s`
            });
          } else {
            const e = 1;
            const jImp = -(1 + e) * velAlongNormal / (1 / mA + 1 / mB);
            const impX = jImp * nx;
            const impY = jImp * ny;
            this.setClusterVelocity(a, a.vx - impX / mA, a.vy - impY / mA);
            this.setClusterVelocity(b, b.vx + impX / mB, b.vy + impY / mB);
            const vAMag = Math.hypot(a.vx, a.vy) / PX_PER_METER;
            const vBMag = Math.hypot(b.vx, b.vy) / PX_PER_METER;
            events.push({
              type: "elastic",
              x: contactX,
              y: contactY,
              impulse: Math.abs(jImp),
              bodyAId: a.id,
              bodyBId: b.id,
              summary: `ELASTIC HIT (p & KE conserved) \u2192 v\u2081=${vAMag.toFixed(1)}, v\u2082=${vBMag.toFixed(1)} m/s`
            });
          }
        }
      }
    }
    checkCollectionBays(events) {
      for (const bay of this.bays) {
        if (bay.occupiedBy) continue;
        for (const b of this.bodies) {
          if (b.collected) continue;
          if (b.kind !== "crate" && b.kind !== "heavy_crate") continue;
          const dist = Math.hypot(b.x - bay.x, b.y - bay.y);
          const speed = Math.hypot(b.vx, b.vy);
          const captureRadius = bay.size * 0.44;
          const maxCaptureSpeed = 195;
          if (dist <= captureRadius && speed <= maxCaptureSpeed) {
            b.collected = true;
            b.collectedBayId = bay.id;
            b.x = bay.x;
            b.y = bay.y;
            b.vx = 0;
            b.vy = 0;
            b.clusterId = null;
            bay.occupiedBy = b.id;
            events.push({
              type: "bay",
              x: bay.x,
              y: bay.y,
              impulse: 350,
              bodyAId: b.id,
              summary: `CRATE DOCKED IN ${bay.id.toUpperCase()}!`
            });
            break;
          }
        }
      }
    }
  };

  // src/scenes/GameScene.ts
  var MAX_LAUNCH_SPEED = 480;
  var MIN_LAUNCH_SPEED = 60;
  var GameScene = class extends import_phaser2.default.Scene {
    levelIndex = 0;
    levelDef;
    world = new PhysicsWorld();
    phase = "aiming";
    activeMode = "elastic";
    treadsEnabled = false;
    shotsLeft = 3;
    score = 0;
    aimVec = { x: 250, y: 0 };
    isDraggingAim = false;
    telemetryMessage = "DRAG BOT TO CALIBRATE VELOCITY VECTOR";
    settleTimer = 0;
    pulseClock = 0;
    gamepadCooldown = 0;
    // World display container (scaled & centered cleanly inside viewport)
    worldContainer;
    worldScale = 1;
    bgTile;
    arenaGraphics;
    fxUnderGraphics;
    fxOverGraphics;
    bodySprites = /* @__PURE__ */ new Map();
    bodyLabels = /* @__PURE__ */ new Map();
    baySprites = /* @__PURE__ */ new Map();
    bayLabels = /* @__PURE__ */ new Map();
    oilSprites = [];
    aimLabel;
    shockwaves = [];
    sparks = [];
    floatingBanners = [];
    // HUD elements (screen space)
    hudContainer;
    topBarBg;
    bottomBarBg;
    levelTitleText;
    telemetryText;
    statsText;
    hintBannerText;
    elasticBtn;
    elasticBtnBg;
    magneticBtn;
    magneticBtnBg;
    treadsBtn;
    treadsBtnBg;
    treadsBtnLabel;
    readoutText;
    launchBtn;
    launchBtnBg;
    resetBtn;
    resetBtnBg;
    muteBtn;
    muteBtnLabel;
    menuBtn;
    // Modal overlay for win / fail
    modalContainer;
    unsubscribeAutoSave = null;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
      if (typeof data?.score === "number" && Number.isFinite(data.score)) {
        this.score = data.score;
      }
      this.isDraggingAim = false;
      this.shockwaves = [];
      this.sparks = [];
      this.floatingBanners = [];
      this.bodySprites.clear();
      this.bodyLabels.clear();
      this.baySprites.clear();
      this.bayLabels.clear();
      this.oilSprites = [];
    }
    create() {
      hideTouchGamepad();
      this.cameras.main.setBackgroundColor("#090e17");
      this.worldContainer = this.add.container(0, 0).setDepth(1);
      this.bgTile = this.add.tileSprite(0, 0, ARENA_WIDTH, ARENA_HEIGHT, "warehouse_floor").setOrigin(0, 0);
      this.arenaGraphics = this.add.graphics();
      this.fxUnderGraphics = this.add.graphics();
      this.fxOverGraphics = this.add.graphics();
      this.aimLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e8fbff",
        backgroundColor: "#071422dd",
        padding: { left: 6, right: 6, top: 3, bottom: 3 }
      }).setOrigin(0.5);
      this.worldContainer.add([
        this.bgTile,
        this.arenaGraphics,
        this.fxUnderGraphics,
        this.fxOverGraphics,
        this.aimLabel
      ]);
      this.buildHud();
      this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.loadLevel(this.levelIndex);
      this.layout(this.scale.width, this.scale.height);
      this.input.on("pointerdown", this.handlePointerDown, this);
      this.input.on("pointermove", this.handlePointerMove, this);
      this.input.on("pointerup", this.handlePointerUp, this);
      this.input.keyboard?.on("keydown", this.handleKeyDown, this);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.unsubscribeAutoSave = registerAutoSave(() => this.getCurrentSave());
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointerdown", this.handlePointerDown, this);
        this.input.off("pointermove", this.handlePointerMove, this);
        this.input.off("pointerup", this.handlePointerUp, this);
        this.input.keyboard?.off("keydown", this.handleKeyDown, this);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.registerGameHandle();
    }
    getCurrentSave() {
      const existing = this.registry.get("saveData") ?? {
        schemaVersion: 1,
        highestUnlocked: 1,
        completedLevels: [],
        bestScore: 0,
        muted: audio.isMuted()
      };
      return {
        ...existing,
        bestScore: Math.max(existing.bestScore, this.score),
        muted: audio.isMuted()
      };
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.topBarBg = this.add.graphics();
      this.bottomBarBg = this.add.graphics();
      this.levelTitleText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#e8f9ff"
      }).setOrigin(0, 0.5);
      this.telemetryText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#4de8ff"
      }).setOrigin(0.5, 0.5);
      this.statsText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd166"
      }).setOrigin(1, 0.5);
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#b4d8f5"
      }).setOrigin(0.5, 0.5);
      this.elasticBtn = this.add.container(0, 0);
      this.elasticBtnBg = this.add.graphics();
      const elTxt = this.add.text(0, 0, "ELASTIC RING", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e8fbff"
      }).setOrigin(0.5);
      this.elasticBtn.add([this.elasticBtnBg, elTxt]);
      this.makeInteractiveButton(this.elasticBtn, 128, 44, () => {
        audio.unlock();
        audio.play("ui_click");
        this.setMode("elastic");
      });
      this.magneticBtn = this.add.container(0, 0);
      this.magneticBtnBg = this.add.graphics();
      const magTxt = this.add.text(0, 0, "MAGNETIC LOCK", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe8ff"
      }).setOrigin(0.5);
      this.magneticBtn.add([this.magneticBtnBg, magTxt]);
      this.makeInteractiveButton(this.magneticBtn, 134, 44, () => {
        audio.unlock();
        audio.play("ui_click");
        this.setMode("magnetic");
      });
      this.treadsBtn = this.add.container(0, 0);
      this.treadsBtnBg = this.add.graphics();
      this.treadsBtnLabel = this.add.text(0, 0, "TREADS: OFF", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffe2a8"
      }).setOrigin(0.5);
      this.treadsBtn.add([this.treadsBtnBg, this.treadsBtnLabel]);
      this.makeInteractiveButton(this.treadsBtn, 124, 44, () => {
        audio.unlock();
        audio.play("ui_click");
        this.setTreads(!this.treadsEnabled);
      });
      this.readoutText = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d2ecff"
      }).setOrigin(0.5, 0.5);
      this.launchBtn = this.add.container(0, 0);
      this.launchBtnBg = this.add.graphics();
      const launchTxt = this.add.text(0, 0, "LAUNCH", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#06131f"
      }).setOrigin(0.5);
      this.launchBtn.add([this.launchBtnBg, launchTxt]);
      this.makeInteractiveButton(this.launchBtn, 114, 44, () => {
        audio.unlock();
        this.launchActiveBot();
      });
      this.resetBtn = this.add.container(0, 0);
      this.resetBtnBg = this.add.graphics();
      const resetTxt = this.add.text(0, 0, "RESET", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffd4d4"
      }).setOrigin(0.5);
      this.resetBtn.add([this.resetBtnBg, resetTxt]);
      this.makeInteractiveButton(this.resetBtn, 86, 44, () => {
        audio.unlock();
        audio.play("ui_click");
        this.loadLevel(this.levelIndex);
      });
      this.muteBtn = this.add.container(0, 0);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(1057334, 0.92);
      muteBg.lineStyle(1.5, 3892104, 1);
      muteBg.fillRoundedRect(-28, -18, 56, 36, 6);
      muteBg.strokeRoundedRect(-28, -18, 56, 36, 6);
      this.muteBtnLabel = this.add.text(0, 0, audio.isMuted() ? "MUTE" : "SFX", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#cde6ff"
      }).setOrigin(0.5);
      this.muteBtn.add([muteBg, this.muteBtnLabel]);
      this.makeInteractiveButton(this.muteBtn, 56, 36, () => {
        audio.unlock();
        const m = audio.toggleMute();
        this.muteBtnLabel.setText(m ? "MUTE" : "SFX");
        const save = this.getCurrentSave();
        save.muted = m;
        this.registry.set("saveData", save);
        void saveProgress(save);
      });
      this.menuBtn = this.add.container(0, 0);
      const menuBg = this.add.graphics();
      menuBg.fillStyle(1057334, 0.92);
      menuBg.lineStyle(1.5, 3892104, 1);
      menuBg.fillRoundedRect(-32, -18, 64, 36, 6);
      menuBg.strokeRoundedRect(-32, -18, 64, 36, 6);
      const menuTxt = this.add.text(0, 0, "MENU", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#cde6ff"
      }).setOrigin(0.5);
      this.menuBtn.add([menuBg, menuTxt]);
      this.makeInteractiveButton(this.menuBtn, 64, 36, () => {
        audio.unlock();
        audio.play("ui_click");
        this.scene.start("TitleScene");
      });
      this.hudContainer.add([
        this.topBarBg,
        this.bottomBarBg,
        this.levelTitleText,
        this.telemetryText,
        this.statsText,
        this.hintBannerText,
        this.elasticBtn,
        this.magneticBtn,
        this.treadsBtn,
        this.readoutText,
        this.launchBtn,
        this.resetBtn,
        this.muteBtn,
        this.menuBtn
      ]);
    }
    makeInteractiveButton(container, w, h, onClick) {
      container.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-w / 2, -h / 2, w, h),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      container.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        onClick();
      });
      container.on("pointerover", () => this.input.setDefaultCursor("pointer"));
      container.on("pointerout", () => this.input.setDefaultCursor("default"));
    }
    loadLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.levelDef = LEVELS[this.levelIndex];
      this.phase = "aiming";
      this.activeMode = this.levelDef.defaultMode;
      this.treadsEnabled = this.levelDef.defaultTreads;
      this.shotsLeft = this.levelDef.maxShots;
      this.aimVec = { ...this.levelDef.defaultAim };
      this.isDraggingAim = false;
      this.settleTimer = 0;
      this.telemetryMessage = this.levelDef.subtitle.toUpperCase();
      this.shockwaves = [];
      this.sparks = [];
      this.modalContainer.setVisible(false);
      this.modalContainer.removeAll(true);
      for (const sp of this.bodySprites.values()) sp.destroy();
      for (const lb of this.bodyLabels.values()) lb.destroy();
      for (const sp of this.baySprites.values()) sp.destroy();
      for (const lb of this.bayLabels.values()) lb.destroy();
      for (const sp of this.oilSprites) sp.destroy();
      for (const fb of this.floatingBanners) fb.text.destroy();
      this.bodySprites.clear();
      this.bodyLabels.clear();
      this.baySprites.clear();
      this.bayLabels.clear();
      this.oilSprites = [];
      this.floatingBanners = [];
      const bodies = this.levelDef.bodies.map((def) => ({
        id: def.id,
        kind: def.kind,
        x: def.x,
        y: def.y,
        vx: 0,
        vy: 0,
        mass: def.mass,
        radius: def.radius,
        mode: def.kind === "player" ? this.activeMode : def.mode ?? "elastic",
        treads: def.kind === "player" ? this.treadsEnabled : false,
        clusterId: null,
        collected: false,
        collectedBayId: null,
        onOil: false,
        angle: Math.atan2(this.aimVec.y, this.aimVec.x),
        visualRadius: def.radius
      }));
      const bays = this.levelDef.bays.map((b) => ({
        id: b.id,
        x: b.x,
        y: b.y,
        size: b.size,
        occupiedBy: null
      }));
      const oils = this.levelDef.oils.map((o) => ({ ...o }));
      const walls = this.levelDef.walls.map((w) => ({ ...w }));
      this.world.reset(bodies, bays, oils, walls);
      for (const oil of oils) {
        const sp = this.add.image(oil.x, oil.y, "oil_slick");
        sp.setDisplaySize(oil.rx * 2.35, oil.ry * 2.25);
        sp.setRotation(oil.rotation);
        sp.setAlpha(0.92);
        this.worldContainer.addAt(sp, 2);
        this.oilSprites.push(sp);
      }
      for (const bay of bays) {
        const sp = this.add.image(bay.x, bay.y, "collection_bay");
        sp.setDisplaySize(bay.size, bay.size);
        this.worldContainer.addAt(sp, 2);
        this.baySprites.set(bay.id, sp);
        const lbl = this.add.text(bay.x, bay.y + bay.size * 0.5 + 11, bay.id.toUpperCase(), {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#3cf29c",
          stroke: "#06131f",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.worldContainer.add(lbl);
        this.bayLabels.set(bay.id, lbl);
      }
      for (const b of bodies) {
        const key = this.getSpriteKeyForBody(b);
        const sp = this.add.image(b.x, b.y, key);
        sp.setDisplaySize(b.radius * 2.12, b.radius * 2.12);
        this.worldContainer.add(sp);
        this.bodySprites.set(b.id, sp);
        const lbl = this.add.text(b.x, b.y + b.radius + 11, `${b.mass}kg`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          fontStyle: "bold",
          color: b.kind === "player" ? "#4de8ff" : b.kind === "relay" ? "#7dff7a" : "#ffd166",
          stroke: "#06131f",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.worldContainer.add(lbl);
        this.bodyLabels.set(b.id, lbl);
      }
      this.worldContainer.bringToTop(this.fxOverGraphics);
      this.worldContainer.bringToTop(this.aimLabel);
      this.drawArenaWalls();
      this.refreshHudVisuals();
      this.syncBodyVisuals();
      this.syncGameHandleState();
    }
    getSpriteKeyForBody(b) {
      if (b.kind === "player") {
        return b.mode === "magnetic" ? "bot_magnetic" : "bot_elastic";
      }
      if (b.kind === "relay") return "bot_relay";
      if (b.kind === "heavy_crate") return "crate_heavy";
      return "crate_target";
    }
    drawArenaWalls() {
      const g = this.arenaGraphics;
      g.clear();
      g.lineStyle(WALL_THICKNESS, 1451062, 1);
      g.strokeRect(
        WALL_THICKNESS / 2,
        WALL_THICKNESS / 2,
        ARENA_WIDTH - WALL_THICKNESS,
        ARENA_HEIGHT - WALL_THICKNESS
      );
      g.lineStyle(2.5, 2745343, 0.72);
      g.strokeRect(
        WALL_THICKNESS,
        WALL_THICKNESS,
        ARENA_WIDTH - WALL_THICKNESS * 2,
        ARENA_HEIGHT - WALL_THICKNESS * 2
      );
      for (const w of this.world.walls) {
        g.fillStyle(1780543, 1);
        g.fillRoundedRect(w.x, w.y, w.w, w.h, 5);
        g.lineStyle(2, 16752430, 0.85);
        g.strokeRoundedRect(w.x, w.y, w.w, w.h, 5);
        g.fillStyle(4877194, 0.8);
        g.fillCircle(w.x + 8, w.y + w.h / 2, 2.5);
        g.fillCircle(w.x + w.w - 8, w.y + w.h / 2, 2.5);
      }
    }
    setMode(mode) {
      if (this.phase !== "aiming") return;
      this.activeMode = mode;
      const player = this.getPlayerBody();
      if (player) {
        player.mode = mode;
        const sp = this.bodySprites.get(player.id);
        if (sp) sp.setTexture(this.getSpriteKeyForBody(player));
        this.spawnShockwave(player.x, player.y, mode === "magnetic" ? 15092991 : 2745343, 56, 2.5);
      }
      this.telemetryMessage = mode === "elastic" ? "ELASTIC RING: Conserves momentum (p) & kinetic energy (KE)" : "MAGNETIC COUPLER: Locks on impact at v_cm = (m\u2081v\u2081+m\u2082v\u2082)/(m\u2081+m\u2082)";
      this.refreshHudVisuals();
      this.syncGameHandleState();
    }
    setTreads(enabled) {
      if (this.phase !== "aiming") return;
      this.treadsEnabled = enabled;
      const player = this.getPlayerBody();
      if (player) {
        player.treads = enabled;
        this.spawnShockwave(player.x, player.y, enabled ? 3076763 : 8100021, 48, 2);
      }
      this.telemetryMessage = enabled ? "HIGH-TRACTION TREADS EQUIPPED: Oil slick slip minimized" : "STANDARD WHEELS: Watch out for slippery oil slicks";
      this.refreshHudVisuals();
      this.syncGameHandleState();
    }
    launchActiveBot() {
      if (this.phase !== "aiming" || this.shotsLeft <= 0) return;
      const player = this.getPlayerBody();
      if (!player) return;
      const speed = Math.hypot(this.aimVec.x, this.aimVec.y);
      if (speed < MIN_LAUNCH_SPEED) {
        const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
        this.aimVec.x = Math.cos(ang) * MIN_LAUNCH_SPEED;
        this.aimVec.y = Math.sin(ang) * MIN_LAUNCH_SPEED;
      }
      player.clusterId = null;
      player.mode = this.activeMode;
      player.treads = this.treadsEnabled;
      player.vx = this.aimVec.x;
      player.vy = this.aimVec.y;
      player.angle = Math.atan2(player.vy, player.vx);
      this.shotsLeft--;
      this.phase = "simulating";
      this.settleTimer = 0;
      this.isDraggingAim = false;
      audio.play("launch", 1, 0.9);
      this.spawnShockwave(
        player.x,
        player.y,
        this.activeMode === "magnetic" ? 15092991 : 2745343,
        78,
        3
      );
      this.spawnSparks(player.x, player.y, this.activeMode === "magnetic" ? 15092991 : 2745343, 12, 160);
      const vMeters = Math.hypot(player.vx, player.vy) / PX_PER_METER;
      const pMag = player.mass * vMeters;
      this.telemetryMessage = `LAUNCHED: v = ${vMeters.toFixed(1)} m/s | p = ${pMag.toFixed(1)} kg\xB7m/s`;
      this.refreshHudVisuals();
      this.syncGameHandleState();
    }
    getPlayerBody() {
      return this.world.bodies.find((b) => b.kind === "player");
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.worldContainer.x) / this.worldScale,
        y: (sy - this.worldContainer.y) / this.worldScale
      };
    }
    handlePointerDown(pointer) {
      audio.unlock();
      if (this.phase !== "aiming") return;
      const wPt = this.screenToWorld(pointer.x, pointer.y);
      if (wPt.x < 0 || wPt.x > ARENA_WIDTH || wPt.y < 0 || wPt.y > ARENA_HEIGHT) return;
      const player = this.getPlayerBody();
      if (!player) return;
      this.isDraggingAim = true;
      this.updateAimFromWorldPoint(wPt.x, wPt.y);
    }
    handlePointerMove(pointer) {
      if (!this.isDraggingAim || this.phase !== "aiming") return;
      const wPt = this.screenToWorld(pointer.x, pointer.y);
      this.updateAimFromWorldPoint(wPt.x, wPt.y);
    }
    handlePointerUp() {
      if (this.isDraggingAim) {
        this.isDraggingAim = false;
        this.refreshHudVisuals();
      }
    }
    updateAimFromWorldPoint(wx, wy) {
      const player = this.getPlayerBody();
      if (!player) return;
      const dx = wx - player.x;
      const dy = wy - player.y;
      const rawDist = Math.hypot(dx, dy);
      if (rawDist < 8) return;
      const speed = Math.max(MIN_LAUNCH_SPEED, Math.min(MAX_LAUNCH_SPEED, rawDist * 2.15));
      const ang = Math.atan2(dy, dx);
      this.aimVec.x = Math.cos(ang) * speed;
      this.aimVec.y = Math.sin(ang) * speed;
      player.angle = ang;
      this.refreshHudVisuals();
      this.syncBodyVisuals();
    }
    handleKeyDown(ev) {
      audio.unlock();
      if (ev.code === "KeyR") {
        audio.play("ui_click");
        this.loadLevel(this.levelIndex);
        return;
      }
      if (this.phase === "won") {
        if (ev.code === "Space" || ev.code === "Enter") {
          audio.play("ui_click");
          if (this.levelIndex + 1 < LEVELS.length) {
            this.loadLevel(this.levelIndex + 1);
          } else {
            this.scene.start("TitleScene");
          }
        }
        return;
      }
      if (this.phase === "failed") {
        if (ev.code === "Space" || ev.code === "Enter") {
          audio.play("ui_click");
          this.loadLevel(this.levelIndex);
        }
        return;
      }
      if (this.phase !== "aiming") return;
      if (ev.code === "Space" || ev.code === "Enter") {
        this.launchActiveBot();
      } else if (ev.code === "Digit1" || ev.code === "KeyE") {
        audio.play("ui_click");
        this.setMode("elastic");
      } else if (ev.code === "Digit2" || ev.code === "KeyM") {
        audio.play("ui_click");
        this.setMode("magnetic");
      } else if (ev.code === "KeyT") {
        audio.play("ui_click");
        this.setTreads(!this.treadsEnabled);
      } else if (ev.code === "ArrowLeft" || ev.code === "ArrowRight") {
        const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
        const spd = Math.hypot(this.aimVec.x, this.aimVec.y);
        const deltaAng = ev.code === "ArrowLeft" ? -0.06 : 0.06;
        this.aimVec.x = Math.cos(ang + deltaAng) * spd;
        this.aimVec.y = Math.sin(ang + deltaAng) * spd;
        const p = this.getPlayerBody();
        if (p) p.angle = ang + deltaAng;
        this.refreshHudVisuals();
      } else if (ev.code === "ArrowUp" || ev.code === "ArrowDown") {
        const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
        const spd = Math.hypot(this.aimVec.x, this.aimVec.y);
        const newSpd = Math.max(
          MIN_LAUNCH_SPEED,
          Math.min(MAX_LAUNCH_SPEED, spd + (ev.code === "ArrowUp" ? 20 : -20))
        );
        this.aimVec.x = Math.cos(ang) * newSpd;
        this.aimVec.y = Math.sin(ang) * newSpd;
        this.refreshHudVisuals();
      }
    }
    pollHardwareGamepad(dt) {
      if (this.gamepadCooldown > 0) this.gamepadCooldown -= dt;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      if (this.phase === "aiming") {
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.25) {
          const ang = Math.atan2(ay, ax);
          const mag = Math.min(1, Math.hypot(ax, ay));
          const spd = MIN_LAUNCH_SPEED + (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED) * mag;
          this.aimVec.x = Math.cos(ang) * spd;
          this.aimVec.y = Math.sin(ang) * spd;
          const p = this.getPlayerBody();
          if (p) p.angle = ang;
          this.refreshHudVisuals();
        }
        if (this.gamepadCooldown <= 0) {
          if (pad.buttons[0]?.pressed) {
            this.launchActiveBot();
            this.gamepadCooldown = 0.35;
          } else if (pad.buttons[2]?.pressed) {
            this.setMode(this.activeMode === "elastic" ? "magnetic" : "elastic");
            this.gamepadCooldown = 0.3;
          } else if (pad.buttons[1]?.pressed) {
            this.setTreads(!this.treadsEnabled);
            this.gamepadCooldown = 0.3;
          } else if (pad.buttons[9]?.pressed) {
            this.loadLevel(this.levelIndex);
            this.gamepadCooldown = 0.4;
          }
        }
      }
    }
    layout(w, h) {
      const compact = h < 450 || w < 720;
      const topBarH = compact ? 52 : 62;
      const bottomBarH = compact ? 64 : 74;
      const padX = compact ? 10 : 18;
      const padY = compact ? 8 : 14;
      const availW = Math.max(240, w - padX * 2);
      const availH = Math.max(160, h - topBarH - bottomBarH - padY * 2);
      this.worldScale = Math.min(availW / ARENA_WIDTH, availH / ARENA_HEIGHT);
      const renderedW = ARENA_WIDTH * this.worldScale;
      const renderedH = ARENA_HEIGHT * this.worldScale;
      this.worldContainer.setScale(this.worldScale);
      this.worldContainer.setPosition(
        Math.round((w - renderedW) / 2),
        Math.round(topBarH + (h - topBarH - bottomBarH - renderedH) / 2)
      );
      this.topBarBg.clear();
      this.topBarBg.fillStyle(660514, 0.94);
      this.topBarBg.fillRect(0, 0, w, topBarH);
      this.topBarBg.lineStyle(1.5, 1981017, 1);
      this.topBarBg.lineBetween(0, topBarH, w, topBarH);
      const leftSafe = compact ? 54 : 18;
      const narrowTop = w < 960;
      this.levelTitleText.setFontSize(compact ? "14px" : "18px");
      this.levelTitleText.setPosition(leftSafe, compact ? 16 : 22);
      this.menuBtn.setPosition(w - 44, topBarH / 2);
      this.muteBtn.setPosition(w - 110, topBarH / 2);
      this.statsText.setFontSize(compact ? "12px" : "13px");
      this.statsText.setPosition(w - 150, compact ? 16 : 22);
      if (narrowTop) {
        this.hintBannerText.setVisible(false);
        this.telemetryText.setFontSize(compact ? "11px" : "12px");
        this.telemetryText.setOrigin(0, 0.5);
        this.telemetryText.setPosition(leftSafe, compact ? 37 : 44);
      } else {
        this.hintBannerText.setVisible(true);
        this.hintBannerText.setFontSize("12px");
        this.hintBannerText.setOrigin(0, 0.5);
        this.hintBannerText.setPosition(leftSafe, 44);
        this.telemetryText.setFontSize("12px");
        this.telemetryText.setOrigin(1, 0.5);
        this.telemetryText.setPosition(w - 150, 44);
      }
      const by = h - bottomBarH;
      this.bottomBarBg.clear();
      this.bottomBarBg.fillStyle(660514, 0.95);
      this.bottomBarBg.fillRect(0, by, w, bottomBarH);
      this.bottomBarBg.lineStyle(1.5, 1981017, 1);
      this.bottomBarBg.lineBetween(0, by, w, by);
      const rowY = by + bottomBarH / 2;
      const btnScale = compact ? 0.84 : w < 860 ? 0.9 : 1;
      this.elasticBtn.setScale(btnScale);
      this.magneticBtn.setScale(btnScale);
      this.treadsBtn.setScale(btnScale);
      this.launchBtn.setScale(btnScale);
      this.resetBtn.setScale(btnScale);
      const leftStart = compact ? 66 : 82;
      const gap = compact ? 116 : w < 860 ? 124 : 138;
      this.elasticBtn.setPosition(leftStart, rowY);
      this.magneticBtn.setPosition(leftStart + gap, rowY);
      this.treadsBtn.setPosition(leftStart + gap * 2, rowY);
      const rightMargin = compact ? 50 : 62;
      this.resetBtn.setPosition(w - rightMargin, rowY);
      this.launchBtn.setPosition(w - rightMargin - (compact ? 94 : 110), rowY);
      const midLeft = this.treadsBtn.x + 68 * btnScale;
      const midRight = this.launchBtn.x - 62 * btnScale;
      if (midRight - midLeft > 120) {
        this.readoutText.setVisible(true);
        this.readoutText.setFontSize(compact ? "11px" : "12px");
        this.readoutText.setPosition((midLeft + midRight) / 2, rowY);
      } else {
        this.readoutText.setVisible(false);
      }
      if (this.modalContainer.visible) {
        this.modalContainer.setPosition(w / 2, h / 2);
      }
    }
    refreshHudVisuals() {
      const cratesTotal = this.world.bays.length;
      const cratesDocked = this.world.bays.filter((b) => b.occupiedBy !== null).length;
      this.levelTitleText.setText(
        `LVL ${this.levelDef.id}/${LEVELS.length}  \u2022  ${this.levelDef.name.toUpperCase()}`
      );
      this.hintBannerText.setText(this.levelDef.hint);
      this.statsText.setText(`CRATES ${cratesDocked}/${cratesTotal}  |  SHOTS ${this.shotsLeft}/${this.levelDef.maxShots}`);
      this.telemetryText.setText(this.telemetryMessage);
      this.elasticBtnBg.clear();
      const isEl = this.activeMode === "elastic";
      this.elasticBtnBg.fillStyle(isEl ? 1068134 : 990510, 1);
      this.elasticBtnBg.lineStyle(2, isEl ? 2745343 : 2770275, 1);
      this.elasticBtnBg.fillRoundedRect(-64, -22, 128, 44, 8);
      this.elasticBtnBg.strokeRoundedRect(-64, -22, 128, 44, 8);
      this.magneticBtnBg.clear();
      const isMag = this.activeMode === "magnetic";
      this.magneticBtnBg.fillStyle(isMag ? 5379174 : 990510, 1);
      this.magneticBtnBg.lineStyle(2, isMag ? 15092991 : 2770275, 1);
      this.magneticBtnBg.fillRoundedRect(-67, -22, 134, 44, 8);
      this.magneticBtnBg.strokeRoundedRect(-67, -22, 134, 44, 8);
      this.treadsBtnBg.clear();
      this.treadsBtnBg.fillStyle(this.treadsEnabled ? 1199414 : 990510, 1);
      this.treadsBtnBg.lineStyle(2, this.treadsEnabled ? 3076763 : 6048556, 1);
      this.treadsBtnBg.fillRoundedRect(-62, -22, 124, 44, 8);
      this.treadsBtnBg.strokeRoundedRect(-62, -22, 124, 44, 8);
      this.treadsBtnLabel.setText(this.treadsEnabled ? "TREADS: ON" : "TREADS: OFF");
      this.treadsBtnLabel.setColor(this.treadsEnabled ? "#6bffbe" : "#ffd185");
      const canLaunch = this.phase === "aiming" && this.shotsLeft > 0;
      this.launchBtnBg.clear();
      this.launchBtnBg.fillStyle(canLaunch ? 3076763 : 2373706, 1);
      this.launchBtnBg.lineStyle(2, canLaunch ? 11927516 : 3887720, 1);
      this.launchBtnBg.fillRoundedRect(-57, -22, 114, 44, 8);
      this.launchBtnBg.strokeRoundedRect(-57, -22, 114, 44, 8);
      this.resetBtnBg.clear();
      this.resetBtnBg.fillStyle(3807266, 1);
      this.resetBtnBg.lineStyle(2, 16735852, 0.9);
      this.resetBtnBg.fillRoundedRect(-43, -22, 86, 44, 8);
      this.resetBtnBg.strokeRoundedRect(-43, -22, 86, 44, 8);
      const player = this.getPlayerBody();
      if (this.phase === "aiming" && player) {
        const vM = Math.hypot(this.aimVec.x, this.aimVec.y) / PX_PER_METER;
        const pM = player.mass * vM;
        this.readoutText.setText(`m=${player.mass}kg  v=${vM.toFixed(1)}m/s  p=${pM.toFixed(1)}`);
      } else {
        const pTot = this.world.getTotalMomentum().mag;
        const keTot = this.world.getTotalKE();
        this.readoutText.setText(`\u03A3p=${pTot.toFixed(1)}  KE=${keTot.toFixed(1)}J`);
      }
    }
    spawnShockwave(x, y, color, maxRadius, thickness = 3.5) {
      this.shockwaves.push({
        x,
        y,
        radius: 10,
        maxRadius,
        color,
        thickness,
        alpha: 0.95
      });
    }
    spawnSparks(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = speed * (0.4 + Math.random() * 0.8);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.28,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y - 16, message, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color,
        stroke: "#06131f",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.worldContainer.add(txt);
      this.floatingBanners.push({ text: txt, life: 0, maxLife: 1.15 });
    }
    handleCollisionEvents(events) {
      for (const ev of events) {
        this.telemetryMessage = ev.summary;
        if (ev.type === "elastic") {
          const power = Math.min(1.8, Math.max(0.7, ev.impulse / 360));
          audio.play("elastic_bounce", 0.95 + power * 0.15, Math.min(1, power));
          this.spawnShockwave(ev.x, ev.y, 2745343, 110 + power * 75, 5);
          this.spawnShockwave(ev.x, ev.y, 12122623, 62 + power * 40, 2.5);
          this.spawnSparks(ev.x, ev.y, 5105919, 20, 240 * power);
          this.spawnFloatingText(ev.x, ev.y, "ELASTIC!", "#4de8ff");
          if (power > 0.85) this.cameras.main.shake(95, 45e-4 * power);
          navigator.vibrate?.(12);
        } else if (ev.type === "magnetic") {
          audio.play("magnetic_lock", 1, 1);
          this.spawnShockwave(ev.x, ev.y, 15092991, 155, 5.5);
          this.spawnShockwave(ev.x, ev.y, 16757759, 88, 3);
          this.spawnSparks(ev.x, ev.y, 15092991, 24, 210);
          const vLabel = ev.vCm !== void 0 ? `LOCK v_cm=${ev.vCm.toFixed(1)}` : "MAG LOCK!";
          this.spawnFloatingText(ev.x, ev.y, vLabel, "#f285ff");
          this.cameras.main.shake(125, 6e-3);
          navigator.vibrate?.(20);
        } else if (ev.type === "bay") {
          audio.play("crate_collect", 1, 1);
          this.spawnShockwave(ev.x, ev.y, 3076763, 160, 5.5);
          this.spawnShockwave(ev.x, ev.y, 16773258, 92, 3);
          this.spawnSparks(ev.x, ev.y, 3076763, 28, 250);
          this.spawnFloatingText(ev.x, ev.y, "DOCKED +100", "#3cf29c");
          this.score += 100;
          navigator.vibrate?.(18);
        } else if (ev.type === "wall") {
          const power = Math.min(1.2, Math.max(0.4, ev.impulse / 400));
          audio.play("wall_bump", 0.9 + power * 0.2, power * 0.8);
          this.spawnShockwave(ev.x, ev.y, 16754224, 42 + power * 24, 2.5);
          this.spawnSparks(ev.x, ev.y, 16758861, 8, 150 * power);
        } else if (ev.type === "oil") {
          audio.play("oil_slide", 1, 0.7);
          this.spawnSparks(ev.x, ev.y, this.treadsEnabled ? 3076763 : 3856073, 6, 95);
        }
      }
    }
    stepSimulation(dt) {
      this.pulseClock += dt;
      if (this.phase === "simulating") {
        const events = this.world.step(dt);
        if (events.length > 0) {
          this.handleCollisionEvents(events);
          this.refreshHudVisuals();
        }
        for (const b of this.world.bodies) {
          if (!b.collected && b.onOil && Math.hypot(b.vx, b.vy) > 45 && Math.random() < 0.35) {
            this.sparks.push({
              x: b.x + (Math.random() - 0.5) * 16,
              y: b.y + (Math.random() - 0.5) * 16,
              vx: -b.vx * 0.2 + (Math.random() - 0.5) * 30,
              vy: -b.vy * 0.2 + (Math.random() - 0.5) * 30,
              life: 0,
              maxLife: 0.25,
              color: b.treads ? 3076763 : 3856073,
              size: 2.2
            });
          }
        }
        const allDocked = this.world.bays.every((bay) => bay.occupiedBy !== null);
        if (allDocked) {
          this.triggerLevelWin();
        } else if (!this.world.isAnyMoving()) {
          this.settleTimer += dt;
          if (this.settleTimer >= 0.35) {
            if (this.shotsLeft > 0) {
              this.phase = "aiming";
              this.telemetryMessage = "READY FOR NEXT CALIBRATION LAUNCH";
              this.refreshHudVisuals();
            } else {
              this.triggerLevelFail();
            }
          }
        } else {
          this.settleTimer = 0;
          this.refreshHudVisuals();
        }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += 260 * dt;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.alpha <= 0.02) this.shockwaves.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        if (sp.life >= sp.maxLife) this.sparks.splice(i, 1);
      }
      for (let i = this.floatingBanners.length - 1; i >= 0; i--) {
        const fb = this.floatingBanners[i];
        fb.life += dt;
        fb.text.y -= 28 * dt;
        fb.text.setAlpha(Math.max(0, 1 - fb.life / fb.maxLife));
        if (fb.life >= fb.maxLife) {
          fb.text.destroy();
          this.floatingBanners.splice(i, 1);
        }
      }
      this.syncBodyVisuals();
      this.drawDynamicOverlays();
      this.syncGameHandleState();
    }
    syncBodyVisuals() {
      for (const b of this.world.bodies) {
        const sp = this.bodySprites.get(b.id);
        const lb = this.bodyLabels.get(b.id);
        if (!sp || !lb) continue;
        sp.setPosition(b.x, b.y);
        if (b.kind === "player") {
          sp.setRotation(b.mode === "magnetic" ? b.angle + Math.PI / 2 : b.angle);
        }
        if (b.collected) {
          sp.setAlpha(0.95);
          sp.setTint(10420167);
          lb.setText("DOCKED");
          lb.setColor("#3cf29c");
          lb.setPosition(b.x, b.y - b.radius - 10);
        } else {
          sp.clearTint();
          lb.setText(`${b.mass}kg`);
          lb.setPosition(b.x, b.y + b.radius + 11);
        }
      }
    }
    drawDynamicOverlays() {
      const under = this.fxUnderGraphics;
      const over = this.fxOverGraphics;
      under.clear();
      over.clear();
      const pulse = 0.55 + 0.35 * Math.sin(this.pulseClock * 4.2);
      for (const bay of this.world.bays) {
        const half = bay.size * 0.52;
        under.lineStyle(2.5, bay.occupiedBy ? 7077822 : 3076763, bay.occupiedBy ? 0.95 : pulse);
        under.strokeRoundedRect(bay.x - half, bay.y - half, half * 2, half * 2, 8);
      }
      const player = this.getPlayerBody();
      if (player && player.treads) {
        under.lineStyle(3, 3076763, 0.85);
        under.strokeCircle(player.x, player.y, player.radius + 6);
      }
      for (const sw of this.shockwaves) {
        over.lineStyle(sw.thickness, sw.color, sw.alpha);
        over.strokeCircle(sw.x, sw.y, sw.radius);
      }
      const clusters = this.world.getClusterGroups();
      for (const g of clusters) {
        if (g.members.length < 2) continue;
        for (let i = 0; i < g.members.length; i++) {
          for (let j = i + 1; j < g.members.length; j++) {
            const a = g.members[i];
            const b = g.members[j];
            over.lineStyle(4, 15092991, 0.85);
            over.lineBetween(a.x, a.y, b.x, b.y);
            over.lineStyle(2, 16777215, 0.85);
            const mx = (a.x + b.x) / 2 + Math.sin(this.pulseClock * 28) * 3;
            const my = (a.y + b.y) / 2 + Math.cos(this.pulseClock * 28) * 3;
            over.lineBetween(a.x, a.y, mx, my);
            over.lineBetween(mx, my, b.x, b.y);
          }
        }
      }
      for (const b of this.world.bodies) {
        if (b.collected) continue;
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > 14) {
          const color = b.kind === "player" ? b.mode === "magnetic" ? 15092991 : 2745343 : b.kind === "relay" ? 6487910 : 16757568;
          this.drawVectorArrow(over, b.x, b.y, b.vx * 0.32, b.vy * 0.32, color, 3);
        }
      }
      if (this.phase === "aiming" && player) {
        const aimColor = this.activeMode === "magnetic" ? 15092991 : 2745343;
        const vecScale = 0.45;
        const dx = this.aimVec.x * vecScale;
        const dy = this.aimVec.y * vecScale;
        const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
        for (let d = 24; d <= 260; d += 18) {
          const px = player.x + Math.cos(ang) * d;
          const py = player.y + Math.sin(ang) * d;
          if (px < WALL_THICKNESS || px > ARENA_WIDTH - WALL_THICKNESS || py < WALL_THICKNESS || py > ARENA_HEIGHT - WALL_THICKNESS) {
            break;
          }
          over.fillStyle(aimColor, 0.42);
          over.fillCircle(px, py, 2.2);
        }
        this.drawVectorArrow(over, player.x, player.y, dx, dy, aimColor, 4);
        const vM = Math.hypot(this.aimVec.x, this.aimVec.y) / PX_PER_METER;
        const pM = player.mass * vM;
        this.aimLabel.setVisible(true);
        this.aimLabel.setText(`v=${vM.toFixed(1)} m/s | p=${pM.toFixed(1)}`);
        const lx = Math.max(85, Math.min(ARENA_WIDTH - 85, player.x + dx * 0.65));
        const ly = Math.max(46, Math.min(ARENA_HEIGHT - 46, player.y + dy * 0.65 - 24));
        this.aimLabel.setPosition(lx, ly);
      } else {
        this.aimLabel.setVisible(false);
      }
      for (const sp of this.sparks) {
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        over.fillStyle(sp.color, alpha);
        over.fillCircle(sp.x, sp.y, sp.size);
      }
    }
    drawVectorArrow(g, x, y, dx, dy, color, thickness) {
      const ex = x + dx;
      const ey = y + dy;
      const ang = Math.atan2(dy, dx);
      g.lineStyle(thickness, color, 0.95);
      g.lineBetween(x, y, ex, ey);
      const headLen = 12;
      g.fillStyle(color, 1);
      g.fillTriangle(
        ex,
        ey,
        ex - Math.cos(ang - 0.42) * headLen,
        ey - Math.sin(ang - 0.42) * headLen,
        ex - Math.cos(ang + 0.42) * headLen,
        ey - Math.sin(ang + 0.42) * headLen
      );
    }
    triggerLevelWin() {
      if (this.phase === "won") return;
      this.phase = "won";
      const shotBonus = this.shotsLeft * 50;
      this.score += shotBonus;
      audio.play("level_complete", 1, 0.95);
      const save = this.getCurrentSave();
      if (!save.completedLevels.includes(this.levelDef.id)) {
        save.completedLevels.push(this.levelDef.id);
      }
      save.highestUnlocked = Math.min(LEVELS.length, Math.max(save.highestUnlocked, this.levelDef.id + 1));
      save.bestScore = Math.max(save.bestScore, this.score);
      this.registry.set("saveData", save);
      void saveProgress(save);
      this.refreshHudVisuals();
      this.syncGameHandleState();
      this.showModal(true, shotBonus);
    }
    triggerLevelFail() {
      if (this.phase === "failed") return;
      this.phase = "failed";
      this.telemetryMessage = "OUT OF LAUNCHES \u2014 RECALIBRATE AND RETRY";
      this.refreshHudVisuals();
      this.syncGameHandleState();
      this.showModal(false, 0);
    }
    showModal(isWin, shotBonus) {
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(true);
      this.modalContainer.setPosition(this.scale.width / 2, this.scale.height / 2);
      const mw = Math.min(440, this.scale.width - 40);
      const mh = 230;
      const bg = this.add.graphics();
      bg.fillStyle(463392, 0.95);
      bg.lineStyle(2.5, isWin ? 3076763 : 16735852, 1);
      bg.fillRoundedRect(-mw / 2, -mh / 2, mw, mh, 14);
      bg.strokeRoundedRect(-mw / 2, -mh / 2, mw, mh, 14);
      const isFinalLevel = this.levelIndex === LEVELS.length - 1;
      const title = this.add.text(
        0,
        -68,
        isWin ? isFinalLevel ? "ALL BAYS AUTOMATED!" : "CALIBRATION COMPLETE!" : "OUT OF LAUNCHES",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "26px",
          fontStyle: "bold",
          color: isWin ? "#3cf29c" : "#ff7b86"
        }
      ).setOrigin(0.5);
      const bodyMsg = isWin ? `Momentum conserved! Score: ${this.score}  (+${shotBonus} efficiency bonus)` : "Crates missed the collection bays. Adjust vector, bumper mode, or treads!";
      const body = this.add.text(0, -18, bodyMsg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#d4ecff",
        align: "center",
        wordWrap: { width: mw - 44 }
      }).setOrigin(0.5);
      const primaryBtn = this.add.container(0, 56);
      const pBg = this.add.graphics();
      pBg.fillStyle(isWin ? 3076763 : 2745343, 1);
      pBg.fillRoundedRect(-110, -24, 220, 48, 8);
      const pTxt = this.add.text(
        0,
        0,
        isWin ? isFinalLevel ? "BACK TO MENU" : "NEXT LEVEL" : "RETRY LEVEL",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "18px",
          fontStyle: "bold",
          color: "#06131f"
        }
      ).setOrigin(0.5);
      primaryBtn.add([pBg, pTxt]);
      this.makeInteractiveButton(primaryBtn, 220, 48, () => {
        audio.play("ui_click");
        if (isWin) {
          if (isFinalLevel) {
            this.scene.start("TitleScene");
          } else {
            this.loadLevel(this.levelIndex + 1);
          }
        } else {
          this.loadLevel(this.levelIndex);
        }
      });
      this.modalContainer.add([bg, title, body, primaryBtn]);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollHardwareGamepad(dt);
      this.stepSimulation(dt);
    }
    syncGameHandleState() {
      if (!window.game) return;
      const player = this.getPlayerBody();
      const cratesDocked = this.world.bays.filter((b) => b.occupiedBy !== null).length;
      window.game.state.screen = this.phase === "failed" ? "gameover" : "playing";
      window.game.state.score = this.score;
      window.game.state.lives = this.shotsLeft;
      window.game.state.level = this.levelDef.id;
      window.game.state.totalLevels = LEVELS.length;
      window.game.state.phase = this.phase;
      window.game.state.mode = this.activeMode;
      window.game.state.treads = this.treadsEnabled;
      window.game.state.shotsLeft = this.shotsLeft;
      window.game.state.cratesCollected = cratesDocked;
      window.game.state.totalCrates = this.world.bays.length;
      window.game.state.totalMomentum = Number(this.world.getTotalMomentum().mag.toFixed(3));
      window.game.state.totalKE = Number(this.world.getTotalKE().toFixed(3));
      window.game.state.player = player ? {
        x: Math.round(player.x),
        y: Math.round(player.y),
        vx: Number((player.vx / PX_PER_METER).toFixed(2)),
        vy: Number((player.vy / PX_PER_METER).toFixed(2)),
        mass: player.mass
      } : null;
    }
    registerGameHandle() {
      window.game = {
        state: {
          screen: "playing",
          score: this.score,
          lives: this.shotsLeft,
          level: this.levelDef.id,
          totalLevels: LEVELS.length,
          phase: this.phase,
          mode: this.activeMode,
          treads: this.treadsEnabled,
          shotsLeft: this.shotsLeft,
          cratesCollected: 0,
          totalCrates: this.world.bays.length,
          totalMomentum: 0,
          totalKE: 0,
          player: null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(1 / 60);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        setAim: (vx, vy) => {
          this.aimVec.x = vx;
          this.aimVec.y = vy;
          this.refreshHudVisuals();
        },
        launch: () => this.launchActiveBot(),
        resetLevel: () => this.loadLevel(this.levelIndex),
        loadLevel: (index) => this.loadLevel(index),
        setMode: (mode) => this.setMode(mode),
        setTreads: (enabled) => this.setTreads(enabled)
      };
      this.syncGameHandleState();
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    floorTile;
    fxGraphics;
    uiContainer;
    demoBodies = [];
    shockwaves = [];
    starting = false;
    // UI refs for responsive layout
    backdropPlate;
    titleText;
    subtitleText;
    formulaBadge;
    startBtn;
    startBtnBg;
    levelBtns = [];
    hintText;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.demoBodies = [];
      this.shockwaves = [];
      this.levelBtns = [];
    }
    create() {
      hideTouchGamepad();
      const w = this.scale.width;
      const h = this.scale.height;
      this.floorTile = this.add.tileSprite(0, 0, w, h, "warehouse_floor").setOrigin(0, 0);
      this.floorTile.setTint(10203849);
      this.fxGraphics = this.add.graphics().setDepth(5);
      this.spawnDemoBots(w, h);
      this.uiContainer = this.add.container(0, 0).setDepth(20);
      this.backdropPlate = this.add.graphics();
      this.uiContainer.add(this.backdropPlate);
      this.titleText = this.add.text(0, 0, "BUMPER BOT COLLISIONS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "46px",
        fontStyle: "bold",
        color: "#e8f9ff",
        stroke: "#06131f",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "FACTORY MOMENTUM CALIBRATION  \u2022  ELASTIC & MAGNETIC PHYSICS", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#4de8ff"
      }).setOrigin(0.5);
      this.formulaBadge = this.add.text(0, 0, "p = m\u2081v\u2081 + m\u2082v\u2082   |   v_cm = (m\u2081v\u2081 + m\u2082v\u2082) / (m\u2081 + m\u2082)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#ffd166",
        backgroundColor: "#0b1624cc",
        padding: { left: 12, right: 12, top: 6, bottom: 6 }
      }).setOrigin(0.5);
      this.startBtn = this.add.container(0, 0);
      this.startBtnBg = this.add.graphics();
      const startLabel = this.add.text(0, 0, "START CALIBRATION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#06131f"
      }).setOrigin(0.5);
      this.startBtn.add([this.startBtnBg, startLabel]);
      this.drawStartButton(false);
      const hitW = 280;
      const hitH = 56;
      this.startBtn.setInteractive(
        new import_phaser3.default.Geom.Rectangle(-hitW / 2, -hitH / 2, hitW, hitH),
        import_phaser3.default.Geom.Rectangle.Contains
      );
      this.startBtn.on("pointerover", () => {
        this.drawStartButton(true);
        this.input.setDefaultCursor("pointer");
      });
      this.startBtn.on("pointerout", () => {
        this.drawStartButton(false);
        this.input.setDefaultCursor("default");
      });
      this.startBtn.on("pointerdown", () => {
        audio.unlock();
        audio.play("ui_click");
        this.startGame(0);
      });
      const save = this.registry.get("saveData");
      const completed = new Set(save?.completedLevels ?? []);
      for (let i = 0; i < LEVELS.length; i++) {
        const lvl = LEVELS[i];
        const chip = this.add.container(0, 0);
        const chipBg = this.add.graphics();
        const isDone = completed.has(lvl.id);
        const drawChip = (hover) => {
          chipBg.clear();
          chipBg.fillStyle(hover ? 1454669 : 792873, 0.92);
          chipBg.lineStyle(2, isDone ? 3076763 : hover ? 3533055 : 2902894, 1);
          chipBg.fillRoundedRect(-44, -22, 88, 44, 8);
          chipBg.strokeRoundedRect(-44, -22, 88, 44, 8);
        };
        drawChip(false);
        const txt = this.add.text(0, 0, isDone ? `LVL ${lvl.id} \u2713` : `LVL ${lvl.id}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: isDone ? "#2ef29b" : "#cde6ff"
        }).setOrigin(0.5);
        chip.add([chipBg, txt]);
        chip.setInteractive(
          new import_phaser3.default.Geom.Rectangle(-44, -22, 88, 44),
          import_phaser3.default.Geom.Rectangle.Contains
        );
        chip.on("pointerover", () => {
          drawChip(true);
          this.input.setDefaultCursor("pointer");
        });
        chip.on("pointerout", () => {
          drawChip(false);
          this.input.setDefaultCursor("default");
        });
        chip.on("pointerdown", () => {
          audio.unlock();
          audio.play("ui_click");
          this.startGame(i);
        });
        this.levelBtns.push(chip);
        this.uiContainer.add(chip);
      }
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.hintText = this.add.text(
        0,
        0,
        isTouch ? "Drag from bot to set velocity vector \u2022 Tap LAUNCH to fire" : "Drag from bot to aim velocity vector \u2022 SPACE to launch \u2022 1/2 switch bumper mode",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "14px",
          color: "#9ec4e6"
        }
      ).setOrigin(0.5);
      this.uiContainer.add([
        this.titleText,
        this.subtitleText,
        this.formulaBadge,
        this.startBtn,
        this.hintText
      ]);
      this.layout(w, h);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (ev) => {
        if (ev.code === "Space" || ev.code === "Enter") {
          audio.unlock();
          audio.play("ui_click");
          this.startGame(0);
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
        this.input.setDefaultCursor("default");
      });
      this.registerGameHandle();
    }
    drawStartButton(hover) {
      this.startBtnBg.clear();
      const w = 280;
      const h = 56;
      this.startBtnBg.fillStyle(hover ? 7272191 : 2745343, 1);
      this.startBtnBg.lineStyle(3, 15269375, hover ? 1 : 0.7);
      this.startBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.startBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    spawnDemoBots(w, h) {
      const configs = [
        { key: "bot_elastic", x: w * 0.2, y: h * 0.28, vx: 130, vy: 55, r: 30, m: 2, color: 2745343, mag: false },
        { key: "bot_magnetic", x: w * 0.8, y: h * 0.3, vx: -115, vy: 65, r: 30, m: 3, color: 15092991, mag: true },
        { key: "crate_target", x: w * 0.32, y: h * 0.75, vx: 90, vy: -80, r: 28, m: 2, color: 16754224, mag: false },
        { key: "bot_relay", x: w * 0.72, y: h * 0.74, vx: -95, vy: -60, r: 28, m: 2, color: 6487910, mag: false }
      ];
      for (const c of configs) {
        const sp = this.add.image(c.x, c.y, c.key).setDepth(10);
        sp.setDisplaySize(c.r * 2.1, c.r * 2.1);
        this.demoBodies.push({
          sprite: sp,
          x: c.x,
          y: c.y,
          vx: c.vx,
          vy: c.vy,
          radius: c.r,
          mass: c.m,
          color: c.color,
          isMagnetic: c.mag
        });
      }
    }
    layout(w, h) {
      this.floorTile.setSize(w, h);
      const compact = h < 450 || w < 640;
      const cx = w / 2;
      const cy = h / 2;
      const panelW = Math.min(w - 32, compact ? 620 : 680);
      const panelH = Math.min(h - 24, compact ? 310 : 380);
      this.backdropPlate.clear();
      this.backdropPlate.fillStyle(463134, 0.84);
      this.backdropPlate.lineStyle(2, 2745343, 0.65);
      this.backdropPlate.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      this.backdropPlate.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      this.backdropPlate.lineStyle(3, 16754224, 0.9);
      const lx = cx - panelW / 2;
      const rx = cx + panelW / 2;
      const ty = cy - panelH / 2;
      const by = cy + panelH / 2;
      this.backdropPlate.lineBetween(lx + 12, ty + 12, lx + 34, ty + 12);
      this.backdropPlate.lineBetween(rx - 34, ty + 12, rx - 12, ty + 12);
      this.backdropPlate.lineBetween(lx + 12, by - 12, lx + 34, by - 12);
      this.backdropPlate.lineBetween(rx - 34, by - 12, rx - 12, by - 12);
      this.titleText.setFontSize(compact ? "30px" : w < 860 ? "38px" : "46px");
      this.titleText.setPosition(cx, cy - panelH * 0.31);
      this.subtitleText.setFontSize(compact ? "12px" : "15px");
      this.subtitleText.setPosition(cx, cy - panelH * 0.16);
      this.formulaBadge.setFontSize(compact ? "11px" : "13px");
      this.formulaBadge.setPosition(cx, cy - panelH * 0.04);
      this.startBtn.setPosition(cx, cy + panelH * 0.14);
      this.startBtn.setScale(compact ? 0.88 : 1);
      const spacing = compact ? 92 : 102;
      const startX = cx - (this.levelBtns.length - 1) * spacing / 2;
      const chipY = cy + panelH * 0.34;
      for (let i = 0; i < this.levelBtns.length; i++) {
        this.levelBtns[i].setPosition(startX + i * spacing, chipY);
        this.levelBtns[i].setScale(compact ? 0.88 : 1);
      }
      this.hintText.setFontSize(compact ? "12px" : "14px");
      this.hintText.setPosition(cx, cy + panelH * 0.45);
    }
    startGame(levelIndex) {
      if (this.starting) return;
      this.starting = true;
      this.scene.start("GameScene", { levelIndex });
    }
    stepDemo(dt) {
      const w = this.scale.width;
      const h = this.scale.height;
      for (const b of this.demoBodies) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x - b.radius < 12) {
          b.x = 12 + b.radius;
          b.vx = Math.abs(b.vx);
        } else if (b.x + b.radius > w - 12) {
          b.x = w - 12 - b.radius;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y - b.radius < 12) {
          b.y = 12 + b.radius;
          b.vy = Math.abs(b.vy);
        } else if (b.y + b.radius > h - 12) {
          b.y = h - 12 - b.radius;
          b.vy = -Math.abs(b.vy);
        }
        b.sprite.setPosition(b.x, b.y);
        const ang = Math.atan2(b.vy, b.vx);
        b.sprite.setRotation(b.isMagnetic ? ang + Math.PI / 2 : ang);
      }
      for (let i = 0; i < this.demoBodies.length; i++) {
        for (let j = i + 1; j < this.demoBodies.length; j++) {
          const a = this.demoBodies[i];
          const b = this.demoBodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minD = a.radius + b.radius;
          if (dist < minD) {
            const nx = dx / dist;
            const ny = dy / dist;
            const pen = (minD - dist) * 0.5;
            a.x -= nx * pen;
            a.y -= ny * pen;
            b.x += nx * pen;
            b.y += ny * pen;
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const jImp = -2 * vn / (1 / a.mass + 1 / b.mass);
              a.vx -= jImp * nx / a.mass;
              a.vy -= jImp * ny / a.mass;
              b.vx += jImp * nx / b.mass;
              b.vy += jImp * ny / b.mass;
              this.shockwaves.push({
                x: a.x + nx * a.radius,
                y: a.y + ny * a.radius,
                radius: 10,
                maxRadius: 110,
                color: a.isMagnetic || b.isMagnetic ? 15092991 : 2745343,
                alpha: 0.9
              });
            }
          }
        }
      }
      this.fxGraphics.clear();
      for (const b of this.demoBodies) {
        const ex = b.x + b.vx * 0.42;
        const ey = b.y + b.vy * 0.42;
        this.fxGraphics.lineStyle(2.5, b.color, 0.75);
        this.fxGraphics.lineBetween(b.x, b.y, ex, ey);
        const ang = Math.atan2(b.vy, b.vx);
        this.fxGraphics.lineBetween(
          ex,
          ey,
          ex - Math.cos(ang - 0.45) * 9,
          ey - Math.sin(ang - 0.45) * 9
        );
        this.fxGraphics.lineBetween(
          ex,
          ey,
          ex - Math.cos(ang + 0.45) * 9,
          ey - Math.sin(ang + 0.45) * 9
        );
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += 190 * dt;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.alpha <= 0.02) {
          this.shockwaves.splice(i, 1);
        } else {
          this.fxGraphics.lineStyle(3, sw.color, sw.alpha);
          this.fxGraphics.strokeCircle(sw.x, sw.y, sw.radius);
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepDemo(dt);
    }
    registerGameHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 3,
          level: 1,
          totalLevels: LEVELS.length,
          phase: "aiming",
          mode: "elastic",
          treads: false,
          shotsLeft: 3,
          cratesCollected: 0,
          totalCrates: 1,
          totalMomentum: 0,
          totalKE: 0,
          player: null
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) this.stepDemo(1 / 60);
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        loadLevel: (idx) => this.startGame(Math.max(0, Math.min(LEVELS.length - 1, idx)))
      };
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser4.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser4.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-container",
      backgroundColor: "#090e17",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, TitleScene, GameScene]
    };
    new import_phaser4.default.Game(config);
  }
  void boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZWdURjYy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuXG4vKipcbiAqIEVuYWJsZSBjb250aW51b3VzIGhhcmR3YXJlLXJlcGVhdGVkIFVWcyBvbiBUaWxlU3ByaXRlIGZvciBQaGFzZXIgNCBXZWJHTDFcbiAqIG1pcG1hcHBpbmcgc28gcmVwZWF0aW5nIHdhcmVob3VzZSBmbG9vciB0aWxlcyBuZXZlciBmbGFzaCAxcHggc2VhbXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyB0byBiZSByZWFkeSBiZWZvcmUgY2FudmFzIHJlbmRlcmluZ1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNDAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTBlMTcnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhbWVTY2VuZV0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgaGlkZVRvdWNoR2FtZXBhZCwgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhcmVob3VzZV9mbG9vcicsICdhc3NldHMvYmFja2dyb3VuZHMvd2FyZWhvdXNlX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90X2VsYXN0aWMnLCAnYXNzZXRzL3Nwcml0ZXMvYm90X2VsYXN0aWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3RfbWFnbmV0aWMnLCAnYXNzZXRzL3Nwcml0ZXMvYm90X21hZ25ldGljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90X3JlbGF5JywgJ2Fzc2V0cy9zcHJpdGVzL2JvdF9yZWxheS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYXRlX3RhcmdldCcsICdhc3NldHMvc3ByaXRlcy9jcmF0ZV90YXJnZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9oZWF2eScsICdhc3NldHMvc3ByaXRlcy9jcmF0ZV9oZWF2eS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29pbF9zbGljaycsICdhc3NldHMvc3ByaXRlcy9vaWxfc2xpY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2xsZWN0aW9uX2JheScsICdhc3NldHMvc3ByaXRlcy9jb2xsZWN0aW9uX2JheS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgaGlkZVRvdWNoR2FtZXBhZCgpO1xuXG4gICAgLy8gQ29uZmlndXJlIGhhcmR3YXJlIFJFUEVBVCBvbiB0aGUgc2VhbWxlc3Mgd2FyZWhvdXNlIGZsb29yIGZvciBjcmlzcCBUaWxlU3ByaXRlIG1pcG1hcHBpbmdcbiAgICBjb25zdCBmbG9vclRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCd3YXJlaG91c2VfZmxvb3InKTtcbiAgICBjb25zdCBzcmMgPSBmbG9vclRleD8uc291cmNlPy5bMF0gYXMgdW5rbm93biBhcyB7XG4gICAgICBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfTtcbiAgICAgIHNldFdyYXBNb2RlPzogKHM6IG51bWJlciwgdDogbnVtYmVyKSA9PiB2b2lkO1xuICAgIH07XG4gICAgaWYgKHNyYz8uc2V0V3JhcE1vZGUpIHtcbiAgICAgIHNyYy5zZXRXcmFwTW9kZShQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFULCBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUKTtcbiAgICB9IGVsc2UgaWYgKHNyYz8uZ2xUZXh0dXJlKSB7XG4gICAgICBzcmMuZ2xUZXh0dXJlLndyYXBTID0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVDtcbiAgICAgIHNyYy5nbFRleHR1cmUud3JhcFQgPSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUO1xuICAgIH1cblxuICAgIC8vIEh5ZHJhdGUgc2F2ZSBkYXRhIG5vbi1ibG9ja2luZ2x5IGFuZCBsYXVuY2ggVGl0bGVTY2VuZSBpbW1lZGlhdGVseVxuICAgIGF1ZGlvLmluaXQoZmFsc2UpO1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoZXN0VW5sb2NrZWQ6IDEsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgbXV0ZWQ6IGZhbHNlLFxuICAgIH0gYXMgU2F2ZURhdGEpO1xuXG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChzYXZlKSA9PiB7XG4gICAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBzYXZlKTtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2VsYXN0aWNfYm91bmNlJ1xuICB8ICdtYWduZXRpY19sb2NrJ1xuICB8ICdjcmF0ZV9jb2xsZWN0J1xuICB8ICdvaWxfc2xpZGUnXG4gIHwgJ2xhdW5jaCdcbiAgfCAnd2FsbF9idW1wJ1xuICB8ICd1aV9jbGljaydcbiAgfCAnbGV2ZWxfY29tcGxldGUnO1xuXG5jbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4TmFtZSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RPaWxUaW1lID0gMDtcblxuICBwdWJsaWMgaW5pdChpbml0aWFsTXV0ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG5cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fd2FyZWhvdXNlLm1wMyddLFxuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMjgsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBuYW1lczogU2Z4TmFtZVtdID0gW1xuICAgICAgJ2VsYXN0aWNfYm91bmNlJyxcbiAgICAgICdtYWduZXRpY19sb2NrJyxcbiAgICAgICdjcmF0ZV9jb2xsZWN0JyxcbiAgICAgICdvaWxfc2xpZGUnLFxuICAgICAgJ2xhdW5jaCcsXG4gICAgICAnd2FsbF9idW1wJyxcbiAgICAgICd1aV9jbGljaycsXG4gICAgICAnbGV2ZWxfY29tcGxldGUnLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB7XG4gICAgICBpZiAoIXRoaXMuc2Z4W25hbWVdKSB7XG4gICAgICAgIHRoaXMuc2Z4W25hbWVdID0gbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogW2Bhc3NldHMvYXVkaW8vJHtuYW1lfS53YXZgXSxcbiAgICAgICAgICB2b2x1bWU6IG5hbWUgPT09ICd1aV9jbGljaycgPyAwLjM1IDogbmFtZSA9PT0gJ29pbF9zbGlkZScgPyAwLjMyIDogMC41NSxcbiAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCByYXRlID0gMS4wLCB2b2x1bWVTY2FsZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5hbWUgPT09ICdvaWxfc2xpZGUnKSB7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0T2lsVGltZSA8IDM4MCkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0T2lsVGltZSA9IG5vdztcbiAgICB9XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoIXNvdW5kKSByZXR1cm47XG4gICAgY29uc3QgaWQgPSBzb3VuZC5wbGF5KCk7XG4gICAgc291bmQucmF0ZShNYXRoLm1heCgwLjcsIE1hdGgubWluKDEuNCwgcmF0ZSkpLCBpZCk7XG4gICAgY29uc3QgYmFzZVZvbCA9IG5hbWUgPT09ICd1aV9jbGljaycgPyAwLjM1IDogbmFtZSA9PT0gJ29pbF9zbGlkZScgPyAwLjMyIDogMC41NTtcbiAgICBzb3VuZC52b2x1bWUoTWF0aC5taW4oMSwgYmFzZVZvbCAqIHZvbHVtZVNjYWxlKSwgaWQpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnYnVtcGVyX2JvdF9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hlc3RVbmxvY2tlZDogMSxcbiAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgYmVzdFNjb3JlOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1TdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjazxUPihrZXk6IHN0cmluZywgZmFsbGJhY2s6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IHVzZSBpbi1tZW1vcnkgZmFsbGJhY2tcbiAgfVxuICByZXR1cm4gbWVtU3RvcmUuaGFzKGtleSkgPyAobWVtU3RvcmUuZ2V0KGtleSkgYXMgVCkgOiBmYWxsYmFjaztcbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBtZW1TdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgSlNPTi5zdHJpbmdpZnkodmFsdWUpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIHNhbmRib3hlZCBpZnJhbWVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IGNvbXBsZXRlZCA9IEFycmF5LmlzQXJyYXkob2JqLmNvbXBsZXRlZExldmVscylcbiAgICA/IG9iai5jb21wbGV0ZWRMZXZlbHMuZmlsdGVyKChuKTogbiBpcyBudW1iZXIgPT4gTnVtYmVyLmlzRmluaXRlKG4pICYmIG4gPj0gMSAmJiBuIDw9IDUpXG4gICAgOiBbXTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hlc3RVbmxvY2tlZDpcbiAgICAgIHR5cGVvZiBvYmouaGlnaGVzdFVubG9ja2VkID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hlc3RVbmxvY2tlZClcbiAgICAgICAgPyBNYXRoLm1heCgxLCBNYXRoLm1pbig1LCBNYXRoLmZsb29yKG9iai5oaWdoZXN0VW5sb2NrZWQpKSlcbiAgICAgICAgOiAxLFxuICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZCkpLFxuICAgIGJlc3RTY29yZTpcbiAgICAgIHR5cGVvZiBvYmouYmVzdFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSlcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5iZXN0U2NvcmUpKVxuICAgICAgICA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8U2F2ZURhdGE+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1NBVkUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5XG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUocmVhZExvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIERFRkFVTFRfU0FWRSkpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFja1xuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsRmFsbGJhY2soU1RPUkFHRV9LRVksIGNsZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U2F2ZTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U2F2ZSgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaGlkZVRvdWNoR2FtZXBhZCgpOiB2b2lkIHtcbiAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKG51bGwpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IGhpZGVUb3VjaEdhbWVwYWQsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEFSRU5BX0hFSUdIVCxcbiAgQVJFTkFfV0lEVEgsXG4gIFBoeXNpY3NXb3JsZCxcbiAgUFhfUEVSX01FVEVSLFxuICBXQUxMX1RISUNLTkVTUyxcbn0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQge1xuICBCdW1wZXJNb2RlLFxuICBDb2xsaXNpb25FdmVudCxcbiAgTGV2ZWxEZWYsXG4gIFBoeXNpY3NCb2R5LFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHRoaWNrbmVzczogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdCYW5uZXIge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmNvbnN0IE1BWF9MQVVOQ0hfU1BFRUQgPSA0ODA7IC8vIDkuNiBtL3NcbmNvbnN0IE1JTl9MQVVOQ0hfU1BFRUQgPSA2MDsgIC8vIDEuMiBtL3NcblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbGV2ZWxEZWYhOiBMZXZlbERlZjtcbiAgcHJpdmF0ZSB3b3JsZCA9IG5ldyBQaHlzaWNzV29ybGQoKTtcblxuICBwcml2YXRlIHBoYXNlOiAnYWltaW5nJyB8ICdzaW11bGF0aW5nJyB8ICd3b24nIHwgJ2ZhaWxlZCcgPSAnYWltaW5nJztcbiAgcHJpdmF0ZSBhY3RpdmVNb2RlOiBCdW1wZXJNb2RlID0gJ2VsYXN0aWMnO1xuICBwcml2YXRlIHRyZWFkc0VuYWJsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG90c0xlZnQgPSAzO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBhaW1WZWMgPSB7IHg6IDI1MCwgeTogMCB9O1xuICBwcml2YXRlIGlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlNZXNzYWdlID0gJ0RSQUcgQk9UIFRPIENBTElCUkFURSBWRUxPQ0lUWSBWRUNUT1InO1xuICBwcml2YXRlIHNldHRsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwdWxzZUNsb2NrID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgY29udGFpbmVyIChzY2FsZWQgJiBjZW50ZXJlZCBjbGVhbmx5IGluc2lkZSB2aWV3cG9ydClcbiAgcHJpdmF0ZSB3b3JsZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgd29ybGRTY2FsZSA9IDE7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYXJlbmFHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeFVuZGVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhPdmVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBib2R5U3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgYm9keUxhYmVscyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcbiAgcHJpdmF0ZSBiYXlTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBiYXlMYWJlbHMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+KCk7XG4gIHByaXZhdGUgb2lsU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBhaW1MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgc2hvY2t3YXZlczogU2hvY2t3YXZlUmluZ1tdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ0Jhbm5lcnM6IEZsb2F0aW5nQmFubmVyW10gPSBbXTtcblxuICAvLyBIVUQgZWxlbWVudHMgKHNjcmVlbiBzcGFjZSlcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvcEJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJvdHRvbUJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxldmVsVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGVsZW1ldHJ5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBlbGFzdGljQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbGFzdGljQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbWFnbmV0aWNCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1hZ25ldGljQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJlYWRzQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cmVhZHNCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmVhZHNCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlYWRvdXRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGF1bmNoQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsYXVuY2hCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByZXNldEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmVzZXRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtZW51QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBNb2RhbCBvdmVybGF5IGZvciB3aW4gLyBmYWlsXG4gIHByaXZhdGUgbW9kYWxDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IGxldmVsSW5kZXg/OiBudW1iZXI7IHNjb3JlPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgZGF0YT8ubGV2ZWxJbmRleCA/PyAwKSk7XG4gICAgaWYgKHR5cGVvZiBkYXRhPy5zY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKGRhdGEuc2NvcmUpKSB7XG4gICAgICB0aGlzLnNjb3JlID0gZGF0YS5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5pc0RyYWdnaW5nQWltID0gZmFsc2U7XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nQmFubmVycyA9IFtdO1xuICAgIHRoaXMuYm9keVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJvZHlMYWJlbHMuY2xlYXIoKTtcbiAgICB0aGlzLmJheVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJheUxhYmVscy5jbGVhcigpO1xuICAgIHRoaXMub2lsU3ByaXRlcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBoaWRlVG91Y2hHYW1lcGFkKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMDkwZTE3Jyk7XG5cbiAgICAvLyBXb3JsZCBjb250YWluZXIgaG9sZHMgdGhlIDk2MHg1NDAgZmFjdG9yeSBmbG9vclxuICAgIHRoaXMud29ybGRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgQVJFTkFfV0lEVEgsIEFSRU5BX0hFSUdIVCwgJ3dhcmVob3VzZV9mbG9vcicpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMuYXJlbmFHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5meFVuZGVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhPdmVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYWltTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZThmYmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTQyMmRkJyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAzLCBib3R0b206IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmJnVGlsZSxcbiAgICAgIHRoaXMuYXJlbmFHcmFwaGljcyxcbiAgICAgIHRoaXMuZnhVbmRlckdyYXBoaWNzLFxuICAgICAgdGhpcy5meE92ZXJHcmFwaGljcyxcbiAgICAgIHRoaXMuYWltTGFiZWwsXG4gICAgXSk7XG5cbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCB0aGlzLmhhbmRsZVBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMuaGFuZGxlUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMuaGFuZGxlUG9pbnRlclVwLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIHRoaXMuaGFuZGxlS2V5RG93biwgdGhpcyk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBBdXRvLXNhdmUgaG9va1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5nZXRDdXJyZW50U2F2ZSgpKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVyZG93bicsIHRoaXMuaGFuZGxlUG9pbnRlckRvd24sIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgdGhpcy5oYW5kbGVQb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5oYW5kbGVQb2ludGVyVXAsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgdGhpcy5oYW5kbGVLZXlEb3duLCB0aGlzKTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50U2F2ZSgpOiBTYXZlRGF0YSB7XG4gICAgY29uc3QgZXhpc3RpbmcgPSAodGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEgfCB1bmRlZmluZWQpID8/IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoZXN0VW5sb2NrZWQ6IDEsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICAgIHJldHVybiB7XG4gICAgICAuLi5leGlzdGluZyxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgoZXhpc3RpbmcuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG11dGVkOiBhdWRpby5pc011dGVkKCksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMudG9wQmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYm90dG9tQmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5sZXZlbFRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGY5ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMudGVsZW1ldHJ5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0ZGU4ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5zdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICB0aGlzLmhpbnRCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjYjRkOGY1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIE1vZGUgYnV0dG9uOiBFTEFTVElDXG4gICAgdGhpcy5lbGFzdGljQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZWxhc3RpY0J0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBlbFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRUxBU1RJQyBSSU5HJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmVsYXN0aWNCdG4uYWRkKFt0aGlzLmVsYXN0aWNCdG5CZywgZWxUeHRdKTtcbiAgICB0aGlzLm1ha2VJbnRlcmFjdGl2ZUJ1dHRvbih0aGlzLmVsYXN0aWNCdG4sIDEyOCwgNDQsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0TW9kZSgnZWxhc3RpYycpO1xuICAgIH0pO1xuXG4gICAgLy8gTW9kZSBidXR0b246IE1BR05FVElDXG4gICAgdGhpcy5tYWduZXRpY0J0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm1hZ25ldGljQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IG1hZ1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTUFHTkVUSUMgTE9DSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tYWduZXRpY0J0bi5hZGQoW3RoaXMubWFnbmV0aWNCdG5CZywgbWFnVHh0XSk7XG4gICAgdGhpcy5tYWtlSW50ZXJhY3RpdmVCdXR0b24odGhpcy5tYWduZXRpY0J0biwgMTM0LCA0NCwgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zZXRNb2RlKCdtYWduZXRpYycpO1xuICAgIH0pO1xuXG4gICAgLy8gVHJlYWRzIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLnRyZWFkc0J0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnRyZWFkc0J0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRyZWFkc0J0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUUkVBRFM6IE9GRicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMmE4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50cmVhZHNCdG4uYWRkKFt0aGlzLnRyZWFkc0J0bkJnLCB0aGlzLnRyZWFkc0J0bkxhYmVsXSk7XG4gICAgdGhpcy5tYWtlSW50ZXJhY3RpdmVCdXR0b24odGhpcy50cmVhZHNCdG4sIDEyNCwgNDQsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2V0VHJlYWRzKCF0aGlzLnRyZWFkc0VuYWJsZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gTGl2ZSBwaHlzaWNzIHJlYWRvdXRcbiAgICB0aGlzLnJlYWRvdXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2QyZWNmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBMYXVuY2ggYnV0dG9uXG4gICAgdGhpcy5sYXVuY2hCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGF1bmNoVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMQVVOQ0gnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MTMxZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubGF1bmNoQnRuLmFkZChbdGhpcy5sYXVuY2hCdG5CZywgbGF1bmNoVHh0XSk7XG4gICAgdGhpcy5tYWtlSW50ZXJhY3RpdmVCdXR0b24odGhpcy5sYXVuY2hCdG4sIDExNCwgNDQsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5sYXVuY2hBY3RpdmVCb3QoKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc2V0IGJ1dHRvblxuICAgIHRoaXMucmVzZXRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5yZXNldEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCByZXNldFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVTRVQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDRkNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmVzZXRCdG4uYWRkKFt0aGlzLnJlc2V0QnRuQmcsIHJlc2V0VHh0XSk7XG4gICAgdGhpcy5tYWtlSW50ZXJhY3RpdmVCdXR0b24odGhpcy5yZXNldEJ0biwgODYsIDQ0LCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IGNvbXBhY3QgTXV0ZSAmIE1lbnUgYnV0dG9uc1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG11dGVCZy5maWxsU3R5bGUoMHgxMDIyMzYsIDAuOTIpO1xuICAgIG11dGVCZy5saW5lU3R5bGUoMS41LCAweDNiNjM4OCwgMSk7XG4gICAgbXV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjgsIC0xOCwgNTYsIDM2LCA2KTtcbiAgICBtdXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI4LCAtMTgsIDU2LCAzNiwgNik7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjY2RlNmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVCdG5MYWJlbF0pO1xuICAgIHRoaXMubWFrZUludGVyYWN0aXZlQnV0dG9uKHRoaXMubXV0ZUJ0biwgNTYsIDM2LCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG0gPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KG0gPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICBjb25zdCBzYXZlID0gdGhpcy5nZXRDdXJyZW50U2F2ZSgpO1xuICAgICAgc2F2ZS5tdXRlZCA9IG07XG4gICAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBzYXZlKTtcbiAgICAgIHZvaWQgc2F2ZVByb2dyZXNzKHNhdmUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tZW51QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IG1lbnVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbWVudUJnLmZpbGxTdHlsZSgweDEwMjIzNiwgMC45Mik7XG4gICAgbWVudUJnLmxpbmVTdHlsZSgxLjUsIDB4M2I2Mzg4LCAxKTtcbiAgICBtZW51QmcuZmlsbFJvdW5kZWRSZWN0KC0zMiwgLTE4LCA2NCwgMzYsIDYpO1xuICAgIG1lbnVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMzIsIC0xOCwgNjQsIDM2LCA2KTtcbiAgICBjb25zdCBtZW51VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNRU5VJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNjZGU2ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm1lbnVCdG4uYWRkKFttZW51QmcsIG1lbnVUeHRdKTtcbiAgICB0aGlzLm1ha2VJbnRlcmFjdGl2ZUJ1dHRvbih0aGlzLm1lbnVCdG4sIDY0LCAzNiwgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudG9wQmFyQmcsXG4gICAgICB0aGlzLmJvdHRvbUJhckJnLFxuICAgICAgdGhpcy5sZXZlbFRpdGxlVGV4dCxcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dCxcbiAgICAgIHRoaXMuc3RhdHNUZXh0LFxuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dCxcbiAgICAgIHRoaXMuZWxhc3RpY0J0bixcbiAgICAgIHRoaXMubWFnbmV0aWNCdG4sXG4gICAgICB0aGlzLnRyZWFkc0J0bixcbiAgICAgIHRoaXMucmVhZG91dFRleHQsXG4gICAgICB0aGlzLmxhdW5jaEJ0bixcbiAgICAgIHRoaXMucmVzZXRCdG4sXG4gICAgICB0aGlzLm11dGVCdG4sXG4gICAgICB0aGlzLm1lbnVCdG4sXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VJbnRlcmFjdGl2ZUJ1dHRvbihcbiAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXcgLyAyLCAtaCAvIDIsIHcsIGgpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLmlucHV0LnNldERlZmF1bHRDdXJzb3IoJ3BvaW50ZXInKSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5pbnB1dC5zZXREZWZhdWx0Q3Vyc29yKCdkZWZhdWx0JykpO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5sZXZlbERlZiA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMucGhhc2UgPSAnYWltaW5nJztcbiAgICB0aGlzLmFjdGl2ZU1vZGUgPSB0aGlzLmxldmVsRGVmLmRlZmF1bHRNb2RlO1xuICAgIHRoaXMudHJlYWRzRW5hYmxlZCA9IHRoaXMubGV2ZWxEZWYuZGVmYXVsdFRyZWFkcztcbiAgICB0aGlzLnNob3RzTGVmdCA9IHRoaXMubGV2ZWxEZWYubWF4U2hvdHM7XG4gICAgdGhpcy5haW1WZWMgPSB7IC4uLnRoaXMubGV2ZWxEZWYuZGVmYXVsdEFpbSB9O1xuICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dGxlVGltZXIgPSAwO1xuICAgIHRoaXMudGVsZW1ldHJ5TWVzc2FnZSA9IHRoaXMubGV2ZWxEZWYuc3VidGl0bGUudG9VcHBlckNhc2UoKTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICAvLyBDbGVhciBwcmV2aW91cyB3b3JsZCBzcHJpdGVzXG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmJvZHlTcHJpdGVzLnZhbHVlcygpKSBzcC5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBsYiBvZiB0aGlzLmJvZHlMYWJlbHMudmFsdWVzKCkpIGxiLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuYmF5U3ByaXRlcy52YWx1ZXMoKSkgc3AuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgbGIgb2YgdGhpcy5iYXlMYWJlbHMudmFsdWVzKCkpIGxiLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMub2lsU3ByaXRlcykgc3AuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgZmIgb2YgdGhpcy5mbG9hdGluZ0Jhbm5lcnMpIGZiLnRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuYm9keVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJvZHlMYWJlbHMuY2xlYXIoKTtcbiAgICB0aGlzLmJheVNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmJheUxhYmVscy5jbGVhcigpO1xuICAgIHRoaXMub2lsU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdCYW5uZXJzID0gW107XG5cbiAgICAvLyBCdWlsZCBwaHlzaWNzIHN0YXRlXG4gICAgY29uc3QgYm9kaWVzOiBQaHlzaWNzQm9keVtdID0gdGhpcy5sZXZlbERlZi5ib2RpZXMubWFwKChkZWYpID0+ICh7XG4gICAgICBpZDogZGVmLmlkLFxuICAgICAga2luZDogZGVmLmtpbmQsXG4gICAgICB4OiBkZWYueCxcbiAgICAgIHk6IGRlZi55LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIG1hc3M6IGRlZi5tYXNzLFxuICAgICAgcmFkaXVzOiBkZWYucmFkaXVzLFxuICAgICAgbW9kZTogZGVmLmtpbmQgPT09ICdwbGF5ZXInID8gdGhpcy5hY3RpdmVNb2RlIDogZGVmLm1vZGUgPz8gJ2VsYXN0aWMnLFxuICAgICAgdHJlYWRzOiBkZWYua2luZCA9PT0gJ3BsYXllcicgPyB0aGlzLnRyZWFkc0VuYWJsZWQgOiBmYWxzZSxcbiAgICAgIGNsdXN0ZXJJZDogbnVsbCxcbiAgICAgIGNvbGxlY3RlZDogZmFsc2UsXG4gICAgICBjb2xsZWN0ZWRCYXlJZDogbnVsbCxcbiAgICAgIG9uT2lsOiBmYWxzZSxcbiAgICAgIGFuZ2xlOiBNYXRoLmF0YW4yKHRoaXMuYWltVmVjLnksIHRoaXMuYWltVmVjLngpLFxuICAgICAgdmlzdWFsUmFkaXVzOiBkZWYucmFkaXVzLFxuICAgIH0pKTtcblxuICAgIGNvbnN0IGJheXMgPSB0aGlzLmxldmVsRGVmLmJheXMubWFwKChiKSA9PiAoe1xuICAgICAgaWQ6IGIuaWQsXG4gICAgICB4OiBiLngsXG4gICAgICB5OiBiLnksXG4gICAgICBzaXplOiBiLnNpemUsXG4gICAgICBvY2N1cGllZEJ5OiBudWxsLFxuICAgIH0pKTtcblxuICAgIGNvbnN0IG9pbHMgPSB0aGlzLmxldmVsRGVmLm9pbHMubWFwKChvKSA9PiAoeyAuLi5vIH0pKTtcbiAgICBjb25zdCB3YWxscyA9IHRoaXMubGV2ZWxEZWYud2FsbHMubWFwKCh3KSA9PiAoeyAuLi53IH0pKTtcblxuICAgIHRoaXMud29ybGQucmVzZXQoYm9kaWVzLCBiYXlzLCBvaWxzLCB3YWxscyk7XG5cbiAgICAvLyBSZW5kZXIgc3RhdGljIG9pbCBzbGljayBzcHJpdGVzICh1bmRlcm5lYXRoIGJvdHMvY3JhdGVzKVxuICAgIGZvciAoY29uc3Qgb2lsIG9mIG9pbHMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2Uob2lsLngsIG9pbC55LCAnb2lsX3NsaWNrJyk7XG4gICAgICBzcC5zZXREaXNwbGF5U2l6ZShvaWwucnggKiAyLjM1LCBvaWwucnkgKiAyLjI1KTtcbiAgICAgIHNwLnNldFJvdGF0aW9uKG9pbC5yb3RhdGlvbik7XG4gICAgICBzcC5zZXRBbHBoYSgwLjkyKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkQXQoc3AsIDIpO1xuICAgICAgdGhpcy5vaWxTcHJpdGVzLnB1c2goc3ApO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBjb2xsZWN0aW9uIGJheSBwYWRzXG4gICAgZm9yIChjb25zdCBiYXkgb2YgYmF5cykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShiYXkueCwgYmF5LnksICdjb2xsZWN0aW9uX2JheScpO1xuICAgICAgc3Auc2V0RGlzcGxheVNpemUoYmF5LnNpemUsIGJheS5zaXplKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkQXQoc3AsIDIpO1xuICAgICAgdGhpcy5iYXlTcHJpdGVzLnNldChiYXkuaWQsIHNwKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoYmF5LngsIGJheS55ICsgYmF5LnNpemUgKiAwLjUgKyAxMSwgYmF5LmlkLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMzY2YyOWMnLFxuICAgICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQobGJsKTtcbiAgICAgIHRoaXMuYmF5TGFiZWxzLnNldChiYXkuaWQsIGxibCk7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIGJvZHkgc3ByaXRlcyBhbmQgbWFzcyB0YWdzXG4gICAgZm9yIChjb25zdCBiIG9mIGJvZGllcykge1xuICAgICAgY29uc3Qga2V5ID0gdGhpcy5nZXRTcHJpdGVLZXlGb3JCb2R5KGIpO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShiLngsIGIueSwga2V5KTtcbiAgICAgIHNwLnNldERpc3BsYXlTaXplKGIucmFkaXVzICogMi4xMiwgYi5yYWRpdXMgKiAyLjEyKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwKTtcbiAgICAgIHRoaXMuYm9keVNwcml0ZXMuc2V0KGIuaWQsIHNwKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoYi54LCBiLnkgKyBiLnJhZGl1cyArIDExLCBgJHtiLm1hc3N9a2dgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGIua2luZCA9PT0gJ3BsYXllcicgPyAnIzRkZThmZicgOiBiLmtpbmQgPT09ICdyZWxheScgPyAnIzdkZmY3YScgOiAnI2ZmZDE2NicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA2MTMxZicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChsYmwpO1xuICAgICAgdGhpcy5ib2R5TGFiZWxzLnNldChiLmlkLCBsYmwpO1xuICAgIH1cblxuICAgIC8vIEVuc3VyZSBmeE92ZXJHcmFwaGljcyAmIGFpbUxhYmVsIHN0YXkgb24gdG9wIGluc2lkZSB3b3JsZENvbnRhaW5lclxuICAgIHRoaXMud29ybGRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLmZ4T3ZlckdyYXBoaWNzKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5haW1MYWJlbCk7XG5cbiAgICB0aGlzLmRyYXdBcmVuYVdhbGxzKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc3luY0JvZHlWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFNwcml0ZUtleUZvckJvZHkoYjogUGh5c2ljc0JvZHkpOiBzdHJpbmcge1xuICAgIGlmIChiLmtpbmQgPT09ICdwbGF5ZXInKSB7XG4gICAgICByZXR1cm4gYi5tb2RlID09PSAnbWFnbmV0aWMnID8gJ2JvdF9tYWduZXRpYycgOiAnYm90X2VsYXN0aWMnO1xuICAgIH1cbiAgICBpZiAoYi5raW5kID09PSAncmVsYXknKSByZXR1cm4gJ2JvdF9yZWxheSc7XG4gICAgaWYgKGIua2luZCA9PT0gJ2hlYXZ5X2NyYXRlJykgcmV0dXJuICdjcmF0ZV9oZWF2eSc7XG4gICAgcmV0dXJuICdjcmF0ZV90YXJnZXQnO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJlbmFXYWxscygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5hcmVuYUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIE91dGVyIG1ldGFsbGljIGZyYW1lXG4gICAgZy5saW5lU3R5bGUoV0FMTF9USElDS05FU1MsIDB4MTYyNDM2LCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoXG4gICAgICBXQUxMX1RISUNLTkVTUyAvIDIsXG4gICAgICBXQUxMX1RISUNLTkVTUyAvIDIsXG4gICAgICBBUkVOQV9XSURUSCAtIFdBTExfVEhJQ0tORVNTLFxuICAgICAgQVJFTkFfSEVJR0hUIC0gV0FMTF9USElDS05FU1NcbiAgICApO1xuXG4gICAgLy8gSW5uZXIgbmVvbiBjb250YWlubWVudCByYWlsXG4gICAgZy5saW5lU3R5bGUoMi41LCAweDI5ZTNmZiwgMC43Mik7XG4gICAgZy5zdHJva2VSZWN0KFxuICAgICAgV0FMTF9USElDS05FU1MsXG4gICAgICBXQUxMX1RISUNLTkVTUyxcbiAgICAgIEFSRU5BX1dJRFRIIC0gV0FMTF9USElDS05FU1MgKiAyLFxuICAgICAgQVJFTkFfSEVJR0hUIC0gV0FMTF9USElDS05FU1MgKiAyXG4gICAgKTtcblxuICAgIC8vIEludGVyaW9yIHN0ZWVsIGJhcnJpZXIgd2FsbHMgd2l0aCBhbWJlciBoYXphcmQgdHJpbVxuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndvcmxkLndhbGxzKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDFiMmIzZiwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh3LngsIHcueSwgdy53LCB3LmgsIDUpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZjlmMmUsIDAuODUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh3LngsIHcueSwgdy53LCB3LmgsIDUpO1xuXG4gICAgICAvLyBTdWJ0bGUgaW50ZXJuYWwgbWV0YWxsaWMgcml2ZXRzXG4gICAgICBnLmZpbGxTdHlsZSgweDRhNmI4YSwgMC44KTtcbiAgICAgIGcuZmlsbENpcmNsZSh3LnggKyA4LCB3LnkgKyB3LmggLyAyLCAyLjUpO1xuICAgICAgZy5maWxsQ2lyY2xlKHcueCArIHcudyAtIDgsIHcueSArIHcuaCAvIDIsIDIuNSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1vZGUobW9kZTogQnVtcGVyTW9kZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYWltaW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlTW9kZSA9IG1vZGU7XG4gICAgY29uc3QgcGxheWVyID0gdGhpcy5nZXRQbGF5ZXJCb2R5KCk7XG4gICAgaWYgKHBsYXllcikge1xuICAgICAgcGxheWVyLm1vZGUgPSBtb2RlO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmJvZHlTcHJpdGVzLmdldChwbGF5ZXIuaWQpO1xuICAgICAgaWYgKHNwKSBzcC5zZXRUZXh0dXJlKHRoaXMuZ2V0U3ByaXRlS2V5Rm9yQm9keShwbGF5ZXIpKTtcbiAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUocGxheWVyLngsIHBsYXllci55LCBtb2RlID09PSAnbWFnbmV0aWMnID8gMHhlNjRjZmYgOiAweDI5ZTNmZiwgNTYsIDIuNSk7XG4gICAgfVxuICAgIHRoaXMudGVsZW1ldHJ5TWVzc2FnZSA9XG4gICAgICBtb2RlID09PSAnZWxhc3RpYydcbiAgICAgICAgPyAnRUxBU1RJQyBSSU5HOiBDb25zZXJ2ZXMgbW9tZW50dW0gKHApICYga2luZXRpYyBlbmVyZ3kgKEtFKSdcbiAgICAgICAgOiAnTUFHTkVUSUMgQ09VUExFUjogTG9ja3Mgb24gaW1wYWN0IGF0IHZfY20gPSAobVx1MjA4MXZcdTIwODErbVx1MjA4MnZcdTIwODIpLyhtXHUyMDgxK21cdTIwODIpJztcbiAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VHJlYWRzKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2FpbWluZycpIHJldHVybjtcbiAgICB0aGlzLnRyZWFkc0VuYWJsZWQgPSBlbmFibGVkO1xuICAgIGNvbnN0IHBsYXllciA9IHRoaXMuZ2V0UGxheWVyQm9keSgpO1xuICAgIGlmIChwbGF5ZXIpIHtcbiAgICAgIHBsYXllci50cmVhZHMgPSBlbmFibGVkO1xuICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZShwbGF5ZXIueCwgcGxheWVyLnksIGVuYWJsZWQgPyAweDJlZjI5YiA6IDB4N2I5OGI1LCA0OCwgMik7XG4gICAgfVxuICAgIHRoaXMudGVsZW1ldHJ5TWVzc2FnZSA9IGVuYWJsZWRcbiAgICAgID8gJ0hJR0gtVFJBQ1RJT04gVFJFQURTIEVRVUlQUEVEOiBPaWwgc2xpY2sgc2xpcCBtaW5pbWl6ZWQnXG4gICAgICA6ICdTVEFOREFSRCBXSEVFTFM6IFdhdGNoIG91dCBmb3Igc2xpcHBlcnkgb2lsIHNsaWNrcyc7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaEFjdGl2ZUJvdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2FpbWluZycgfHwgdGhpcy5zaG90c0xlZnQgPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYXllciA9IHRoaXMuZ2V0UGxheWVyQm9keSgpO1xuICAgIGlmICghcGxheWVyKSByZXR1cm47XG5cbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QodGhpcy5haW1WZWMueCwgdGhpcy5haW1WZWMueSk7XG4gICAgaWYgKHNwZWVkIDwgTUlOX0xBVU5DSF9TUEVFRCkge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLmFpbVZlYy55LCB0aGlzLmFpbVZlYy54KTtcbiAgICAgIHRoaXMuYWltVmVjLnggPSBNYXRoLmNvcyhhbmcpICogTUlOX0xBVU5DSF9TUEVFRDtcbiAgICAgIHRoaXMuYWltVmVjLnkgPSBNYXRoLnNpbihhbmcpICogTUlOX0xBVU5DSF9TUEVFRDtcbiAgICB9XG5cbiAgICAvLyBEZXRhY2ggcGxheWVyIGZyb20gYW55IHByZXZpb3VzIHNob3QncyBjbHVzdGVyIHNvIHRoZXkgY2FuIGxhdW5jaCBjbGVhbmx5XG4gICAgcGxheWVyLmNsdXN0ZXJJZCA9IG51bGw7XG4gICAgcGxheWVyLm1vZGUgPSB0aGlzLmFjdGl2ZU1vZGU7XG4gICAgcGxheWVyLnRyZWFkcyA9IHRoaXMudHJlYWRzRW5hYmxlZDtcbiAgICBwbGF5ZXIudnggPSB0aGlzLmFpbVZlYy54O1xuICAgIHBsYXllci52eSA9IHRoaXMuYWltVmVjLnk7XG4gICAgcGxheWVyLmFuZ2xlID0gTWF0aC5hdGFuMihwbGF5ZXIudnksIHBsYXllci52eCk7XG5cbiAgICB0aGlzLnNob3RzTGVmdC0tO1xuICAgIHRoaXMucGhhc2UgPSAnc2ltdWxhdGluZyc7XG4gICAgdGhpcy5zZXR0bGVUaW1lciA9IDA7XG4gICAgdGhpcy5pc0RyYWdnaW5nQWltID0gZmFsc2U7XG5cbiAgICBhdWRpby5wbGF5KCdsYXVuY2gnLCAxLjAsIDAuOSk7XG4gICAgdGhpcy5zcGF3blNob2Nrd2F2ZShcbiAgICAgIHBsYXllci54LFxuICAgICAgcGxheWVyLnksXG4gICAgICB0aGlzLmFjdGl2ZU1vZGUgPT09ICdtYWduZXRpYycgPyAweGU2NGNmZiA6IDB4MjllM2ZmLFxuICAgICAgNzgsXG4gICAgICAzXG4gICAgKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHBsYXllci54LCBwbGF5ZXIueSwgdGhpcy5hY3RpdmVNb2RlID09PSAnbWFnbmV0aWMnID8gMHhlNjRjZmYgOiAweDI5ZTNmZiwgMTIsIDE2MCk7XG5cbiAgICBjb25zdCB2TWV0ZXJzID0gTWF0aC5oeXBvdChwbGF5ZXIudngsIHBsYXllci52eSkgLyBQWF9QRVJfTUVURVI7XG4gICAgY29uc3QgcE1hZyA9IHBsYXllci5tYXNzICogdk1ldGVycztcbiAgICB0aGlzLnRlbGVtZXRyeU1lc3NhZ2UgPSBgTEFVTkNIRUQ6IHYgPSAke3ZNZXRlcnMudG9GaXhlZCgxKX0gbS9zIHwgcCA9ICR7cE1hZy50b0ZpeGVkKDEpfSBrZ1x1MDBCN20vc2A7XG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRQbGF5ZXJCb2R5KCk6IFBoeXNpY3NCb2R5IHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy53b3JsZC5ib2RpZXMuZmluZCgoYikgPT4gYi5raW5kID09PSAncGxheWVyJyk7XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvV29ybGQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IChzeCAtIHRoaXMud29ybGRDb250YWluZXIueCkgLyB0aGlzLndvcmxkU2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLndvcmxkQ29udGFpbmVyLnkpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB3UHQgPSB0aGlzLnNjcmVlblRvV29ybGQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIC8vIElnbm9yZSBjbGlja3Mgb3V0c2lkZSB0aGUgYXJlbmEgYm91bmRzICh0aG9zZSBiZWxvbmcgdG8gSFVEIGJhcnMpXG4gICAgaWYgKHdQdC54IDwgMCB8fCB3UHQueCA+IEFSRU5BX1dJRFRIIHx8IHdQdC55IDwgMCB8fCB3UHQueSA+IEFSRU5BX0hFSUdIVCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcGxheWVyID0gdGhpcy5nZXRQbGF5ZXJCb2R5KCk7XG4gICAgaWYgKCFwbGF5ZXIpIHJldHVybjtcblxuICAgIHRoaXMuaXNEcmFnZ2luZ0FpbSA9IHRydWU7XG4gICAgdGhpcy51cGRhdGVBaW1Gcm9tV29ybGRQb2ludCh3UHQueCwgd1B0LnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0RyYWdnaW5nQWltIHx8IHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG4gICAgY29uc3Qgd1B0ID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICB0aGlzLnVwZGF0ZUFpbUZyb21Xb3JsZFBvaW50KHdQdC54LCB3UHQueSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nQWltKSB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdBaW0gPSBmYWxzZTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFpbUZyb21Xb3JsZFBvaW50KHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmdldFBsYXllckJvZHkoKTtcbiAgICBpZiAoIXBsYXllcikgcmV0dXJuO1xuXG4gICAgY29uc3QgZHggPSB3eCAtIHBsYXllci54O1xuICAgIGNvbnN0IGR5ID0gd3kgLSBwbGF5ZXIueTtcbiAgICBjb25zdCByYXdEaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChyYXdEaXN0IDwgOCkgcmV0dXJuO1xuXG4gICAgLy8gMi4yeCBtYXBwaW5nIGZyb20gZHJhZyBwaXhlbHMgdG8gdmVsb2NpdHkgcHgvcyBmb3IgY3Jpc3AgcmVhY2ggYWNyb3NzIGFyZW5hXG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1heChNSU5fTEFVTkNIX1NQRUVELCBNYXRoLm1pbihNQVhfTEFVTkNIX1NQRUVELCByYXdEaXN0ICogMi4xNSkpO1xuICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoZHksIGR4KTtcbiAgICB0aGlzLmFpbVZlYy54ID0gTWF0aC5jb3MoYW5nKSAqIHNwZWVkO1xuICAgIHRoaXMuYWltVmVjLnkgPSBNYXRoLnNpbihhbmcpICogc3BlZWQ7XG4gICAgcGxheWVyLmFuZ2xlID0gYW5nO1xuXG4gICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIHRoaXMuc3luY0JvZHlWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24oZXY6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBhdWRpby51bmxvY2soKTtcbiAgICBpZiAoZXYuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3dvbicpIHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdhaW1pbmcnKSByZXR1cm47XG5cbiAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICB0aGlzLmxhdW5jaEFjdGl2ZUJvdCgpO1xuICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MScgfHwgZXYuY29kZSA9PT0gJ0tleUUnKSB7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5zZXRNb2RlKCdlbGFzdGljJyk7XG4gICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQyJyB8fCBldi5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNldE1vZGUoJ21hZ25ldGljJyk7XG4gICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5VCcpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNldFRyZWFkcyghdGhpcy50cmVhZHNFbmFibGVkKTtcbiAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGV2LmNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLmFpbVZlYy55LCB0aGlzLmFpbVZlYy54KTtcbiAgICAgIGNvbnN0IHNwZCA9IE1hdGguaHlwb3QodGhpcy5haW1WZWMueCwgdGhpcy5haW1WZWMueSk7XG4gICAgICBjb25zdCBkZWx0YUFuZyA9IGV2LmNvZGUgPT09ICdBcnJvd0xlZnQnID8gLTAuMDYgOiAwLjA2O1xuICAgICAgdGhpcy5haW1WZWMueCA9IE1hdGguY29zKGFuZyArIGRlbHRhQW5nKSAqIHNwZDtcbiAgICAgIHRoaXMuYWltVmVjLnkgPSBNYXRoLnNpbihhbmcgKyBkZWx0YUFuZykgKiBzcGQ7XG4gICAgICBjb25zdCBwID0gdGhpcy5nZXRQbGF5ZXJCb2R5KCk7XG4gICAgICBpZiAocCkgcC5hbmdsZSA9IGFuZyArIGRlbHRhQW5nO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGV2LmNvZGUgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHRoaXMuYWltVmVjLnksIHRoaXMuYWltVmVjLngpO1xuICAgICAgY29uc3Qgc3BkID0gTWF0aC5oeXBvdCh0aGlzLmFpbVZlYy54LCB0aGlzLmFpbVZlYy55KTtcbiAgICAgIGNvbnN0IG5ld1NwZCA9IE1hdGgubWF4KFxuICAgICAgICBNSU5fTEFVTkNIX1NQRUVELFxuICAgICAgICBNYXRoLm1pbihNQVhfTEFVTkNIX1NQRUVELCBzcGQgKyAoZXYuY29kZSA9PT0gJ0Fycm93VXAnID8gMjAgOiAtMjApKVxuICAgICAgKTtcbiAgICAgIHRoaXMuYWltVmVjLnggPSBNYXRoLmNvcyhhbmcpICogbmV3U3BkO1xuICAgICAgdGhpcy5haW1WZWMueSA9IE1hdGguc2luKGFuZykgKiBuZXdTcGQ7XG4gICAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwKSB0aGlzLmdhbWVwYWRDb29sZG93biAtPSBkdDtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FpbWluZycpIHtcbiAgICAgIGNvbnN0IGF4ID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICAgIGlmIChNYXRoLmh5cG90KGF4LCBheSkgPiAwLjI1KSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoYXksIGF4KTtcbiAgICAgICAgY29uc3QgbWFnID0gTWF0aC5taW4oMSwgTWF0aC5oeXBvdChheCwgYXkpKTtcbiAgICAgICAgY29uc3Qgc3BkID0gTUlOX0xBVU5DSF9TUEVFRCArIChNQVhfTEFVTkNIX1NQRUVEIC0gTUlOX0xBVU5DSF9TUEVFRCkgKiBtYWc7XG4gICAgICAgIHRoaXMuYWltVmVjLnggPSBNYXRoLmNvcyhhbmcpICogc3BkO1xuICAgICAgICB0aGlzLmFpbVZlYy55ID0gTWF0aC5zaW4oYW5nKSAqIHNwZDtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuZ2V0UGxheWVyQm9keSgpO1xuICAgICAgICBpZiAocCkgcC5hbmdsZSA9IGFuZztcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hBY3RpdmVCb3QoKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMzU7XG4gICAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIHtcbiAgICAgICAgICB0aGlzLnNldE1vZGUodGhpcy5hY3RpdmVNb2RlID09PSAnZWxhc3RpYycgPyAnbWFnbmV0aWMnIDogJ2VsYXN0aWMnKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMztcbiAgICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMuc2V0VHJlYWRzKCF0aGlzLnRyZWFkc0VuYWJsZWQpO1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgICAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzldPy5wcmVzc2VkKSB7XG4gICAgICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuNDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NTAgfHwgdyA8IDcyMDtcbiAgICBjb25zdCB0b3BCYXJIID0gY29tcGFjdCA/IDUyIDogNjI7XG4gICAgY29uc3QgYm90dG9tQmFySCA9IGNvbXBhY3QgPyA2NCA6IDc0O1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCBwYWRZID0gY29tcGFjdCA/IDggOiAxNDtcblxuICAgIC8vIEZpdCA5NjB4NTQwIGFyZW5hIGNsZWFubHkgYmV0d2VlbiB0b3AgYW5kIGJvdHRvbSBiYXJzXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gcGFkWCAqIDIpO1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE2MCwgaCAtIHRvcEJhckggLSBib3R0b21CYXJIIC0gcGFkWSAqIDIpO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IE1hdGgubWluKGF2YWlsVyAvIEFSRU5BX1dJRFRILCBhdmFpbEggLyBBUkVOQV9IRUlHSFQpO1xuXG4gICAgY29uc3QgcmVuZGVyZWRXID0gQVJFTkFfV0lEVEggKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgY29uc3QgcmVuZGVyZWRIID0gQVJFTkFfSEVJR0hUICogdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0U2NhbGUodGhpcy53b3JsZFNjYWxlKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgTWF0aC5yb3VuZCgodyAtIHJlbmRlcmVkVykgLyAyKSxcbiAgICAgIE1hdGgucm91bmQodG9wQmFySCArIChoIC0gdG9wQmFySCAtIGJvdHRvbUJhckggLSByZW5kZXJlZEgpIC8gMilcbiAgICApO1xuXG4gICAgLy8gVG9wIEhVRCBiYXJcbiAgICB0aGlzLnRvcEJhckJnLmNsZWFyKCk7XG4gICAgdGhpcy50b3BCYXJCZy5maWxsU3R5bGUoMHgwYTE0MjIsIDAuOTQpO1xuICAgIHRoaXMudG9wQmFyQmcuZmlsbFJlY3QoMCwgMCwgdywgdG9wQmFySCk7XG4gICAgdGhpcy50b3BCYXJCZy5saW5lU3R5bGUoMS41LCAweDFlM2E1OSwgMSk7XG4gICAgdGhpcy50b3BCYXJCZy5saW5lQmV0d2VlbigwLCB0b3BCYXJILCB3LCB0b3BCYXJIKTtcblxuICAgIC8vIExlYXZlIHRvcC1sZWZ0IGNsZWFyYW5jZSBvbiBtb2JpbGUgZm9yIGhvc3QgbWVudVxuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDU0IDogMTg7XG4gICAgY29uc3QgbmFycm93VG9wID0gdyA8IDk2MDtcbiAgICB0aGlzLmxldmVsVGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcpO1xuICAgIHRoaXMubGV2ZWxUaXRsZVRleHQuc2V0UG9zaXRpb24obGVmdFNhZmUsIGNvbXBhY3QgPyAxNiA6IDIyKTtcblxuICAgIHRoaXMubWVudUJ0bi5zZXRQb3NpdGlvbih3IC0gNDQsIHRvcEJhckggLyAyKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIDExMCwgdG9wQmFySCAvIDIpO1xuICAgIHRoaXMuc3RhdHNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuc3RhdHNUZXh0LnNldFBvc2l0aW9uKHcgLSAxNTAsIGNvbXBhY3QgPyAxNiA6IDIyKTtcblxuICAgIGlmIChuYXJyb3dUb3ApIHtcbiAgICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHQuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICB0aGlzLnRlbGVtZXRyeVRleHQuc2V0UG9zaXRpb24obGVmdFNhZmUsIGNvbXBhY3QgPyAzNyA6IDQ0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRGb250U2l6ZSgnMTJweCcpO1xuICAgICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0UG9zaXRpb24obGVmdFNhZmUsIDQ0KTtcbiAgICAgIHRoaXMudGVsZW1ldHJ5VGV4dC5zZXRGb250U2l6ZSgnMTJweCcpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlUZXh0LnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgdGhpcy50ZWxlbWV0cnlUZXh0LnNldFBvc2l0aW9uKHcgLSAxNTAsIDQ0KTtcbiAgICB9XG5cbiAgICAvLyBCb3R0b20gY2FsaWJyYXRpb24gZG9ja1xuICAgIGNvbnN0IGJ5ID0gaCAtIGJvdHRvbUJhckg7XG4gICAgdGhpcy5ib3R0b21CYXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYm90dG9tQmFyQmcuZmlsbFN0eWxlKDB4MGExNDIyLCAwLjk1KTtcbiAgICB0aGlzLmJvdHRvbUJhckJnLmZpbGxSZWN0KDAsIGJ5LCB3LCBib3R0b21CYXJIKTtcbiAgICB0aGlzLmJvdHRvbUJhckJnLmxpbmVTdHlsZSgxLjUsIDB4MWUzYTU5LCAxKTtcbiAgICB0aGlzLmJvdHRvbUJhckJnLmxpbmVCZXR3ZWVuKDAsIGJ5LCB3LCBieSk7XG5cbiAgICBjb25zdCByb3dZID0gYnkgKyBib3R0b21CYXJIIC8gMjtcbiAgICBjb25zdCBidG5TY2FsZSA9IGNvbXBhY3QgPyAwLjg0IDogdyA8IDg2MCA/IDAuOSA6IDEuMDtcblxuICAgIHRoaXMuZWxhc3RpY0J0bi5zZXRTY2FsZShidG5TY2FsZSk7XG4gICAgdGhpcy5tYWduZXRpY0J0bi5zZXRTY2FsZShidG5TY2FsZSk7XG4gICAgdGhpcy50cmVhZHNCdG4uc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIHRoaXMubGF1bmNoQnRuLnNldFNjYWxlKGJ0blNjYWxlKTtcbiAgICB0aGlzLnJlc2V0QnRuLnNldFNjYWxlKGJ0blNjYWxlKTtcblxuICAgIGNvbnN0IGxlZnRTdGFydCA9IGNvbXBhY3QgPyA2NiA6IDgyO1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxMTYgOiB3IDwgODYwID8gMTI0IDogMTM4O1xuICAgIHRoaXMuZWxhc3RpY0J0bi5zZXRQb3NpdGlvbihsZWZ0U3RhcnQsIHJvd1kpO1xuICAgIHRoaXMubWFnbmV0aWNCdG4uc2V0UG9zaXRpb24obGVmdFN0YXJ0ICsgZ2FwLCByb3dZKTtcbiAgICB0aGlzLnRyZWFkc0J0bi5zZXRQb3NpdGlvbihsZWZ0U3RhcnQgKyBnYXAgKiAyLCByb3dZKTtcblxuICAgIGNvbnN0IHJpZ2h0TWFyZ2luID0gY29tcGFjdCA/IDUwIDogNjI7XG4gICAgdGhpcy5yZXNldEJ0bi5zZXRQb3NpdGlvbih3IC0gcmlnaHRNYXJnaW4sIHJvd1kpO1xuICAgIHRoaXMubGF1bmNoQnRuLnNldFBvc2l0aW9uKHcgLSByaWdodE1hcmdpbiAtIChjb21wYWN0ID8gOTQgOiAxMTApLCByb3dZKTtcblxuICAgIC8vIFBsYWNlIGxpdmUgdmVsb2NpdHkvbW9tZW50dW0gcmVhZG91dCBuZWF0bHkgaW4gY2VudGVyLXJpZ2h0IGdhcCBpZiByb29tLCBlbHNlIGhpZGUgaWYgdG9vIG5hcnJvd1xuICAgIGNvbnN0IG1pZExlZnQgPSB0aGlzLnRyZWFkc0J0bi54ICsgNjggKiBidG5TY2FsZTtcbiAgICBjb25zdCBtaWRSaWdodCA9IHRoaXMubGF1bmNoQnRuLnggLSA2MiAqIGJ0blNjYWxlO1xuICAgIGlmIChtaWRSaWdodCAtIG1pZExlZnQgPiAxMjApIHtcbiAgICAgIHRoaXMucmVhZG91dFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMucmVhZG91dFRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgICB0aGlzLnJlYWRvdXRUZXh0LnNldFBvc2l0aW9uKChtaWRMZWZ0ICsgbWlkUmlnaHQpIC8gMiwgcm93WSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVhZG91dFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIG1vZGFsIGlmIHZpc2libGVcbiAgICBpZiAodGhpcy5tb2RhbENvbnRhaW5lci52aXNpYmxlKSB7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBjcmF0ZXNUb3RhbCA9IHRoaXMud29ybGQuYmF5cy5sZW5ndGg7XG4gICAgY29uc3QgY3JhdGVzRG9ja2VkID0gdGhpcy53b3JsZC5iYXlzLmZpbHRlcigoYikgPT4gYi5vY2N1cGllZEJ5ICE9PSBudWxsKS5sZW5ndGg7XG5cbiAgICB0aGlzLmxldmVsVGl0bGVUZXh0LnNldFRleHQoXG4gICAgICBgTFZMICR7dGhpcy5sZXZlbERlZi5pZH0vJHtMRVZFTFMubGVuZ3RofSAgXHUyMDIyICAke3RoaXMubGV2ZWxEZWYubmFtZS50b1VwcGVyQ2FzZSgpfWBcbiAgICApO1xuICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0VGV4dCh0aGlzLmxldmVsRGVmLmhpbnQpO1xuICAgIHRoaXMuc3RhdHNUZXh0LnNldFRleHQoYENSQVRFUyAke2NyYXRlc0RvY2tlZH0vJHtjcmF0ZXNUb3RhbH0gIHwgIFNIT1RTICR7dGhpcy5zaG90c0xlZnR9LyR7dGhpcy5sZXZlbERlZi5tYXhTaG90c31gKTtcbiAgICB0aGlzLnRlbGVtZXRyeVRleHQuc2V0VGV4dCh0aGlzLnRlbGVtZXRyeU1lc3NhZ2UpO1xuXG4gICAgLy8gRHJhdyBFbGFzdGljIGJ1dHRvbiBzdGF0ZVxuICAgIHRoaXMuZWxhc3RpY0J0bkJnLmNsZWFyKCk7XG4gICAgY29uc3QgaXNFbCA9IHRoaXMuYWN0aXZlTW9kZSA9PT0gJ2VsYXN0aWMnO1xuICAgIHRoaXMuZWxhc3RpY0J0bkJnLmZpbGxTdHlsZShpc0VsID8gMHgxMDRjNjYgOiAweDBmMWQyZSwgMSk7XG4gICAgdGhpcy5lbGFzdGljQnRuQmcubGluZVN0eWxlKDIsIGlzRWwgPyAweDI5ZTNmZiA6IDB4MmE0NTYzLCAxKTtcbiAgICB0aGlzLmVsYXN0aWNCdG5CZy5maWxsUm91bmRlZFJlY3QoLTY0LCAtMjIsIDEyOCwgNDQsIDgpO1xuICAgIHRoaXMuZWxhc3RpY0J0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC02NCwgLTIyLCAxMjgsIDQ0LCA4KTtcblxuICAgIC8vIERyYXcgTWFnbmV0aWMgYnV0dG9uIHN0YXRlXG4gICAgdGhpcy5tYWduZXRpY0J0bkJnLmNsZWFyKCk7XG4gICAgY29uc3QgaXNNYWcgPSB0aGlzLmFjdGl2ZU1vZGUgPT09ICdtYWduZXRpYyc7XG4gICAgdGhpcy5tYWduZXRpY0J0bkJnLmZpbGxTdHlsZShpc01hZyA/IDB4NTIxNDY2IDogMHgwZjFkMmUsIDEpO1xuICAgIHRoaXMubWFnbmV0aWNCdG5CZy5saW5lU3R5bGUoMiwgaXNNYWcgPyAweGU2NGNmZiA6IDB4MmE0NTYzLCAxKTtcbiAgICB0aGlzLm1hZ25ldGljQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC02NywgLTIyLCAxMzQsIDQ0LCA4KTtcbiAgICB0aGlzLm1hZ25ldGljQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTY3LCAtMjIsIDEzNCwgNDQsIDgpO1xuXG4gICAgLy8gRHJhdyBUcmVhZHMgdG9nZ2xlIHN0YXRlXG4gICAgdGhpcy50cmVhZHNCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMudHJlYWRzQnRuQmcuZmlsbFN0eWxlKHRoaXMudHJlYWRzRW5hYmxlZCA/IDB4MTI0ZDM2IDogMHgwZjFkMmUsIDEpO1xuICAgIHRoaXMudHJlYWRzQnRuQmcubGluZVN0eWxlKDIsIHRoaXMudHJlYWRzRW5hYmxlZCA/IDB4MmVmMjliIDogMHg1YzRiMmMsIDEpO1xuICAgIHRoaXMudHJlYWRzQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC02MiwgLTIyLCAxMjQsIDQ0LCA4KTtcbiAgICB0aGlzLnRyZWFkc0J0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC02MiwgLTIyLCAxMjQsIDQ0LCA4KTtcbiAgICB0aGlzLnRyZWFkc0J0bkxhYmVsLnNldFRleHQodGhpcy50cmVhZHNFbmFibGVkID8gJ1RSRUFEUzogT04nIDogJ1RSRUFEUzogT0ZGJyk7XG4gICAgdGhpcy50cmVhZHNCdG5MYWJlbC5zZXRDb2xvcih0aGlzLnRyZWFkc0VuYWJsZWQgPyAnIzZiZmZiZScgOiAnI2ZmZDE4NScpO1xuXG4gICAgLy8gTGF1bmNoIGJ1dHRvblxuICAgIGNvbnN0IGNhbkxhdW5jaCA9IHRoaXMucGhhc2UgPT09ICdhaW1pbmcnICYmIHRoaXMuc2hvdHNMZWZ0ID4gMDtcbiAgICB0aGlzLmxhdW5jaEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5maWxsU3R5bGUoY2FuTGF1bmNoID8gMHgyZWYyOWIgOiAweDI0Mzg0YSwgMSk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5saW5lU3R5bGUoMiwgY2FuTGF1bmNoID8gMHhiNWZmZGMgOiAweDNiNTI2OCwgMSk7XG4gICAgdGhpcy5sYXVuY2hCdG5CZy5maWxsUm91bmRlZFJlY3QoLTU3LCAtMjIsIDExNCwgNDQsIDgpO1xuICAgIHRoaXMubGF1bmNoQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTU3LCAtMjIsIDExNCwgNDQsIDgpO1xuXG4gICAgLy8gUmVzZXQgYnV0dG9uXG4gICAgdGhpcy5yZXNldEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5yZXNldEJ0bkJnLmZpbGxTdHlsZSgweDNhMTgyMiwgMSk7XG4gICAgdGhpcy5yZXNldEJ0bkJnLmxpbmVTdHlsZSgyLCAweGZmNWU2YywgMC45KTtcbiAgICB0aGlzLnJlc2V0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC00MywgLTIyLCA4NiwgNDQsIDgpO1xuICAgIHRoaXMucmVzZXRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtNDMsIC0yMiwgODYsIDQ0LCA4KTtcblxuICAgIC8vIExpdmUgYWltL21vbWVudHVtIHJlYWRvdXRcbiAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmdldFBsYXllckJvZHkoKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2FpbWluZycgJiYgcGxheWVyKSB7XG4gICAgICBjb25zdCB2TSA9IE1hdGguaHlwb3QodGhpcy5haW1WZWMueCwgdGhpcy5haW1WZWMueSkgLyBQWF9QRVJfTUVURVI7XG4gICAgICBjb25zdCBwTSA9IHBsYXllci5tYXNzICogdk07XG4gICAgICB0aGlzLnJlYWRvdXRUZXh0LnNldFRleHQoYG09JHtwbGF5ZXIubWFzc31rZyAgdj0ke3ZNLnRvRml4ZWQoMSl9bS9zICBwPSR7cE0udG9GaXhlZCgxKX1gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcFRvdCA9IHRoaXMud29ybGQuZ2V0VG90YWxNb21lbnR1bSgpLm1hZztcbiAgICAgIGNvbnN0IGtlVG90ID0gdGhpcy53b3JsZC5nZXRUb3RhbEtFKCk7XG4gICAgICB0aGlzLnJlYWRvdXRUZXh0LnNldFRleHQoYFx1MDNBM3A9JHtwVG90LnRvRml4ZWQoMSl9ICBLRT0ke2tlVG90LnRvRml4ZWQoMSl9SmApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaG9ja3dhdmUoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyLCB0aGlja25lc3MgPSAzLjUpOiB2b2lkIHtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgICBjb2xvcixcbiAgICAgIHRoaWNrbmVzcyxcbiAgICAgIGFscGhhOiAwLjk1LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlciwgc3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gc3BlZWQgKiAoMC40ICsgTWF0aC5yYW5kb20oKSAqIDAuOCk7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5IC0gMTYsIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHR4dCk7XG4gICAgdGhpcy5mbG9hdGluZ0Jhbm5lcnMucHVzaCh7IHRleHQ6IHR4dCwgbGlmZTogMCwgbWF4TGlmZTogMS4xNSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29sbGlzaW9uRXZlbnRzKGV2ZW50czogQ29sbGlzaW9uRXZlbnRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICB0aGlzLnRlbGVtZXRyeU1lc3NhZ2UgPSBldi5zdW1tYXJ5O1xuXG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2VsYXN0aWMnKSB7XG4gICAgICAgIGNvbnN0IHBvd2VyID0gTWF0aC5taW4oMS44LCBNYXRoLm1heCgwLjcsIGV2LmltcHVsc2UgLyAzNjApKTtcbiAgICAgICAgYXVkaW8ucGxheSgnZWxhc3RpY19ib3VuY2UnLCAwLjk1ICsgcG93ZXIgKiAwLjE1LCBNYXRoLm1pbigxLCBwb3dlcikpO1xuICAgICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKGV2LngsIGV2LnksIDB4MjllM2ZmLCAxMTAgKyBwb3dlciAqIDc1LCA1KTtcbiAgICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZShldi54LCBldi55LCAweGI4ZjlmZiwgNjIgKyBwb3dlciAqIDQwLCAyLjUpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGV2LngsIGV2LnksIDB4NGRlOGZmLCAyMCwgMjQwICogcG93ZXIpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGV2LngsIGV2LnksICdFTEFTVElDIScsICcjNGRlOGZmJyk7XG4gICAgICAgIGlmIChwb3dlciA+IDAuODUpIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDk1LCAwLjAwNDUgKiBwb3dlcik7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnbWFnbmV0aWMnKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ21hZ25ldGljX2xvY2snLCAxLjAsIDEuMCk7XG4gICAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoZXYueCwgZXYueSwgMHhlNjRjZmYsIDE1NSwgNS41KTtcbiAgICAgICAgdGhpcy5zcGF3blNob2Nrd2F2ZShldi54LCBldi55LCAweGZmYjNmZiwgODgsIDMpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGV2LngsIGV2LnksIDB4ZTY0Y2ZmLCAyNCwgMjEwKTtcbiAgICAgICAgY29uc3QgdkxhYmVsID0gZXYudkNtICE9PSB1bmRlZmluZWQgPyBgTE9DSyB2X2NtPSR7ZXYudkNtLnRvRml4ZWQoMSl9YCA6ICdNQUcgTE9DSyEnO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGV2LngsIGV2LnksIHZMYWJlbCwgJyNmMjg1ZmYnKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTI1LCAwLjAwNik7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnYmF5Jykge1xuICAgICAgICBhdWRpby5wbGF5KCdjcmF0ZV9jb2xsZWN0JywgMS4wLCAxLjApO1xuICAgICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKGV2LngsIGV2LnksIDB4MmVmMjliLCAxNjAsIDUuNSk7XG4gICAgICAgIHRoaXMuc3Bhd25TaG9ja3dhdmUoZXYueCwgZXYueSwgMHhmZmYwOGEsIDkyLCAzKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhldi54LCBldi55LCAweDJlZjI5YiwgMjgsIDI1MCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoZXYueCwgZXYueSwgJ0RPQ0tFRCArMTAwJywgJyMzY2YyOWMnKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnd2FsbCcpIHtcbiAgICAgICAgY29uc3QgcG93ZXIgPSBNYXRoLm1pbigxLjIsIE1hdGgubWF4KDAuNCwgZXYuaW1wdWxzZSAvIDQwMCkpO1xuICAgICAgICBhdWRpby5wbGF5KCd3YWxsX2J1bXAnLCAwLjkgKyBwb3dlciAqIDAuMiwgcG93ZXIgKiAwLjgpO1xuICAgICAgICB0aGlzLnNwYXduU2hvY2t3YXZlKGV2LngsIGV2LnksIDB4ZmZhNjMwLCA0MiArIHBvd2VyICogMjQsIDIuNSk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3MoZXYueCwgZXYueSwgMHhmZmI4NGQsIDgsIDE1MCAqIHBvd2VyKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ29pbCcpIHtcbiAgICAgICAgYXVkaW8ucGxheSgnb2lsX3NsaWRlJywgMS4wLCAwLjcpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGV2LngsIGV2LnksIHRoaXMudHJlYWRzRW5hYmxlZCA/IDB4MmVmMjliIDogMHgzYWQ2YzksIDYsIDk1KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlQ2xvY2sgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NpbXVsYXRpbmcnKSB7XG4gICAgICBjb25zdCBldmVudHMgPSB0aGlzLndvcmxkLnN0ZXAoZHQpO1xuICAgICAgaWYgKGV2ZW50cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQ29sbGlzaW9uRXZlbnRzKGV2ZW50cyk7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICAgIH1cblxuICAgICAgLy8gT2lsIHNraWQgZHJvcGxldHMgd2hpbGUgbW92aW5nIG9uIG9pbFxuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMud29ybGQuYm9kaWVzKSB7XG4gICAgICAgIGlmICghYi5jb2xsZWN0ZWQgJiYgYi5vbk9pbCAmJiBNYXRoLmh5cG90KGIudngsIGIudnkpID4gNDUgJiYgTWF0aC5yYW5kb20oKSA8IDAuMzUpIHtcbiAgICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IGIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICAgICAgeTogYi55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgICAgICB2eDogLWIudnggKiAwLjIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMCxcbiAgICAgICAgICAgIHZ5OiAtYi52eSAqIDAuMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMwLFxuICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgIG1heExpZmU6IDAuMjUsXG4gICAgICAgICAgICBjb2xvcjogYi50cmVhZHMgPyAweDJlZjI5YiA6IDB4M2FkNmM5LFxuICAgICAgICAgICAgc2l6ZTogMi4yLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHdpbiBjb25kaXRpb24gaW1tZWRpYXRlbHkgd2hlbiBhbGwgYmF5cyBhcmUgZmlsbGVkXG4gICAgICBjb25zdCBhbGxEb2NrZWQgPSB0aGlzLndvcmxkLmJheXMuZXZlcnkoKGJheSkgPT4gYmF5Lm9jY3VwaWVkQnkgIT09IG51bGwpO1xuICAgICAgaWYgKGFsbERvY2tlZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJMZXZlbFdpbigpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy53b3JsZC5pc0FueU1vdmluZygpKSB7XG4gICAgICAgIHRoaXMuc2V0dGxlVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnNldHRsZVRpbWVyID49IDAuMzUpIHtcbiAgICAgICAgICBpZiAodGhpcy5zaG90c0xlZnQgPiAwKSB7XG4gICAgICAgICAgICB0aGlzLnBoYXNlID0gJ2FpbWluZyc7XG4gICAgICAgICAgICB0aGlzLnRlbGVtZXRyeU1lc3NhZ2UgPSAnUkVBRFkgRk9SIE5FWFQgQ0FMSUJSQVRJT04gTEFVTkNIJztcbiAgICAgICAgICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyTGV2ZWxGYWlsKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNldHRsZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkVmlzdWFscygpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmVzLCBzcGFya3MsIGZsb2F0aW5nIGJhbm5lcnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zaG9ja3dhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzdyA9IHRoaXMuc2hvY2t3YXZlc1tpXTtcbiAgICAgIHN3LnJhZGl1cyArPSAyNjAgKiBkdDtcbiAgICAgIHN3LmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHN3LnJhZGl1cyAvIHN3Lm1heFJhZGl1cyk7XG4gICAgICBpZiAoc3cuYWxwaGEgPD0gMC4wMikgdGhpcy5zaG9ja3dhdmVzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnggKj0gMC45NDtcbiAgICAgIHNwLnZ5ICo9IDAuOTQ7XG4gICAgICBpZiAoc3AubGlmZSA+PSBzcC5tYXhMaWZlKSB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdCYW5uZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmYiA9IHRoaXMuZmxvYXRpbmdCYW5uZXJzW2ldO1xuICAgICAgZmIubGlmZSArPSBkdDtcbiAgICAgIGZiLnRleHQueSAtPSAyOCAqIGR0O1xuICAgICAgZmIudGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gZmIubGlmZSAvIGZiLm1heExpZmUpKTtcbiAgICAgIGlmIChmYi5saWZlID49IGZiLm1heExpZmUpIHtcbiAgICAgICAgZmIudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdCYW5uZXJzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNCb2R5VmlzdWFscygpO1xuICAgIHRoaXMuZHJhd0R5bmFtaWNPdmVybGF5cygpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGVTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQm9keVZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMud29ybGQuYm9kaWVzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYm9keVNwcml0ZXMuZ2V0KGIuaWQpO1xuICAgICAgY29uc3QgbGIgPSB0aGlzLmJvZHlMYWJlbHMuZ2V0KGIuaWQpO1xuICAgICAgaWYgKCFzcCB8fCAhbGIpIGNvbnRpbnVlO1xuXG4gICAgICBzcC5zZXRQb3NpdGlvbihiLngsIGIueSk7XG4gICAgICBpZiAoYi5raW5kID09PSAncGxheWVyJykge1xuICAgICAgICAvLyBib3RfbWFnbmV0aWMgY2hldnJvbiBwb2ludHMgdXAgKC1QSS8yKSwgYm90X2VsYXN0aWMgcG9pbnRzIHJpZ2h0ICgwKVxuICAgICAgICBzcC5zZXRSb3RhdGlvbihiLm1vZGUgPT09ICdtYWduZXRpYycgPyBiLmFuZ2xlICsgTWF0aC5QSSAvIDIgOiBiLmFuZ2xlKTtcbiAgICAgIH1cbiAgICAgIGlmIChiLmNvbGxlY3RlZCkge1xuICAgICAgICBzcC5zZXRBbHBoYSgwLjk1KTtcbiAgICAgICAgc3Auc2V0VGludCgweDllZmZjNyk7XG4gICAgICAgIGxiLnNldFRleHQoJ0RPQ0tFRCcpO1xuICAgICAgICBsYi5zZXRDb2xvcignIzNjZjI5YycpO1xuICAgICAgICBsYi5zZXRQb3NpdGlvbihiLngsIGIueSAtIGIucmFkaXVzIC0gMTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3AuY2xlYXJUaW50KCk7XG4gICAgICAgIGxiLnNldFRleHQoYCR7Yi5tYXNzfWtnYCk7XG4gICAgICAgIGxiLnNldFBvc2l0aW9uKGIueCwgYi55ICsgYi5yYWRpdXMgKyAxMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY092ZXJsYXlzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVuZGVyID0gdGhpcy5meFVuZGVyR3JhcGhpY3M7XG4gICAgY29uc3Qgb3ZlciA9IHRoaXMuZnhPdmVyR3JhcGhpY3M7XG4gICAgdW5kZXIuY2xlYXIoKTtcbiAgICBvdmVyLmNsZWFyKCk7XG5cbiAgICAvLyBQdWxzaW5nIGRvY2tpbmcgYmF5IGhpZ2hsaWdodCByaW5nc1xuICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLnB1bHNlQ2xvY2sgKiA0LjIpO1xuICAgIGZvciAoY29uc3QgYmF5IG9mIHRoaXMud29ybGQuYmF5cykge1xuICAgICAgY29uc3QgaGFsZiA9IGJheS5zaXplICogMC41MjtcbiAgICAgIHVuZGVyLmxpbmVTdHlsZSgyLjUsIGJheS5vY2N1cGllZEJ5ID8gMHg2YmZmYmUgOiAweDJlZjI5YiwgYmF5Lm9jY3VwaWVkQnkgPyAwLjk1IDogcHVsc2UpO1xuICAgICAgdW5kZXIuc3Ryb2tlUm91bmRlZFJlY3QoYmF5LnggLSBoYWxmLCBiYXkueSAtIGhhbGYsIGhhbGYgKiAyLCBoYWxmICogMiwgOCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaC1UcmFjdGlvbiBUcmVhZCBncmlwIHJpbmcgdW5kZXIgcGxheWVyIHdoZW4gZXF1aXBwZWRcbiAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmdldFBsYXllckJvZHkoKTtcbiAgICBpZiAocGxheWVyICYmIHBsYXllci50cmVhZHMpIHtcbiAgICAgIHVuZGVyLmxpbmVTdHlsZSgzLCAweDJlZjI5YiwgMC44NSk7XG4gICAgICB1bmRlci5zdHJva2VDaXJjbGUocGxheWVyLngsIHBsYXllci55LCBwbGF5ZXIucmFkaXVzICsgNik7XG4gICAgfVxuXG4gICAgLy8gU2hvY2t3YXZlIHJpbmdzIHB1bHNpbmcgYWNyb3NzIGZsb29yXG4gICAgZm9yIChjb25zdCBzdyBvZiB0aGlzLnNob2Nrd2F2ZXMpIHtcbiAgICAgIG92ZXIubGluZVN0eWxlKHN3LnRoaWNrbmVzcywgc3cuY29sb3IsIHN3LmFscGhhKTtcbiAgICAgIG92ZXIuc3Ryb2tlQ2lyY2xlKHN3LngsIHN3LnksIHN3LnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gTWFnbmV0aWMgdGV0aGVyIGFyY3MgYmV0d2VlbiBsb2NrZWQgYm9kaWVzIGluIHRoZSBzYW1lIGNsdXN0ZXJcbiAgICBjb25zdCBjbHVzdGVycyA9IHRoaXMud29ybGQuZ2V0Q2x1c3Rlckdyb3VwcygpO1xuICAgIGZvciAoY29uc3QgZyBvZiBjbHVzdGVycykge1xuICAgICAgaWYgKGcubWVtYmVycy5sZW5ndGggPCAyKSBjb250aW51ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZy5tZW1iZXJzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGcubWVtYmVycy5sZW5ndGg7IGorKykge1xuICAgICAgICAgIGNvbnN0IGEgPSBnLm1lbWJlcnNbaV07XG4gICAgICAgICAgY29uc3QgYiA9IGcubWVtYmVyc1tqXTtcbiAgICAgICAgICBvdmVyLmxpbmVTdHlsZSg0LCAweGU2NGNmZiwgMC44NSk7XG4gICAgICAgICAgb3Zlci5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgICAgICAgIG92ZXIubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgICAgICBjb25zdCBteCA9IChhLnggKyBiLngpIC8gMiArIE1hdGguc2luKHRoaXMucHVsc2VDbG9jayAqIDI4KSAqIDM7XG4gICAgICAgICAgY29uc3QgbXkgPSAoYS55ICsgYi55KSAvIDIgKyBNYXRoLmNvcyh0aGlzLnB1bHNlQ2xvY2sgKiAyOCkgKiAzO1xuICAgICAgICAgIG92ZXIubGluZUJldHdlZW4oYS54LCBhLnksIG14LCBteSk7XG4gICAgICAgICAgb3Zlci5saW5lQmV0d2VlbihteCwgbXksIGIueCwgYi55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyaXNwIGxpdmUgdmVsb2NpdHkgdmVjdG9ycyBvbiBtb3ZpbmcgYm9kaWVzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMud29ybGQuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgc3BkID0gTWF0aC5oeXBvdChiLnZ4LCBiLnZ5KTtcbiAgICAgIGlmIChzcGQgPiAxNCkge1xuICAgICAgICBjb25zdCBjb2xvciA9XG4gICAgICAgICAgYi5raW5kID09PSAncGxheWVyJ1xuICAgICAgICAgICAgPyBiLm1vZGUgPT09ICdtYWduZXRpYydcbiAgICAgICAgICAgICAgPyAweGU2NGNmZlxuICAgICAgICAgICAgICA6IDB4MjllM2ZmXG4gICAgICAgICAgICA6IGIua2luZCA9PT0gJ3JlbGF5J1xuICAgICAgICAgICAgPyAweDYyZmY2NlxuICAgICAgICAgICAgOiAweGZmYjM0MDtcbiAgICAgICAgdGhpcy5kcmF3VmVjdG9yQXJyb3cob3ZlciwgYi54LCBiLnksIGIudnggKiAwLjMyLCBiLnZ5ICogMC4zMiwgY29sb3IsIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFpbWluZyB2ZWxvY2l0eSB2ZWN0b3IgKyBkb3R0ZWQgdHJhamVjdG9yeSBndWlkZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWltaW5nJyAmJiBwbGF5ZXIpIHtcbiAgICAgIGNvbnN0IGFpbUNvbG9yID0gdGhpcy5hY3RpdmVNb2RlID09PSAnbWFnbmV0aWMnID8gMHhlNjRjZmYgOiAweDI5ZTNmZjtcbiAgICAgIGNvbnN0IHZlY1NjYWxlID0gMC40NTtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5haW1WZWMueCAqIHZlY1NjYWxlO1xuICAgICAgY29uc3QgZHkgPSB0aGlzLmFpbVZlYy55ICogdmVjU2NhbGU7XG5cbiAgICAgIC8vIERvdHRlZCBleHRlbnNpb24gbGluZVxuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMih0aGlzLmFpbVZlYy55LCB0aGlzLmFpbVZlYy54KTtcbiAgICAgIGZvciAobGV0IGQgPSAyNDsgZCA8PSAyNjA7IGQgKz0gMTgpIHtcbiAgICAgICAgY29uc3QgcHggPSBwbGF5ZXIueCArIE1hdGguY29zKGFuZykgKiBkO1xuICAgICAgICBjb25zdCBweSA9IHBsYXllci55ICsgTWF0aC5zaW4oYW5nKSAqIGQ7XG4gICAgICAgIGlmIChcbiAgICAgICAgICBweCA8IFdBTExfVEhJQ0tORVNTIHx8XG4gICAgICAgICAgcHggPiBBUkVOQV9XSURUSCAtIFdBTExfVEhJQ0tORVNTIHx8XG4gICAgICAgICAgcHkgPCBXQUxMX1RISUNLTkVTUyB8fFxuICAgICAgICAgIHB5ID4gQVJFTkFfSEVJR0hUIC0gV0FMTF9USElDS05FU1NcbiAgICAgICAgKSB7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgb3Zlci5maWxsU3R5bGUoYWltQ29sb3IsIDAuNDIpO1xuICAgICAgICBvdmVyLmZpbGxDaXJjbGUocHgsIHB5LCAyLjIpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmRyYXdWZWN0b3JBcnJvdyhvdmVyLCBwbGF5ZXIueCwgcGxheWVyLnksIGR4LCBkeSwgYWltQ29sb3IsIDQpO1xuXG4gICAgICBjb25zdCB2TSA9IE1hdGguaHlwb3QodGhpcy5haW1WZWMueCwgdGhpcy5haW1WZWMueSkgLyBQWF9QRVJfTUVURVI7XG4gICAgICBjb25zdCBwTSA9IHBsYXllci5tYXNzICogdk07XG4gICAgICB0aGlzLmFpbUxhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmFpbUxhYmVsLnNldFRleHQoYHY9JHt2TS50b0ZpeGVkKDEpfSBtL3MgfCBwPSR7cE0udG9GaXhlZCgxKX1gKTtcbiAgICAgIGNvbnN0IGx4ID0gTWF0aC5tYXgoODUsIE1hdGgubWluKEFSRU5BX1dJRFRIIC0gODUsIHBsYXllci54ICsgZHggKiAwLjY1KSk7XG4gICAgICBjb25zdCBseSA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbihBUkVOQV9IRUlHSFQgLSA0NiwgcGxheWVyLnkgKyBkeSAqIDAuNjUgLSAyNCkpO1xuICAgICAgdGhpcy5haW1MYWJlbC5zZXRQb3NpdGlvbihseCwgbHkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFpbUxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFNwYXJrc1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHNwLmxpZmUgLyBzcC5tYXhMaWZlKTtcbiAgICAgIG92ZXIuZmlsbFN0eWxlKHNwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBvdmVyLmZpbGxDaXJjbGUoc3AueCwgc3AueSwgc3Auc2l6ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VmVjdG9yQXJyb3coXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgZHg6IG51bWJlcixcbiAgICBkeTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgdGhpY2tuZXNzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZXggPSB4ICsgZHg7XG4gICAgY29uc3QgZXkgPSB5ICsgZHk7XG4gICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcywgY29sb3IsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4oeCwgeSwgZXgsIGV5KTtcbiAgICBjb25zdCBoZWFkTGVuID0gMTI7XG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKFxuICAgICAgZXgsXG4gICAgICBleSxcbiAgICAgIGV4IC0gTWF0aC5jb3MoYW5nIC0gMC40MikgKiBoZWFkTGVuLFxuICAgICAgZXkgLSBNYXRoLnNpbihhbmcgLSAwLjQyKSAqIGhlYWRMZW4sXG4gICAgICBleCAtIE1hdGguY29zKGFuZyArIDAuNDIpICogaGVhZExlbixcbiAgICAgIGV5IC0gTWF0aC5zaW4oYW5nICsgMC40MikgKiBoZWFkTGVuXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckxldmVsV2luKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnd29uJykgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnd29uJztcbiAgICBjb25zdCBzaG90Qm9udXMgPSB0aGlzLnNob3RzTGVmdCAqIDUwO1xuICAgIHRoaXMuc2NvcmUgKz0gc2hvdEJvbnVzO1xuICAgIGF1ZGlvLnBsYXkoJ2xldmVsX2NvbXBsZXRlJywgMS4wLCAwLjk1KTtcblxuICAgIGNvbnN0IHNhdmUgPSB0aGlzLmdldEN1cnJlbnRTYXZlKCk7XG4gICAgaWYgKCFzYXZlLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyh0aGlzLmxldmVsRGVmLmlkKSkge1xuICAgICAgc2F2ZS5jb21wbGV0ZWRMZXZlbHMucHVzaCh0aGlzLmxldmVsRGVmLmlkKTtcbiAgICB9XG4gICAgc2F2ZS5oaWdoZXN0VW5sb2NrZWQgPSBNYXRoLm1pbihMRVZFTFMubGVuZ3RoLCBNYXRoLm1heChzYXZlLmhpZ2hlc3RVbmxvY2tlZCwgdGhpcy5sZXZlbERlZi5pZCArIDEpKTtcbiAgICBzYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHNhdmUuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBzYXZlKTtcbiAgICB2b2lkIHNhdmVQcm9ncmVzcyhzYXZlKTtcblxuICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlU3RhdGUoKTtcbiAgICB0aGlzLnNob3dNb2RhbCh0cnVlLCBzaG90Qm9udXMpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTGV2ZWxGYWlsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZmFpbGVkJykgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnZmFpbGVkJztcbiAgICB0aGlzLnRlbGVtZXRyeU1lc3NhZ2UgPSAnT1VUIE9GIExBVU5DSEVTIFx1MjAxNCBSRUNBTElCUkFURSBBTkQgUkVUUlknO1xuICAgIHRoaXMucmVmcmVzaEh1ZFZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlU3RhdGUoKTtcbiAgICB0aGlzLnNob3dNb2RhbChmYWxzZSwgMCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNb2RhbChpc1dpbjogYm9vbGVhbiwgc2hvdEJvbnVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnNjYWxlLndpZHRoIC8gMiwgdGhpcy5zY2FsZS5oZWlnaHQgLyAyKTtcblxuICAgIGNvbnN0IG13ID0gTWF0aC5taW4oNDQwLCB0aGlzLnNjYWxlLndpZHRoIC0gNDApO1xuICAgIGNvbnN0IG1oID0gMjMwO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwNzEyMjAsIDAuOTUpO1xuICAgIGJnLmxpbmVTdHlsZSgyLjUsIGlzV2luID8gMHgyZWYyOWIgOiAweGZmNWU2YywgMSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1tdyAvIDIsIC1taCAvIDIsIG13LCBtaCwgMTQpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1tdyAvIDIsIC1taCAvIDIsIG13LCBtaCwgMTQpO1xuXG4gICAgY29uc3QgaXNGaW5hbExldmVsID0gdGhpcy5sZXZlbEluZGV4ID09PSBMRVZFTFMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTY4LFxuICAgICAgICBpc1dpblxuICAgICAgICAgID8gaXNGaW5hbExldmVsXG4gICAgICAgICAgICA/ICdBTEwgQkFZUyBBVVRPTUFURUQhJ1xuICAgICAgICAgICAgOiAnQ0FMSUJSQVRJT04gQ09NUExFVEUhJ1xuICAgICAgICAgIDogJ09VVCBPRiBMQVVOQ0hFUycsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogaXNXaW4gPyAnIzNjZjI5YycgOiAnI2ZmN2I4NicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJvZHlNc2cgPSBpc1dpblxuICAgICAgPyBgTW9tZW50dW0gY29uc2VydmVkISBTY29yZTogJHt0aGlzLnNjb3JlfSAgKCske3Nob3RCb251c30gZWZmaWNpZW5jeSBib251cylgXG4gICAgICA6ICdDcmF0ZXMgbWlzc2VkIHRoZSBjb2xsZWN0aW9uIGJheXMuIEFkanVzdCB2ZWN0b3IsIGJ1bXBlciBtb2RlLCBvciB0cmVhZHMhJztcbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xOCwgYm9keU1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q0ZWNmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IG13IC0gNDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBwcmltYXJ5QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDU2KTtcbiAgICBjb25zdCBwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBCZy5maWxsU3R5bGUoaXNXaW4gPyAweDJlZjI5YiA6IDB4MjllM2ZmLCAxKTtcbiAgICBwQmcuZmlsbFJvdW5kZWRSZWN0KC0xMTAsIC0yNCwgMjIwLCA0OCwgOCk7XG4gICAgY29uc3QgcFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgaXNXaW4gPyAoaXNGaW5hbExldmVsID8gJ0JBQ0sgVE8gTUVOVScgOiAnTkVYVCBMRVZFTCcpIDogJ1JFVFJZIExFVkVMJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzA2MTMxZicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBwcmltYXJ5QnRuLmFkZChbcEJnLCBwVHh0XSk7XG4gICAgdGhpcy5tYWtlSW50ZXJhY3RpdmVCdXR0b24ocHJpbWFyeUJ0biwgMjIwLCA0OCwgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICAgIGlmIChpc1dpbikge1xuICAgICAgICBpZiAoaXNGaW5hbExldmVsKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2JnLCB0aXRsZSwgYm9keSwgcHJpbWFyeUJ0bl0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNHYW1lSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYXllciA9IHRoaXMuZ2V0UGxheWVyQm9keSgpO1xuICAgIGNvbnN0IGNyYXRlc0RvY2tlZCA9IHRoaXMud29ybGQuYmF5cy5maWx0ZXIoKGIpID0+IGIub2NjdXBpZWRCeSAhPT0gbnVsbCkubGVuZ3RoO1xuXG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5waGFzZSA9PT0gJ2ZhaWxlZCcgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5saXZlcyA9IHRoaXMuc2hvdHNMZWZ0O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxldmVsID0gdGhpcy5sZXZlbERlZi5pZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50b3RhbExldmVscyA9IExFVkVMUy5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGhhc2UgPSB0aGlzLnBoYXNlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1vZGUgPSB0aGlzLmFjdGl2ZU1vZGU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudHJlYWRzID0gdGhpcy50cmVhZHNFbmFibGVkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNob3RzTGVmdCA9IHRoaXMuc2hvdHNMZWZ0O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNyYXRlc0NvbGxlY3RlZCA9IGNyYXRlc0RvY2tlZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50b3RhbENyYXRlcyA9IHRoaXMud29ybGQuYmF5cy5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudG90YWxNb21lbnR1bSA9IE51bWJlcih0aGlzLndvcmxkLmdldFRvdGFsTW9tZW50dW0oKS5tYWcudG9GaXhlZCgzKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudG90YWxLRSA9IE51bWJlcih0aGlzLndvcmxkLmdldFRvdGFsS0UoKS50b0ZpeGVkKDMpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSBwbGF5ZXJcbiAgICAgID8ge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQocGxheWVyLngpLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQocGxheWVyLnkpLFxuICAgICAgICAgIHZ4OiBOdW1iZXIoKHBsYXllci52eCAvIFBYX1BFUl9NRVRFUikudG9GaXhlZCgyKSksXG4gICAgICAgICAgdnk6IE51bWJlcigocGxheWVyLnZ5IC8gUFhfUEVSX01FVEVSKS50b0ZpeGVkKDIpKSxcbiAgICAgICAgICBtYXNzOiBwbGF5ZXIubWFzcyxcbiAgICAgICAgfVxuICAgICAgOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46ICdwbGF5aW5nJyxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiB0aGlzLnNob3RzTGVmdCxcbiAgICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxEZWYuaWQsXG4gICAgICAgIHRvdGFsTGV2ZWxzOiBMRVZFTFMubGVuZ3RoLFxuICAgICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgICAgbW9kZTogdGhpcy5hY3RpdmVNb2RlLFxuICAgICAgICB0cmVhZHM6IHRoaXMudHJlYWRzRW5hYmxlZCxcbiAgICAgICAgc2hvdHNMZWZ0OiB0aGlzLnNob3RzTGVmdCxcbiAgICAgICAgY3JhdGVzQ29sbGVjdGVkOiAwLFxuICAgICAgICB0b3RhbENyYXRlczogdGhpcy53b3JsZC5iYXlzLmxlbmd0aCxcbiAgICAgICAgdG90YWxNb21lbnR1bTogMCxcbiAgICAgICAgdG90YWxLRTogMCxcbiAgICAgICAgcGxheWVyOiBudWxsLFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBzZXRBaW06ICh2eDogbnVtYmVyLCB2eTogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuYWltVmVjLnggPSB2eDtcbiAgICAgICAgdGhpcy5haW1WZWMueSA9IHZ5O1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRWaXN1YWxzKCk7XG4gICAgICB9LFxuICAgICAgbGF1bmNoOiAoKSA9PiB0aGlzLmxhdW5jaEFjdGl2ZUJvdCgpLFxuICAgICAgcmVzZXRMZXZlbDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4KSxcbiAgICAgIGxvYWRMZXZlbDogKGluZGV4OiBudW1iZXIpID0+IHRoaXMubG9hZExldmVsKGluZGV4KSxcbiAgICAgIHNldE1vZGU6IChtb2RlOiBCdW1wZXJNb2RlKSA9PiB0aGlzLnNldE1vZGUobW9kZSksXG4gICAgICBzZXRUcmVhZHM6IChlbmFibGVkOiBib29sZWFuKSA9PiB0aGlzLnNldFRyZWFkcyhlbmFibGVkKSxcbiAgICB9O1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGVTdGF0ZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdFbGFzdGljIFRyYW5zZmVyJyxcbiAgICBzdWJ0aXRsZTogJ0VxdWFsLU1hc3MgTW9tZW50dW0gQ29uc2VydmF0aW9uJyxcbiAgICBoaW50OiAnRWxhc3RpYyBSaW5nOiBBIGhlYWQtb24gaGl0IGJldHdlZW4gZXF1YWwgbWFzc2VzIHRyYW5zZmVycyAxMDAlIG9mIHZlbG9jaXR5IScsXG4gICAgbWF4U2hvdHM6IDMsXG4gICAgZGVmYXVsdE1vZGU6ICdlbGFzdGljJyxcbiAgICBkZWZhdWx0VHJlYWRzOiBmYWxzZSxcbiAgICBkZWZhdWx0QWltOiB7IHg6IDI1MCwgeTogMCB9LFxuICAgIGJvZGllczogW1xuICAgICAgeyBpZDogJ2JvdF8xJywga2luZDogJ3BsYXllcicsIHg6IDE4NSwgeTogMjcwLCBtYXNzOiAyLCByYWRpdXM6IDI4LCBtb2RlOiAnZWxhc3RpYycgfSxcbiAgICAgIHsgaWQ6ICdjcmF0ZV8xJywga2luZDogJ2NyYXRlJywgeDogNDcwLCB5OiAyNzAsIG1hc3M6IDIsIHJhZGl1czogMjggfSxcbiAgICBdLFxuICAgIGJheXM6IFtcbiAgICAgIHsgaWQ6ICdCYXkgQScsIHg6IDc1NSwgeTogMjcwLCBzaXplOiA3OCB9LFxuICAgIF0sXG4gICAgb2lsczogW10sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogNDIwLCB5OiAxMTUsIHc6IDExMCwgaDogMjIgfSxcbiAgICAgIHsgeDogNDIwLCB5OiA0MDMsIHc6IDExMCwgaDogMjIgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ01hZ25ldGljIENvdXBsZXInLFxuICAgIHN1YnRpdGxlOiAnUGVyZmVjdGx5IEluZWxhc3RpYyBDZW50ZXItb2YtTWFzcyBMb2NrJyxcbiAgICBoaW50OiAnSGVhdnkgYm90ICg0a2cpICsgRWxhc3RpYyBsYXVuY2hlcyBjcmF0ZSB0b28gZmFzdCBvdmVyIG9pbCEgU3dpdGNoIHRvIE1hZ25ldGljIENvdXBsZXIuJyxcbiAgICBtYXhTaG90czogMyxcbiAgICBkZWZhdWx0TW9kZTogJ21hZ25ldGljJyxcbiAgICBkZWZhdWx0VHJlYWRzOiBmYWxzZSxcbiAgICBkZWZhdWx0QWltOiB7IHg6IDMxMCwgeTogMCB9LFxuICAgIGJvZGllczogW1xuICAgICAgeyBpZDogJ2JvdF8xJywga2luZDogJ3BsYXllcicsIHg6IDE2NSwgeTogMjcwLCBtYXNzOiA0LCByYWRpdXM6IDMxLCBtb2RlOiAnbWFnbmV0aWMnIH0sXG4gICAgICB7IGlkOiAnY3JhdGVfMScsIGtpbmQ6ICdjcmF0ZScsIHg6IDQwNSwgeTogMjcwLCBtYXNzOiAyLCByYWRpdXM6IDI3IH0sXG4gICAgXSxcbiAgICBiYXlzOiBbXG4gICAgICB7IGlkOiAnQmF5IEEnLCB4OiA2NDUsIHk6IDI3MCwgc2l6ZTogODAgfSxcbiAgICBdLFxuICAgIG9pbHM6IFtcbiAgICAgIHsgaWQ6ICdvaWxfMScsIHg6IDc3NSwgeTogMjcwLCByeDogOTUsIHJ5OiA2OCwgcm90YXRpb246IDAuMSwgZHJpZnRBbmdsZTogMC4yNSB9LFxuICAgIF0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogMjQsIHk6IDExMCwgdzogOTEyLCBoOiAxOCB9LFxuICAgICAgeyB4OiAyNCwgeTogNDEyLCB3OiA5MTIsIGg6IDE4IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdSZWxheSBSaWNvY2hldCcsXG4gICAgc3VidGl0bGU6ICdUd28tU3RhZ2UgRWxhc3RpYyBDaGFpbiBSZWFjdGlvbicsXG4gICAgaGludDogJ1VzZSBFbGFzdGljIG1vZGUgdG8gc3RyaWtlIHRoZSBSZWxheSBCb3QgYXQgYW4gYW5nbGUgYW5kIGJhbmsgdGhlIGNyYXRlIGludG8gQmF5IEEuJyxcbiAgICBtYXhTaG90czogMyxcbiAgICBkZWZhdWx0TW9kZTogJ2VsYXN0aWMnLFxuICAgIGRlZmF1bHRUcmVhZHM6IGZhbHNlLFxuICAgIGRlZmF1bHRBaW06IHsgeDogMzIwLCB5OiAtMTA1IH0sXG4gICAgYm9kaWVzOiBbXG4gICAgICB7IGlkOiAnYm90XzEnLCBraW5kOiAncGxheWVyJywgeDogMTU1LCB5OiAzNzUsIG1hc3M6IDIsIHJhZGl1czogMjgsIG1vZGU6ICdlbGFzdGljJyB9LFxuICAgICAgeyBpZDogJ3JlbGF5XzEnLCBraW5kOiAncmVsYXknLCB4OiA0NDUsIHk6IDI3NSwgbWFzczogMiwgcmFkaXVzOiAyOCwgbW9kZTogJ2VsYXN0aWMnIH0sXG4gICAgICB7IGlkOiAnY3JhdGVfMScsIGtpbmQ6ICdjcmF0ZScsIHg6IDYwMCwgeTogMTgwLCBtYXNzOiAyLCByYWRpdXM6IDI4IH0sXG4gICAgXSxcbiAgICBiYXlzOiBbXG4gICAgICB7IGlkOiAnQmF5IEEnLCB4OiA3ODUsIHk6IDE1NSwgc2l6ZTogODAgfSxcbiAgICBdLFxuICAgIG9pbHM6IFtcbiAgICAgIHsgaWQ6ICdvaWxfMScsIHg6IDU0MCwgeTogMzk1LCByeDogMTA1LCByeTogNTUsIHJvdGF0aW9uOiAtMC4xOCwgZHJpZnRBbmdsZTogMS40IH0sXG4gICAgXSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiAzMDAsIHk6IDI0LCB3OiAyNiwgaDogMjA1IH0sXG4gICAgICB7IHg6IDYyNSwgeTogMjkwLCB3OiAyNiwgaDogMjI2IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdPaWwgU2xpY2sgQ2FsaWJyYXRpb24nLFxuICAgIHN1YnRpdGxlOiAnSGlnaC1UcmFjdGlvbiBUcmVhZHMgJiBIZWF2eSBDYXJnbycsXG4gICAgaGludDogJ0VxdWlwIEhpZ2gtVHJhY3Rpb24gVHJlYWRzIHRvIGNyb3NzIHRoZSBvaWwgc2xpY2sgY2xlYW5seSBhbmQgcHVzaCB0aGUgNWtnIEhlYXZ5IENyYXRlIScsXG4gICAgbWF4U2hvdHM6IDMsXG4gICAgZGVmYXVsdE1vZGU6ICdlbGFzdGljJyxcbiAgICBkZWZhdWx0VHJlYWRzOiB0cnVlLFxuICAgIGRlZmF1bHRBaW06IHsgeDogNDIwLCB5OiAwIH0sXG4gICAgYm9kaWVzOiBbXG4gICAgICB7IGlkOiAnYm90XzEnLCBraW5kOiAncGxheWVyJywgeDogMTQwLCB5OiAyNzAsIG1hc3M6IDQsIHJhZGl1czogMzEsIG1vZGU6ICdlbGFzdGljJyB9LFxuICAgICAgeyBpZDogJ2NyYXRlX2hlYXZ5XzEnLCBraW5kOiAnaGVhdnlfY3JhdGUnLCB4OiA1NTUsIHk6IDI3MCwgbWFzczogNSwgcmFkaXVzOiAzMiB9LFxuICAgIF0sXG4gICAgYmF5czogW1xuICAgICAgeyBpZDogJ0JheSBBJywgeDogODA1LCB5OiAyNzAsIHNpemU6IDgyIH0sXG4gICAgXSxcbiAgICBvaWxzOiBbXG4gICAgICB7IGlkOiAnb2lsXzEnLCB4OiAzNTAsIHk6IDI3MCwgcng6IDEyMCwgcnk6IDc4LCByb3RhdGlvbjogMC4wOCwgZHJpZnRBbmdsZTogMS41NSB9LFxuICAgIF0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogMjQwLCB5OiAxMTUsIHc6IDIyMCwgaDogMjAgfSxcbiAgICAgIHsgeDogMjQwLCB5OiA0MDUsIHc6IDIyMCwgaDogMjAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ0R1YWwgQmF5IEF1dG9tYXRpb24nLFxuICAgIHN1YnRpdGxlOiAnRnVsbCBXYXJlaG91c2UgQ2FsaWJyYXRpb24nLFxuICAgIGhpbnQ6ICdEb2NrIGJvdGggY3JhdGVzISBVc2UgRWxhc3RpYyBoaXRzIG9yIE1hZ25ldGljIENvdXBsZXIgKyBUcmVhZHMgYWNyb3NzIG11bHRpcGxlIGxhdW5jaGVzLicsXG4gICAgbWF4U2hvdHM6IDQsXG4gICAgZGVmYXVsdE1vZGU6ICdlbGFzdGljJyxcbiAgICBkZWZhdWx0VHJlYWRzOiB0cnVlLFxuICAgIGRlZmF1bHRBaW06IHsgeDogMzEwLCB5OiAtMTE1IH0sXG4gICAgYm9kaWVzOiBbXG4gICAgICB7IGlkOiAnYm90XzEnLCBraW5kOiAncGxheWVyJywgeDogMTU1LCB5OiAyNzAsIG1hc3M6IDMsIHJhZGl1czogMjksIG1vZGU6ICdlbGFzdGljJyB9LFxuICAgICAgeyBpZDogJ2NyYXRlXzEnLCBraW5kOiAnY3JhdGUnLCB4OiA0MzAsIHk6IDE2NSwgbWFzczogMiwgcmFkaXVzOiAyNyB9LFxuICAgICAgeyBpZDogJ2NyYXRlX2hlYXZ5XzInLCBraW5kOiAnaGVhdnlfY3JhdGUnLCB4OiA0NTAsIHk6IDM3NSwgbWFzczogNCwgcmFkaXVzOiAzMSB9LFxuICAgIF0sXG4gICAgYmF5czogW1xuICAgICAgeyBpZDogJ0JheSBBJywgeDogNzc1LCB5OiAxNDUsIHNpemU6IDgwIH0sXG4gICAgICB7IGlkOiAnQmF5IEInLCB4OiA3NzUsIHk6IDM5NSwgc2l6ZTogODIgfSxcbiAgICBdLFxuICAgIG9pbHM6IFtcbiAgICAgIHsgaWQ6ICdvaWxfMScsIHg6IDYxNSwgeTogMTU1LCByeDogODgsIHJ5OiA1NSwgcm90YXRpb246IDAuMTIsIGRyaWZ0QW5nbGU6IC0xLjM1IH0sXG4gICAgICB7IGlkOiAnb2lsXzInLCB4OiAzMTAsIHk6IDM1NSwgcng6IDg1LCByeTogNTIsIHJvdGF0aW9uOiAtMC4xNSwgZHJpZnRBbmdsZTogMS40NSB9LFxuICAgIF0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogNDgwLCB5OiAyNTYsIHc6IDI0MCwgaDogMjggfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQge1xuICBDb2xsZWN0aW9uQmF5LFxuICBDb2xsaXNpb25FdmVudCxcbiAgT2lsU2xpY2ssXG4gIFBoeXNpY3NCb2R5LFxuICBXYWxsUmVjdCxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBUkVOQV9XSURUSCA9IDk2MDtcbmV4cG9ydCBjb25zdCBBUkVOQV9IRUlHSFQgPSA1NDA7XG5leHBvcnQgY29uc3QgV0FMTF9USElDS05FU1MgPSAyNDtcblxuLyoqIENvbnZlcnNpb24gZmFjdG9yOiA1MCBweC9zID0gMS4wIG0vcyBmb3IgY3Jpc3AgSFMgcGh5c2ljcyByZWFkb3V0cyAqL1xuZXhwb3J0IGNvbnN0IFBYX1BFUl9NRVRFUiA9IDUwO1xuXG4vKiogTm9ybWFsIHBvbGlzaGVkIGFpci10cmFjayBmYWN0b3J5IGZsb29yIHJvbGxpbmcgZHJhZyAocGVyIHNlY29uZCBleHBvbmVudGlhbCBmYWN0b3IpICovXG5jb25zdCBGTE9PUl9GUklDVElPTl9ERUNBWSA9IDAuMjQ7XG4vKiogTG93LWZyaWN0aW9uIG9pbCBzbGljayBkcmFnICh1bnByZWRpY3RhYmxlIHNsaWRpbmchKSAqL1xuY29uc3QgT0lMX0ZSSUNUSU9OX0RFQ0FZID0gMC4wMztcbi8qKiBIaWdoLVRyYWN0aW9uIFRyZWFkcyBkcmFnIG9uIG9pbCBzbGlja3MgKGdyaXBzIGZpcm1seSB0byBwcmV2ZW50IG92ZXJzaG9vdCkgKi9cbmNvbnN0IFRSRUFEU19PSUxfRlJJQ1RJT05fREVDQVkgPSAwLjM0O1xuLyoqIExpbmVhciBzdG9wcGluZyBmcmljdGlvbiBzbyBib2RpZXMgY29tZSB0byBhIGNyaXNwIGhhbHQgKi9cbmNvbnN0IEZMT09SX0xJTkVBUl9ERUNFTCA9IDE2O1xuY29uc3QgT0lMX0xJTkVBUl9ERUNFTCA9IDI7XG5jb25zdCBUUkVBRFNfT0lMX0xJTkVBUl9ERUNFTCA9IDIyO1xuLyoqIE1pbmltdW0gc3BlZWQgYmVsb3cgd2hpY2ggYSBib2R5IHNuYXBzIGNsZWFubHkgdG8gcmVzdCAqL1xuY29uc3QgU1RPUF9TUEVFRF9FUFMgPSA2LjU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2x1c3RlckluZm8ge1xuICBpZDogc3RyaW5nO1xuICBtZW1iZXJzOiBQaHlzaWNzQm9keVtdO1xuICB0b3RhbE1hc3M6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgaGFzTWFnbmV0aWM6IGJvb2xlYW47XG4gIGhhc1RyZWFkczogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFBoeXNpY3NXb3JsZCB7XG4gIHB1YmxpYyBib2RpZXM6IFBoeXNpY3NCb2R5W10gPSBbXTtcbiAgcHVibGljIGJheXM6IENvbGxlY3Rpb25CYXlbXSA9IFtdO1xuICBwdWJsaWMgb2lsczogT2lsU2xpY2tbXSA9IFtdO1xuICBwdWJsaWMgd2FsbHM6IFdhbGxSZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBjbHVzdGVyQ291bnRlciA9IDA7XG5cbiAgcHVibGljIHJlc2V0KFxuICAgIGJvZGllczogUGh5c2ljc0JvZHlbXSxcbiAgICBiYXlzOiBDb2xsZWN0aW9uQmF5W10sXG4gICAgb2lsczogT2lsU2xpY2tbXSxcbiAgICB3YWxsczogV2FsbFJlY3RbXVxuICApOiB2b2lkIHtcbiAgICB0aGlzLmJvZGllcyA9IGJvZGllcztcbiAgICB0aGlzLmJheXMgPSBiYXlzO1xuICAgIHRoaXMub2lscyA9IG9pbHM7XG4gICAgdGhpcy53YWxscyA9IHdhbGxzO1xuICAgIHRoaXMuY2x1c3RlckNvdW50ZXIgPSAwO1xuICB9XG5cbiAgcHVibGljIGdldENsdXN0ZXJHcm91cHMoKTogQ2x1c3RlckluZm9bXSB7XG4gICAgY29uc3QgbWFwID0gbmV3IE1hcDxzdHJpbmcsIFBoeXNpY3NCb2R5W10+KCk7XG4gICAgY29uc3Qgc2luZ2xlczogQ2x1c3RlckluZm9bXSA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKGIuY2x1c3RlcklkKSB7XG4gICAgICAgIGxldCBsaXN0ID0gbWFwLmdldChiLmNsdXN0ZXJJZCk7XG4gICAgICAgIGlmICghbGlzdCkge1xuICAgICAgICAgIGxpc3QgPSBbXTtcbiAgICAgICAgICBtYXAuc2V0KGIuY2x1c3RlcklkLCBsaXN0KTtcbiAgICAgICAgfVxuICAgICAgICBsaXN0LnB1c2goYik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzaW5nbGVzLnB1c2goe1xuICAgICAgICAgIGlkOiBgc2luZ2xlXyR7Yi5pZH1gLFxuICAgICAgICAgIG1lbWJlcnM6IFtiXSxcbiAgICAgICAgICB0b3RhbE1hc3M6IGIubWFzcyxcbiAgICAgICAgICB2eDogYi52eCxcbiAgICAgICAgICB2eTogYi52eSxcbiAgICAgICAgICBoYXNNYWduZXRpYzogYi5tb2RlID09PSAnbWFnbmV0aWMnLFxuICAgICAgICAgIGhhc1RyZWFkczogYi50cmVhZHMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGdyb3VwczogQ2x1c3RlckluZm9bXSA9IFsuLi5zaW5nbGVzXTtcbiAgICBmb3IgKGNvbnN0IFtjaWQsIG1lbWJlcnNdIG9mIG1hcC5lbnRyaWVzKCkpIHtcbiAgICAgIGxldCB0b3RhbE1hc3MgPSAwO1xuICAgICAgbGV0IGhhc01hZ25ldGljID0gZmFsc2U7XG4gICAgICBsZXQgaGFzVHJlYWRzID0gZmFsc2U7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgbWVtYmVycykge1xuICAgICAgICB0b3RhbE1hc3MgKz0gbS5tYXNzO1xuICAgICAgICBpZiAobS5tb2RlID09PSAnbWFnbmV0aWMnKSBoYXNNYWduZXRpYyA9IHRydWU7XG4gICAgICAgIGlmIChtLnRyZWFkcykgaGFzVHJlYWRzID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGdyb3Vwcy5wdXNoKHtcbiAgICAgICAgaWQ6IGNpZCxcbiAgICAgICAgbWVtYmVycyxcbiAgICAgICAgdG90YWxNYXNzLFxuICAgICAgICB2eDogbWVtYmVyc1swXS52eCxcbiAgICAgICAgdnk6IG1lbWJlcnNbMF0udnksXG4gICAgICAgIGhhc01hZ25ldGljLFxuICAgICAgICBoYXNUcmVhZHMsXG4gICAgICB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGdyb3VwcztcbiAgfVxuXG4gIHB1YmxpYyBpc0FueU1vdmluZygpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgIGlmIChiLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5oeXBvdChiLnZ4LCBiLnZ5KSA+IFNUT1BfU1BFRURfRVBTKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsTW9tZW50dW0oKTogeyBweDogbnVtYmVyOyBweTogbnVtYmVyOyBtYWc6IG51bWJlciB9IHtcbiAgICBsZXQgcHggPSAwO1xuICAgIGxldCBweSA9IDA7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgcHggKz0gYi5tYXNzICogKGIudnggLyBQWF9QRVJfTUVURVIpO1xuICAgICAgcHkgKz0gYi5tYXNzICogKGIudnkgLyBQWF9QRVJfTUVURVIpO1xuICAgIH1cbiAgICByZXR1cm4geyBweCwgcHksIG1hZzogTWF0aC5oeXBvdChweCwgcHkpIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0VG90YWxLRSgpOiBudW1iZXIge1xuICAgIGxldCBrZSA9IDA7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdiA9IE1hdGguaHlwb3QoYi52eCwgYi52eSkgLyBQWF9QRVJfTUVURVI7XG4gICAgICBrZSArPSAwLjUgKiBiLm1hc3MgKiB2ICogdjtcbiAgICB9XG4gICAgcmV0dXJuIGtlO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1BvaW50SW5PaWwoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBPaWxTbGljayB8IG51bGwge1xuICAgIGZvciAoY29uc3Qgb2lsIG9mIHRoaXMub2lscykge1xuICAgICAgY29uc3QgZHggPSB4IC0gb2lsLng7XG4gICAgICBjb25zdCBkeSA9IHkgLSBvaWwueTtcbiAgICAgIGNvbnN0IGMgPSBNYXRoLmNvcygtb2lsLnJvdGF0aW9uKTtcbiAgICAgIGNvbnN0IHMgPSBNYXRoLnNpbigtb2lsLnJvdGF0aW9uKTtcbiAgICAgIGNvbnN0IGx4ID0gZHggKiBjIC0gZHkgKiBzO1xuICAgICAgY29uc3QgbHkgPSBkeCAqIHMgKyBkeSAqIGM7XG4gICAgICBjb25zdCBub3JtID0gKGx4ICogbHgpIC8gKG9pbC5yeCAqIG9pbC5yeCkgKyAobHkgKiBseSkgLyAob2lsLnJ5ICogb2lsLnJ5KTtcbiAgICAgIGlmIChub3JtIDw9IDEuMCkgcmV0dXJuIG9pbDtcbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogQ29sbGlzaW9uRXZlbnRbXSB7XG4gICAgY29uc3QgZXZlbnRzOiBDb2xsaXNpb25FdmVudFtdID0gW107XG4gICAgY29uc3Qgc3Vic3RlcHMgPSA0O1xuICAgIGNvbnN0IHN1YkR0ID0gZHQgLyBzdWJzdGVwcztcblxuICAgIGZvciAobGV0IHMgPSAwOyBzIDwgc3Vic3RlcHM7IHMrKykge1xuICAgICAgdGhpcy5zdGVwU3ViKHN1YkR0LCBldmVudHMpO1xuICAgIH1cbiAgICByZXR1cm4gZXZlbnRzO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU3ViKGR0OiBudW1iZXIsIGV2ZW50czogQ29sbGlzaW9uRXZlbnRbXSk6IHZvaWQge1xuICAgIGNvbnN0IGdyb3VwcyA9IHRoaXMuZ2V0Q2x1c3Rlckdyb3VwcygpO1xuXG4gICAgLy8gMS4gSW50ZWdyYXRlIGNsdXN0ZXIgdmVsb2NpdGllcyBhbmQgYXBwbHkgZmxvb3Ivb2lsIGZyaWN0aW9uXG4gICAgZm9yIChjb25zdCBnIG9mIGdyb3Vwcykge1xuICAgICAgbGV0IGFueU9uT2lsID0gZmFsc2U7XG4gICAgICBsZXQgb2lsUmVmOiBPaWxTbGljayB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChjb25zdCBtIG9mIGcubWVtYmVycykge1xuICAgICAgICBjb25zdCBoaXRPaWwgPSB0aGlzLmlzUG9pbnRJbk9pbChtLngsIG0ueSk7XG4gICAgICAgIGNvbnN0IHdhc09uT2lsID0gbS5vbk9pbDtcbiAgICAgICAgbS5vbk9pbCA9IGhpdE9pbCAhPT0gbnVsbDtcbiAgICAgICAgaWYgKGhpdE9pbCkge1xuICAgICAgICAgIGFueU9uT2lsID0gdHJ1ZTtcbiAgICAgICAgICBvaWxSZWYgPSBoaXRPaWw7XG4gICAgICAgICAgaWYgKCF3YXNPbk9pbCAmJiBNYXRoLmh5cG90KGcudngsIGcudnkpID4gNDUpIHtcbiAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgdHlwZTogJ29pbCcsXG4gICAgICAgICAgICAgIHg6IG0ueCxcbiAgICAgICAgICAgICAgeTogbS55LFxuICAgICAgICAgICAgICBpbXB1bHNlOiBNYXRoLmh5cG90KGcudngsIGcudnkpLFxuICAgICAgICAgICAgICBib2R5QUlkOiBtLmlkLFxuICAgICAgICAgICAgICBzdW1tYXJ5OiBnLmhhc1RyZWFkc1xuICAgICAgICAgICAgICAgID8gJ1RSRUFEUyBFTkdBR0VEOiBPaWwgdHJhY3Rpb24gc3RhYmlsaXplZCdcbiAgICAgICAgICAgICAgICA6ICdPSUwgU0xJQ0s6IExvdyBmcmljdGlvbiBcdTIwMTQgc2tpZGRpbmchJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBsZXQgdnggPSBnLnZ4O1xuICAgICAgbGV0IHZ5ID0gZy52eTtcbiAgICAgIGxldCBzcGVlZCA9IE1hdGguaHlwb3QodngsIHZ5KTtcblxuICAgICAgaWYgKHNwZWVkID4gMC4wMDEpIHtcbiAgICAgICAgLy8gT2lsIHNsaWNrIGh5ZHJvZHluYW1pYyBsYXRlcmFsIHNsaXAgd2hlbiB0cmVhZHMgYXJlIE5PVCBlcXVpcHBlZFxuICAgICAgICBpZiAoYW55T25PaWwgJiYgIWcuaGFzVHJlYWRzICYmIG9pbFJlZiAmJiBzcGVlZCA+IDMwKSB7XG4gICAgICAgICAgY29uc3Qgc2xpcFN0cmVuZ3RoID0gMTM1ICogZHQ7XG4gICAgICAgICAgdnggKz0gTWF0aC5jb3Mob2lsUmVmLmRyaWZ0QW5nbGUpICogc2xpcFN0cmVuZ3RoO1xuICAgICAgICAgIHZ5ICs9IE1hdGguc2luKG9pbFJlZi5kcmlmdEFuZ2xlKSAqIHNsaXBTdHJlbmd0aDtcbiAgICAgICAgICBzcGVlZCA9IE1hdGguaHlwb3QodngsIHZ5KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGRlY2F5ID0gYW55T25PaWxcbiAgICAgICAgICA/IGcuaGFzVHJlYWRzXG4gICAgICAgICAgICA/IFRSRUFEU19PSUxfRlJJQ1RJT05fREVDQVlcbiAgICAgICAgICAgIDogT0lMX0ZSSUNUSU9OX0RFQ0FZXG4gICAgICAgICAgOiBGTE9PUl9GUklDVElPTl9ERUNBWTtcbiAgICAgICAgY29uc3QgbGluRGVjZWwgPSBhbnlPbk9pbFxuICAgICAgICAgID8gZy5oYXNUcmVhZHNcbiAgICAgICAgICAgID8gVFJFQURTX09JTF9MSU5FQVJfREVDRUxcbiAgICAgICAgICAgIDogT0lMX0xJTkVBUl9ERUNFTFxuICAgICAgICAgIDogRkxPT1JfTElORUFSX0RFQ0VMO1xuXG4gICAgICAgIGNvbnN0IGV4cEZhY3RvciA9IE1hdGguZXhwKC1kZWNheSAqIGR0KTtcbiAgICAgICAgY29uc3QgbmV3U3BlZWQgPSBNYXRoLm1heCgwLCBzcGVlZCAqIGV4cEZhY3RvciAtIGxpbkRlY2VsICogZHQpO1xuICAgICAgICBpZiAobmV3U3BlZWQgPD0gU1RPUF9TUEVFRF9FUFMpIHtcbiAgICAgICAgICB2eCA9IDA7XG4gICAgICAgICAgdnkgPSAwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IHJhdGlvID0gbmV3U3BlZWQgLyBzcGVlZDtcbiAgICAgICAgICB2eCAqPSByYXRpbztcbiAgICAgICAgICB2eSAqPSByYXRpbztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdnggPSAwO1xuICAgICAgICB2eSA9IDA7XG4gICAgICB9XG5cbiAgICAgIGcudnggPSB2eDtcbiAgICAgIGcudnkgPSB2eTtcbiAgICAgIGZvciAoY29uc3QgbSBvZiBnLm1lbWJlcnMpIHtcbiAgICAgICAgbS52eCA9IHZ4O1xuICAgICAgICBtLnZ5ID0gdnk7XG4gICAgICAgIG0ueCArPSB2eCAqIGR0O1xuICAgICAgICBtLnkgKz0gdnkgKiBkdDtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QodngsIHZ5KSA+IDEyKSB7XG4gICAgICAgICAgbS5hbmdsZSA9IE1hdGguYXRhbjIodnksIHZ4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFJlc29sdmUgQXJlbmEgQm91bmRhcnkgJiBJbnRlcmlvciBXYWxsIENvbGxpc2lvbnMgcGVyIGNsdXN0ZXJcbiAgICB0aGlzLnJlc29sdmVXYWxsQ29sbGlzaW9ucyhldmVudHMpO1xuXG4gICAgLy8gMy4gUmVzb2x2ZSBCb2R5LUJvZHkgQ29sbGlzaW9ucyAoU3RyaWN0IE1vbWVudHVtIENvbnNlcnZhdGlvbjogRWxhc3RpYyB2cyBNYWduZXRpYyBDb3VwbGVyKVxuICAgIHRoaXMucmVzb2x2ZUJvZHlDb2xsaXNpb25zKGV2ZW50cyk7XG5cbiAgICAvLyA0LiBDaGVjayBDb2xsZWN0aW9uIEJheXNcbiAgICB0aGlzLmNoZWNrQ29sbGVjdGlvbkJheXMoZXZlbnRzKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Q2x1c3RlclZlbG9jaXR5KGJvZHk6IFBoeXNpY3NCb2R5LCB2eDogbnVtYmVyLCB2eTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCFib2R5LmNsdXN0ZXJJZCkge1xuICAgICAgYm9keS52eCA9IHZ4O1xuICAgICAgYm9keS52eSA9IHZ5O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgIGlmIChiLmNsdXN0ZXJJZCA9PT0gYm9keS5jbHVzdGVySWQgJiYgIWIuY29sbGVjdGVkKSB7XG4gICAgICAgIGIudnggPSB2eDtcbiAgICAgICAgYi52eSA9IHZ5O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJhbnNsYXRlQ2x1c3Rlcihib2R5OiBQaHlzaWNzQm9keSwgZHg6IG51bWJlciwgZHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghYm9keS5jbHVzdGVySWQpIHtcbiAgICAgIGJvZHkueCArPSBkeDtcbiAgICAgIGJvZHkueSArPSBkeTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jbHVzdGVySWQgPT09IGJvZHkuY2x1c3RlcklkICYmICFiLmNvbGxlY3RlZCkge1xuICAgICAgICBiLnggKz0gZHg7XG4gICAgICAgIGIueSArPSBkeTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENsdXN0ZXJNYXNzKGJvZHk6IFBoeXNpY3NCb2R5KTogbnVtYmVyIHtcbiAgICBpZiAoIWJvZHkuY2x1c3RlcklkKSByZXR1cm4gYm9keS5tYXNzO1xuICAgIGxldCB0b3RhbCA9IDA7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jbHVzdGVySWQgPT09IGJvZHkuY2x1c3RlcklkICYmICFiLmNvbGxlY3RlZCkgdG90YWwgKz0gYi5tYXNzO1xuICAgIH1cbiAgICByZXR1cm4gdG90YWw7XG4gIH1cblxuICBwcml2YXRlIGNsdXN0ZXJIYXNNYWduZXRpYyhib2R5OiBQaHlzaWNzQm9keSk6IGJvb2xlYW4ge1xuICAgIGlmICghYm9keS5jbHVzdGVySWQpIHJldHVybiBib2R5Lm1vZGUgPT09ICdtYWduZXRpYyc7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jbHVzdGVySWQgPT09IGJvZHkuY2x1c3RlcklkICYmICFiLmNvbGxlY3RlZCAmJiBiLm1vZGUgPT09ICdtYWduZXRpYycpIHtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZVdhbGxDb2xsaXNpb25zKGV2ZW50czogQ29sbGlzaW9uRXZlbnRbXSk6IHZvaWQge1xuICAgIGNvbnN0IG1pblggPSBXQUxMX1RISUNLTkVTUztcbiAgICBjb25zdCBtYXhYID0gQVJFTkFfV0lEVEggLSBXQUxMX1RISUNLTkVTUztcbiAgICBjb25zdCBtaW5ZID0gV0FMTF9USElDS05FU1M7XG4gICAgY29uc3QgbWF4WSA9IEFSRU5BX0hFSUdIVCAtIFdBTExfVEhJQ0tORVNTO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICBpZiAoYi5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBPdXRlciBhcmVuYSBib3VuZHNcbiAgICAgIGlmIChiLnggLSBiLnJhZGl1cyA8IG1pblgpIHtcbiAgICAgICAgY29uc3QgcGVuID0gbWluWCAtIChiLnggLSBiLnJhZGl1cyk7XG4gICAgICAgIHRoaXMudHJhbnNsYXRlQ2x1c3RlcihiLCBwZW4sIDApO1xuICAgICAgICBpZiAoYi52eCA8IDApIHtcbiAgICAgICAgICBjb25zdCBpbXAgPSBNYXRoLmFicyhiLnZ4KSAqIHRoaXMuZ2V0Q2x1c3Rlck1hc3MoYik7XG4gICAgICAgICAgdGhpcy5zZXRDbHVzdGVyVmVsb2NpdHkoYiwgLWIudnggKiAwLjk0LCBiLnZ5KTtcbiAgICAgICAgICBpZiAoaW1wID4gNDApIHtcbiAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgdHlwZTogJ3dhbGwnLFxuICAgICAgICAgICAgICB4OiBtaW5YLFxuICAgICAgICAgICAgICB5OiBiLnksXG4gICAgICAgICAgICAgIGltcHVsc2U6IGltcCxcbiAgICAgICAgICAgICAgYm9keUFJZDogYi5pZCxcbiAgICAgICAgICAgICAgc3VtbWFyeTogJ1dBTEwgUkVCT1VORCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYi54ICsgYi5yYWRpdXMgPiBtYXhYKSB7XG4gICAgICAgIGNvbnN0IHBlbiA9IGIueCArIGIucmFkaXVzIC0gbWF4WDtcbiAgICAgICAgdGhpcy50cmFuc2xhdGVDbHVzdGVyKGIsIC1wZW4sIDApO1xuICAgICAgICBpZiAoYi52eCA+IDApIHtcbiAgICAgICAgICBjb25zdCBpbXAgPSBNYXRoLmFicyhiLnZ4KSAqIHRoaXMuZ2V0Q2x1c3Rlck1hc3MoYik7XG4gICAgICAgICAgdGhpcy5zZXRDbHVzdGVyVmVsb2NpdHkoYiwgLWIudnggKiAwLjk0LCBiLnZ5KTtcbiAgICAgICAgICBpZiAoaW1wID4gNDApIHtcbiAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgdHlwZTogJ3dhbGwnLFxuICAgICAgICAgICAgICB4OiBtYXhYLFxuICAgICAgICAgICAgICB5OiBiLnksXG4gICAgICAgICAgICAgIGltcHVsc2U6IGltcCxcbiAgICAgICAgICAgICAgYm9keUFJZDogYi5pZCxcbiAgICAgICAgICAgICAgc3VtbWFyeTogJ1dBTEwgUkVCT1VORCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGIueSAtIGIucmFkaXVzIDwgbWluWSkge1xuICAgICAgICBjb25zdCBwZW4gPSBtaW5ZIC0gKGIueSAtIGIucmFkaXVzKTtcbiAgICAgICAgdGhpcy50cmFuc2xhdGVDbHVzdGVyKGIsIDAsIHBlbik7XG4gICAgICAgIGlmIChiLnZ5IDwgMCkge1xuICAgICAgICAgIGNvbnN0IGltcCA9IE1hdGguYWJzKGIudnkpICogdGhpcy5nZXRDbHVzdGVyTWFzcyhiKTtcbiAgICAgICAgICB0aGlzLnNldENsdXN0ZXJWZWxvY2l0eShiLCBiLnZ4LCAtYi52eSAqIDAuOTQpO1xuICAgICAgICAgIGlmIChpbXAgPiA0MCkge1xuICAgICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgICB0eXBlOiAnd2FsbCcsXG4gICAgICAgICAgICAgIHg6IGIueCxcbiAgICAgICAgICAgICAgeTogbWluWSxcbiAgICAgICAgICAgICAgaW1wdWxzZTogaW1wLFxuICAgICAgICAgICAgICBib2R5QUlkOiBiLmlkLFxuICAgICAgICAgICAgICBzdW1tYXJ5OiAnV0FMTCBSRUJPVU5EJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChiLnkgKyBiLnJhZGl1cyA+IG1heFkpIHtcbiAgICAgICAgY29uc3QgcGVuID0gYi55ICsgYi5yYWRpdXMgLSBtYXhZO1xuICAgICAgICB0aGlzLnRyYW5zbGF0ZUNsdXN0ZXIoYiwgMCwgLXBlbik7XG4gICAgICAgIGlmIChiLnZ5ID4gMCkge1xuICAgICAgICAgIGNvbnN0IGltcCA9IE1hdGguYWJzKGIudnkpICogdGhpcy5nZXRDbHVzdGVyTWFzcyhiKTtcbiAgICAgICAgICB0aGlzLnNldENsdXN0ZXJWZWxvY2l0eShiLCBiLnZ4LCAtYi52eSAqIDAuOTQpO1xuICAgICAgICAgIGlmIChpbXAgPiA0MCkge1xuICAgICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgICB0eXBlOiAnd2FsbCcsXG4gICAgICAgICAgICAgIHg6IGIueCxcbiAgICAgICAgICAgICAgeTogbWF4WSxcbiAgICAgICAgICAgICAgaW1wdWxzZTogaW1wLFxuICAgICAgICAgICAgICBib2R5QUlkOiBiLmlkLFxuICAgICAgICAgICAgICBzdW1tYXJ5OiAnV0FMTCBSRUJPVU5EJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJbnRlcmlvciBzdGVlbCBiYXJyaWVyIHdhbGxzIChjaXJjbGUgdnMgQUFCQilcbiAgICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndhbGxzKSB7XG4gICAgICAgIGNvbnN0IGNsb3Nlc3RYID0gTWF0aC5tYXgody54LCBNYXRoLm1pbihiLngsIHcueCArIHcudykpO1xuICAgICAgICBjb25zdCBjbG9zZXN0WSA9IE1hdGgubWF4KHcueSwgTWF0aC5taW4oYi55LCB3LnkgKyB3LmgpKTtcbiAgICAgICAgY29uc3QgZHggPSBiLnggLSBjbG9zZXN0WDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBjbG9zZXN0WTtcbiAgICAgICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICAgIGlmIChkaXN0U3EgPCBiLnJhZGl1cyAqIGIucmFkaXVzKSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpO1xuICAgICAgICAgIGxldCBueCA9IDA7XG4gICAgICAgICAgbGV0IG55ID0gMDtcbiAgICAgICAgICBsZXQgcGVuID0gMDtcbiAgICAgICAgICBpZiAoZGlzdCA+IDAuMDAwMSkge1xuICAgICAgICAgICAgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgICAgICBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgICAgIHBlbiA9IGIucmFkaXVzIC0gZGlzdDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gQ2VudGVyIGluc2lkZSByZWN0IGZhbGxiYWNrXG4gICAgICAgICAgICBjb25zdCBkbCA9IE1hdGguYWJzKGIueCAtIHcueCk7XG4gICAgICAgICAgICBjb25zdCBkciA9IE1hdGguYWJzKHcueCArIHcudyAtIGIueCk7XG4gICAgICAgICAgICBjb25zdCBkdDIgPSBNYXRoLmFicyhiLnkgLSB3LnkpO1xuICAgICAgICAgICAgY29uc3QgZGIgPSBNYXRoLmFicyh3LnkgKyB3LmggLSBiLnkpO1xuICAgICAgICAgICAgY29uc3QgbSA9IE1hdGgubWluKGRsLCBkciwgZHQyLCBkYik7XG4gICAgICAgICAgICBpZiAobSA9PT0gZGwpIHsgbnggPSAtMTsgcGVuID0gYi5yYWRpdXMgKyBkbDsgfVxuICAgICAgICAgICAgZWxzZSBpZiAobSA9PT0gZHIpIHsgbnggPSAxOyBwZW4gPSBiLnJhZGl1cyArIGRyOyB9XG4gICAgICAgICAgICBlbHNlIGlmIChtID09PSBkdDIpIHsgbnkgPSAtMTsgcGVuID0gYi5yYWRpdXMgKyBkdDI7IH1cbiAgICAgICAgICAgIGVsc2UgeyBueSA9IDE7IHBlbiA9IGIucmFkaXVzICsgZGI7IH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnRyYW5zbGF0ZUNsdXN0ZXIoYiwgbnggKiBwZW4sIG55ICogcGVuKTtcbiAgICAgICAgICBjb25zdCB2biA9IGIudnggKiBueCArIGIudnkgKiBueTtcbiAgICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgICBjb25zdCBpbXAgPSBNYXRoLmFicyh2bikgKiB0aGlzLmdldENsdXN0ZXJNYXNzKGIpO1xuICAgICAgICAgICAgY29uc3QgbnZ4ID0gYi52eCAtIDEuOTQgKiB2biAqIG54O1xuICAgICAgICAgICAgY29uc3QgbnZ5ID0gYi52eSAtIDEuOTQgKiB2biAqIG55O1xuICAgICAgICAgICAgdGhpcy5zZXRDbHVzdGVyVmVsb2NpdHkoYiwgbnZ4LCBudnkpO1xuICAgICAgICAgICAgaWYgKGltcCA+IDQwKSB7XG4gICAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgICB0eXBlOiAnd2FsbCcsXG4gICAgICAgICAgICAgICAgeDogY2xvc2VzdFgsXG4gICAgICAgICAgICAgICAgeTogY2xvc2VzdFksXG4gICAgICAgICAgICAgICAgaW1wdWxzZTogaW1wLFxuICAgICAgICAgICAgICAgIGJvZHlBSWQ6IGIuaWQsXG4gICAgICAgICAgICAgICAgc3VtbWFyeTogJ0JBUlJJRVIgREVGTEVDVElPTicsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUJvZHlDb2xsaXNpb25zKGV2ZW50czogQ29sbGlzaW9uRXZlbnRbXSk6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmJvZGllcy5sZW5ndGg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmJvZGllc1tpXTtcbiAgICAgIGlmIChhLmNvbGxlY3RlZCkgY29udGludWU7XG5cbiAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IG47IGorKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5ib2RpZXNbal07XG4gICAgICAgIGlmIChiLmNvbGxlY3RlZCkgY29udGludWU7XG5cbiAgICAgICAgLy8gQWxyZWFkeSBtYWduZXRpY2FsbHkgbG9ja2VkIGluIHNhbWUgY2x1c3RlclxuICAgICAgICBpZiAoYS5jbHVzdGVySWQgJiYgYS5jbHVzdGVySWQgPT09IGIuY2x1c3RlcklkKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBhLnJhZGl1cyArIGIucmFkaXVzO1xuICAgICAgICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcblxuICAgICAgICBpZiAoZGlzdFNxID49IG1pbkRpc3QgKiBtaW5EaXN0KSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRpc3RTcSkgfHwgMC4wMDE7XG4gICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcbiAgICAgICAgY29uc3Qgb3ZlcmxhcCA9IG1pbkRpc3QgLSBkaXN0O1xuXG4gICAgICAgIGNvbnN0IG1BID0gdGhpcy5nZXRDbHVzdGVyTWFzcyhhKTtcbiAgICAgICAgY29uc3QgbUIgPSB0aGlzLmdldENsdXN0ZXJNYXNzKGIpO1xuICAgICAgICBjb25zdCB0b3RhbE0gPSBtQSArIG1CO1xuXG4gICAgICAgIC8vIFNlcGFyYXRlIHBlbmV0cmF0aW9uIHByb3BvcnRpb25hbGx5IHRvIGludmVyc2UgbWFzc1xuICAgICAgICBjb25zdCBzZXBBID0gb3ZlcmxhcCAqIChtQiAvIHRvdGFsTSk7XG4gICAgICAgIGNvbnN0IHNlcEIgPSBvdmVybGFwICogKG1BIC8gdG90YWxNKTtcbiAgICAgICAgdGhpcy50cmFuc2xhdGVDbHVzdGVyKGEsIC1ueCAqIHNlcEEsIC1ueSAqIHNlcEEpO1xuICAgICAgICB0aGlzLnRyYW5zbGF0ZUNsdXN0ZXIoYiwgbnggKiBzZXBCLCBueSAqIHNlcEIpO1xuXG4gICAgICAgIGNvbnN0IHJ2eCA9IGIudnggLSBhLnZ4O1xuICAgICAgICBjb25zdCBydnkgPSBiLnZ5IC0gYS52eTtcbiAgICAgICAgY29uc3QgdmVsQWxvbmdOb3JtYWwgPSBydnggKiBueCArIHJ2eSAqIG55O1xuXG4gICAgICAgIC8vIE9ubHkgcmVzb2x2ZSBpZiBhcHByb2FjaGluZ1xuICAgICAgICBpZiAodmVsQWxvbmdOb3JtYWwgPiAwKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBjb250YWN0WCA9IGEueCArIG54ICogYS5yYWRpdXM7XG4gICAgICAgIGNvbnN0IGNvbnRhY3RZID0gYS55ICsgbnkgKiBhLnJhZGl1cztcblxuICAgICAgICBjb25zdCBpc01hZ25ldGljID0gdGhpcy5jbHVzdGVySGFzTWFnbmV0aWMoYSkgfHwgdGhpcy5jbHVzdGVySGFzTWFnbmV0aWMoYik7XG5cbiAgICAgICAgaWYgKGlzTWFnbmV0aWMpIHtcbiAgICAgICAgICAvLyBQRVJGRUNUTFkgSU5FTEFTVElDIENPTExJU0lPTiAoTUFHTkVUSUMgQ09VUExFUilcbiAgICAgICAgICAvLyBTdHJpY3QgQ29uc2VydmF0aW9uIG9mIE1vbWVudHVtOiB2X2NtID0gKG1BKnZBICsgbUIqdkIpIC8gKG1BICsgbUIpXG4gICAgICAgICAgY29uc3QgdmNtWCA9IChtQSAqIGEudnggKyBtQiAqIGIudngpIC8gdG90YWxNO1xuICAgICAgICAgIGNvbnN0IHZjbVkgPSAobUEgKiBhLnZ5ICsgbUIgKiBiLnZ5KSAvIHRvdGFsTTtcbiAgICAgICAgICBjb25zdCB2Y21NYWcgPSBNYXRoLmh5cG90KHZjbVgsIHZjbVkpIC8gUFhfUEVSX01FVEVSO1xuXG4gICAgICAgICAgY29uc3QgaW1wID0gTWF0aC5hYnModmVsQWxvbmdOb3JtYWwpICogKChtQSAqIG1CKSAvIHRvdGFsTSk7XG5cbiAgICAgICAgICAvLyBNZXJnZSBjbHVzdGVyc1xuICAgICAgICAgIGNvbnN0IG5ld0NsdXN0ZXJJZCA9IGEuY2x1c3RlcklkIHx8IGIuY2x1c3RlcklkIHx8IGBjbHVzdGVyXyR7Kyt0aGlzLmNsdXN0ZXJDb3VudGVyfWA7XG4gICAgICAgICAgY29uc3Qgb2xkQSA9IGEuY2x1c3RlcklkO1xuICAgICAgICAgIGNvbnN0IG9sZEIgPSBiLmNsdXN0ZXJJZDtcbiAgICAgICAgICBhLmNsdXN0ZXJJZCA9IG5ld0NsdXN0ZXJJZDtcbiAgICAgICAgICBiLmNsdXN0ZXJJZCA9IG5ld0NsdXN0ZXJJZDtcbiAgICAgICAgICBmb3IgKGNvbnN0IGJvZHkgb2YgdGhpcy5ib2RpZXMpIHtcbiAgICAgICAgICAgIGlmICgob2xkQSAmJiBib2R5LmNsdXN0ZXJJZCA9PT0gb2xkQSkgfHwgKG9sZEIgJiYgYm9keS5jbHVzdGVySWQgPT09IG9sZEIpKSB7XG4gICAgICAgICAgICAgIGJvZHkuY2x1c3RlcklkID0gbmV3Q2x1c3RlcklkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnNldENsdXN0ZXJWZWxvY2l0eShhLCB2Y21YLCB2Y21ZKTtcblxuICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgIHR5cGU6ICdtYWduZXRpYycsXG4gICAgICAgICAgICB4OiBjb250YWN0WCxcbiAgICAgICAgICAgIHk6IGNvbnRhY3RZLFxuICAgICAgICAgICAgaW1wdWxzZTogaW1wLFxuICAgICAgICAgICAgYm9keUFJZDogYS5pZCxcbiAgICAgICAgICAgIGJvZHlCSWQ6IGIuaWQsXG4gICAgICAgICAgICB2Q206IHZjbU1hZyxcbiAgICAgICAgICAgIHN1bW1hcnk6IGBNQUdORVRJQyBMT0NLICgke21BfSske21CfT0ke3RvdGFsTX1rZykgXHUyMTkyIHZfY20gPSAke3ZjbU1hZy50b0ZpeGVkKDEpfSBtL3NgLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEVMQVNUSUMgQ09MTElTSU9OIChSVUJCRVIgUklORylcbiAgICAgICAgICAvLyBTdHJpY3QgQ29uc2VydmF0aW9uIG9mIE1vbWVudHVtIEFORCBLaW5ldGljIEVuZXJneSAoZSA9IDEuMClcbiAgICAgICAgICBjb25zdCBlID0gMS4wO1xuICAgICAgICAgIGNvbnN0IGpJbXAgPSAoLSgxICsgZSkgKiB2ZWxBbG9uZ05vcm1hbCkgLyAoMSAvIG1BICsgMSAvIG1CKTtcbiAgICAgICAgICBjb25zdCBpbXBYID0gakltcCAqIG54O1xuICAgICAgICAgIGNvbnN0IGltcFkgPSBqSW1wICogbnk7XG5cbiAgICAgICAgICB0aGlzLnNldENsdXN0ZXJWZWxvY2l0eShhLCBhLnZ4IC0gaW1wWCAvIG1BLCBhLnZ5IC0gaW1wWSAvIG1BKTtcbiAgICAgICAgICB0aGlzLnNldENsdXN0ZXJWZWxvY2l0eShiLCBiLnZ4ICsgaW1wWCAvIG1CLCBiLnZ5ICsgaW1wWSAvIG1CKTtcblxuICAgICAgICAgIGNvbnN0IHZBTWFnID0gTWF0aC5oeXBvdChhLnZ4LCBhLnZ5KSAvIFBYX1BFUl9NRVRFUjtcbiAgICAgICAgICBjb25zdCB2Qk1hZyA9IE1hdGguaHlwb3QoYi52eCwgYi52eSkgLyBQWF9QRVJfTUVURVI7XG5cbiAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAnZWxhc3RpYycsXG4gICAgICAgICAgICB4OiBjb250YWN0WCxcbiAgICAgICAgICAgIHk6IGNvbnRhY3RZLFxuICAgICAgICAgICAgaW1wdWxzZTogTWF0aC5hYnMoakltcCksXG4gICAgICAgICAgICBib2R5QUlkOiBhLmlkLFxuICAgICAgICAgICAgYm9keUJJZDogYi5pZCxcbiAgICAgICAgICAgIHN1bW1hcnk6IGBFTEFTVElDIEhJVCAocCAmIEtFIGNvbnNlcnZlZCkgXHUyMTkyIHZcdTIwODE9JHt2QU1hZy50b0ZpeGVkKDEpfSwgdlx1MjA4Mj0ke3ZCTWFnLnRvRml4ZWQoMSl9IG0vc2AsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ29sbGVjdGlvbkJheXMoZXZlbnRzOiBDb2xsaXNpb25FdmVudFtdKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiYXkgb2YgdGhpcy5iYXlzKSB7XG4gICAgICBpZiAoYmF5Lm9jY3VwaWVkQnkpIGNvbnRpbnVlO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9kaWVzKSB7XG4gICAgICAgIGlmIChiLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICAgIGlmIChiLmtpbmQgIT09ICdjcmF0ZScgJiYgYi5raW5kICE9PSAnaGVhdnlfY3JhdGUnKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChiLnggLSBiYXkueCwgYi55IC0gYmF5LnkpO1xuICAgICAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYi52eCwgYi52eSk7XG4gICAgICAgIGNvbnN0IGNhcHR1cmVSYWRpdXMgPSBiYXkuc2l6ZSAqIDAuNDQ7XG4gICAgICAgIC8vIE11c3QgYmUgaW5zaWRlIGJheSBhbmQgbm90IGJsYXN0aW5nIHRocm91Z2ggYXQgaGlnaCBzcGVlZCAoZS5nLiBvaWwgb3ZlcnNob290KVxuICAgICAgICBjb25zdCBtYXhDYXB0dXJlU3BlZWQgPSAxOTU7XG4gICAgICAgIGlmIChkaXN0IDw9IGNhcHR1cmVSYWRpdXMgJiYgc3BlZWQgPD0gbWF4Q2FwdHVyZVNwZWVkKSB7XG4gICAgICAgICAgYi5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIGIuY29sbGVjdGVkQmF5SWQgPSBiYXkuaWQ7XG4gICAgICAgICAgYi54ID0gYmF5Lng7XG4gICAgICAgICAgYi55ID0gYmF5Lnk7XG4gICAgICAgICAgYi52eCA9IDA7XG4gICAgICAgICAgYi52eSA9IDA7XG4gICAgICAgICAgLy8gRGV0YWNoIGZyb20gYW55IG1hZ25ldGljIGNsdXN0ZXIgc28gcmVtYWluaW5nIGJvdCBjYW4gc3RpbGwgbW92ZSBjbGVhbmx5XG4gICAgICAgICAgYi5jbHVzdGVySWQgPSBudWxsO1xuICAgICAgICAgIGJheS5vY2N1cGllZEJ5ID0gYi5pZDtcblxuICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgIHR5cGU6ICdiYXknLFxuICAgICAgICAgICAgeDogYmF5LngsXG4gICAgICAgICAgICB5OiBiYXkueSxcbiAgICAgICAgICAgIGltcHVsc2U6IDM1MCxcbiAgICAgICAgICAgIGJvZHlBSWQ6IGIuaWQsXG4gICAgICAgICAgICBzdW1tYXJ5OiBgQ1JBVEUgRE9DS0VEIElOICR7YmF5LmlkLnRvVXBwZXJDYXNlKCl9IWAsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBoaWRlVG91Y2hHYW1lcGFkIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBEZW1vQm9keSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1hc3M6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgaXNNYWduZXRpYzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFNob2Nrd2F2ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkZW1vQm9kaWVzOiBEZW1vQm9keVtdID0gW107XG4gIHByaXZhdGUgc2hvY2t3YXZlczogU2hvY2t3YXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuXG4gIC8vIFVJIHJlZnMgZm9yIHJlc3BvbnNpdmUgbGF5b3V0XG4gIHByaXZhdGUgYmFja2Ryb3BQbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JtdWxhQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZXZlbEJ0bnM6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXJbXSA9IFtdO1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRlbW9Cb2RpZXMgPSBbXTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMgPSBbXTtcbiAgICB0aGlzLmxldmVsQnRucyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBoaWRlVG91Y2hHYW1lcGFkKCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5mbG9vclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICd3YXJlaG91c2VfZmxvb3InKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5mbG9vclRpbGUuc2V0VGludCgweDliYjJjOSk7XG5cbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCB3YXJlaG91c2UgYnVtcGVyLWJvdCBkZW1vIGluIGJhY2tncm91bmRcbiAgICB0aGlzLnNwYXduRGVtb0JvdHModywgaCk7XG5cbiAgICAvLyBVSSBvdmVybGF5IGNvbnRhaW5lclxuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuYmFja2Ryb3BQbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodGhpcy5iYWNrZHJvcFBsYXRlKTtcblxuICAgIHRoaXMudGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCVU1QRVIgQk9UIENPTExJU0lPTlMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjlmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNjEzMWYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZBQ1RPUlkgTU9NRU5UVU0gQ0FMSUJSQVRJT04gIFx1MjAyMiAgRUxBU1RJQyAmIE1BR05FVElDIFBIWVNJQ1MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzRkZThmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5mb3JtdWxhQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ3AgPSBtXHUyMDgxdlx1MjA4MSArIG1cdTIwODJ2XHUyMDgyICAgfCAgIHZfY20gPSAobVx1MjA4MXZcdTIwODEgKyBtXHUyMDgydlx1MjA4MikgLyAobVx1MjA4MSArIG1cdTIwODIpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYjE2MjRjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogMTIsIHJpZ2h0OiAxMiwgdG9wOiA2LCBib3R0b206IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQSBidXR0b25cbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3Qgc3RhcnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgQ0FMSUJSQVRJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MTMxZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkKFt0aGlzLnN0YXJ0QnRuQmcsIHN0YXJ0TGFiZWxdKTtcbiAgICB0aGlzLmRyYXdTdGFydEJ1dHRvbihmYWxzZSk7XG5cbiAgICBjb25zdCBoaXRXID0gMjgwO1xuICAgIGNvbnN0IGhpdEggPSA1NjtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtaGl0VyAvIDIsIC1oaXRIIC8gMiwgaGl0VywgaGl0SCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3U3RhcnRCdXR0b24odHJ1ZSk7XG4gICAgICB0aGlzLmlucHV0LnNldERlZmF1bHRDdXJzb3IoJ3BvaW50ZXInKTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oZmFsc2UpO1xuICAgICAgdGhpcy5pbnB1dC5zZXREZWZhdWx0Q3Vyc29yKCdkZWZhdWx0Jyk7XG4gICAgfSk7XG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgwKTtcbiAgICB9KTtcblxuICAgIC8vIExldmVsIHF1aWNrLXNlbGVjdCBjaGlwc1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZDtcbiAgICBjb25zdCBjb21wbGV0ZWQgPSBuZXcgU2V0KHNhdmU/LmNvbXBsZXRlZExldmVscyA/PyBbXSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMRVZFTFMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGx2bCA9IExFVkVMU1tpXTtcbiAgICAgIGNvbnN0IGNoaXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBjaGlwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgaXNEb25lID0gY29tcGxldGVkLmhhcyhsdmwuaWQpO1xuICAgICAgY29uc3QgZHJhd0NoaXAgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgY2hpcEJnLmNsZWFyKCk7XG4gICAgICAgIGNoaXBCZy5maWxsU3R5bGUoaG92ZXIgPyAweDE2MzI0ZCA6IDB4MGMxOTI5LCAwLjkyKTtcbiAgICAgICAgY2hpcEJnLmxpbmVTdHlsZSgyLCBpc0RvbmUgPyAweDJlZjI5YiA6IGhvdmVyID8gMHgzNWU4ZmYgOiAweDJjNGI2ZSwgMSk7XG4gICAgICAgIGNoaXBCZy5maWxsUm91bmRlZFJlY3QoLTQ0LCAtMjIsIDg4LCA0NCwgOCk7XG4gICAgICAgIGNoaXBCZy5zdHJva2VSb3VuZGVkUmVjdCgtNDQsIC0yMiwgODgsIDQ0LCA4KTtcbiAgICAgIH07XG4gICAgICBkcmF3Q2hpcChmYWxzZSk7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBpc0RvbmUgPyBgTFZMICR7bHZsLmlkfSBcdTI3MTNgIDogYExWTCAke2x2bC5pZH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGlzRG9uZSA/ICcjMmVmMjliJyA6ICcjY2RlNmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY2hpcC5hZGQoW2NoaXBCZywgdHh0XSk7XG4gICAgICBjaGlwLnNldEludGVyYWN0aXZlKFxuICAgICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC00NCwgLTIyLCA4OCwgNDQpLFxuICAgICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICAgICk7XG4gICAgICBjaGlwLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgZHJhd0NoaXAodHJ1ZSk7XG4gICAgICAgIHRoaXMuaW5wdXQuc2V0RGVmYXVsdEN1cnNvcigncG9pbnRlcicpO1xuICAgICAgfSk7XG4gICAgICBjaGlwLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBkcmF3Q2hpcChmYWxzZSk7XG4gICAgICAgIHRoaXMuaW5wdXQuc2V0RGVmYXVsdEN1cnNvcignZGVmYXVsdCcpO1xuICAgICAgfSk7XG4gICAgICBjaGlwLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKGkpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsQnRucy5wdXNoKGNoaXApO1xuICAgICAgdGhpcy51aUNvbnRhaW5lci5hZGQoY2hpcCk7XG4gICAgfVxuXG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBpc1RvdWNoXG4gICAgICAgICAgPyAnRHJhZyBmcm9tIGJvdCB0byBzZXQgdmVsb2NpdHkgdmVjdG9yIFx1MjAyMiBUYXAgTEFVTkNIIHRvIGZpcmUnXG4gICAgICAgICAgOiAnRHJhZyBmcm9tIGJvdCB0byBhaW0gdmVsb2NpdHkgdmVjdG9yIFx1MjAyMiBTUEFDRSB0byBsYXVuY2ggXHUyMDIyIDEvMiBzd2l0Y2ggYnVtcGVyIG1vZGUnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWVjNGU2JyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aXRsZVRleHQsXG4gICAgICB0aGlzLnN1YnRpdGxlVGV4dCxcbiAgICAgIHRoaXMuZm9ybXVsYUJhZGdlLFxuICAgICAgdGhpcy5zdGFydEJ0bixcbiAgICAgIHRoaXMuaGludFRleHQsXG4gICAgXSk7XG5cbiAgICB0aGlzLmxheW91dCh3LCBoKTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIC8vIEtleWJvYXJkIHN0YXJ0XG4gICAgY29uc3Qgb25LZXlEb3duID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgwKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgb25LZXlEb3duKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgICB0aGlzLmlucHV0LnNldERlZmF1bHRDdXJzb3IoJ2RlZmF1bHQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFydEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSAyODA7XG4gICAgY29uc3QgaCA9IDU2O1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweDZlZjZmZiA6IDB4MjllM2ZmLCAxKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcubGluZVN0eWxlKDMsIDB4ZThmZGZmLCBob3ZlciA/IDEgOiAwLjcpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EZW1vQm90cyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbmZpZ3MgPSBbXG4gICAgICB7IGtleTogJ2JvdF9lbGFzdGljJywgeDogdyAqIDAuMiwgeTogaCAqIDAuMjgsIHZ4OiAxMzAsIHZ5OiA1NSwgcjogMzAsIG06IDIsIGNvbG9yOiAweDI5ZTNmZiwgbWFnOiBmYWxzZSB9LFxuICAgICAgeyBrZXk6ICdib3RfbWFnbmV0aWMnLCB4OiB3ICogMC44LCB5OiBoICogMC4zLCB2eDogLTExNSwgdnk6IDY1LCByOiAzMCwgbTogMywgY29sb3I6IDB4ZTY0Y2ZmLCBtYWc6IHRydWUgfSxcbiAgICAgIHsga2V5OiAnY3JhdGVfdGFyZ2V0JywgeDogdyAqIDAuMzIsIHk6IGggKiAwLjc1LCB2eDogOTAsIHZ5OiAtODAsIHI6IDI4LCBtOiAyLCBjb2xvcjogMHhmZmE2MzAsIG1hZzogZmFsc2UgfSxcbiAgICAgIHsga2V5OiAnYm90X3JlbGF5JywgeDogdyAqIDAuNzIsIHk6IGggKiAwLjc0LCB2eDogLTk1LCB2eTogLTYwLCByOiAyOCwgbTogMiwgY29sb3I6IDB4NjJmZjY2LCBtYWc6IGZhbHNlIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY29uZmlncykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShjLngsIGMueSwgYy5rZXkpLnNldERlcHRoKDEwKTtcbiAgICAgIHNwLnNldERpc3BsYXlTaXplKGMuciAqIDIuMSwgYy5yICogMi4xKTtcbiAgICAgIHRoaXMuZGVtb0JvZGllcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgeDogYy54LFxuICAgICAgICB5OiBjLnksXG4gICAgICAgIHZ4OiBjLnZ4LFxuICAgICAgICB2eTogYy52eSxcbiAgICAgICAgcmFkaXVzOiBjLnIsXG4gICAgICAgIG1hc3M6IGMubSxcbiAgICAgICAgY29sb3I6IGMuY29sb3IsXG4gICAgICAgIGlzTWFnbmV0aWM6IGMubWFnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwIHx8IHcgPCA2NDA7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNjIwIDogNjgwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMjQsIGNvbXBhY3QgPyAzMTAgOiAzODApO1xuXG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmNsZWFyKCk7XG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmZpbGxTdHlsZSgweDA3MTExZSwgMC44NCk7XG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmxpbmVTdHlsZSgyLCAweDI5ZTNmZiwgMC42NSk7XG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLmJhY2tkcm9wUGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBjeSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNik7XG5cbiAgICAvLyBTdWJ0bGUgY29ybmVyIGFjY2VudCB0aWNrc1xuICAgIHRoaXMuYmFja2Ryb3BQbGF0ZS5saW5lU3R5bGUoMywgMHhmZmE2MzAsIDAuOSk7XG4gICAgY29uc3QgbHggPSBjeCAtIHBhbmVsVyAvIDI7XG4gICAgY29uc3QgcnggPSBjeCArIHBhbmVsVyAvIDI7XG4gICAgY29uc3QgdHkgPSBjeSAtIHBhbmVsSCAvIDI7XG4gICAgY29uc3QgYnkgPSBjeSArIHBhbmVsSCAvIDI7XG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmxpbmVCZXR3ZWVuKGx4ICsgMTIsIHR5ICsgMTIsIGx4ICsgMzQsIHR5ICsgMTIpO1xuICAgIHRoaXMuYmFja2Ryb3BQbGF0ZS5saW5lQmV0d2VlbihyeCAtIDM0LCB0eSArIDEyLCByeCAtIDEyLCB0eSArIDEyKTtcbiAgICB0aGlzLmJhY2tkcm9wUGxhdGUubGluZUJldHdlZW4obHggKyAxMiwgYnkgLSAxMiwgbHggKyAzNCwgYnkgLSAxMik7XG4gICAgdGhpcy5iYWNrZHJvcFBsYXRlLmxpbmVCZXR3ZWVuKHJ4IC0gMzQsIGJ5IC0gMTIsIHJ4IC0gMTIsIGJ5IC0gMTIpO1xuXG4gICAgdGhpcy50aXRsZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICczMHB4JyA6IHcgPCA4NjAgPyAnMzhweCcgOiAnNDZweCcpO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldFBvc2l0aW9uKGN4LCBjeSAtIHBhbmVsSCAqIDAuMzEpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0UG9zaXRpb24oY3gsIGN5IC0gcGFuZWxIICogMC4xNik7XG5cbiAgICB0aGlzLmZvcm11bGFCYWRnZS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmZvcm11bGFCYWRnZS5zZXRQb3NpdGlvbihjeCwgY3kgLSBwYW5lbEggKiAwLjA0KTtcblxuICAgIHRoaXMuc3RhcnRCdG4uc2V0UG9zaXRpb24oY3gsIGN5ICsgcGFuZWxIICogMC4xNCk7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRTY2FsZShjb21wYWN0ID8gMC44OCA6IDEpO1xuXG4gICAgY29uc3Qgc3BhY2luZyA9IGNvbXBhY3QgPyA5MiA6IDEwMjtcbiAgICBjb25zdCBzdGFydFggPSBjeCAtICgodGhpcy5sZXZlbEJ0bnMubGVuZ3RoIC0gMSkgKiBzcGFjaW5nKSAvIDI7XG4gICAgY29uc3QgY2hpcFkgPSBjeSArIHBhbmVsSCAqIDAuMzQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxldmVsQnRucy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5sZXZlbEJ0bnNbaV0uc2V0UG9zaXRpb24oc3RhcnRYICsgaSAqIHNwYWNpbmcsIGNoaXBZKTtcbiAgICAgIHRoaXMubGV2ZWxCdG5zW2ldLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg4IDogMSk7XG4gICAgfVxuXG4gICAgdGhpcy5oaW50VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLmhpbnRUZXh0LnNldFBvc2l0aW9uKGN4LCBjeSArIHBhbmVsSCAqIDAuNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdhbWUobGV2ZWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSW5kZXggfSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBEZW1vKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5kZW1vQm9kaWVzKSB7XG4gICAgICBiLnggKz0gYi52eCAqIGR0O1xuICAgICAgYi55ICs9IGIudnkgKiBkdDtcbiAgICAgIGlmIChiLnggLSBiLnJhZGl1cyA8IDEyKSB7XG4gICAgICAgIGIueCA9IDEyICsgYi5yYWRpdXM7XG4gICAgICAgIGIudnggPSBNYXRoLmFicyhiLnZ4KTtcbiAgICAgIH0gZWxzZSBpZiAoYi54ICsgYi5yYWRpdXMgPiB3IC0gMTIpIHtcbiAgICAgICAgYi54ID0gdyAtIDEyIC0gYi5yYWRpdXM7XG4gICAgICAgIGIudnggPSAtTWF0aC5hYnMoYi52eCk7XG4gICAgICB9XG4gICAgICBpZiAoYi55IC0gYi5yYWRpdXMgPCAxMikge1xuICAgICAgICBiLnkgPSAxMiArIGIucmFkaXVzO1xuICAgICAgICBiLnZ5ID0gTWF0aC5hYnMoYi52eSk7XG4gICAgICB9IGVsc2UgaWYgKGIueSArIGIucmFkaXVzID4gaCAtIDEyKSB7XG4gICAgICAgIGIueSA9IGggLSAxMiAtIGIucmFkaXVzO1xuICAgICAgICBiLnZ5ID0gLU1hdGguYWJzKGIudnkpO1xuICAgICAgfVxuICAgICAgYi5zcHJpdGUuc2V0UG9zaXRpb24oYi54LCBiLnkpO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihiLnZ5LCBiLnZ4KTtcbiAgICAgIGIuc3ByaXRlLnNldFJvdGF0aW9uKGIuaXNNYWduZXRpYyA/IGFuZyArIE1hdGguUEkgLyAyIDogYW5nKTtcbiAgICB9XG5cbiAgICAvLyBFbGFzdGljIGNvbGxpc2lvbnMgYmV0d2VlbiBkZW1vIGJvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZGVtb0JvZGllcy5sZW5ndGg7IGkrKykge1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5kZW1vQm9kaWVzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLmRlbW9Cb2RpZXNbaV07XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmRlbW9Cb2RpZXNbal07XG4gICAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAwLjAxO1xuICAgICAgICBjb25zdCBtaW5EID0gYS5yYWRpdXMgKyBiLnJhZGl1cztcbiAgICAgICAgaWYgKGRpc3QgPCBtaW5EKSB7XG4gICAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG4gICAgICAgICAgY29uc3QgcGVuID0gKG1pbkQgLSBkaXN0KSAqIDAuNTtcbiAgICAgICAgICBhLnggLT0gbnggKiBwZW47XG4gICAgICAgICAgYS55IC09IG55ICogcGVuO1xuICAgICAgICAgIGIueCArPSBueCAqIHBlbjtcbiAgICAgICAgICBiLnkgKz0gbnkgKiBwZW47XG4gICAgICAgICAgY29uc3QgcnZ4ID0gYi52eCAtIGEudng7XG4gICAgICAgICAgY29uc3QgcnZ5ID0gYi52eSAtIGEudnk7XG4gICAgICAgICAgY29uc3Qgdm4gPSBydnggKiBueCArIHJ2eSAqIG55O1xuICAgICAgICAgIGlmICh2biA8IDApIHtcbiAgICAgICAgICAgIGNvbnN0IGpJbXAgPSAoLTIgKiB2bikgLyAoMSAvIGEubWFzcyArIDEgLyBiLm1hc3MpO1xuICAgICAgICAgICAgYS52eCAtPSAoakltcCAqIG54KSAvIGEubWFzcztcbiAgICAgICAgICAgIGEudnkgLT0gKGpJbXAgKiBueSkgLyBhLm1hc3M7XG4gICAgICAgICAgICBiLnZ4ICs9IChqSW1wICogbngpIC8gYi5tYXNzO1xuICAgICAgICAgICAgYi52eSArPSAoakltcCAqIG55KSAvIGIubWFzcztcbiAgICAgICAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgICAgICAgICAgeDogYS54ICsgbnggKiBhLnJhZGl1cyxcbiAgICAgICAgICAgICAgeTogYS55ICsgbnkgKiBhLnJhZGl1cyxcbiAgICAgICAgICAgICAgcmFkaXVzOiAxMCxcbiAgICAgICAgICAgICAgbWF4UmFkaXVzOiAxMTAsXG4gICAgICAgICAgICAgIGNvbG9yOiBhLmlzTWFnbmV0aWMgfHwgYi5pc01hZ25ldGljID8gMHhlNjRjZmYgOiAweDI5ZTNmZixcbiAgICAgICAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgdmVsb2NpdHkgdmVjdG9ycyBhbmQgc2hvY2t3YXZlc1xuICAgIHRoaXMuZnhHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmRlbW9Cb2RpZXMpIHtcbiAgICAgIGNvbnN0IGV4ID0gYi54ICsgYi52eCAqIDAuNDI7XG4gICAgICBjb25zdCBleSA9IGIueSArIGIudnkgKiAwLjQyO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIGIuY29sb3IsIDAuNzUpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVCZXR3ZWVuKGIueCwgYi55LCBleCwgZXkpO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5hdGFuMihiLnZ5LCBiLnZ4KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lQmV0d2VlbihcbiAgICAgICAgZXgsXG4gICAgICAgIGV5LFxuICAgICAgICBleCAtIE1hdGguY29zKGFuZyAtIDAuNDUpICogOSxcbiAgICAgICAgZXkgLSBNYXRoLnNpbihhbmcgLSAwLjQ1KSAqIDlcbiAgICAgICk7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZUJldHdlZW4oXG4gICAgICAgIGV4LFxuICAgICAgICBleSxcbiAgICAgICAgZXggLSBNYXRoLmNvcyhhbmcgKyAwLjQ1KSAqIDksXG4gICAgICAgIGV5IC0gTWF0aC5zaW4oYW5nICsgMC40NSkgKiA5XG4gICAgICApO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IDE5MCAqIGR0O1xuICAgICAgc3cuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gc3cucmFkaXVzIC8gc3cubWF4UmFkaXVzKTtcbiAgICAgIGlmIChzdy5hbHBoYSA8PSAwLjAyKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDMsIHN3LmNvbG9yLCBzdy5hbHBoYSk7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUoc3cueCwgc3cueSwgc3cucmFkaXVzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwRGVtbyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBsZXZlbDogMSxcbiAgICAgICAgdG90YWxMZXZlbHM6IExFVkVMUy5sZW5ndGgsXG4gICAgICAgIHBoYXNlOiAnYWltaW5nJyxcbiAgICAgICAgbW9kZTogJ2VsYXN0aWMnLFxuICAgICAgICB0cmVhZHM6IGZhbHNlLFxuICAgICAgICBzaG90c0xlZnQ6IDMsXG4gICAgICAgIGNyYXRlc0NvbGxlY3RlZDogMCxcbiAgICAgICAgdG90YWxDcmF0ZXM6IDEsXG4gICAgICAgIHRvdGFsTW9tZW50dW06IDAsXG4gICAgICAgIHRvdGFsS0U6IDAsXG4gICAgICAgIHBsYXllcjogbnVsbCxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHRoaXMuc3RlcERlbW8oMSAvIDYwKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4gdGhpcy5zY2VuZS5wYXVzZSgpLFxuICAgICAgcmVzdW1lOiAoKSA9PiB0aGlzLnNjZW5lLnJlc3VtZSgpLFxuICAgICAgbG9hZExldmVsOiAoaWR4OiBudW1iZXIpID0+IHRoaXMuc3RhcnRHYW1lKE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpZHgpKSksXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsY0FBYSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUt2QixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPLFFBQVFDO0FBR25CLGlCQUFLLFdBQVc7QUFHaEIsaUJBQUssa0JBQWtCLENBQUM7QUFDeEIsaUJBQUssZ0JBQWdCO0FBR3JCLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxhQUFjLE9BQU8sV0FBVyxlQUFlLE9BQU8sWUFBYSxPQUFPLFlBQVk7QUFHM0YsaUJBQUssYUFBYTtBQUNsQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FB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LFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBRW5DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQ3pELENBQUM7QUFBQSxJQUNIO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix5Q0FBK0IsSUFBSTtBQUNuQyxnQkFBTSxTQUFTLEtBQUs7QUFDcEIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsZ0JBQUUsZUFBZTtBQUFBLFlBQ25CLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksU0FBUztBQUFBLElBQzFDO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJhdWRpbyIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
