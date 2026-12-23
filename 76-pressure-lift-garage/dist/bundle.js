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

  // ../tmp/pf-build-phaser-shim-VHitp8/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VHitp8/phaser-global-shim.cjs"(exports, module) {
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
    initialized = false;
    unlocked = false;
    muted = false;
    lastPlayed = {};
    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/garage_theme.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const sfxConfig = {
        lever_clank: { vol: 0.55 },
        hydraulic_hiss: { vol: 0.42 },
        metal_creak: { vol: 0.48 },
        vent_steam: { vol: 0.62 },
        alarm_beep: { vol: 0.38 },
        cylinder_swap: { vol: 0.6 },
        level_clear: { vol: 0.65 },
        damage_crunch: { vol: 0.68 },
        ui_click: { vol: 0.45 }
      };
      Object.keys(sfxConfig).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [`assets/audio/${key}.wav`],
          volume: sfxConfig[key].vol,
          preload: true
        });
      });
    }
    unlockAndStartMusic() {
      this.init();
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
    play(key, options) {
      if (!this.unlocked || this.muted) return;
      const sound = this.sfx[key];
      if (!sound) return;
      const now = performance.now();
      const cooldown = options?.cooldownMs ?? 60;
      const prev = this.lastPlayed[key] ?? 0;
      if (now - prev < cooldown) return;
      this.lastPlayed[key] = now;
      const id = sound.play();
      if (options?.rate) {
        sound.rate(options.rate, id);
      }
      if (options?.volume !== void 0) {
        sound.volume(options.volume, id);
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      return this.muted;
    }
  };
  var audio = new AudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    assetsReady = false;
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.65);
      const bg = this.add.rectangle(width / 2, height / 2, barW, 18, 2499102).setStrokeStyle(2, 13208108);
      const fill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 14, 16096779).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 30, "PRESSURIZING HYDRAULICS...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f5c26b"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        fill.width = Math.max(4, (barW - 4) * val);
      });
      this.load.on("complete", () => {
        bg.destroy();
        fill.destroy();
        label.destroy();
      });
      this.load.image("garage_cutaway", "assets/backgrounds/garage_cutaway.png");
      this.load.image("mechanic", "assets/sprites/mechanic.png");
      this.load.image("monster_truck", "assets/sprites/monster_truck.png");
      this.load.image("armored_loader", "assets/sprites/armored_loader.png");
      this.load.image("bridge_span", "assets/sprites/bridge_span.png");
      this.load.image("bridge_arch", "assets/sprites/bridge_arch.png");
    }
    create() {
      this.fontsReady = false;
      this.assetsReady = true;
      audio.init();
      const finishBoot = () => {
        if (!this.scene.isActive("BootScene")) return;
        this.fontsReady = true;
        if (this.assetsReady && this.fontsReady) {
          this.scene.start("TitleScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]).then(finishBoot);
      } else {
        finishBoot();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    vignette;
    pipeGfx;
    mechanic;
    truck;
    uiContainer;
    startBtnBg;
    startBtnHit;
    startBtnLabel;
    animTime = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.animTime = 0;
    }
    create() {
      this.starting = false;
      this.animTime = 0;
      if (window.game) {
        window.game.state.screen = "title";
      }
      this.bg = this.add.image(0, 0, "garage_cutaway").setOrigin(0.5);
      this.pipeGfx = this.add.graphics();
      this.mechanic = this.add.image(0, 0, "mechanic").setOrigin(0.5, 1);
      this.truck = this.add.image(0, 0, "monster_truck").setOrigin(0.5, 1);
      this.vignette = this.add.graphics();
      this.uiContainer = this.add.container(0, 0);
      this.buildTitleUI();
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
    }
    buildTitleUI() {
      const plate = this.add.graphics();
      plate.fillStyle(1315344, 0.86);
      plate.fillRoundedRect(-310, -148, 620, 296, 10);
      plate.lineStyle(3, 13931572, 0.95);
      plate.strokeRoundedRect(-310, -148, 620, 296, 10);
      plate.lineStyle(1, 6047272, 0.8);
      plate.strokeRoundedRect(-302, -140, 604, 280, 6);
      const rivets = [
        [-292, -130],
        [292, -130],
        [-292, 130],
        [292, 130]
      ];
      for (const [rx, ry] of rivets) {
        plate.fillStyle(14261048, 1);
        plate.fillCircle(rx, ry, 5);
        plate.fillStyle(5913360, 1);
        plate.fillCircle(rx + 1, ry + 1, 2);
      }
      const badge = this.add.text(0, -112, "HYDRAULIC HEAVY LIFTER \u2022 PASCAL\u2019S PRINCIPLE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f59e0b"
      }).setOrigin(0.5);
      const title = this.add.text(0, -64, "PRESSURE LIFT GARAGE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "46px",
        fontStyle: "bold",
        color: "#fff4dc",
        stroke: "#1a1208",
        strokeThickness: 6
      }).setOrigin(0.5);
      const formulaPlate = this.add.graphics();
      formulaPlate.fillStyle(2038034, 0.95);
      formulaPlate.fillRoundedRect(-235, -24, 470, 42, 6);
      formulaPlate.lineStyle(2, 16096779, 0.75);
      formulaPlate.strokeRoundedRect(-235, -24, 470, 42, 6);
      const formulaText = this.add.text(0, -3, "P = F\u2081 / A\u2081 = F\u2082 / A\u2082   \u2022   F\u2082 = F\u2081 \xD7 (A\u2082 / A\u2081)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5);
      const desc = this.add.text(
        0,
        38,
        "Match input force & cylinder area ratios to lift monster trucks\nand delicate steel bridge spans without overheating!",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          color: "#e5ddd0",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      this.startBtnBg = this.add.graphics();
      this.drawStartButton(false);
      this.startBtnLabel = this.add.text(0, 102, "START SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#1b1307"
      }).setOrigin(0.5);
      this.startBtnHit = this.add.zone(0, 102, 240, 56).setInteractive({ useHandCursor: true }).on("pointerover", () => this.drawStartButton(true)).on("pointerout", () => this.drawStartButton(false)).on("pointerdown", () => this.startGame());
      this.uiContainer.add([
        plate,
        badge,
        title,
        formulaPlate,
        formulaText,
        desc,
        this.startBtnBg,
        this.startBtnLabel,
        this.startBtnHit
      ]);
    }
    drawStartButton(hover) {
      this.startBtnBg.clear();
      const fill = hover ? 16498468 : 14718498;
      const border = hover ? 16774084 : 16639626;
      this.startBtnBg.fillStyle(4860936, 1);
      this.startBtnBg.fillRoundedRect(-120, 78, 240, 54, 8);
      this.startBtnBg.fillStyle(fill, 1);
      this.startBtnBg.fillRoundedRect(-120, 74, 240, 54, 8);
      this.startBtnBg.lineStyle(2, border, 1);
      this.startBtnBg.strokeRoundedRect(-120, 74, 240, 54, 8);
    }
    startGame() {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndStartMusic();
      audio.play("lever_clank");
      this.scene.start("GarageScene", { levelIndex: 0, resetRun: true });
    }
    onResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const scaleBg = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(scaleBg);
      const floorY = h * 0.8;
      const spriteScale = Math.min(w / 1280, h / 720);
      this.mechanic.setPosition(w * 0.16, floorY).setScale(0.62 * spriteScale);
      this.truck.setPosition(w * 0.78, floorY).setScale(0.66 * spriteScale);
      this.vignette.clear();
      this.vignette.fillStyle(789e3, 0.42);
      this.vignette.fillRect(0, 0, w, h);
      const uiScale = Math.min(1, (w - 40) / 640, (h - 40) / 340);
      this.uiContainer.setPosition(w * 0.5, h * 0.46).setScale(uiScale);
    }
    update(_time, delta) {
      this.animTime += delta / 1e3;
      const w = this.scale.width;
      const h = this.scale.height;
      const floorY = h * 0.8;
      const liftBob = Math.sin(this.animTime * 1.8) * 8;
      this.truck.y = floorY - 18 + liftBob;
      this.pipeGfx.clear();
      const pipeY = h * 0.89;
      const leftX = w * 0.24;
      const rightX = w * 0.78;
      this.pipeGfx.lineStyle(22, 2762274, 1);
      this.pipeGfx.beginPath();
      this.pipeGfx.moveTo(leftX, floorY - 25);
      this.pipeGfx.lineTo(leftX, pipeY);
      this.pipeGfx.lineTo(rightX, pipeY);
      this.pipeGfx.lineTo(rightX, floorY - 25 + liftBob);
      this.pipeGfx.strokePath();
      const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 3.5);
      this.pipeGfx.lineStyle(12, 16096779, pulse);
      this.pipeGfx.beginPath();
      this.pipeGfx.moveTo(leftX, floorY - 25);
      this.pipeGfx.lineTo(leftX, pipeY);
      this.pipeGfx.lineTo(rightX, pipeY);
      this.pipeGfx.lineTo(rightX, floorY - 25 + liftBob);
      this.pipeGfx.strokePath();
      this.pipeGfx.fillStyle(16707722, 0.9);
      for (let i = 0; i < 6; i++) {
        const frac = (this.animTime * 0.22 + i / 6) % 1;
        const bx = leftX + (rightX - leftX) * frac;
        this.pipeGfx.fillCircle(bx, pipeY, 3.5);
      }
    }
  };

  // src/scenes/GarageScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var INPUT_AREA_A1_CM2 = 10;
  var CYLINDERS = [
    {
      id: "cyl_20",
      name: "20 cm\xB2 (2\xD7)",
      areaCm2: 20,
      cost: 0,
      widthScale: 0.62,
      desc: "Fast stroke (1:2), low force multiplier."
    },
    {
      id: "cyl_40",
      name: "40 cm\xB2 (4\xD7)",
      areaCm2: 40,
      cost: 0,
      widthScale: 0.8,
      desc: "Balanced garage cylinder (1:4 stroke)."
    },
    {
      id: "cyl_60",
      name: "60 cm\xB2 (6\xD7)",
      areaCm2: 60,
      cost: 120,
      widthScale: 0.96,
      desc: "Heavy-duty 6\xD7 lift cylinder."
    },
    {
      id: "cyl_80",
      name: "80 cm\xB2 (8\xD7)",
      areaCm2: 80,
      cost: 220,
      widthScale: 1.12,
      desc: "Industrial 8\xD7 bridge cylinder."
    },
    {
      id: "cyl_100",
      name: "100 cm\xB2 (10\xD7)",
      areaCm2: 100,
      cost: 340,
      widthScale: 1.28,
      desc: "High-capacity 10\xD7 mega cylinder."
    },
    {
      id: "cyl_120",
      name: "120 cm\xB2 (12\xD7)",
      areaCm2: 120,
      cost: 480,
      widthScale: 1.44,
      desc: "Max-torque 12\xD7 viaduct cylinder."
    }
  ];
  var COOLING_COSTS = [150, 300];
  var LEVELS = [
    {
      id: 1,
      title: "CRUSHER MONSTER TRUCK",
      subtitle: "BAY 01 \u2022 CHASSIS CLEARANCE",
      spriteKey: "monster_truck",
      loadWeightKN: 40,
      safeMaxForceKN: 75,
      targetHeightM: 1.1,
      toleranceM: 0.14,
      maxHeightM: 1.85,
      isDelicate: false,
      pressureNoise: 0.04,
      heatRateMult: 0.75,
      rewardCredits: 160,
      hint: "Set F1 \xD7 (A2/A1) \u2265 40 kN. Try A2 = 40 cm\xB2 (4\xD7) with F1 = 12 kN!"
    },
    {
      id: 2,
      title: "QUARRY HEAVY LOADER",
      subtitle: "BAY 02 \u2022 AXLE SUSPENSION LIFT",
      spriteKey: "armored_loader",
      loadWeightKN: 72,
      safeMaxForceKN: 115,
      targetHeightM: 1.25,
      toleranceM: 0.13,
      maxHeightM: 1.85,
      isDelicate: false,
      pressureNoise: 0.07,
      heatRateMult: 0.95,
      rewardCredits: 220,
      hint: "High pressure heats the oil! Swap in a 60 cm\xB2 cylinder to cut P."
    },
    {
      id: 3,
      title: "EAST SPAN TRUSS BRIDGE",
      subtitle: "BAY 03 \u2022 DELICATE GIRDER ALIGNMENT",
      spriteKey: "bridge_span",
      loadWeightKN: 108,
      safeMaxForceKN: 132,
      targetHeightM: 1.15,
      toleranceM: 0.11,
      maxHeightM: 1.85,
      isDelicate: true,
      pressureNoise: 0.09,
      heatRateMult: 1.05,
      rewardCredits: 290,
      hint: "DELICATE SPAN: Match F2 cleanly between 108\u2013132 kN so girders don\u2019t buckle!"
    },
    {
      id: 4,
      title: "SUSPENSION DECK GIRDER",
      subtitle: "BAY 04 \u2022 FRAGILE CABLE ANCHORS",
      spriteKey: "bridge_arch",
      loadWeightKN: 152,
      safeMaxForceKN: 176,
      targetHeightM: 1.3,
      toleranceM: 0.1,
      maxHeightM: 1.85,
      isDelicate: true,
      pressureNoise: 0.12,
      heatRateMult: 1.15,
      rewardCredits: 380,
      hint: "Use 80\u2013100 cm\xB2 cylinder! Vent steam before temperature hits 100%."
    },
    {
      id: 5,
      title: "GRAND VIADUCT ARCH",
      subtitle: "BAY 05 \u2022 MASTER PRECISION LIFT",
      spriteKey: "bridge_arch",
      loadWeightKN: 210,
      safeMaxForceKN: 236,
      targetHeightM: 1.4,
      toleranceM: 0.09,
      maxHeightM: 1.85,
      isDelicate: true,
      pressureNoise: 0.15,
      heatRateMult: 1.25,
      rewardCredits: 500,
      hint: "Upgrade to 100\u2013120 cm\xB2! Keep F2 inside 210\u2013236 kN and pace strokes."
    }
  ];
  function getCylinderById(id) {
    return CYLINDERS.find((c) => c.id === id) ?? CYLINDERS[1];
  }

  // src/physics.ts
  var LOCK_HOLD_SECONDS = 1.35;
  var STROKE_PER_FULL_PULL_M = 1.6;
  function createInitialHydraulicState(areaA2, initialF1) {
    const pressureMPa = initialF1 / INPUT_AREA_A1_CM2;
    const forceF2 = initialF1 * (areaA2 / INPUT_AREA_A1_CM2);
    return {
      areaA1: INPUT_AREA_A1_CM2,
      areaA2,
      forceF1: initialF1,
      pressureMPa,
      displayedPressureMPa: pressureMPa,
      forceF2,
      inputStrokeM: 0,
      leverAngle: 0,
      outputHeightM: 0,
      outputVelocity: 0,
      fluidFlow: 0,
      heat: 0,
      integrity: 100,
      lockTimer: 0,
      isOverheated: false,
      overheatTimer: 0,
      isPumping: false,
      isReleasing: false,
      isVenting: false,
      statusMessage: "MATCH F2 TO LOAD WEIGHT, THEN PULL LEVER",
      statusTone: "info"
    };
  }
  function recalcPascal(state) {
    state.pressureMPa = state.forceF1 / state.areaA1;
    state.forceF2 = state.forceF1 * (state.areaA2 / state.areaA1);
  }
  function stepHydraulicPhysics(state, level, dt, elapsedSec, coolingLevel, manualLeverDelta = 0) {
    const events = {
      pumpedFluid: false,
      insufficientForce: false,
      slamDamage: 0,
      overheatTriggered: false,
      heatWarning: false,
      vented: false,
      released: false,
      lockedIn: false,
      failedIntegrity: false
    };
    recalcPascal(state);
    const noiseAmp = level.pressureNoise * (0.4 + 0.6 * (state.heat / 100));
    const wave = Math.sin(elapsedSec * 7.3) * 0.6 + Math.sin(elapsedSec * 16.9) * 0.4;
    const activePressure = state.isPumping || manualLeverDelta > 1e-3 ? state.pressureMPa * 1.06 : state.pressureMPa * 0.96;
    state.displayedPressureMPa = Math.max(0, activePressure + wave * noiseAmp);
    const coolingMult = 1 - coolingLevel * 0.22;
    if (state.isOverheated) {
      state.overheatTimer -= dt;
      state.heat = Math.max(25, state.heat - 32 * dt);
      state.fluidFlow = -0.7;
      state.leverAngle = Math.max(0, state.leverAngle - 2.4 * dt);
      state.inputStrokeM = state.leverAngle * STROKE_PER_FULL_PULL_M;
      state.outputVelocity = 0;
      state.lockTimer = 0;
      state.statusMessage = "OVERHEAT! SYSTEM VENTING PRESSURE...";
      state.statusTone = "danger";
      if (state.overheatTimer <= 0) {
        state.isOverheated = false;
        state.heat = Math.min(state.heat, 38);
        state.statusMessage = "PRESSURE STABILIZED \u2014 RESUME LIFT";
        state.statusTone = "warn";
      }
      return events;
    }
    if (state.isVenting) {
      if (state.heat > 2) {
        state.heat = Math.max(0, state.heat - 46 * dt);
        if (state.outputHeightM > 0) {
          state.outputHeightM = Math.max(0, state.outputHeightM - 0.05 * dt);
        }
        state.fluidFlow = -0.35;
        events.vented = true;
        state.statusMessage = "VENTING EXCESS HEAT & PRESSURE...";
        state.statusTone = "info";
      }
    }
    if (state.isReleasing && state.outputHeightM > 0) {
      const lowerSpeed = 0.42;
      state.outputHeightM = Math.max(0, state.outputHeightM - lowerSpeed * dt);
      state.outputVelocity = -lowerSpeed;
      state.fluidFlow = -0.65;
      state.heat = Math.max(0, state.heat - 14 * dt);
      state.lockTimer = 0;
      events.released = true;
      state.statusMessage = "BLEEDING RETURN VALVE \u2014 LOWERING LOAD";
      state.statusTone = "info";
      return events;
    }
    let strokeDeltaM = 0;
    if (manualLeverDelta > 0) {
      const nextAngle = Math.min(1, state.leverAngle + manualLeverDelta);
      strokeDeltaM = (nextAngle - state.leverAngle) * STROKE_PER_FULL_PULL_M;
      state.leverAngle = nextAngle;
    } else if (state.isPumping) {
      const pullSpeed = 1.15;
      const nextAngle = state.leverAngle + pullSpeed * dt;
      if (nextAngle >= 1) {
        strokeDeltaM = (1 - state.leverAngle) * STROKE_PER_FULL_PULL_M;
        state.leverAngle = 0.04;
      } else {
        strokeDeltaM = (nextAngle - state.leverAngle) * STROKE_PER_FULL_PULL_M;
        state.leverAngle = nextAngle;
      }
    } else {
      state.leverAngle = Math.max(0, state.leverAngle - 2.8 * dt);
    }
    state.inputStrokeM = state.leverAngle * STROKE_PER_FULL_PULL_M;
    if (strokeDeltaM > 1e-4) {
      const canLift = state.forceF2 >= level.loadWeightKN;
      const pressureStress = Math.max(0, state.pressureMPa - 1.5);
      const heatGain = (12 + pressureStress * 16) * level.heatRateMult * coolingMult * dt;
      state.heat = Math.min(100, state.heat + heatGain);
      if (!canLift) {
        events.insufficientForce = true;
        state.fluidFlow = 0.12;
        state.outputVelocity = 0;
        state.heat = Math.min(100, state.heat + 10 * level.heatRateMult * coolingMult * dt);
        state.statusMessage = `F2 (${state.forceF2.toFixed(0)} kN) < LOAD (${level.loadWeightKN} kN) \u2014 RAISE F1 OR SWAP WIDER A2!`;
        state.statusTone = "warn";
      } else {
        const areaRatio = state.areaA1 / state.areaA2;
        const excessKN = state.forceF2 - level.loadWeightKN;
        const excessFactor = Math.min(1.65, 1 + excessKN / Math.max(20, level.loadWeightKN) * 0.65);
        const dd2 = strokeDeltaM * areaRatio * excessFactor;
        const prevH = state.outputHeightM;
        state.outputHeightM = Math.min(level.maxHeightM, state.outputHeightM + dd2);
        state.outputVelocity = (state.outputHeightM - prevH) / Math.max(dt, 1e-3);
        state.fluidFlow = Math.min(1, 0.35 + excessFactor * 0.45);
        events.pumpedFluid = true;
        if (state.forceF2 > level.safeMaxForceKN) {
          const overRatio = (state.forceF2 - level.safeMaxForceKN) / 25;
          const dmg = (level.isDelicate ? 26 : 10) * Math.min(2.5, 0.5 + overRatio) * dt;
          state.integrity = Math.max(0, state.integrity - dmg);
          events.slamDamage = dmg;
          state.statusMessage = `EXCESS FORCE! F2 (${state.forceF2.toFixed(0)} kN) > SAFE LIMIT (${level.safeMaxForceKN} kN)!`;
          state.statusTone = "danger";
        } else if (state.outputHeightM >= level.maxHeightM - 0.01) {
          state.statusMessage = "MAX LIFT REACHED \u2014 USE RELEASE VALVE TO LOWER";
          state.statusTone = "warn";
        } else {
          state.statusMessage = `LIFTING SMOOTHLY \u2022 d2 = d1 \xD7 (${state.areaA1}/${state.areaA2})`;
          state.statusTone = "good";
        }
      }
    } else {
      state.outputVelocity *= Math.max(0, 1 - 12 * dt);
      state.fluidFlow *= Math.max(0, 1 - 7 * dt);
      const passiveCool = (9.5 + coolingLevel * 4.5) * dt;
      state.heat = Math.max(0, state.heat - passiveCool);
    }
    if (state.heat >= 100) {
      state.isOverheated = true;
      state.overheatTimer = 2;
      state.outputHeightM = Math.max(0, state.outputHeightM - 0.32);
      if (level.isDelicate) {
        state.integrity = Math.max(0, state.integrity - 18);
        events.slamDamage += 18;
      }
      state.lockTimer = 0;
      events.overheatTriggered = true;
    } else if (state.heat >= 75) {
      events.heatWarning = true;
      if (state.statusTone !== "danger") {
        state.statusMessage = "HIGH TEMP! TAP VENT VALVE [V] TO BLEED HEAT!";
        state.statusTone = "danger";
      }
    }
    if (state.integrity <= 0) {
      state.integrity = 0;
      events.failedIntegrity = true;
      state.statusMessage = "STRUCTURAL FAILURE! GIRDER DAMAGED.";
      state.statusTone = "danger";
      return events;
    }
    const distToTarget = Math.abs(state.outputHeightM - level.targetHeightM);
    const inZone = distToTarget <= level.toleranceM;
    if (inZone && !state.isPumping && !state.isReleasing && Math.abs(state.outputVelocity) < 0.15) {
      state.lockTimer = Math.min(LOCK_HOLD_SECONDS, state.lockTimer + dt);
      state.statusMessage = `CLEARANCE ALIGNED \u2014 LOCKING SAFETY CHOCKS (${Math.round(state.lockTimer / LOCK_HOLD_SECONDS * 100)}%)`;
      state.statusTone = "good";
      if (state.lockTimer >= LOCK_HOLD_SECONDS) {
        events.lockedIn = true;
      }
    } else if (inZone) {
      state.lockTimer = Math.max(0, state.lockTimer - dt * 0.35);
      if (state.statusTone !== "danger") {
        state.statusMessage = "IN TARGET ZONE \u2014 RELEASE LEVER TO LOCK CHOCKS!";
        state.statusTone = "good";
      }
    } else {
      state.lockTimer = Math.max(0, state.lockTimer - dt * 1.4);
      if (state.outputHeightM > level.targetHeightM + level.toleranceM && !state.isPumping && state.statusTone !== "danger") {
        state.statusMessage = "OVERSHOT TARGET \u2014 HOLD LOWER VALVE [R] TO ALIGN";
        state.statusTone = "warn";
      } else if (!state.isPumping && !state.isVenting && state.statusTone !== "danger") {
        if (state.forceF2 < level.loadWeightKN) {
          state.statusMessage = `NEED F2 \u2265 ${level.loadWeightKN} kN (CURRENT: ${state.forceF2.toFixed(0)} kN)`;
          state.statusTone = "warn";
        } else if (state.forceF2 > level.safeMaxForceKN) {
          state.statusMessage = `CAUTION: F2 (${state.forceF2.toFixed(0)} kN) EXCEEDS SAFE LIMIT (${level.safeMaxForceKN} kN)`;
          state.statusTone = "danger";
        } else {
          state.statusMessage = `READY: P = ${state.pressureMPa.toFixed(2)} MPa \u2192 F2 = ${state.forceF2.toFixed(0)} kN. PULL LEVER!`;
          state.statusTone = "info";
        }
      }
    }
    return events;
  }

  // src/platform.ts
  var SAVE_KEY = "pressure_lift_garage_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    credits: 60,
    ownedCylinders: ["cyl_20", "cyl_40"],
    coolingLevel: 0,
    bestScore: 0,
    highestLevel: 1
  };
  async function loadSaveData() {
    try {
      if (window.pillowfort?.storage) {
        const data = await Promise.race([
          window.pillowfort.storage.get(SAVE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 1200))
        ]);
        if (data && typeof data === "object") {
          return normalizeSave(data);
        }
      } else {
        let raw = null;
        try {
          raw = window.localStorage.getItem(SAVE_KEY);
        } catch {
          raw = memoryFallback.get(SAVE_KEY) ?? null;
        }
        if (raw) {
          return normalizeSave(JSON.parse(raw));
        }
      }
    } catch {
    }
    return { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
  }
  async function persistSaveData(save) {
    const payload = normalizeSave(save);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(SAVE_KEY, payload);
      } else {
        const serialized = JSON.stringify(payload);
        memoryFallback.set(SAVE_KEY, serialized);
        try {
          window.localStorage.setItem(SAVE_KEY, serialized);
        } catch {
        }
      }
    } catch {
    }
  }
  function normalizeSave(raw) {
    const owned = Array.isArray(raw.ownedCylinders) ? raw.ownedCylinders.filter((s) => typeof s === "string") : [];
    if (!owned.includes("cyl_20")) owned.push("cyl_20");
    if (!owned.includes("cyl_40")) owned.push("cyl_40");
    return {
      credits: typeof raw.credits === "number" && Number.isFinite(raw.credits) ? Math.max(0, Math.round(raw.credits)) : DEFAULT_SAVE.credits,
      ownedCylinders: owned,
      coolingLevel: typeof raw.coolingLevel === "number" ? Math.max(0, Math.min(2, Math.round(raw.coolingLevel))) : 0,
      bestScore: typeof raw.bestScore === "number" ? Math.max(0, Math.round(raw.bestScore)) : 0,
      highestLevel: typeof raw.highestLevel === "number" ? Math.max(1, Math.min(5, Math.round(raw.highestLevel))) : 1
    };
  }

  // src/scenes/GarageScene.ts
  var GarageScene = class extends import_phaser3.default.Scene {
    // Run & progression state
    levelIndex = 0;
    saveData = { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
    selectedCylinderId = "cyl_40";
    score = 0;
    lives = 3;
    screenState = "playing";
    elapsedSec = 0;
    flowPhase = 0;
    // Hydraulic state
    hydro;
    // Visual layers
    bg;
    worldGfx;
    particleGfx;
    mechanic;
    loadSprite;
    leverZone;
    // HUD elements
    hudGfx;
    levelTitleText;
    creditsText;
    scoreText;
    integrityText;
    formulaText;
    statusText;
    hintText;
    gaugePressLabel;
    gaugeTempLabel;
    rulerLabel;
    a1WorldLabel;
    a2WorldLabel;
    // Interactive control console elements
    consoleContainer;
    modalContainer;
    f1ReadoutText;
    muteBtnText;
    cylButtons = [];
    pumpBtnBg;
    ventBtnBg;
    lowerBtnBg;
    // Input flags
    isDraggingLever = false;
    lastPointerY = 0;
    pendingManualLeverDelta = 0;
    keyPump = false;
    keyVent = false;
    keyLower = false;
    btnPump = false;
    btnVent = false;
    btnLower = false;
    padPrevButtons = [];
    // Particles & camera shake
    particles = [];
    shakeTimer = 0;
    shakeIntensity = 0;
    // Cached layout geometry
    layoutGeo = {
      w: 1280,
      h: 720,
      topBarH: 48,
      formulaBarY: 54,
      formulaBarH: 38,
      consoleH: 108,
      floorY: 470,
      pitY: 560,
      leftCylX: 290,
      rightCylX: 890,
      gaugeCenterX: 585,
      gaugeY: 430,
      leverPivotX: 215,
      leverPivotY: 448,
      leverLen: 88,
      maxLiftPx: 200,
      spriteScale: 1,
      compact: false
    };
    constructor() {
      super({ key: "GarageScene" });
    }
    init(data) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
      if (data?.resetRun) {
        this.score = 0;
        this.lives = 3;
        this.saveData = { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
        this.selectedCylinderId = "cyl_40";
      }
      this.screenState = "playing";
      this.elapsedSec = 0;
      this.flowPhase = 0;
      this.particles = [];
      this.isDraggingLever = false;
      this.pendingManualLeverDelta = 0;
      this.keyPump = false;
      this.keyVent = false;
      this.keyLower = false;
      this.btnPump = false;
      this.btnVent = false;
      this.btnLower = false;
      this.shakeTimer = 0;
      this.f1ReadoutText = void 0;
      this.muteBtnText = void 0;
      this.cylButtons = [];
    }
    create() {
      void loadSaveData().then((loaded) => {
        if (!this.scene.isActive("GarageScene")) return;
        for (const cid of loaded.ownedCylinders) {
          if (!this.saveData.ownedCylinders.includes(cid)) {
            this.saveData.ownedCylinders.push(cid);
          }
        }
        this.saveData.credits = Math.max(this.saveData.credits, loaded.credits);
        this.saveData.coolingLevel = Math.max(this.saveData.coolingLevel, loaded.coolingLevel);
        this.saveData.bestScore = Math.max(this.saveData.bestScore, loaded.bestScore);
        this.refreshCylinderButtons();
        this.updateHudTexts();
      });
      this.bg = this.add.image(0, 0, "garage_cutaway").setOrigin(0.5);
      this.worldGfx = this.add.graphics();
      this.mechanic = this.add.image(0, 0, "mechanic").setOrigin(0.5, 1);
      this.loadSprite = this.add.image(0, 0, this.currentLevel().spriteKey).setOrigin(0.5, 1);
      this.particleGfx = this.add.graphics();
      this.a1WorldLabel = this.add.text(0, 0, "A\u2081 = 10 cm\xB2", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde68a",
        backgroundColor: "#1a1510cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.a2WorldLabel = this.add.text(0, 0, "A\u2082 = 40 cm\xB2 (4\xD7)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fde68a",
        backgroundColor: "#1a1510cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.gaugePressLabel = this.add.text(0, 0, "1.20 MPa", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fbbf24",
        backgroundColor: "#14110ee0",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5);
      this.gaugeTempLabel = this.add.text(0, 0, "0% TEMP", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#4ade80",
        backgroundColor: "#14110ee0",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5);
      this.rulerLabel = this.add.text(0, 0, "0.00 m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fef3c7",
        backgroundColor: "#1c1814ee",
        padding: { x: 5, y: 2 }
      }).setOrigin(0, 0.5);
      this.leverZone = this.add.zone(0, 0, 120, 140).setInteractive({ useHandCursor: true });
      this.leverZone.on("pointerdown", (ptr) => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        this.isDraggingLever = true;
        this.lastPointerY = ptr.y;
        audio.play("lever_clank", { cooldownMs: 140 });
      });
      this.input.on("pointermove", (ptr) => {
        if (!this.isDraggingLever || !ptr.isDown || this.screenState !== "playing") return;
        const dy = ptr.y - this.lastPointerY;
        this.lastPointerY = ptr.y;
        if (dy > 0) {
          this.pendingManualLeverDelta += dy / 110;
        } else if (dy < -2) {
          this.hydro.leverAngle = Math.max(0, this.hydro.leverAngle + dy / 110);
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingLever = false;
        this.btnPump = false;
        this.btnVent = false;
        this.btnLower = false;
      });
      this.hudGfx = this.add.graphics().setDepth(20);
      this.levelTitleText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#fff4dc"
      }).setOrigin(0, 0.5).setDepth(21);
      this.creditsText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.scoreText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e5ddd0"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.integrityText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#4ade80"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.formulaText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fde68a"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.statusText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fef3c7"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.hintText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#d6cbb8"
      }).setOrigin(0.5, 0.5).setDepth(21);
      this.consoleContainer = this.add.container(0, 0).setDepth(25);
      this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.startLevel(this.levelIndex);
      this.bindKeyboard();
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
      });
    }
    currentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    startLevel(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.currentLevel();
      if (!this.saveData.ownedCylinders.includes(this.selectedCylinderId)) {
        this.selectedCylinderId = "cyl_40";
      }
      const cyl = getCylinderById(this.selectedCylinderId);
      const idealF1 = Math.ceil(lvl.loadWeightKN / (cyl.areaCm2 / INPUT_AREA_A1_CM2) * 0.9);
      const startF1 = Math.max(5, Math.min(30, idealF1));
      this.hydro = createInitialHydraulicState(cyl.areaCm2, startF1);
      this.screenState = "playing";
      this.modalContainer.setVisible(false).removeAll(true);
      if (this.loadSprite) {
        this.loadSprite.setTexture(lvl.spriteKey);
      }
      this.syncWindowHandle();
      this.updateHudTexts();
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-SPACE", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        if (!this.keyPump) audio.play("lever_clank", { cooldownMs: 120 });
        this.keyPump = true;
      });
      kb.on("keyup-SPACE", () => {
        this.keyPump = false;
      });
      kb.on("keydown-DOWN", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        if (!this.keyPump) audio.play("lever_clank", { cooldownMs: 120 });
        this.keyPump = true;
      });
      kb.on("keyup-DOWN", () => {
        this.keyPump = false;
      });
      kb.on("keydown-V", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        this.keyVent = true;
      });
      kb.on("keyup-V", () => {
        this.keyVent = false;
      });
      kb.on("keydown-R", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        this.keyLower = true;
      });
      kb.on("keyup-R", () => {
        this.keyLower = false;
      });
      kb.on("keydown-LEFT", () => this.adjustF1(-1));
      kb.on("keydown-A", () => this.adjustF1(-1));
      kb.on("keydown-RIGHT", () => this.adjustF1(1));
      kb.on("keydown-D", () => this.adjustF1(1));
      kb.on("keydown-Q", () => this.adjustF1(-5));
      kb.on("keydown-E", () => this.adjustF1(5));
      const numKeys = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX"];
      numKeys.forEach((k, idx) => {
        kb.on(`keydown-${k}`, () => {
          const cyl = CYLINDERS[idx];
          if (cyl) this.selectCylinder(cyl.id);
        });
      });
    }
    adjustF1(delta) {
      if (this.screenState !== "playing") return;
      audio.unlockAndStartMusic();
      const next = Math.max(4, Math.min(36, this.hydro.forceF1 + delta));
      if (next !== this.hydro.forceF1) {
        this.hydro.forceF1 = next;
        recalcPascal(this.hydro);
        audio.play("ui_click", { rate: delta > 0 ? 1.08 : 0.92 });
        this.updateHudTexts();
        this.syncWindowHandle();
      }
    }
    selectCylinder(id) {
      if (this.screenState !== "playing") return;
      audio.unlockAndStartMusic();
      if (!this.saveData.ownedCylinders.includes(id)) {
        this.openShopModal(false);
        return;
      }
      if (this.selectedCylinderId === id) return;
      this.selectedCylinderId = id;
      const cyl = getCylinderById(id);
      this.hydro.areaA2 = cyl.areaCm2;
      recalcPascal(this.hydro);
      audio.play("cylinder_swap");
      this.refreshCylinderButtons();
      this.updateHudTexts();
      this.syncWindowHandle();
    }
    onResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 480 || w < 880;
      const topBarH = compact ? 40 : 48;
      const formulaBarY = topBarH + 4;
      const formulaBarH = compact ? 30 : 38;
      const consoleH = compact ? 92 : 106;
      const playableTop = formulaBarY + formulaBarH + 8;
      const playableBottom = h - consoleH - 8;
      const playableH = Math.max(180, playableBottom - playableTop);
      const floorY = playableTop + playableH * 0.68;
      const pitY = playableBottom - 16;
      const maxLiftPx = Math.max(84, playableH * 0.44);
      const leftCylX = Math.max(150, w * 0.23);
      const rightCylX = Math.min(w - 175, w * 0.72);
      const gaugeCenterX = (leftCylX + rightCylX) * 0.5;
      const gaugeY = floorY - Math.min(58, playableH * 0.14);
      const leverPivotX = leftCylX - (compact ? 64 : 84);
      const leverPivotY = floorY - 12;
      const leverLen = compact ? 66 : 86;
      const spriteScale = Math.min(w / 1280, h / 720);
      this.layoutGeo = {
        w,
        h,
        topBarH,
        formulaBarY,
        formulaBarH,
        consoleH,
        floorY,
        pitY,
        leftCylX,
        rightCylX,
        gaugeCenterX,
        gaugeY,
        leverPivotX,
        leverPivotY,
        leverLen,
        maxLiftPx,
        spriteScale,
        compact
      };
      const scaleBg = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(scaleBg);
      const mechScale = Math.max(0.32, Math.min(0.62, spriteScale * 0.54));
      this.mechanic.setPosition(leverPivotX - (compact ? 30 : 42), floorY + 2).setScale(mechScale);
      this.leverZone.setPosition(leverPivotX + 18, leverPivotY - leverLen * 0.45).setSize(120, 140);
      const leftSafe = compact ? 52 : 20;
      const topCenterY = topBarH * 0.5;
      this.levelTitleText.setPosition(leftSafe, topCenterY).setFontSize(compact ? "13px" : "17px");
      this.creditsText.setPosition(w * 0.52, topCenterY).setFontSize(compact ? "12px" : "14px");
      this.scoreText.setPosition(w * 0.64, topCenterY).setFontSize(compact ? "12px" : "14px");
      this.integrityText.setPosition(w * 0.77, topCenterY).setFontSize(compact ? "11px" : "13px");
      this.formulaText.setPosition(w * 0.5, formulaBarY + formulaBarH * 0.5).setFontSize(compact ? "11px" : "13px");
      this.statusText.setPosition(w * 0.5, formulaBarY + formulaBarH + (compact ? 12 : 16)).setFontSize(compact ? "12px" : "14px");
      this.hintText.setPosition(w * 0.5, formulaBarY + formulaBarH + (compact ? 26 : 34)).setFontSize(compact ? "10px" : "12px").setVisible(!compact);
      this.buildControlConsole();
      this.drawHudChrome();
      this.updateHudTexts();
      if (this.modalContainer.visible) {
        const mScale = Math.min(1, (w - 28) / 660, (h - 28) / 410);
        this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);
      }
    }
    drawHudChrome() {
      const { w, topBarH, formulaBarY, formulaBarH } = this.layoutGeo;
      this.hudGfx.clear();
      this.hudGfx.fillStyle(1315344, 0.92);
      this.hudGfx.fillRect(0, 0, w, topBarH);
      this.hudGfx.lineStyle(2, 12090146, 0.85);
      this.hudGfx.lineBetween(0, topBarH, w, topBarH);
      this.hudGfx.fillStyle(1775379, 0.88);
      this.hudGfx.fillRoundedRect(14, formulaBarY, w - 28, formulaBarH, 6);
      this.hudGfx.lineStyle(1, 13931572, 0.7);
      this.hudGfx.strokeRoundedRect(14, formulaBarY, w - 28, formulaBarH, 6);
    }
    buildControlConsole() {
      this.consoleContainer.removeAll(true);
      this.cylButtons = [];
      const { w, h, topBarH, consoleH, compact } = this.layoutGeo;
      const cy = h - consoleH;
      const topBtnH = compact ? 30 : 34;
      const topBtnY = (topBarH - topBtnH) * 0.5;
      const muteW = compact ? 52 : 64;
      const shopW = compact ? 64 : 84;
      const muteX = w - 12 - muteW;
      const shopX = muteX - 8 - shopW;
      const shopBg = this.add.graphics();
      shopBg.fillStyle(3811860, 1);
      shopBg.fillRoundedRect(shopX, topBtnY, shopW, topBtnH, 5);
      shopBg.lineStyle(1.5, 16096779, 1);
      shopBg.strokeRoundedRect(shopX, topBtnY, shopW, topBtnH, 5);
      const shopTxt = this.add.text(shopX + shopW / 2, topBtnY + topBtnH / 2, "UPGRADES", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#fde68a"
      }).setOrigin(0.5);
      const shopZone = this.add.zone(shopX + shopW / 2, topBtnY + topBtnH / 2, shopW, topBtnH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screenState === "playing") {
          audio.unlockAndStartMusic();
          audio.play("ui_click");
          this.openShopModal(false);
        }
      });
      const muteBg = this.add.graphics();
      muteBg.fillStyle(2499360, 1);
      muteBg.fillRoundedRect(muteX, topBtnY, muteW, topBtnH, 5);
      muteBg.lineStyle(1.5, 9075042, 1);
      muteBg.strokeRoundedRect(muteX, topBtnY, muteW, topBtnH, 5);
      this.muteBtnText = this.add.text(muteX + muteW / 2, topBtnY + topBtnH / 2, audio.isMuted() ? "MUTE" : "SFX ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "10px" : "11px",
        fontStyle: "bold",
        color: "#e5ddd0"
      }).setOrigin(0.5);
      const muteZone = this.add.zone(muteX + muteW / 2, topBtnY + topBtnH / 2, muteW, topBtnH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        audio.unlockAndStartMusic();
        const muted = audio.toggleMute();
        this.muteBtnText?.setText(muted ? "MUTE" : "SFX ON");
      });
      this.consoleContainer.add([shopBg, shopTxt, shopZone, muteBg, this.muteBtnText, muteZone]);
      const bg = this.add.graphics();
      bg.fillStyle(1446672, 0.96);
      bg.fillRect(0, cy, w, consoleH);
      bg.lineStyle(2, 12090146, 0.9);
      bg.lineBetween(0, cy, w, cy);
      this.consoleContainer.add(bg);
      const pad = 10;
      const p1X = pad;
      const p1W = Math.floor(w * 0.28) - pad;
      const p2X = p1X + p1W + pad;
      const p2W = Math.floor(w * 0.37) - pad;
      const p3X = p2X + p2W + pad;
      const p3W = w - p3X - pad;
      const panelTop = cy + 8;
      const panelH = consoleH - 14;
      const panelFrames = this.add.graphics();
      for (const [px, pw] of [
        [p1X, p1W],
        [p2X, p2W],
        [p3X, p3W]
      ]) {
        panelFrames.fillStyle(2170136, 1);
        panelFrames.fillRoundedRect(px, panelTop, pw, panelH, 6);
        panelFrames.lineStyle(1, 6048306, 0.9);
        panelFrames.strokeRoundedRect(px, panelTop, pw, panelH, 6);
      }
      this.consoleContainer.add(panelFrames);
      const p1Title = this.add.text(p1X + p1W / 2, panelTop + 12, "INPUT FORCE (F\u2081)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#f59e0b"
      }).setOrigin(0.5);
      this.consoleContainer.add(p1Title);
      const btnY = panelTop + panelH * 0.6;
      const btnH = Math.max(40, panelH - 30);
      const smallBtnW = Math.max(34, Math.min(48, (p1W - 84) / 4));
      const readoutW = Math.max(64, p1W - smallBtnW * 4 - 24);
      const totalP1RowW = smallBtnW * 4 + readoutW + 16;
      let curX = p1X + (p1W - totalP1RowW) / 2;
      const makeF1Btn = (label, delta) => {
        const bx = curX + smallBtnW / 2;
        const g = this.add.graphics();
        g.fillStyle(3813154, 1);
        g.fillRoundedRect(curX, btnY - btnH / 2, smallBtnW, btnH, 5);
        g.lineStyle(1.5, 13931572, 0.9);
        g.strokeRoundedRect(curX, btnY - btnH / 2, smallBtnW, btnH, 5);
        const t = this.add.text(bx, btnY, label, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "14px",
          fontStyle: "bold",
          color: "#fff4dc"
        }).setOrigin(0.5);
        const z = this.add.zone(bx, btnY, smallBtnW, btnH).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.adjustF1(delta));
        this.consoleContainer.add([g, t, z]);
        curX += smallBtnW + 4;
      };
      makeF1Btn("-5", -5);
      makeF1Btn("-1", -1);
      const rBox = this.add.graphics();
      rBox.fillStyle(1183757, 1);
      rBox.fillRoundedRect(curX, btnY - btnH / 2, readoutW, btnH, 5);
      rBox.lineStyle(1.5, 16096779, 0.8);
      rBox.strokeRoundedRect(curX, btnY - btnH / 2, readoutW, btnH, 5);
      this.f1ReadoutText = this.add.text(curX + readoutW / 2, btnY, `${this.hydro.forceF1} kN`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5);
      this.consoleContainer.add([rBox, this.f1ReadoutText]);
      curX += readoutW + 4;
      makeF1Btn("+1", 1);
      makeF1Btn("+5", 5);
      const p2Title = this.add.text(p2X + p2W / 2, panelTop + 12, "OUTPUT CYLINDER (A\u2082) \u2022 MULTIPLIER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#f59e0b"
      }).setOrigin(0.5);
      this.consoleContainer.add(p2Title);
      const chipGap = 5;
      const chipW = (p2W - 14 - chipGap * (CYLINDERS.length - 1)) / CYLINDERS.length;
      const chipH = Math.max(40, panelH - 30);
      CYLINDERS.forEach((cyl, idx) => {
        const cx = p2X + 7 + idx * (chipW + chipGap);
        const cyChip = btnY - chipH / 2;
        const g = this.add.graphics();
        const t = this.add.text(cx + chipW / 2, btnY, "", {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "10px" : "11px",
          fontStyle: "bold",
          color: "#fff4dc",
          align: "center"
        }).setOrigin(0.5);
        const z = this.add.zone(cx + chipW / 2, btnY, chipW, chipH).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.selectCylinder(cyl.id));
        this.consoleContainer.add([g, t, z]);
        this.cylButtons.push({ id: cyl.id, bg: g, label: t, zone: z, x: cx, y: cyChip, w: chipW, h: chipH });
      });
      this.refreshCylinderButtons();
      const p3Title = this.add.text(p3X + p3W / 2, panelTop + 12, "HYDRAULIC CONTROLS (OR DRAG LEVER)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "10px" : "12px",
        fontStyle: "bold",
        color: "#f59e0b"
      }).setOrigin(0.5);
      this.consoleContainer.add(p3Title);
      const actGap = 6;
      const pumpW = Math.floor((p3W - 14 - actGap * 2) * 0.46);
      const ventW = Math.floor((p3W - 14 - actGap * 2) * 0.27);
      const lowerW = p3W - 14 - actGap * 2 - pumpW - ventW;
      const actH = Math.max(42, panelH - 30);
      const actTop = btnY - actH / 2;
      const pumpX = p3X + 7;
      this.pumpBtnBg = this.add.graphics();
      const pumpTxt = this.add.text(pumpX + pumpW / 2, btnY, compact ? "HOLD PUMP" : "HOLD PUMP [SPACE]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "13px" : "14px",
        fontStyle: "bold",
        color: "#1b1307"
      }).setOrigin(0.5);
      const pumpZone = this.add.zone(pumpX + pumpW / 2, btnY, pumpW, actH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        audio.play("lever_clank", { cooldownMs: 120 });
        this.btnPump = true;
      }).on("pointerup", () => {
        this.btnPump = false;
      }).on("pointerout", () => {
        this.btnPump = false;
      });
      const ventX = pumpX + pumpW + actGap;
      this.ventBtnBg = this.add.graphics();
      const ventTxt = this.add.text(ventX + ventW / 2, btnY, compact ? "VENT" : "VENT [V]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "12px" : "13px",
        fontStyle: "bold",
        color: "#fff4dc"
      }).setOrigin(0.5);
      const ventZone = this.add.zone(ventX + ventW / 2, btnY, ventW, actH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        this.btnVent = true;
      }).on("pointerup", () => {
        this.btnVent = false;
      }).on("pointerout", () => {
        this.btnVent = false;
      });
      const lowerX = ventX + ventW + actGap;
      this.lowerBtnBg = this.add.graphics();
      const lowerTxt = this.add.text(lowerX + lowerW / 2, btnY, compact ? "LOWER" : "LOWER [R]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "12px" : "13px",
        fontStyle: "bold",
        color: "#e5ddd0"
      }).setOrigin(0.5);
      const lowerZone = this.add.zone(lowerX + lowerW / 2, btnY, lowerW, actH).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screenState !== "playing") return;
        audio.unlockAndStartMusic();
        this.btnLower = true;
      }).on("pointerup", () => {
        this.btnLower = false;
      }).on("pointerout", () => {
        this.btnLower = false;
      });
      this.consoleContainer.add([
        this.pumpBtnBg,
        pumpTxt,
        pumpZone,
        this.ventBtnBg,
        ventTxt,
        ventZone,
        this.lowerBtnBg,
        lowerTxt,
        lowerZone
      ]);
      this.drawActionButtons(pumpX, ventX, lowerX, actTop, pumpW, ventW, lowerW, actH);
    }
    drawActionButtons(pumpX, ventX, lowerX, actTop, pumpW, ventW, lowerW, actH) {
      this.pumpBtnBg.clear();
      this.pumpBtnBg.fillStyle(this.hydro?.isPumping ? 16498468 : 14718498, 1);
      this.pumpBtnBg.fillRoundedRect(pumpX, actTop, pumpW, actH, 6);
      this.pumpBtnBg.lineStyle(2, 16639626, 1);
      this.pumpBtnBg.strokeRoundedRect(pumpX, actTop, pumpW, actH, 6);
      this.ventBtnBg.clear();
      const hot = (this.hydro?.heat ?? 0) >= 70;
      this.ventBtnBg.fillStyle(hot ? 12730636 : 6040350, 1);
      this.ventBtnBg.fillRoundedRect(ventX, actTop, ventW, actH, 6);
      this.ventBtnBg.lineStyle(1.5, hot ? 16628340 : 14251863, 1);
      this.ventBtnBg.strokeRoundedRect(ventX, actTop, ventW, actH, 6);
      this.lowerBtnBg.clear();
      this.lowerBtnBg.fillStyle(3093562, 1);
      this.lowerBtnBg.fillRoundedRect(lowerX, actTop, lowerW, actH, 6);
      this.lowerBtnBg.lineStyle(1.5, 9147809, 0.9);
      this.lowerBtnBg.strokeRoundedRect(lowerX, actTop, lowerW, actH, 6);
    }
    refreshCylinderButtons() {
      for (const btn of this.cylButtons) {
        const cyl = getCylinderById(btn.id);
        const owned = this.saveData.ownedCylinders.includes(btn.id);
        const active = this.selectedCylinderId === btn.id;
        const mult = cyl.areaCm2 / INPUT_AREA_A1_CM2;
        btn.bg.clear();
        if (active) {
          btn.bg.fillStyle(11817737, 1);
          btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.bg.lineStyle(2, 16639626, 1);
          btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.label.setColor("#fffbeb");
        } else if (owned) {
          btn.bg.fillStyle(3287843, 1);
          btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.bg.lineStyle(1, 9599064, 0.9);
          btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.label.setColor("#e5ddd0");
        } else {
          btn.bg.fillStyle(1775637, 0.85);
          btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.bg.lineStyle(1, 4866101, 0.7);
          btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
          btn.label.setColor("#8a7e70");
        }
        btn.label.setText(owned ? `${cyl.areaCm2}
${mult}\xD7` : `${cyl.areaCm2}
$${cyl.cost}`);
      }
    }
    updateHudTexts() {
      const lvl = this.currentLevel();
      const mult = this.hydro.areaA2 / this.hydro.areaA1;
      this.levelTitleText.setText(`BAY 0${lvl.id}/5 \u2022 ${lvl.title}`);
      this.creditsText.setText(`$${this.saveData.credits}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      const integ = Math.round(this.hydro.integrity);
      this.integrityText.setText(lvl.isDelicate ? `SPAN ${integ}%` : `CHASSIS ${integ}%`);
      this.integrityText.setColor(integ > 60 ? "#4ade80" : integ > 30 ? "#fbbf24" : "#f87171");
      const safeStr = lvl.isDelicate ? `SAFE \u2264 ${lvl.safeMaxForceKN}` : `MAX ${lvl.safeMaxForceKN}`;
      this.formulaText.setText(
        `F\u2081=${this.hydro.forceF1}kN / A\u2081=${this.hydro.areaA1}cm\xB2 \u2192 P=${this.hydro.pressureMPa.toFixed(2)}MPa \u2192 F\u2082=${this.hydro.forceF2.toFixed(0)}kN  |  LOAD ${lvl.loadWeightKN}kN (${safeStr})  |  STROKE 1:${mult}`
      );
      this.statusText.setText(this.hydro.statusMessage);
      const toneColors = {
        info: "#fef3c7",
        good: "#4ade80",
        warn: "#fbbf24",
        danger: "#f87171"
      };
      this.statusText.setColor(toneColors[this.hydro.statusTone]);
      this.hintText.setText(`TIP: ${lvl.hint}`);
      if (this.f1ReadoutText) {
        this.f1ReadoutText.setText(`${this.hydro.forceF1} kN`);
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad || this.screenState !== "playing") return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.padPrevButtons[idx];
      this.btnPump = this.btnPump || pressed(0) || pressed(7);
      this.btnVent = this.btnVent || pressed(1) || pressed(2);
      this.btnLower = this.btnLower || pressed(3) || pressed(6);
      if (justPressed(14)) this.adjustF1(-1);
      if (justPressed(15)) this.adjustF1(1);
      if (justPressed(4) || justPressed(5)) {
        const owned = this.saveData.ownedCylinders;
        const curIdx = owned.indexOf(this.selectedCylinderId);
        const nextIdx = (curIdx + (justPressed(5) ? 1 : -1) + owned.length) % owned.length;
        this.selectCylinder(owned[nextIdx]);
      }
      this.padPrevButtons = pad.buttons.map((b) => b.pressed);
    }
    stepDeterministic(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.advanceSimulation(dt);
        remaining -= dt;
      }
      this.renderCutawayWorld();
      this.updateHudTexts();
      this.syncWindowHandle();
    }
    advanceSimulation(dt) {
      this.elapsedSec += dt;
      if (this.screenState !== "playing") {
        this.updateParticles(dt);
        return;
      }
      this.hydro.isPumping = this.keyPump || this.btnPump;
      this.hydro.isVenting = this.keyVent || this.btnVent;
      this.hydro.isReleasing = this.keyLower || this.btnLower;
      const manualDelta = this.pendingManualLeverDelta;
      this.pendingManualLeverDelta = 0;
      const lvl = this.currentLevel();
      const events = stepHydraulicPhysics(
        this.hydro,
        lvl,
        dt,
        this.elapsedSec,
        this.saveData.coolingLevel,
        manualDelta
      );
      this.flowPhase += this.hydro.fluidFlow * dt * 2.4;
      if (events.pumpedFluid) {
        audio.play("hydraulic_hiss", { cooldownMs: 360, rate: 0.92 + this.hydro.pressureMPa * 0.1 });
        if (this.hydro.outputVelocity > 0.04) {
          audio.play("metal_creak", { cooldownMs: 650, rate: lvl.isDelicate ? 1.15 : 0.9 });
        }
      }
      if (events.insufficientForce) {
        audio.play("lever_clank", { cooldownMs: 380, rate: 0.72 });
      }
      if (events.slamDamage > 0) {
        audio.play("damage_crunch", { cooldownMs: 420 });
        this.shakeTimer = 0.25;
        this.shakeIntensity = 6;
        this.spawnSparks(this.layoutGeo.rightCylX, this.layoutGeo.floorY - 40, 8);
      }
      if (events.heatWarning) {
        audio.play("alarm_beep", { cooldownMs: 700 });
        this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 1);
      }
      if (events.vented) {
        audio.play("vent_steam", { cooldownMs: 480, volume: 0.4 });
        this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 2);
      }
      if (events.overheatTriggered) {
        audio.play("vent_steam", { cooldownMs: 100, volume: 0.85 });
        audio.play("alarm_beep", { cooldownMs: 100 });
        this.shakeTimer = 0.45;
        this.shakeIntensity = 9;
        this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 18);
      }
      if (events.released) {
        audio.play("hydraulic_hiss", { cooldownMs: 420, rate: 0.75 });
      }
      if (events.failedIntegrity) {
        this.lives = Math.max(0, this.lives - 1);
        this.openGameOverModal();
      } else if (events.lockedIn) {
        this.handleLevelClear();
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      this.updateParticles(dt);
    }
    handleLevelClear() {
      const lvl = this.currentLevel();
      audio.play("level_clear");
      const integrityBonus = Math.round(this.hydro.integrity * 2);
      const levelScore = 500 + lvl.id * 150 + integrityBonus;
      const earnedCredits = lvl.rewardCredits + Math.round(this.hydro.integrity * 0.5);
      this.score += levelScore;
      this.saveData.credits += earnedCredits;
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      this.saveData.highestLevel = Math.max(this.saveData.highestLevel, Math.min(LEVELS.length, this.levelIndex + 2));
      void persistSaveData(this.saveData);
      this.syncWindowHandle();
      if (this.levelIndex >= LEVELS.length - 1) {
        this.openVictoryModal(levelScore, earnedCredits);
      } else {
        this.openShopModal(true, levelScore, earnedCredits);
      }
    }
    openShopModal(isLevelClear, levelScore = 0, earnedCredits = 0) {
      this.screenState = "shop";
      this.syncWindowHandle();
      this.modalContainer.removeAll(true).setVisible(true);
      const { w, h } = this.layoutGeo;
      const mScale = Math.min(1, (w - 28) / 660, (h - 28) / 410);
      this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);
      const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 657414, 0.72).setInteractive();
      const plate = this.add.graphics();
      plate.fillStyle(1578257, 0.98);
      plate.fillRoundedRect(-320, -195, 640, 390, 10);
      plate.lineStyle(3, 13931572, 1);
      plate.strokeRoundedRect(-320, -195, 640, 390, 10);
      const titleStr = isLevelClear ? `BAY 0${this.currentLevel().id} CLEARED! \u2022 GARAGE UPGRADES` : "GARAGE CYLINDER & COOLING BAY";
      const title = this.add.text(0, -166, titleStr, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5);
      const summaryStr = isLevelClear ? `F\u2081=${this.hydro.forceF1}kN \u2192 F\u2082=${this.hydro.forceF2.toFixed(0)}kN  |  +$${earnedCredits} CREDITS  |  +${levelScore} PTS  |  BALANCE: $${this.saveData.credits}` : `CREDITS AVAILABLE: $${this.saveData.credits}  \u2022  SWAP WIDER A\u2082 FOR HIGHER FORCE MULTIPLIER`;
      const summary = this.add.text(0, -134, summaryStr, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e5ddd0"
      }).setOrigin(0.5);
      this.modalContainer.add([dim, plate, title, summary]);
      const upgradeCyls = CYLINDERS.filter((c) => c.cost > 0);
      upgradeCyls.forEach((cyl, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = col === 0 ? -152 : 152;
        const cy = row === 0 ? -62 : 26;
        const owned = this.saveData.ownedCylinders.includes(cyl.id);
        const canBuy = !owned && this.saveData.credits >= cyl.cost;
        const card = this.add.graphics();
        card.fillStyle(owned ? 1977373 : canBuy ? 2826774 : 1973016, 1);
        card.fillRoundedRect(cx - 142, cy - 36, 284, 72, 7);
        card.lineStyle(2, owned ? 4906624 : canBuy ? 16096779 : 5392444, 1);
        card.strokeRoundedRect(cx - 142, cy - 36, 284, 72, 7);
        const nameTxt = this.add.text(cx - 128, cy - 20, `${cyl.name} CYLINDER`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#fff4dc"
        }).setOrigin(0, 0.5);
        const descTxt = this.add.text(cx - 128, cy + 4, cyl.desc, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#cbbba4"
        }).setOrigin(0, 0.5);
        const btnTxt = this.add.text(cx + 128, cy - 8, owned ? "OWNED" : `$${cyl.cost}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "14px",
          fontStyle: "bold",
          color: owned ? "#4ade80" : canBuy ? "#fbbf24" : "#8a7e70"
        }).setOrigin(1, 0.5);
        const zone = this.add.zone(cx, cy, 284, 72).setInteractive({ useHandCursor: canBuy }).on("pointerdown", () => {
          if (!canBuy) return;
          this.saveData.credits -= cyl.cost;
          this.saveData.ownedCylinders.push(cyl.id);
          this.selectedCylinderId = cyl.id;
          this.hydro.areaA2 = cyl.areaCm2;
          recalcPascal(this.hydro);
          audio.play("cylinder_swap");
          void persistSaveData(this.saveData);
          this.refreshCylinderButtons();
          this.openShopModal(isLevelClear, levelScore, earnedCredits);
        });
        this.modalContainer.add([card, nameTxt, descTxt, btnTxt, zone]);
      });
      const coolLv = this.saveData.coolingLevel;
      const coolMaxed = coolLv >= COOLING_COSTS.length;
      const coolCost = coolMaxed ? 0 : COOLING_COSTS[coolLv];
      const canBuyCool = !coolMaxed && this.saveData.credits >= coolCost;
      const coolCard = this.add.graphics();
      coolCard.fillStyle(coolMaxed ? 1977373 : canBuyCool ? 1845298 : 1973016, 1);
      coolCard.fillRoundedRect(-294, 78, 588, 48, 7);
      coolCard.lineStyle(2, coolMaxed ? 4906624 : canBuyCool ? 3718648 : 5392444, 1);
      coolCard.strokeRoundedRect(-294, 78, 588, 48, 7);
      const coolTitle = this.add.text(-278, 102, `OIL COOLING FINS (LV ${coolLv}/2) \u2014 Reduces overheat rate by ${(coolLv + 1) * 22}%`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0, 0.5);
      const coolBtn = this.add.text(278, 102, coolMaxed ? "MAXED" : `BUY $${coolCost}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: coolMaxed ? "#4ade80" : canBuyCool ? "#38bdf8" : "#8a7e70"
      }).setOrigin(1, 0.5);
      const coolZone = this.add.zone(0, 102, 588, 48).setInteractive({ useHandCursor: canBuyCool }).on("pointerdown", () => {
        if (!canBuyCool) return;
        this.saveData.credits -= coolCost;
        this.saveData.coolingLevel += 1;
        audio.play("cylinder_swap");
        void persistSaveData(this.saveData);
        this.openShopModal(isLevelClear, levelScore, earnedCredits);
      });
      const ctaBg = this.add.graphics();
      ctaBg.fillStyle(14718498, 1);
      ctaBg.fillRoundedRect(-120, 138, 240, 44, 7);
      ctaBg.lineStyle(2, 16639626, 1);
      ctaBg.strokeRoundedRect(-120, 138, 240, 44, 7);
      const ctaText = this.add.text(0, 160, isLevelClear ? "NEXT JOB \u2192" : "BACK TO BAY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#1b1307"
      }).setOrigin(0.5);
      const ctaZone = this.add.zone(0, 160, 240, 44).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        audio.play("lever_clank");
        if (isLevelClear) {
          this.startLevel(this.levelIndex + 1);
          this.refreshCylinderButtons();
        } else {
          this.modalContainer.setVisible(false).removeAll(true);
          this.screenState = "playing";
          this.syncWindowHandle();
        }
      });
      this.modalContainer.add([coolCard, coolTitle, coolBtn, coolZone, ctaBg, ctaText, ctaZone]);
    }
    openGameOverModal() {
      this.screenState = "gameover";
      this.syncWindowHandle();
      this.modalContainer.removeAll(true).setVisible(true);
      const { w, h } = this.layoutGeo;
      const mScale = Math.min(1, (w - 28) / 520, (h - 28) / 300);
      this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);
      const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 657414, 0.75).setInteractive();
      const plate = this.add.graphics();
      plate.fillStyle(2036498, 0.98);
      plate.fillRoundedRect(-250, -130, 500, 260, 10);
      plate.lineStyle(3, 15680580, 1);
      plate.strokeRoundedRect(-250, -130, 500, 260, 10);
      const title = this.add.text(0, -82, "STRUCTURE DAMAGED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#f87171"
      }).setOrigin(0.5);
      const msg = this.add.text(
        0,
        -20,
        "Excess force or overheat drop buckled the span.\nMatch F\u2082 inside the safe band and vent heat early!",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "15px",
          color: "#f3e8e8",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const retryBg = this.add.graphics();
      retryBg.fillStyle(14718498, 1);
      retryBg.fillRoundedRect(-110, 48, 220, 48, 7);
      retryBg.lineStyle(2, 16639626, 1);
      retryBg.strokeRoundedRect(-110, 48, 220, 48, 7);
      const retryTxt = this.add.text(0, 72, "RETRY JOB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#1b1307"
      }).setOrigin(0.5);
      const retryZone = this.add.zone(0, 72, 220, 48).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        audio.play("lever_clank");
        this.startLevel(this.levelIndex);
      });
      this.modalContainer.add([dim, plate, title, msg, retryBg, retryTxt, retryZone]);
    }
    openVictoryModal(levelScore, earnedCredits) {
      this.screenState = "victory";
      this.syncWindowHandle();
      this.modalContainer.removeAll(true).setVisible(true);
      const { w, h } = this.layoutGeo;
      const mScale = Math.min(1, (w - 28) / 560, (h - 28) / 320);
      this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);
      const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 657414, 0.76).setInteractive();
      const plate = this.add.graphics();
      plate.fillStyle(1448724, 0.98);
      plate.fillRoundedRect(-270, -145, 540, 290, 10);
      plate.lineStyle(3, 4906624, 1);
      plate.strokeRoundedRect(-270, -145, 540, 290, 10);
      const title = this.add.text(0, -96, "ALL BAYS CLEARED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#4ade80"
      }).setOrigin(0.5);
      const sub = this.add.text(0, -54, "MASTER HYDRAULIC ENGINEER \u2022 PASCAL\u2019S PRINCIPLE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5);
      const stats = this.add.text(
        0,
        0,
        `FINAL SCORE: ${this.score} (+${levelScore})
TOTAL CREDITS: $${this.saveData.credits} (+$${earnedCredits})
Every monster truck & delicate bridge span lifted safely!`,
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "16px",
          color: "#e5f5e5",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const playBg = this.add.graphics();
      playBg.fillStyle(14718498, 1);
      playBg.fillRoundedRect(-120, 68, 240, 48, 7);
      playBg.lineStyle(2, 16639626, 1);
      playBg.strokeRoundedRect(-120, 68, 240, 48, 7);
      const playTxt = this.add.text(0, 92, "PLAY NEW SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: "#1b1307"
      }).setOrigin(0.5);
      const playZone = this.add.zone(0, 92, 240, 48).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        audio.play("lever_clank");
        this.scene.restart({ levelIndex: 0, resetRun: true });
      });
      this.modalContainer.add([dim, plate, title, sub, stats, playBg, playTxt, playZone]);
    }
    spawnSteam(x, y, count) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 90) break;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 45,
          vy: -55 - Math.random() * 75,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 6 + Math.random() * 10,
          color: 14870768,
          alpha: 0.72
        });
      }
    }
    spawnSparks(x, y, count) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 90) break;
        this.particles.push({
          x: x + (Math.random() - 0.5) * 60,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 180,
          vy: -90 - Math.random() * 110,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.25,
          size: 2.5 + Math.random() * 2.5,
          color: 16498468,
          alpha: 1
        });
      }
    }
    updateParticles(dt) {
      this.particleGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.color === 16498468) {
          p.vy += 360 * dt;
        }
        const t = 1 - p.life / p.maxLife;
        this.particleGfx.fillStyle(p.color, p.alpha * t);
        this.particleGfx.fillCircle(p.x, p.y, p.size * (p.color === 14870768 ? 1 + (1 - t) * 0.9 : t));
      }
    }
    renderCutawayWorld() {
      const g = this.worldGfx;
      g.clear();
      const {
        w,
        floorY,
        pitY,
        leftCylX,
        rightCylX,
        gaugeCenterX,
        gaugeY,
        leverPivotX,
        leverPivotY,
        leverLen,
        maxLiftPx,
        spriteScale,
        compact
      } = this.layoutGeo;
      const lvl = this.currentLevel();
      const cyl = getCylinderById(this.selectedCylinderId);
      const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
      const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
      g.fillStyle(986379, 0.84);
      g.fillRect(0, floorY, w, pitY - floorY + 40);
      g.lineStyle(3, 4865844, 1);
      g.lineBetween(0, floorY, w, floorY);
      const cylTopY = floorY - 2;
      const cylH = Math.max(66, pitY - cylTopY - 8);
      const leftW = compact ? 36 : 46;
      const rightW = Math.round((compact ? 68 : 88) * cyl.widthScale);
      const inputStrokePx = this.hydro.leverAngle * (cylH * 0.52);
      const inputPistonY = cylTopY + 12 + inputStrokePx;
      const liftFrac = Math.max(0, Math.min(1, this.hydro.outputHeightM / lvl.maxHeightM));
      const liftPx = liftFrac * maxLiftPx;
      const outputPlatformY = floorY - 14 - liftPx;
      const outputPistonY = cylTopY + cylH * 0.62 - liftFrac * (cylH * 0.44);
      const pipeY = pitY - 6;
      const pressureGlow = Math.min(1, 0.55 + this.hydro.pressureMPa * 0.22);
      const oilColor = this.hydro.heat > 75 ? 16347926 : 16096779;
      g.lineStyle(compact ? 18 : 24, 2762016, 1);
      g.beginPath();
      g.moveTo(leftCylX, cylTopY + cylH - 8);
      g.lineTo(leftCylX, pipeY);
      g.lineTo(rightCylX, pipeY);
      g.lineTo(rightCylX, cylTopY + cylH - 8);
      g.strokePath();
      g.lineStyle(compact ? 10 : 14, oilColor, pressureGlow);
      g.beginPath();
      g.moveTo(leftCylX, cylTopY + cylH - 8);
      g.lineTo(leftCylX, pipeY);
      g.lineTo(rightCylX, pipeY);
      g.lineTo(rightCylX, cylTopY + cylH - 8);
      g.strokePath();
      g.fillStyle(16707722, 0.9);
      const bubbleCount = 8;
      for (let i = 0; i < bubbleCount; i++) {
        let frac = (this.flowPhase + i / bubbleCount) % 1;
        if (frac < 0) frac += 1;
        const bx = leftCylX + (rightCylX - leftCylX) * frac;
        g.fillCircle(bx, pipeY, compact ? 2.5 : 3.5);
      }
      g.fillStyle(12090146, 1);
      g.fillRect(leftCylX - 16, pipeY - 12, 32, 6);
      g.fillRect(rightCylX - 16, pipeY - 12, 32, 6);
      g.fillStyle(2038552, 1);
      g.fillRoundedRect(leftCylX - leftW / 2 - 6, cylTopY, leftW + 12, cylH, 4);
      g.lineStyle(2, 10259320, 1);
      g.strokeRoundedRect(leftCylX - leftW / 2 - 6, cylTopY, leftW + 12, cylH, 4);
      const leftOilH = Math.max(8, cylTopY + cylH - inputPistonY);
      g.fillStyle(oilColor, 0.9);
      g.fillRect(leftCylX - leftW / 2, inputPistonY, leftW, leftOilH);
      g.fillStyle(13931572, 1);
      g.fillRect(leftCylX - leftW / 2, inputPistonY - 10, leftW, 10);
      g.fillStyle(9741240, 1);
      g.fillRect(leftCylX - 6, inputPistonY - 56, 12, 46);
      const plateCount = Math.max(1, Math.min(8, Math.round(this.hydro.forceF1 / 4)));
      for (let i = 0; i < plateCount; i++) {
        const py = inputPistonY - 62 - i * 7;
        g.fillStyle(i % 2 === 0 ? 4674921 : 3359061, 1);
        g.fillRoundedRect(leftCylX - 24, py, 48, 6, 2);
        g.lineStyle(1, 9741240, 0.7);
        g.strokeRoundedRect(leftCylX - 24, py, 48, 6, 2);
      }
      g.fillStyle(3813928, 1);
      g.fillRoundedRect(leverPivotX - 16, leverPivotY - 8, 32, 22, 4);
      g.lineStyle(2, 13931572, 1);
      g.strokeRoundedRect(leverPivotX - 16, leverPivotY - 8, 32, 22, 4);
      const angleRad = import_phaser3.default.Math.DegToRad(-50 + this.hydro.leverAngle * 75);
      const handleX = leverPivotX + Math.cos(angleRad) * leverLen;
      const handleY = leverPivotY + Math.sin(angleRad) * leverLen;
      g.lineStyle(4, 9741240, 0.9);
      g.lineBetween(
        leverPivotX + Math.cos(angleRad) * (leverLen * 0.45),
        leverPivotY + Math.sin(angleRad) * (leverLen * 0.45),
        leftCylX,
        inputPistonY - 46
      );
      g.lineStyle(7, 13931572, 1);
      g.lineBetween(leverPivotX, leverPivotY, handleX, handleY);
      g.fillStyle(12131356, 1);
      g.fillCircle(handleX, handleY, compact ? 10 : 12);
      g.lineStyle(2, 16639626, 1);
      g.strokeCircle(handleX, handleY, compact ? 10 : 12);
      g.fillStyle(2038552, 1);
      g.fillRoundedRect(rightCylX - rightW / 2 - 8, cylTopY, rightW + 16, cylH, 5);
      g.lineStyle(2.5, 13931572, 0.95);
      g.strokeRoundedRect(rightCylX - rightW / 2 - 8, cylTopY, rightW + 16, cylH, 5);
      const rightOilH = Math.max(10, cylTopY + cylH - outputPistonY);
      g.fillStyle(oilColor, 0.92);
      g.fillRect(rightCylX - rightW / 2, outputPistonY, rightW, rightOilH);
      g.fillStyle(16707722, 0.25);
      g.fillRect(rightCylX - rightW / 2 + 4, outputPistonY + 3, 10, Math.max(4, rightOilH - 6));
      g.fillStyle(13931572, 1);
      g.fillRect(rightCylX - rightW / 2, outputPistonY - 12, rightW, 12);
      const ramW = Math.max(18, Math.min(34, rightW * 0.34));
      g.fillStyle(13358561, 1);
      g.fillRect(rightCylX - ramW / 2, outputPlatformY + 10, ramW, Math.max(10, outputPistonY - 12 - (outputPlatformY + 10)));
      g.lineStyle(2, 4674921, 1);
      g.strokeRect(rightCylX - ramW / 2, outputPlatformY + 10, ramW, Math.max(10, outputPistonY - 12 - (outputPlatformY + 10)));
      const platW = compact ? 220 : 285;
      g.fillStyle(3359061, 1);
      g.fillRoundedRect(rightCylX - platW / 2 + shakeX, outputPlatformY + shakeY, platW, 14, 3);
      g.lineStyle(2, 16096779, 1);
      g.strokeRoundedRect(rightCylX - platW / 2 + shakeX, outputPlatformY + shakeY, platW, 14, 3);
      const isBridge = lvl.spriteKey.startsWith("bridge");
      const loadScale = Math.max(0.32, Math.min(0.62, spriteScale * (isBridge ? 0.56 : 0.52)));
      this.loadSprite.setScale(loadScale);
      this.loadSprite.setPosition(rightCylX + shakeX, outputPlatformY + 4 + shakeY);
      if (this.hydro.forceF2 > lvl.safeMaxForceKN && this.hydro.isPumping) {
        this.loadSprite.setTint(16751001);
      } else {
        this.loadSprite.clearTint();
      }
      const gaugeR = compact ? 28 : 36;
      const pGaugeX = gaugeCenterX - (compact ? 40 : 50);
      const tGaugeX = gaugeCenterX + (compact ? 40 : 50);
      g.lineStyle(6, 7887144, 1);
      g.lineBetween(pGaugeX, gaugeY + gaugeR, pGaugeX, pipeY);
      g.lineBetween(tGaugeX, gaugeY + gaugeR, tGaugeX, pipeY);
      this.drawAnalogGauge(
        g,
        pGaugeX,
        gaugeY,
        gaugeR,
        Math.min(1, this.hydro.displayedPressureMPa / 3.5),
        16096779,
        15680580
      );
      this.drawAnalogGauge(
        g,
        tGaugeX,
        gaugeY,
        gaugeR,
        Math.min(1, this.hydro.heat / 100),
        4906624,
        15680580
      );
      const rulerX = Math.min(w - 64, rightCylX + platW / 2 + 24);
      const rulerBottomY = floorY - 14;
      const rulerTopY = rulerBottomY - maxLiftPx;
      g.fillStyle(1578258, 0.9);
      g.fillRoundedRect(rulerX - 8, rulerTopY - 8, 16, maxLiftPx + 16, 4);
      g.lineStyle(1, 7891544, 0.9);
      g.strokeRoundedRect(rulerX - 8, rulerTopY - 8, 16, maxLiftPx + 16, 4);
      const targetMinFrac = Math.max(0, (lvl.targetHeightM - lvl.toleranceM) / lvl.maxHeightM);
      const targetMaxFrac = Math.min(1, (lvl.targetHeightM + lvl.toleranceM) / lvl.maxHeightM);
      const zoneTopY = rulerBottomY - targetMaxFrac * maxLiftPx;
      const zoneBotY = rulerBottomY - targetMinFrac * maxLiftPx;
      const inTarget = Math.abs(this.hydro.outputHeightM - lvl.targetHeightM) <= lvl.toleranceM;
      g.fillStyle(2278750, inTarget ? 0.55 : 0.3);
      g.fillRect(rulerX - 6, zoneTopY, 12, Math.max(6, zoneBotY - zoneTopY));
      g.lineStyle(2, 4906624, inTarget ? 0.95 : 0.55);
      const targetCenterY = rulerBottomY - lvl.targetHeightM / lvl.maxHeightM * maxLiftPx;
      g.lineBetween(rightCylX - platW / 2 - 10, targetCenterY, rulerX - 10, targetCenterY);
      g.fillStyle(inTarget ? 4906624 : 16498468, 1);
      g.fillTriangle(
        rulerX - 10,
        outputPlatformY,
        rulerX - 18,
        outputPlatformY - 5,
        rulerX - 18,
        outputPlatformY + 5
      );
      if (this.hydro.lockTimer > 0.02) {
        const lockFrac = Math.min(1, this.hydro.lockTimer / LOCK_HOLD_SECONDS);
        g.lineStyle(5, 4906624, 1);
        g.beginPath();
        g.arc(rightCylX, targetCenterY - 46, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lockFrac);
        g.strokePath();
      }
      this.a1WorldLabel.setOrigin(1, 0.5).setPosition(leftCylX - leftW / 2 - 12, cylTopY + cylH * 0.52).setText(`A\u2081=${this.hydro.areaA1}cm\xB2`);
      this.a2WorldLabel.setOrigin(0, 0.5).setPosition(rightCylX + rightW / 2 + 12, cylTopY + cylH * 0.52).setText(`A\u2082=${this.hydro.areaA2}cm\xB2 (${this.hydro.areaA2 / this.hydro.areaA1}\xD7)`);
      this.gaugePressLabel.setPosition(pGaugeX, gaugeY + gaugeR + 13).setText(`P: ${this.hydro.displayedPressureMPa.toFixed(2)} MPa`);
      this.gaugeTempLabel.setPosition(tGaugeX, gaugeY + gaugeR + 13).setText(`HEAT: ${Math.round(this.hydro.heat)}%`).setColor(this.hydro.heat >= 75 ? "#f87171" : this.hydro.heat >= 45 ? "#fbbf24" : "#4ade80");
      this.rulerLabel.setPosition(rulerX + 12, outputPlatformY).setText(`${this.hydro.outputHeightM.toFixed(2)}m`).setColor(inTarget ? "#4ade80" : "#fef3c7");
    }
    drawAnalogGauge(g, cx, cy, r, frac, normalColor, dangerColor) {
      g.fillStyle(1578258, 1);
      g.fillCircle(cx, cy, r);
      g.lineStyle(3, 13931572, 1);
      g.strokeCircle(cx, cy, r);
      g.lineStyle(4, normalColor, 0.8);
      g.beginPath();
      g.arc(cx, cy, r - 6, import_phaser3.default.Math.DegToRad(135), import_phaser3.default.Math.DegToRad(315));
      g.strokePath();
      g.lineStyle(4, dangerColor, 0.9);
      g.beginPath();
      g.arc(cx, cy, r - 6, import_phaser3.default.Math.DegToRad(315), import_phaser3.default.Math.DegToRad(405));
      g.strokePath();
      const clamped = Math.max(0, Math.min(1, frac));
      const needleRad = import_phaser3.default.Math.DegToRad(135 + clamped * 270);
      g.lineStyle(2.5, 16708551, 1);
      g.lineBetween(cx, cy, cx + Math.cos(needleRad) * (r - 8), cy + Math.sin(needleRad) * (r - 8));
      g.fillStyle(13931572, 1);
      g.fillCircle(cx, cy, 4);
    }
    syncWindowHandle() {
      if (!window.game) return;
      window.game.state.screen = this.screenState;
      window.game.state.score = this.score;
      window.game.state.lives = this.lives;
      window.game.state.level = this.levelIndex + 1;
      window.game.state.credits = this.saveData.credits;
      window.game.state.player = {
        forceF1: this.hydro.forceF1,
        areaA1: this.hydro.areaA1,
        areaA2: this.hydro.areaA2,
        forceF2: this.hydro.forceF2,
        pressureMPa: this.hydro.pressureMPa,
        outputHeightM: this.hydro.outputHeightM,
        heat: this.hydro.heat,
        integrity: this.hydro.integrity
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.pollGamepad();
      this.advanceSimulation(dt);
      this.renderCutawayWorld();
      this.updateHudTexts();
      this.syncWindowHandle();
    }
  };

  // src/main.ts
  var phaserGame = null;
  function createGameHandle() {
    const handle = {
      state: {
        screen: "title",
        score: 0,
        lives: 3,
        level: 1,
        credits: 60,
        player: {
          forceF1: 12,
          areaA1: 10,
          areaA2: 40,
          forceF2: 48,
          pressureMPa: 1.2,
          outputHeightM: 0,
          heat: 0,
          integrity: 100
        }
      },
      sim(seconds) {
        if (!phaserGame) return;
        const garage = phaserGame.scene.getScene("GarageScene");
        if (garage && garage.scene.isActive()) {
          garage.stepDeterministic(seconds);
        }
      },
      pause() {
        if (!phaserGame) return;
        phaserGame.scene.scenes.forEach((s) => {
          if (s.scene.isActive()) s.scene.pause();
        });
      },
      resume() {
        if (!phaserGame) return;
        phaserGame.scene.scenes.forEach((s) => {
          if (s.scene.isPaused()) s.scene.resume();
        });
      }
    };
    return handle;
  }
  window.game = createGameHandle();
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#12100e",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, GarageScene]
  };
  phaserGame = new import_phaser4.default.Game(config);
  phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
  });
  phaserGame.canvas?.addEventListener("webglcontextrestored", () => {
    if (phaserGame && phaserGame.isBooted) {
      phaserGame.scale.refresh();
    }
  });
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZIaXRwOC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYXJhZ2VTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhcmFnZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FyYWdlU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5sZXQgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWUgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gY3JlYXRlR2FtZUhhbmRsZSgpOiBHYW1lSGFuZGxlIHtcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGV2ZWw6IDEsXG4gICAgICBjcmVkaXRzOiA2MCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBmb3JjZUYxOiAxMixcbiAgICAgICAgYXJlYUExOiAxMCxcbiAgICAgICAgYXJlYUEyOiA0MCxcbiAgICAgICAgZm9yY2VGMjogNDgsXG4gICAgICAgIHByZXNzdXJlTVBhOiAxLjIsXG4gICAgICAgIG91dHB1dEhlaWdodE06IDAsXG4gICAgICAgIGhlYXQ6IDAsXG4gICAgICAgIGludGVncml0eTogMTAwLFxuICAgICAgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGlmICghcGhhc2VyR2FtZSkgcmV0dXJuO1xuICAgICAgY29uc3QgZ2FyYWdlID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FyYWdlU2NlbmUnKSBhcyBHYXJhZ2VTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChnYXJhZ2UgJiYgZ2FyYWdlLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgICAgZ2FyYWdlLnN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHMpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBpZiAoIXBoYXNlckdhbWUpIHJldHVybjtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUuc2NlbmVzLmZvckVhY2goKHMpID0+IHtcbiAgICAgICAgaWYgKHMuc2NlbmUuaXNBY3RpdmUoKSkgcy5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBpZiAoIXBoYXNlckdhbWUpIHJldHVybjtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUuc2NlbmVzLmZvckVhY2goKHMpID0+IHtcbiAgICAgICAgaWYgKHMuc2NlbmUuaXNQYXVzZWQoKSkgcy5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gIH07XG4gIHJldHVybiBoYW5kbGU7XG59XG5cbndpbmRvdy5nYW1lID0gY3JlYXRlR2FtZUhhbmRsZSgpO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxMjEwMGUnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYXJhZ2VTY2VuZV0sXG59O1xuXG5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICBlLnByZXZlbnREZWZhdWx0KCk7XG59KTtcbnBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgaWYgKHBoYXNlckdhbWUgJiYgcGhhc2VyR2FtZS5pc0Jvb3RlZCkge1xuICAgIHBoYXNlckdhbWUuc2NhbGUucmVmcmVzaCgpO1xuICB9XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZm9udHNSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGFzc2V0c1JlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC42NSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCBiYXJXLCAxOCwgMHgyNjIyMWUpLnNldFN0cm9rZVN0eWxlKDIsIDB4Yzk4YTJjKTtcbiAgICBjb25zdCBmaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIGJhclcgLyAyICsgMiwgaGVpZ2h0IC8gMiwgNCwgMTQsIDB4ZjU5ZTBiKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAzMCwgJ1BSRVNTVVJJWklORyBIWURSQVVMSUNTLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVjMjZiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgKGJhclcgLSA0KSAqIHZhbCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmcuZGVzdHJveSgpO1xuICAgICAgZmlsbC5kZXN0cm95KCk7XG4gICAgICBsYWJlbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhcmFnZV9jdXRhd2F5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9nYXJhZ2VfY3V0YXdheS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21lY2hhbmljJywgJ2Fzc2V0cy9zcHJpdGVzL21lY2hhbmljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9uc3Rlcl90cnVjaycsICdhc3NldHMvc3ByaXRlcy9tb25zdGVyX3RydWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJtb3JlZF9sb2FkZXInLCAnYXNzZXRzL3Nwcml0ZXMvYXJtb3JlZF9sb2FkZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmlkZ2Vfc3BhbicsICdhc3NldHMvc3ByaXRlcy9icmlkZ2Vfc3Bhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyaWRnZV9hcmNoJywgJ2Fzc2V0cy9zcHJpdGVzL2JyaWRnZV9hcmNoLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLmFzc2V0c1JlYWR5ID0gdHJ1ZTtcbiAgICBhdWRpby5pbml0KCk7XG5cbiAgICBjb25zdCBmaW5pc2hCb290ID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdCb290U2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5mb250c1JlYWR5ID0gdHJ1ZTtcbiAgICAgIGlmICh0aGlzLmFzc2V0c1JlYWR5ICYmIHRoaXMuZm9udHNSZWFkeSkge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICAgIF0pLnRoZW4oZmluaXNoQm9vdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZpbmlzaEJvb3QoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG50eXBlIFNmeEtleSA9XG4gIHwgJ2xldmVyX2NsYW5rJ1xuICB8ICdoeWRyYXVsaWNfaGlzcydcbiAgfCAnbWV0YWxfY3JlYWsnXG4gIHwgJ3ZlbnRfc3RlYW0nXG4gIHwgJ2FsYXJtX2JlZXAnXG4gIHwgJ2N5bGluZGVyX3N3YXAnXG4gIHwgJ2xldmVsX2NsZWFyJ1xuICB8ICdkYW1hZ2VfY3J1bmNoJ1xuICB8ICd1aV9jbGljayc7XG5cbmNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIGluaXRpYWxpemVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQ6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgbnVtYmVyPj4gPSB7fTtcblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbml0aWFsaXplZCkgcmV0dXJuO1xuICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSB0cnVlO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2dhcmFnZV90aGVtZS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc2Z4Q29uZmlnOiBSZWNvcmQ8U2Z4S2V5LCB7IHZvbDogbnVtYmVyIH0+ID0ge1xuICAgICAgbGV2ZXJfY2xhbms6IHsgdm9sOiAwLjU1IH0sXG4gICAgICBoeWRyYXVsaWNfaGlzczogeyB2b2w6IDAuNDIgfSxcbiAgICAgIG1ldGFsX2NyZWFrOiB7IHZvbDogMC40OCB9LFxuICAgICAgdmVudF9zdGVhbTogeyB2b2w6IDAuNjIgfSxcbiAgICAgIGFsYXJtX2JlZXA6IHsgdm9sOiAwLjM4IH0sXG4gICAgICBjeWxpbmRlcl9zd2FwOiB7IHZvbDogMC42MCB9LFxuICAgICAgbGV2ZWxfY2xlYXI6IHsgdm9sOiAwLjY1IH0sXG4gICAgICBkYW1hZ2VfY3J1bmNoOiB7IHZvbDogMC42OCB9LFxuICAgICAgdWlfY2xpY2s6IHsgdm9sOiAwLjQ1IH0sXG4gICAgfTtcblxuICAgIChPYmplY3Qua2V5cyhzZnhDb25maWcpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2Bhc3NldHMvYXVkaW8vJHtrZXl9LndhdmBdLFxuICAgICAgICB2b2x1bWU6IHNmeENvbmZpZ1trZXldLnZvbCxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0TXVzaWMoKTogdm9pZCB7XG4gICAgdGhpcy5pbml0KCk7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdm9pZCBIb3dsZXIuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IHVubG9jayBlcnJvcnNcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgb3B0aW9ucz86IHsgcmF0ZT86IG51bWJlcjsgY29vbGRvd25Ncz86IG51bWJlcjsgdm9sdW1lPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhba2V5XTtcbiAgICBpZiAoIXNvdW5kKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCBjb29sZG93biA9IG9wdGlvbnM/LmNvb2xkb3duTXMgPz8gNjA7XG4gICAgY29uc3QgcHJldiA9IHRoaXMubGFzdFBsYXllZFtrZXldID8/IDA7XG4gICAgaWYgKG5vdyAtIHByZXYgPCBjb29sZG93bikgcmV0dXJuO1xuICAgIHRoaXMubGFzdFBsYXllZFtrZXldID0gbm93O1xuXG4gICAgY29uc3QgaWQgPSBzb3VuZC5wbGF5KCk7XG4gICAgaWYgKG9wdGlvbnM/LnJhdGUpIHtcbiAgICAgIHNvdW5kLnJhdGUob3B0aW9ucy5yYXRlLCBpZCk7XG4gICAgfVxuICAgIGlmIChvcHRpb25zPy52b2x1bWUgIT09IHVuZGVmaW5lZCkge1xuICAgICAgc291bmQudm9sdW1lKG9wdGlvbnMudm9sdW1lLCBpZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2aWduZXR0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1lY2hhbmljITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRydWNrITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJ0QnRuSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHByaXZhdGUgc3RhcnRCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB9XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dhcmFnZV9jdXRhd2F5Jykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5waXBlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm1lY2hhbmljID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21lY2hhbmljJykuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgdGhpcy50cnVjayA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtb25zdGVyX3RydWNrJykuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgdGhpcy52aWduZXR0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYnVpbGRUaXRsZVVJKCk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVVSSgpOiB2b2lkIHtcbiAgICAvLyBEaWVnZXRpYyByaXZldGVkIHN0ZWVsIGhlYWRlciBwbGF0ZVxuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgxNDEyMTAsIDAuODYpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtMzEwLCAtMTQ4LCA2MjAsIDI5NiwgMTApO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgzLCAweGQ0OTQzNCwgMC45NSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLTMxMCwgLTE0OCwgNjIwLCAyOTYsIDEwKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMSwgMHg1YzQ2MjgsIDAuOCk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLTMwMiwgLTE0MCwgNjA0LCAyODAsIDYpO1xuXG4gICAgLy8gQ29ybmVyIGJyYXNzIHJpdmV0c1xuICAgIGNvbnN0IHJpdmV0cyA9IFtcbiAgICAgIFstMjkyLCAtMTMwXSxcbiAgICAgIFsyOTIsIC0xMzBdLFxuICAgICAgWy0yOTIsIDEzMF0sXG4gICAgICBbMjkyLCAxMzBdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiByaXZldHMpIHtcbiAgICAgIHBsYXRlLmZpbGxTdHlsZSgweGQ5OWIzOCwgMSk7XG4gICAgICBwbGF0ZS5maWxsQ2lyY2xlKHJ4LCByeSwgNSk7XG4gICAgICBwbGF0ZS5maWxsU3R5bGUoMHg1YTNiMTAsIDEpO1xuICAgICAgcGxhdGUuZmlsbENpcmNsZShyeCArIDEsIHJ5ICsgMSwgMik7XG4gICAgfVxuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTExMiwgJ0hZRFJBVUxJQyBIRUFWWSBMSUZURVIgXHUyMDIyIFBBU0NBTFx1MjAxOVMgUFJJTkNJUExFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjQsICdQUkVTU1VSRSBMSUZUIEdBUkFHRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkYycsXG4gICAgICAgIHN0cm9rZTogJyMxYTEyMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZm9ybXVsYVBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmb3JtdWxhUGxhdGUuZmlsbFN0eWxlKDB4MWYxOTEyLCAwLjk1KTtcbiAgICBmb3JtdWxhUGxhdGUuZmlsbFJvdW5kZWRSZWN0KC0yMzUsIC0yNCwgNDcwLCA0MiwgNik7XG4gICAgZm9ybXVsYVBsYXRlLmxpbmVTdHlsZSgyLCAweGY1OWUwYiwgMC43NSk7XG4gICAgZm9ybXVsYVBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC0yMzUsIC0yNCwgNDcwLCA0MiwgNik7XG5cbiAgICBjb25zdCBmb3JtdWxhVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMywgJ1AgPSBGXHUyMDgxIC8gQVx1MjA4MSA9IEZcdTIwODIgLyBBXHUyMDgyICAgXHUyMDIyICAgRlx1MjA4MiA9IEZcdTIwODEgXHUwMEQ3IChBXHUyMDgyIC8gQVx1MjA4MSknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDM4LFxuICAgICAgICAnTWF0Y2ggaW5wdXQgZm9yY2UgJiBjeWxpbmRlciBhcmVhIHJhdGlvcyB0byBsaWZ0IG1vbnN0ZXIgdHJ1Y2tzXFxuYW5kIGRlbGljYXRlIHN0ZWVsIGJyaWRnZSBzcGFucyB3aXRob3V0IG92ZXJoZWF0aW5nIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkZGQwJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oZmFsc2UpO1xuXG4gICAgdGhpcy5zdGFydEJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwMiwgJ1NUQVJUIFNISUZUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWIxMzA3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YXJ0QnRuSGl0ID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDEwMiwgMjQwLCA1NilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLmRyYXdTdGFydEJ1dHRvbih0cnVlKSlcbiAgICAgIC5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMudWlDb250YWluZXIuYWRkKFtcbiAgICAgIHBsYXRlLFxuICAgICAgYmFkZ2UsXG4gICAgICB0aXRsZSxcbiAgICAgIGZvcm11bGFQbGF0ZSxcbiAgICAgIGZvcm11bGFUZXh0LFxuICAgICAgZGVzYyxcbiAgICAgIHRoaXMuc3RhcnRCdG5CZyxcbiAgICAgIHRoaXMuc3RhcnRCdG5MYWJlbCxcbiAgICAgIHRoaXMuc3RhcnRCdG5IaXQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFydEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGwgPSBob3ZlciA/IDB4ZmJiZjI0IDogMHhlMDk2MjI7XG4gICAgY29uc3QgYm9yZGVyID0gaG92ZXIgPyAweGZmZjNjNCA6IDB4ZmRlNjhhO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoMHg0YTJjMDgsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoLTEyMCwgNzgsIDI0MCwgNTQsIDgpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMTIwLCA3NCwgMjQwLCA1NCwgOCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmxpbmVTdHlsZSgyLCBib3JkZXIsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTIwLCA3NCwgMjQwLCA1NCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0TXVzaWMoKTtcbiAgICBhdWRpby5wbGF5KCdsZXZlcl9jbGFuaycpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhcmFnZVNjZW5lJywgeyBsZXZlbEluZGV4OiAwLCByZXNldFJ1bjogdHJ1ZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25SZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGVCZyA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNjYWxlQmcpO1xuXG4gICAgY29uc3QgZmxvb3JZID0gaCAqIDAuODA7XG4gICAgY29uc3Qgc3ByaXRlU2NhbGUgPSBNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCk7XG4gICAgdGhpcy5tZWNoYW5pYy5zZXRQb3NpdGlvbih3ICogMC4xNiwgZmxvb3JZKS5zZXRTY2FsZSgwLjYyICogc3ByaXRlU2NhbGUpO1xuICAgIHRoaXMudHJ1Y2suc2V0UG9zaXRpb24odyAqIDAuNzgsIGZsb29yWSkuc2V0U2NhbGUoMC42NiAqIHNwcml0ZVNjYWxlKTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIGdyYWRpZW50IGJhY2tkcm9wIGZvciBjcmlzcCB0aXRsZSBsZWdpYmlsaXR5XG4gICAgdGhpcy52aWduZXR0ZS5jbGVhcigpO1xuICAgIHRoaXMudmlnbmV0dGUuZmlsbFN0eWxlKDB4MGMwYTA4LCAwLjQyKTtcbiAgICB0aGlzLnZpZ25ldHRlLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgdWlTY2FsZSA9IE1hdGgubWluKDEsICh3IC0gNDApIC8gNjQwLCAoaCAtIDQwKSAvIDM0MCk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC40Nikuc2V0U2NhbGUodWlTY2FsZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGRlbHRhIC8gMTAwMDtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgZmxvb3JZID0gaCAqIDAuODA7XG5cbiAgICAvLyBHZW50bGUgbGl2ZSBoeWRyYXVsaWMgYnJlYXRoaW5nIG9uIHRoZSBtb25zdGVyIHRydWNrICYgYW1iZXIgcGlwZSBnbG93XG4gICAgY29uc3QgbGlmdEJvYiA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjgpICogODtcbiAgICB0aGlzLnRydWNrLnkgPSBmbG9vclkgLSAxOCArIGxpZnRCb2I7XG5cbiAgICB0aGlzLnBpcGVHZnguY2xlYXIoKTtcbiAgICBjb25zdCBwaXBlWSA9IGggKiAwLjg5O1xuICAgIGNvbnN0IGxlZnRYID0gdyAqIDAuMjQ7XG4gICAgY29uc3QgcmlnaHRYID0gdyAqIDAuNzg7XG4gICAgLy8gU3RlZWwgcGlwZSBob3VzaW5nXG4gICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgyMiwgMHgyYTI2MjIsIDEpO1xuICAgIHRoaXMucGlwZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLnBpcGVHZngubW92ZVRvKGxlZnRYLCBmbG9vclkgLSAyNSk7XG4gICAgdGhpcy5waXBlR2Z4LmxpbmVUbyhsZWZ0WCwgcGlwZVkpO1xuICAgIHRoaXMucGlwZUdmeC5saW5lVG8ocmlnaHRYLCBwaXBlWSk7XG4gICAgdGhpcy5waXBlR2Z4LmxpbmVUbyhyaWdodFgsIGZsb29yWSAtIDI1ICsgbGlmdEJvYik7XG4gICAgdGhpcy5waXBlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEdsb3dpbmcgYW1iZXIgb2lsIGNvcmVcbiAgICBjb25zdCBwdWxzZSA9IDAuNzggKyAwLjIyICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMuNSk7XG4gICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgxMiwgMHhmNTllMGIsIHB1bHNlKTtcbiAgICB0aGlzLnBpcGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5waXBlR2Z4Lm1vdmVUbyhsZWZ0WCwgZmxvb3JZIC0gMjUpO1xuICAgIHRoaXMucGlwZUdmeC5saW5lVG8obGVmdFgsIHBpcGVZKTtcbiAgICB0aGlzLnBpcGVHZngubGluZVRvKHJpZ2h0WCwgcGlwZVkpO1xuICAgIHRoaXMucGlwZUdmeC5saW5lVG8ocmlnaHRYLCBmbG9vclkgLSAyNSArIGxpZnRCb2IpO1xuICAgIHRoaXMucGlwZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBGbG93aW5nIG9pbCBidWJibGVzXG4gICAgdGhpcy5waXBlR2Z4LmZpbGxTdHlsZSgweGZlZjA4YSwgMC45KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgZnJhYyA9ICgodGhpcy5hbmltVGltZSAqIDAuMjIgKyBpIC8gNikgJSAxKTtcbiAgICAgIGNvbnN0IGJ4ID0gbGVmdFggKyAocmlnaHRYIC0gbGVmdFgpICogZnJhYztcbiAgICAgIHRoaXMucGlwZUdmeC5maWxsQ2lyY2xlKGJ4LCBwaXBlWSwgMy41KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENPT0xJTkdfQ09TVFMsIENZTElOREVSUywgZ2V0Q3lsaW5kZXJCeUlkLCBJTlBVVF9BUkVBX0ExX0NNMiwgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IGNyZWF0ZUluaXRpYWxIeWRyYXVsaWNTdGF0ZSwgTE9DS19IT0xEX1NFQ09ORFMsIHJlY2FsY1Bhc2NhbCwgc3RlcEh5ZHJhdWxpY1BoeXNpY3MgfSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDeWxpbmRlckRlZiwgSHlkcmF1bGljU3RhdGUsIExldmVsRGVmLCBTYXZlRGF0YSwgU2NyZWVuU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR2FyYWdlU2NlbmVEYXRhIHtcbiAgbGV2ZWxJbmRleD86IG51bWJlcjtcbiAgcmVzZXRSdW4/OiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgR2FyYWdlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBSdW4gJiBwcm9ncmVzc2lvbiBzdGF0ZVxuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCBvd25lZEN5bGluZGVyczogWy4uLkRFRkFVTFRfU0FWRS5vd25lZEN5bGluZGVyc10gfTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEN5bGluZGVySWQgPSAnY3lsXzQwJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBmbG93UGhhc2UgPSAwO1xuXG4gIC8vIEh5ZHJhdWxpYyBzdGF0ZVxuICBwcml2YXRlIGh5ZHJvITogSHlkcmF1bGljU3RhdGU7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1lY2hhbmljITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxvYWRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGV2ZXJab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gSFVEIGVsZW1lbnRzXG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxldmVsVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3JlZGl0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBpbnRlZ3JpdHlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZm9ybXVsYVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGF0dXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXVnZVByZXNzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYXVnZVRlbXBMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJ1bGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhMVdvcmxkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhMldvcmxkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBJbnRlcmFjdGl2ZSBjb250cm9sIGNvbnNvbGUgZWxlbWVudHNcbiAgcHJpdmF0ZSBjb25zb2xlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZjFSZWFkb3V0VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5UZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3lsQnV0dG9uczogeyBpZDogc3RyaW5nOyBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzOyBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7IHpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lOyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgcHVtcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlbnRCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsb3dlckJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIElucHV0IGZsYWdzXG4gIHByaXZhdGUgaXNEcmFnZ2luZ0xldmVyID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBvaW50ZXJZID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nTWFudWFsTGV2ZXJEZWx0YSA9IDA7XG4gIHByaXZhdGUga2V5UHVtcCA9IGZhbHNlO1xuICBwcml2YXRlIGtleVZlbnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBrZXlMb3dlciA9IGZhbHNlO1xuICBwcml2YXRlIGJ0blB1bXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBidG5WZW50ID0gZmFsc2U7XG4gIHByaXZhdGUgYnRuTG93ZXIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYWRQcmV2QnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gUGFydGljbGVzICYgY2FtZXJhIHNoYWtlXG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuXG4gIC8vIENhY2hlZCBsYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSBsYXlvdXRHZW8gPSB7XG4gICAgdzogMTI4MCxcbiAgICBoOiA3MjAsXG4gICAgdG9wQmFySDogNDgsXG4gICAgZm9ybXVsYUJhclk6IDU0LFxuICAgIGZvcm11bGFCYXJIOiAzOCxcbiAgICBjb25zb2xlSDogMTA4LFxuICAgIGZsb29yWTogNDcwLFxuICAgIHBpdFk6IDU2MCxcbiAgICBsZWZ0Q3lsWDogMjkwLFxuICAgIHJpZ2h0Q3lsWDogODkwLFxuICAgIGdhdWdlQ2VudGVyWDogNTg1LFxuICAgIGdhdWdlWTogNDMwLFxuICAgIGxldmVyUGl2b3RYOiAyMTUsXG4gICAgbGV2ZXJQaXZvdFk6IDQ0OCxcbiAgICBsZXZlckxlbjogODgsXG4gICAgbWF4TGlmdFB4OiAyMDAsXG4gICAgc3ByaXRlU2NhbGU6IDEsXG4gICAgY29tcGFjdDogZmFsc2UsXG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYXJhZ2VTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogR2FyYWdlU2NlbmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGRhdGE/LmxldmVsSW5kZXggPz8gMCkpO1xuICAgIGlmIChkYXRhPy5yZXNldFJ1bikge1xuICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICB0aGlzLmxpdmVzID0gMztcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgb3duZWRDeWxpbmRlcnM6IFsuLi5ERUZBVUxUX1NBVkUub3duZWRDeWxpbmRlcnNdIH07XG4gICAgICB0aGlzLnNlbGVjdGVkQ3lsaW5kZXJJZCA9ICdjeWxfNDAnO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5mbG93UGhhc2UgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5pc0RyYWdnaW5nTGV2ZXIgPSBmYWxzZTtcbiAgICB0aGlzLnBlbmRpbmdNYW51YWxMZXZlckRlbHRhID0gMDtcbiAgICB0aGlzLmtleVB1bXAgPSBmYWxzZTtcbiAgICB0aGlzLmtleVZlbnQgPSBmYWxzZTtcbiAgICB0aGlzLmtleUxvd2VyID0gZmFsc2U7XG4gICAgdGhpcy5idG5QdW1wID0gZmFsc2U7XG4gICAgdGhpcy5idG5WZW50ID0gZmFsc2U7XG4gICAgdGhpcy5idG5Mb3dlciA9IGZhbHNlO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDA7XG4gICAgdGhpcy5mMVJlYWRvdXRUZXh0ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5jeWxCdXR0b25zID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgY3JlZGl0cy9jeWxpbmRlcnMgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnR2FyYWdlU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgLy8gTWVyZ2Ugb3duZWQgY3lsaW5kZXJzICYgY29vbGluZyBpZiBoaWdoZXIgdGhhbiBkZWZhdWx0XG4gICAgICBmb3IgKGNvbnN0IGNpZCBvZiBsb2FkZWQub3duZWRDeWxpbmRlcnMpIHtcbiAgICAgICAgaWYgKCF0aGlzLnNhdmVEYXRhLm93bmVkQ3lsaW5kZXJzLmluY2x1ZGVzKGNpZCkpIHtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLm93bmVkQ3lsaW5kZXJzLnB1c2goY2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zYXZlRGF0YS5jcmVkaXRzID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5jcmVkaXRzLCBsb2FkZWQuY3JlZGl0cyk7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvb2xpbmdMZXZlbCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuY29vbGluZ0xldmVsLCBsb2FkZWQuY29vbGluZ0xldmVsKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIGxvYWRlZC5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy5yZWZyZXNoQ3lsaW5kZXJCdXR0b25zKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dhcmFnZV9jdXRhd2F5Jykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tZWNoYW5pYyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtZWNoYW5pYycpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMubG9hZFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRoaXMuY3VycmVudExldmVsKCkuc3ByaXRlS2V5KS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFdvcmxkIGxhYmVscyBmb3IgQTEsIEEyLCBnYXVnZXMsIGFuZCBjbGVhcmFuY2UgcnVsZXJcbiAgICB0aGlzLmExV29ybGRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQVx1MjA4MSA9IDEwIGNtXHUwMEIyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmRlNjhhJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMTUxMGNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5hMldvcmxkTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FcdTIwODIgPSA0MCBjbVx1MDBCMiAoNFx1MDBENyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWExNTEwY2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdhdWdlUHJlc3NMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMS4yMCBNUGEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTQxMTBlZTAnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdhdWdlVGVtcExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwJSBURU1QJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE0MTEwZWUwJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5ydWxlckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwLjAwIG0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWMxODE0ZWUnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBsZXZlciBkcmFnIHpvbmUgaW4gd29ybGQgc3BhY2VcbiAgICB0aGlzLmxldmVyWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTIwLCAxNDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmxldmVyWm9uZS5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRNdXNpYygpO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nTGV2ZXIgPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBwdHIueTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2xldmVyX2NsYW5rJywgeyBjb29sZG93bk1zOiAxNDAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ0xldmVyIHx8ICFwdHIuaXNEb3duIHx8IHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgY29uc3QgZHkgPSBwdHIueSAtIHRoaXMubGFzdFBvaW50ZXJZO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlclkgPSBwdHIueTtcbiAgICAgIGlmIChkeSA+IDApIHtcbiAgICAgICAgdGhpcy5wZW5kaW5nTWFudWFsTGV2ZXJEZWx0YSArPSBkeSAvIDExMDtcbiAgICAgIH0gZWxzZSBpZiAoZHkgPCAtMikge1xuICAgICAgICB0aGlzLmh5ZHJvLmxldmVyQW5nbGUgPSBNYXRoLm1heCgwLCB0aGlzLmh5ZHJvLmxldmVyQW5nbGUgKyBkeSAvIDExMCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdMZXZlciA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5QdW1wID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blZlbnQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuTG93ZXIgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8vIEhVRCBncmFwaGljcyAmIHRvcCB0ZXh0c1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5sZXZlbFRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLmNyZWRpdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U1ZGRkMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLmludGVncml0eVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzRhZGU4MCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSk7XG5cbiAgICB0aGlzLmZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5zdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgdGhpcy5oaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNkNmNiYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjEpO1xuXG4gICAgLy8gQ29uc29sZSAmIE1vZGFsIGNvbnRhaW5lcnNcbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBsZXZlbCBwaHlzaWNzXG4gICAgdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG5cbiAgICAvLyBCdWlsZCBpbnRlcmFjdGl2ZSBjb250cm9scyAmIGtleWJvYXJkIGJpbmRpbmdzXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudExldmVsKCk6IExldmVsRGVmIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF0gPz8gTEVWRUxTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuXG4gICAgLy8gQXV0by1zZWxlY3QgdGhlIHdpZGVzdCBvd25lZCBjeWxpbmRlciB0aGF0IG1ha2VzIHNlbnNlLCBvciBrZWVwIGN1cnJlbnQgaWYgb3duZWRcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEub3duZWRDeWxpbmRlcnMuaW5jbHVkZXModGhpcy5zZWxlY3RlZEN5bGluZGVySWQpKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ3lsaW5kZXJJZCA9ICdjeWxfNDAnO1xuICAgIH1cbiAgICBjb25zdCBjeWwgPSBnZXRDeWxpbmRlckJ5SWQodGhpcy5zZWxlY3RlZEN5bGluZGVySWQpO1xuICAgIC8vIFN0YXJ0IEYxIHNsaWdodGx5IGJlbG93IG9yIG5lYXIgb3B0aW1hbCBzbyBwbGF5ZXIgaW1tZWRpYXRlbHkgZW5nYWdlcyB3aXRoIFBhc2NhbCBtYXRoXG4gICAgY29uc3QgaWRlYWxGMSA9IE1hdGguY2VpbCgobHZsLmxvYWRXZWlnaHRLTiAvIChjeWwuYXJlYUNtMiAvIElOUFVUX0FSRUFfQTFfQ00yKSkgKiAwLjkpO1xuICAgIGNvbnN0IHN0YXJ0RjEgPSBNYXRoLm1heCg1LCBNYXRoLm1pbigzMCwgaWRlYWxGMSkpO1xuXG4gICAgdGhpcy5oeWRybyA9IGNyZWF0ZUluaXRpYWxIeWRyYXVsaWNTdGF0ZShjeWwuYXJlYUNtMiwgc3RhcnRGMSk7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGlmICh0aGlzLmxvYWRTcHJpdGUpIHtcbiAgICAgIHRoaXMubG9hZFNwcml0ZS5zZXRUZXh0dXJlKGx2bC5zcHJpdGVLZXkpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0TXVzaWMoKTtcbiAgICAgIGlmICghdGhpcy5rZXlQdW1wKSBhdWRpby5wbGF5KCdsZXZlcl9jbGFuaycsIHsgY29vbGRvd25NczogMTIwIH0pO1xuICAgICAgdGhpcy5rZXlQdW1wID0gdHJ1ZTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5dXAtU1BBQ0UnLCAoKSA9PiB7XG4gICAgICB0aGlzLmtleVB1bXAgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgICBpZiAoIXRoaXMua2V5UHVtcCkgYXVkaW8ucGxheSgnbGV2ZXJfY2xhbmsnLCB7IGNvb2xkb3duTXM6IDEyMCB9KTtcbiAgICAgIHRoaXMua2V5UHVtcCA9IHRydWU7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleXVwLURPV04nLCAoKSA9PiB7XG4gICAgICB0aGlzLmtleVB1bXAgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVYnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgICB0aGlzLmtleVZlbnQgPSB0cnVlO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXl1cC1WJywgKCkgPT4ge1xuICAgICAgdGhpcy5rZXlWZW50ID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRNdXNpYygpO1xuICAgICAgdGhpcy5rZXlMb3dlciA9IHRydWU7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleXVwLVInLCAoKSA9PiB7XG4gICAgICB0aGlzLmtleUxvd2VyID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1MRUZUJywgKCkgPT4gdGhpcy5hZGp1c3RGMSgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUEnLCAoKSA9PiB0aGlzLmFkanVzdEYxKC0xKSk7XG4gICAga2Iub24oJ2tleWRvd24tUklHSFQnLCAoKSA9PiB0aGlzLmFkanVzdEYxKDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1EJywgKCkgPT4gdGhpcy5hZGp1c3RGMSgxKSk7XG4gICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHRoaXMuYWRqdXN0RjEoLTUpKTtcbiAgICBrYi5vbigna2V5ZG93bi1FJywgKCkgPT4gdGhpcy5hZGp1c3RGMSg1KSk7XG5cbiAgICBjb25zdCBudW1LZXlzID0gWydPTkUnLCAnVFdPJywgJ1RIUkVFJywgJ0ZPVVInLCAnRklWRScsICdTSVgnXTtcbiAgICBudW1LZXlzLmZvckVhY2goKGssIGlkeCkgPT4ge1xuICAgICAga2Iub24oYGtleWRvd24tJHtrfWAsICgpID0+IHtcbiAgICAgICAgY29uc3QgY3lsID0gQ1lMSU5ERVJTW2lkeF07XG4gICAgICAgIGlmIChjeWwpIHRoaXMuc2VsZWN0Q3lsaW5kZXIoY3lsLmlkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGp1c3RGMShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0TXVzaWMoKTtcbiAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoNCwgTWF0aC5taW4oMzYsIHRoaXMuaHlkcm8uZm9yY2VGMSArIGRlbHRhKSk7XG4gICAgaWYgKG5leHQgIT09IHRoaXMuaHlkcm8uZm9yY2VGMSkge1xuICAgICAgdGhpcy5oeWRyby5mb3JjZUYxID0gbmV4dDtcbiAgICAgIHJlY2FsY1Bhc2NhbCh0aGlzLmh5ZHJvKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgeyByYXRlOiBkZWx0YSA+IDAgPyAxLjA4IDogMC45MiB9KTtcbiAgICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Q3lsaW5kZXIoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLm93bmVkQ3lsaW5kZXJzLmluY2x1ZGVzKGlkKSkge1xuICAgICAgdGhpcy5vcGVuU2hvcE1vZGFsKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDeWxpbmRlcklkID09PSBpZCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRDeWxpbmRlcklkID0gaWQ7XG4gICAgY29uc3QgY3lsID0gZ2V0Q3lsaW5kZXJCeUlkKGlkKTtcbiAgICB0aGlzLmh5ZHJvLmFyZWFBMiA9IGN5bC5hcmVhQ20yO1xuICAgIHJlY2FsY1Bhc2NhbCh0aGlzLmh5ZHJvKTtcbiAgICBhdWRpby5wbGF5KCdjeWxpbmRlcl9zd2FwJyk7XG4gICAgdGhpcy5yZWZyZXNoQ3lsaW5kZXJCdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgODgwO1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDAgOiA0ODtcbiAgICBjb25zdCBmb3JtdWxhQmFyWSA9IHRvcEJhckggKyA0O1xuICAgIGNvbnN0IGZvcm11bGFCYXJIID0gY29tcGFjdCA/IDMwIDogMzg7XG4gICAgY29uc3QgY29uc29sZUggPSBjb21wYWN0ID8gOTIgOiAxMDY7XG5cbiAgICBjb25zdCBwbGF5YWJsZVRvcCA9IGZvcm11bGFCYXJZICsgZm9ybXVsYUJhckggKyA4O1xuICAgIGNvbnN0IHBsYXlhYmxlQm90dG9tID0gaCAtIGNvbnNvbGVIIC0gODtcbiAgICBjb25zdCBwbGF5YWJsZUggPSBNYXRoLm1heCgxODAsIHBsYXlhYmxlQm90dG9tIC0gcGxheWFibGVUb3ApO1xuXG4gICAgY29uc3QgZmxvb3JZID0gcGxheWFibGVUb3AgKyBwbGF5YWJsZUggKiAwLjY4O1xuICAgIGNvbnN0IHBpdFkgPSBwbGF5YWJsZUJvdHRvbSAtIDE2O1xuICAgIGNvbnN0IG1heExpZnRQeCA9IE1hdGgubWF4KDg0LCBwbGF5YWJsZUggKiAwLjQ0KTtcblxuICAgIGNvbnN0IGxlZnRDeWxYID0gTWF0aC5tYXgoMTUwLCB3ICogMC4yMyk7XG4gICAgY29uc3QgcmlnaHRDeWxYID0gTWF0aC5taW4odyAtIDE3NSwgdyAqIDAuNzIpO1xuICAgIGNvbnN0IGdhdWdlQ2VudGVyWCA9IChsZWZ0Q3lsWCArIHJpZ2h0Q3lsWCkgKiAwLjU7XG4gICAgY29uc3QgZ2F1Z2VZID0gZmxvb3JZIC0gTWF0aC5taW4oNTgsIHBsYXlhYmxlSCAqIDAuMTQpO1xuICAgIGNvbnN0IGxldmVyUGl2b3RYID0gbGVmdEN5bFggLSAoY29tcGFjdCA/IDY0IDogODQpO1xuICAgIGNvbnN0IGxldmVyUGl2b3RZID0gZmxvb3JZIC0gMTI7XG4gICAgY29uc3QgbGV2ZXJMZW4gPSBjb21wYWN0ID8gNjYgOiA4NjtcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKTtcblxuICAgIHRoaXMubGF5b3V0R2VvID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICB0b3BCYXJILFxuICAgICAgZm9ybXVsYUJhclksXG4gICAgICBmb3JtdWxhQmFySCxcbiAgICAgIGNvbnNvbGVILFxuICAgICAgZmxvb3JZLFxuICAgICAgcGl0WSxcbiAgICAgIGxlZnRDeWxYLFxuICAgICAgcmlnaHRDeWxYLFxuICAgICAgZ2F1Z2VDZW50ZXJYLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgbGV2ZXJQaXZvdFgsXG4gICAgICBsZXZlclBpdm90WSxcbiAgICAgIGxldmVyTGVuLFxuICAgICAgbWF4TGlmdFB4LFxuICAgICAgc3ByaXRlU2NhbGUsXG4gICAgICBjb21wYWN0LFxuICAgIH07XG5cbiAgICAvLyBTY2FsZSBiYWNrZ3JvdW5kIHRvIGNvdmVyIGZ1bGwgdmlld3BvcnRcbiAgICBjb25zdCBzY2FsZUJnID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoc2NhbGVCZyk7XG5cbiAgICAvLyBQb3NpdGlvbiBtZWNoYW5pYyBuZXh0IHRvIGJyYXNzIGxldmVyXG4gICAgY29uc3QgbWVjaFNjYWxlID0gTWF0aC5tYXgoMC4zMiwgTWF0aC5taW4oMC42Miwgc3ByaXRlU2NhbGUgKiAwLjU0KSk7XG4gICAgdGhpcy5tZWNoYW5pYy5zZXRQb3NpdGlvbihsZXZlclBpdm90WCAtIChjb21wYWN0ID8gMzAgOiA0MiksIGZsb29yWSArIDIpLnNldFNjYWxlKG1lY2hTY2FsZSk7XG5cbiAgICAvLyBMZXZlciBkcmFnIHpvbmVcbiAgICB0aGlzLmxldmVyWm9uZS5zZXRQb3NpdGlvbihsZXZlclBpdm90WCArIDE4LCBsZXZlclBpdm90WSAtIGxldmVyTGVuICogMC40NSkuc2V0U2l6ZSgxMjAsIDE0MCk7XG5cbiAgICAvLyBQb3NpdGlvbiB0b3AgSFVEIHRleHRzXG4gICAgY29uc3QgbGVmdFNhZmUgPSBjb21wYWN0ID8gNTIgOiAyMDsgLy8gbGVhdmUgcm9vbSBmb3IgaG9zdCBQbGF5IG1lbnUgb24gcGhvbmVzXG4gICAgY29uc3QgdG9wQ2VudGVyWSA9IHRvcEJhckggKiAwLjU7XG4gICAgdGhpcy5sZXZlbFRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlLCB0b3BDZW50ZXJZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTdweCcpO1xuXG4gICAgdGhpcy5jcmVkaXRzVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUyLCB0b3BDZW50ZXJZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC42NCwgdG9wQ2VudGVyWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcblxuICAgIHRoaXMuaW50ZWdyaXR5VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjc3LCB0b3BDZW50ZXJZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgdGhpcy5mb3JtdWxhVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAwLjUsIGZvcm11bGFCYXJZICsgZm9ybXVsYUJhckggKiAwLjUpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG5cbiAgICB0aGlzLnN0YXR1c1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBmb3JtdWxhQmFyWSArIGZvcm11bGFCYXJIICsgKGNvbXBhY3QgPyAxMiA6IDE2KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcblxuICAgIHRoaXMuaGludFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41LCBmb3JtdWxhQmFyWSArIGZvcm11bGFCYXJIICsgKGNvbXBhY3QgPyAyNiA6IDM0KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFZpc2libGUoIWNvbXBhY3QpO1xuXG4gICAgLy8gUmVidWlsZCBib3R0b20gY29udHJvbCBjb25zb2xlICYgdG9wLXJpZ2h0IGJ1dHRvbnMgY2xlYW5seSBmb3IgdGhpcyB2aWV3cG9ydFxuICAgIHRoaXMuYnVpbGRDb250cm9sQ29uc29sZSgpO1xuICAgIHRoaXMuZHJhd0h1ZENocm9tZSgpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcblxuICAgIC8vIFJlcG9zaXRpb24gbW9kYWwgaWYgb3BlblxuICAgIGlmICh0aGlzLm1vZGFsQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgIGNvbnN0IG1TY2FsZSA9IE1hdGgubWluKDEsICh3IC0gMjgpIC8gNjYwLCAoaCAtIDI4KSAvIDQxMCk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUobVNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdWRDaHJvbWUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCB0b3BCYXJILCBmb3JtdWxhQmFyWSwgZm9ybXVsYUJhckggfSA9IHRoaXMubGF5b3V0R2VvO1xuICAgIHRoaXMuaHVkR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBUb3AgYmFyXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTQxMjEwLCAwLjkyKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUmVjdCgwLCAwLCB3LCB0b3BCYXJIKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lU3R5bGUoMiwgMHhiODdiMjIsIDAuODUpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcEJhckgsIHcsIHRvcEJhckgpO1xuXG4gICAgLy8gRm9ybXVsYSBiYXJcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgxYjE3MTMsIDAuODgpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdCgxNCwgZm9ybXVsYUJhclksIHcgLSAyOCwgZm9ybXVsYUJhckgsIDYpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgxLCAweGQ0OTQzNCwgMC43KTtcbiAgICB0aGlzLmh1ZEdmeC5zdHJva2VSb3VuZGVkUmVjdCgxNCwgZm9ybXVsYUJhclksIHcgLSAyOCwgZm9ybXVsYUJhckgsIDYpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvbnRyb2xDb25zb2xlKCk6IHZvaWQge1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5jeWxCdXR0b25zID0gW107XG5cbiAgICBjb25zdCB7IHcsIGgsIHRvcEJhckgsIGNvbnNvbGVILCBjb21wYWN0IH0gPSB0aGlzLmxheW91dEdlbztcbiAgICBjb25zdCBjeSA9IGggLSBjb25zb2xlSDtcblxuICAgIC8vIFRvcC1yaWdodCBTSE9QICYgTVVURSBidXR0b25zXG4gICAgY29uc3QgdG9wQnRuSCA9IGNvbXBhY3QgPyAzMCA6IDM0O1xuICAgIGNvbnN0IHRvcEJ0blkgPSAodG9wQmFySCAtIHRvcEJ0bkgpICogMC41O1xuICAgIGNvbnN0IG11dGVXID0gY29tcGFjdCA/IDUyIDogNjQ7XG4gICAgY29uc3Qgc2hvcFcgPSBjb21wYWN0ID8gNjQgOiA4NDtcbiAgICBjb25zdCBtdXRlWCA9IHcgLSAxMiAtIG11dGVXO1xuICAgIGNvbnN0IHNob3BYID0gbXV0ZVggLSA4IC0gc2hvcFc7XG5cbiAgICBjb25zdCBzaG9wQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNob3BCZy5maWxsU3R5bGUoMHgzYTJhMTQsIDEpO1xuICAgIHNob3BCZy5maWxsUm91bmRlZFJlY3Qoc2hvcFgsIHRvcEJ0blksIHNob3BXLCB0b3BCdG5ILCA1KTtcbiAgICBzaG9wQmcubGluZVN0eWxlKDEuNSwgMHhmNTllMGIsIDEpO1xuICAgIHNob3BCZy5zdHJva2VSb3VuZGVkUmVjdChzaG9wWCwgdG9wQnRuWSwgc2hvcFcsIHRvcEJ0bkgsIDUpO1xuICAgIGNvbnN0IHNob3BUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2hvcFggKyBzaG9wVyAvIDIsIHRvcEJ0blkgKyB0b3BCdG5IIC8gMiwgJ1VQR1JBREVTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHNob3Bab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKHNob3BYICsgc2hvcFcgLyAyLCB0b3BCdG5ZICsgdG9wQnRuSCAvIDIsIHNob3BXLCB0b3BCdG5IKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0TXVzaWMoKTtcbiAgICAgICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgICAgIHRoaXMub3BlblNob3BNb2RhbChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBtdXRlQmcuZmlsbFN0eWxlKDB4MjYyMzIwLCAxKTtcbiAgICBtdXRlQmcuZmlsbFJvdW5kZWRSZWN0KG11dGVYLCB0b3BCdG5ZLCBtdXRlVywgdG9wQnRuSCwgNSk7XG4gICAgbXV0ZUJnLmxpbmVTdHlsZSgxLjUsIDB4OGE3OTYyLCAxKTtcbiAgICBtdXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVgsIHRvcEJ0blksIG11dGVXLCB0b3BCdG5ILCA1KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG11dGVYICsgbXV0ZVcgLyAyLCB0b3BCdG5ZICsgdG9wQnRuSCAvIDIsIGF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTVkZGQwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgbXV0ZVpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUobXV0ZVggKyBtdXRlVyAvIDIsIHRvcEJ0blkgKyB0b3BCdG5IIC8gMiwgbXV0ZVcsIHRvcEJ0bkgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLm11dGVCdG5UZXh0Py5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCBPTicpO1xuICAgICAgfSk7XG5cbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtzaG9wQmcsIHNob3BUeHQsIHNob3Bab25lLCBtdXRlQmcsIHRoaXMubXV0ZUJ0blRleHQsIG11dGVab25lXSk7XG5cbiAgICAvLyBDb25zb2xlIGJhY2tkcm9wIHBsYXRlXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDE2MTMxMCwgMC45Nik7XG4gICAgYmcuZmlsbFJlY3QoMCwgY3ksIHcsIGNvbnNvbGVIKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhiODdiMjIsIDAuOSk7XG4gICAgYmcubGluZUJldHdlZW4oMCwgY3ksIHcsIGN5KTtcbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKGJnKTtcblxuICAgIC8vIDMgbm9uLW92ZXJsYXBwaW5nIGNvbnNvbGUgcGFuZWxzOlxuICAgIC8vIExlZnQgKDI5JSk6IEYxIElucHV0IFdlaWdodCBDb250cm9sc1xuICAgIC8vIENlbnRlciAoMzclKTogQTIgQ3lsaW5kZXIgU2VsZWN0b3JcbiAgICAvLyBSaWdodCAoMzQlKTogUFVNUCAvIFZFTlQgLyBMT1dFUiBBY3Rpb24gQ29udHJvbHNcbiAgICBjb25zdCBwYWQgPSAxMDtcbiAgICBjb25zdCBwMVggPSBwYWQ7XG4gICAgY29uc3QgcDFXID0gTWF0aC5mbG9vcih3ICogMC4yOCkgLSBwYWQ7XG4gICAgY29uc3QgcDJYID0gcDFYICsgcDFXICsgcGFkO1xuICAgIGNvbnN0IHAyVyA9IE1hdGguZmxvb3IodyAqIDAuMzcpIC0gcGFkO1xuICAgIGNvbnN0IHAzWCA9IHAyWCArIHAyVyArIHBhZDtcbiAgICBjb25zdCBwM1cgPSB3IC0gcDNYIC0gcGFkO1xuXG4gICAgY29uc3QgcGFuZWxUb3AgPSBjeSArIDg7XG4gICAgY29uc3QgcGFuZWxIID0gY29uc29sZUggLSAxNDtcblxuICAgIGNvbnN0IHBhbmVsRnJhbWVzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmb3IgKGNvbnN0IFtweCwgcHddIG9mIFtcbiAgICAgIFtwMVgsIHAxV10sXG4gICAgICBbcDJYLCBwMlddLFxuICAgICAgW3AzWCwgcDNXXSxcbiAgICBdKSB7XG4gICAgICBwYW5lbEZyYW1lcy5maWxsU3R5bGUoMHgyMTFkMTgsIDEpO1xuICAgICAgcGFuZWxGcmFtZXMuZmlsbFJvdW5kZWRSZWN0KHB4LCBwYW5lbFRvcCwgcHcsIHBhbmVsSCwgNik7XG4gICAgICBwYW5lbEZyYW1lcy5saW5lU3R5bGUoMSwgMHg1YzRhMzIsIDAuOSk7XG4gICAgICBwYW5lbEZyYW1lcy5zdHJva2VSb3VuZGVkUmVjdChweCwgcGFuZWxUb3AsIHB3LCBwYW5lbEgsIDYpO1xuICAgIH1cbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKHBhbmVsRnJhbWVzKTtcblxuICAgIC8vIC0tLSBQQU5FTCAxOiBJTlBVVCBGT1JDRSBGMSAtLS1cbiAgICBjb25zdCBwMVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHAxWCArIHAxVyAvIDIsIHBhbmVsVG9wICsgMTIsICdJTlBVVCBGT1JDRSAoRlx1MjA4MSknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjU5ZTBiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLmFkZChwMVRpdGxlKTtcblxuICAgIGNvbnN0IGJ0blkgPSBwYW5lbFRvcCArIHBhbmVsSCAqIDAuNjA7XG4gICAgY29uc3QgYnRuSCA9IE1hdGgubWF4KDQwLCBwYW5lbEggLSAzMCk7XG4gICAgY29uc3Qgc21hbGxCdG5XID0gTWF0aC5tYXgoMzQsIE1hdGgubWluKDQ4LCAocDFXIC0gODQpIC8gNCkpO1xuICAgIGNvbnN0IHJlYWRvdXRXID0gTWF0aC5tYXgoNjQsIHAxVyAtIHNtYWxsQnRuVyAqIDQgLSAyNCk7XG4gICAgY29uc3QgdG90YWxQMVJvd1cgPSBzbWFsbEJ0blcgKiA0ICsgcmVhZG91dFcgKyAxNjtcbiAgICBsZXQgY3VyWCA9IHAxWCArIChwMVcgLSB0b3RhbFAxUm93VykgLyAyO1xuXG4gICAgY29uc3QgbWFrZUYxQnRuID0gKGxhYmVsOiBzdHJpbmcsIGRlbHRhOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gY3VyWCArIHNtYWxsQnRuVyAvIDI7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4M2EyZjIyLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN1clgsIGJ0blkgLSBidG5IIC8gMiwgc21hbGxCdG5XLCBidG5ILCA1KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhkNDk0MzQsIDAuOSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN1clgsIGJ0blkgLSBidG5IIC8gMiwgc21hbGxCdG5XLCBidG5ILCA1KTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgYnRuWSwgbGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjRkYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHogPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShieCwgYnRuWSwgc21hbGxCdG5XLCBidG5IKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmFkanVzdEYxKGRlbHRhKSk7XG4gICAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtnLCB0LCB6XSk7XG4gICAgICBjdXJYICs9IHNtYWxsQnRuVyArIDQ7XG4gICAgfTtcblxuICAgIG1ha2VGMUJ0bignLTUnLCAtNSk7XG4gICAgbWFrZUYxQnRuKCctMScsIC0xKTtcblxuICAgIGNvbnN0IHJCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJCb3guZmlsbFN0eWxlKDB4MTIxMDBkLCAxKTtcbiAgICByQm94LmZpbGxSb3VuZGVkUmVjdChjdXJYLCBidG5ZIC0gYnRuSCAvIDIsIHJlYWRvdXRXLCBidG5ILCA1KTtcbiAgICByQm94LmxpbmVTdHlsZSgxLjUsIDB4ZjU5ZTBiLCAwLjgpO1xuICAgIHJCb3guc3Ryb2tlUm91bmRlZFJlY3QoY3VyWCwgYnRuWSAtIGJ0bkggLyAyLCByZWFkb3V0VywgYnRuSCwgNSk7XG4gICAgdGhpcy5mMVJlYWRvdXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN1clggKyByZWFkb3V0VyAvIDIsIGJ0blksIGAke3RoaXMuaHlkcm8uZm9yY2VGMX0ga05gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLmFkZChbckJveCwgdGhpcy5mMVJlYWRvdXRUZXh0XSk7XG4gICAgY3VyWCArPSByZWFkb3V0VyArIDQ7XG5cbiAgICBtYWtlRjFCdG4oJysxJywgMSk7XG4gICAgbWFrZUYxQnRuKCcrNScsIDUpO1xuXG4gICAgLy8gLS0tIFBBTkVMIDI6IE9VVFBVVCBDWUxJTkRFUiBBMiAtLS1cbiAgICBjb25zdCBwMlRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHAyWCArIHAyVyAvIDIsIHBhbmVsVG9wICsgMTIsICdPVVRQVVQgQ1lMSU5ERVIgKEFcdTIwODIpIFx1MjAyMiBNVUxUSVBMSUVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQocDJUaXRsZSk7XG5cbiAgICBjb25zdCBjaGlwR2FwID0gNTtcbiAgICBjb25zdCBjaGlwVyA9IChwMlcgLSAxNCAtIGNoaXBHYXAgKiAoQ1lMSU5ERVJTLmxlbmd0aCAtIDEpKSAvIENZTElOREVSUy5sZW5ndGg7XG4gICAgY29uc3QgY2hpcEggPSBNYXRoLm1heCg0MCwgcGFuZWxIIC0gMzApO1xuICAgIENZTElOREVSUy5mb3JFYWNoKChjeWwsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3ggPSBwMlggKyA3ICsgaWR4ICogKGNoaXBXICsgY2hpcEdhcCk7XG4gICAgICBjb25zdCBjeUNoaXAgPSBidG5ZIC0gY2hpcEggLyAyO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggKyBjaGlwVyAvIDIsIGJ0blksICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZGMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgeiA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKGN4ICsgY2hpcFcgLyAyLCBidG5ZLCBjaGlwVywgY2hpcEgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc2VsZWN0Q3lsaW5kZXIoY3lsLmlkKSk7XG4gICAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtnLCB0LCB6XSk7XG4gICAgICB0aGlzLmN5bEJ1dHRvbnMucHVzaCh7IGlkOiBjeWwuaWQsIGJnOiBnLCBsYWJlbDogdCwgem9uZTogeiwgeDogY3gsIHk6IGN5Q2hpcCwgdzogY2hpcFcsIGg6IGNoaXBIIH0pO1xuICAgIH0pO1xuICAgIHRoaXMucmVmcmVzaEN5bGluZGVyQnV0dG9ucygpO1xuXG4gICAgLy8gLS0tIFBBTkVMIDM6IFBVTVAgLyBWRU5UIC8gTE9XRVIgQUNUSU9OUyAtLS1cbiAgICBjb25zdCBwM1RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHAzWCArIHAzVyAvIDIsIHBhbmVsVG9wICsgMTIsICdIWURSQVVMSUMgQ09OVFJPTFMgKE9SIERSQUcgTEVWRVIpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1OWUwYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQocDNUaXRsZSk7XG5cbiAgICBjb25zdCBhY3RHYXAgPSA2O1xuICAgIGNvbnN0IHB1bXBXID0gTWF0aC5mbG9vcigocDNXIC0gMTQgLSBhY3RHYXAgKiAyKSAqIDAuNDYpO1xuICAgIGNvbnN0IHZlbnRXID0gTWF0aC5mbG9vcigocDNXIC0gMTQgLSBhY3RHYXAgKiAyKSAqIDAuMjcpO1xuICAgIGNvbnN0IGxvd2VyVyA9IHAzVyAtIDE0IC0gYWN0R2FwICogMiAtIHB1bXBXIC0gdmVudFc7XG4gICAgY29uc3QgYWN0SCA9IE1hdGgubWF4KDQyLCBwYW5lbEggLSAzMCk7XG4gICAgY29uc3QgYWN0VG9wID0gYnRuWSAtIGFjdEggLyAyO1xuXG4gICAgY29uc3QgcHVtcFggPSBwM1ggKyA3O1xuICAgIHRoaXMucHVtcEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBwdW1wVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHB1bXBYICsgcHVtcFcgLyAyLCBidG5ZLCBjb21wYWN0ID8gJ0hPTEQgUFVNUCcgOiAnSE9MRCBQVU1QIFtTUEFDRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWIxMzA3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgcHVtcFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUocHVtcFggKyBwdW1wVyAvIDIsIGJ0blksIHB1bXBXLCBhY3RIKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2xldmVyX2NsYW5rJywgeyBjb29sZG93bk1zOiAxMjAgfSk7XG4gICAgICAgIHRoaXMuYnRuUHVtcCA9IHRydWU7XG4gICAgICB9KVxuICAgICAgLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYnRuUHVtcCA9IGZhbHNlO1xuICAgICAgfSlcbiAgICAgIC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5idG5QdW1wID0gZmFsc2U7XG4gICAgICB9KTtcblxuICAgIGNvbnN0IHZlbnRYID0gcHVtcFggKyBwdW1wVyArIGFjdEdhcDtcbiAgICB0aGlzLnZlbnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdmVudFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh2ZW50WCArIHZlbnRXIC8gMiwgYnRuWSwgY29tcGFjdCA/ICdWRU5UJyA6ICdWRU5UIFtWXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZGMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCB2ZW50Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSh2ZW50WCArIHZlbnRXIC8gMiwgYnRuWSwgdmVudFcsIGFjdEgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0TXVzaWMoKTtcbiAgICAgICAgdGhpcy5idG5WZW50ID0gdHJ1ZTtcbiAgICAgIH0pXG4gICAgICAub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5idG5WZW50ID0gZmFsc2U7XG4gICAgICB9KVxuICAgICAgLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmJ0blZlbnQgPSBmYWxzZTtcbiAgICAgIH0pO1xuXG4gICAgY29uc3QgbG93ZXJYID0gdmVudFggKyB2ZW50VyArIGFjdEdhcDtcbiAgICB0aGlzLmxvd2VyQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxvd2VyVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGxvd2VyWCArIGxvd2VyVyAvIDIsIGJ0blksIGNvbXBhY3QgPyAnTE9XRVInIDogJ0xPV0VSIFtSXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNWRkZDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBsb3dlclpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUobG93ZXJYICsgbG93ZXJXIC8gMiwgYnRuWSwgbG93ZXJXLCBhY3RIKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydE11c2ljKCk7XG4gICAgICAgIHRoaXMuYnRuTG93ZXIgPSB0cnVlO1xuICAgICAgfSlcbiAgICAgIC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmJ0bkxvd2VyID0gZmFsc2U7XG4gICAgICB9KVxuICAgICAgLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLmJ0bkxvd2VyID0gZmFsc2U7XG4gICAgICB9KTtcblxuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5wdW1wQnRuQmcsXG4gICAgICBwdW1wVHh0LFxuICAgICAgcHVtcFpvbmUsXG4gICAgICB0aGlzLnZlbnRCdG5CZyxcbiAgICAgIHZlbnRUeHQsXG4gICAgICB2ZW50Wm9uZSxcbiAgICAgIHRoaXMubG93ZXJCdG5CZyxcbiAgICAgIGxvd2VyVHh0LFxuICAgICAgbG93ZXJab25lLFxuICAgIF0pO1xuXG4gICAgdGhpcy5kcmF3QWN0aW9uQnV0dG9ucyhwdW1wWCwgdmVudFgsIGxvd2VyWCwgYWN0VG9wLCBwdW1wVywgdmVudFcsIGxvd2VyVywgYWN0SCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBY3Rpb25CdXR0b25zKFxuICAgIHB1bXBYOiBudW1iZXIsXG4gICAgdmVudFg6IG51bWJlcixcbiAgICBsb3dlclg6IG51bWJlcixcbiAgICBhY3RUb3A6IG51bWJlcixcbiAgICBwdW1wVzogbnVtYmVyLFxuICAgIHZlbnRXOiBudW1iZXIsXG4gICAgbG93ZXJXOiBudW1iZXIsXG4gICAgYWN0SDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMucHVtcEJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5wdW1wQnRuQmcuZmlsbFN0eWxlKHRoaXMuaHlkcm8/LmlzUHVtcGluZyA/IDB4ZmJiZjI0IDogMHhlMDk2MjIsIDEpO1xuICAgIHRoaXMucHVtcEJ0bkJnLmZpbGxSb3VuZGVkUmVjdChwdW1wWCwgYWN0VG9wLCBwdW1wVywgYWN0SCwgNik7XG4gICAgdGhpcy5wdW1wQnRuQmcubGluZVN0eWxlKDIsIDB4ZmRlNjhhLCAxKTtcbiAgICB0aGlzLnB1bXBCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChwdW1wWCwgYWN0VG9wLCBwdW1wVywgYWN0SCwgNik7XG5cbiAgICB0aGlzLnZlbnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IGhvdCA9ICh0aGlzLmh5ZHJvPy5oZWF0ID8/IDApID49IDcwO1xuICAgIHRoaXMudmVudEJ0bkJnLmZpbGxTdHlsZShob3QgPyAweGMyNDEwYyA6IDB4NWMyYjFlLCAxKTtcbiAgICB0aGlzLnZlbnRCdG5CZy5maWxsUm91bmRlZFJlY3QodmVudFgsIGFjdFRvcCwgdmVudFcsIGFjdEgsIDYpO1xuICAgIHRoaXMudmVudEJ0bkJnLmxpbmVTdHlsZSgxLjUsIGhvdCA/IDB4ZmRiYTc0IDogMHhkOTc3NTcsIDEpO1xuICAgIHRoaXMudmVudEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHZlbnRYLCBhY3RUb3AsIHZlbnRXLCBhY3RILCA2KTtcblxuICAgIHRoaXMubG93ZXJCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubG93ZXJCdG5CZy5maWxsU3R5bGUoMHgyZjM0M2EsIDEpO1xuICAgIHRoaXMubG93ZXJCdG5CZy5maWxsUm91bmRlZFJlY3QobG93ZXJYLCBhY3RUb3AsIGxvd2VyVywgYWN0SCwgNik7XG4gICAgdGhpcy5sb3dlckJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4OGI5NWExLCAwLjkpO1xuICAgIHRoaXMubG93ZXJCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChsb3dlclgsIGFjdFRvcCwgbG93ZXJXLCBhY3RILCA2KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEN5bGluZGVyQnV0dG9ucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLmN5bEJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IGN5bCA9IGdldEN5bGluZGVyQnlJZChidG4uaWQpO1xuICAgICAgY29uc3Qgb3duZWQgPSB0aGlzLnNhdmVEYXRhLm93bmVkQ3lsaW5kZXJzLmluY2x1ZGVzKGJ0bi5pZCk7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnNlbGVjdGVkQ3lsaW5kZXJJZCA9PT0gYnRuLmlkO1xuICAgICAgY29uc3QgbXVsdCA9IGN5bC5hcmVhQ20yIC8gSU5QVVRfQVJFQV9BMV9DTTI7XG5cbiAgICAgIGJ0bi5iZy5jbGVhcigpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBidG4uYmcuZmlsbFN0eWxlKDB4YjQ1MzA5LCAxKTtcbiAgICAgICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdChidG4ueCwgYnRuLnksIGJ0bi53LCBidG4uaCwgNSk7XG4gICAgICAgIGJ0bi5iZy5saW5lU3R5bGUoMiwgMHhmZGU2OGEsIDEpO1xuICAgICAgICBidG4uYmcuc3Ryb2tlUm91bmRlZFJlY3QoYnRuLngsIGJ0bi55LCBidG4udywgYnRuLmgsIDUpO1xuICAgICAgICBidG4ubGFiZWwuc2V0Q29sb3IoJyNmZmZiZWInKTtcbiAgICAgIH0gZWxzZSBpZiAob3duZWQpIHtcbiAgICAgICAgYnRuLmJnLmZpbGxTdHlsZSgweDMyMmIyMywgMSk7XG4gICAgICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoYnRuLngsIGJ0bi55LCBidG4udywgYnRuLmgsIDUpO1xuICAgICAgICBidG4uYmcubGluZVN0eWxlKDEsIDB4OTI3ODU4LCAwLjkpO1xuICAgICAgICBidG4uYmcuc3Ryb2tlUm91bmRlZFJlY3QoYnRuLngsIGJ0bi55LCBidG4udywgYnRuLmgsIDUpO1xuICAgICAgICBidG4ubGFiZWwuc2V0Q29sb3IoJyNlNWRkZDAnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5iZy5maWxsU3R5bGUoMHgxYjE4MTUsIDAuODUpO1xuICAgICAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KGJ0bi54LCBidG4ueSwgYnRuLncsIGJ0bi5oLCA1KTtcbiAgICAgICAgYnRuLmJnLmxpbmVTdHlsZSgxLCAweDRhNDAzNSwgMC43KTtcbiAgICAgICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ0bi54LCBidG4ueSwgYnRuLncsIGJ0bi5oLCA1KTtcbiAgICAgICAgYnRuLmxhYmVsLnNldENvbG9yKCcjOGE3ZTcwJyk7XG4gICAgICB9XG4gICAgICBidG4ubGFiZWwuc2V0VGV4dChvd25lZCA/IGAke2N5bC5hcmVhQ20yfVxcbiR7bXVsdH1cdTAwRDdgIDogYCR7Y3lsLmFyZWFDbTJ9XFxuJCR7Y3lsLmNvc3R9YCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IG11bHQgPSB0aGlzLmh5ZHJvLmFyZWFBMiAvIHRoaXMuaHlkcm8uYXJlYUExO1xuXG4gICAgdGhpcy5sZXZlbFRpdGxlVGV4dC5zZXRUZXh0KGBCQVkgMCR7bHZsLmlkfS81IFx1MjAyMiAke2x2bC50aXRsZX1gKTtcbiAgICB0aGlzLmNyZWRpdHNUZXh0LnNldFRleHQoYCQke3RoaXMuc2F2ZURhdGEuY3JlZGl0c31gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG5cbiAgICBjb25zdCBpbnRlZyA9IE1hdGgucm91bmQodGhpcy5oeWRyby5pbnRlZ3JpdHkpO1xuICAgIHRoaXMuaW50ZWdyaXR5VGV4dC5zZXRUZXh0KGx2bC5pc0RlbGljYXRlID8gYFNQQU4gJHtpbnRlZ30lYCA6IGBDSEFTU0lTICR7aW50ZWd9JWApO1xuICAgIHRoaXMuaW50ZWdyaXR5VGV4dC5zZXRDb2xvcihpbnRlZyA+IDYwID8gJyM0YWRlODAnIDogaW50ZWcgPiAzMCA/ICcjZmJiZjI0JyA6ICcjZjg3MTcxJyk7XG5cbiAgICBjb25zdCBzYWZlU3RyID0gbHZsLmlzRGVsaWNhdGUgPyBgU0FGRSBcdTIyNjQgJHtsdmwuc2FmZU1heEZvcmNlS059YCA6IGBNQVggJHtsdmwuc2FmZU1heEZvcmNlS059YDtcbiAgICB0aGlzLmZvcm11bGFUZXh0LnNldFRleHQoXG4gICAgICBgRlx1MjA4MT0ke3RoaXMuaHlkcm8uZm9yY2VGMX1rTiAvIEFcdTIwODE9JHt0aGlzLmh5ZHJvLmFyZWFBMX1jbVx1MDBCMiBcdTIxOTIgUD0ke3RoaXMuaHlkcm8ucHJlc3N1cmVNUGEudG9GaXhlZCgyKX1NUGEgXHUyMTkyIEZcdTIwODI9JHt0aGlzLmh5ZHJvLmZvcmNlRjIudG9GaXhlZCgwKX1rTiAgfCAgTE9BRCAke2x2bC5sb2FkV2VpZ2h0S059a04gKCR7c2FmZVN0cn0pICB8ICBTVFJPS0UgMToke211bHR9YFxuICAgICk7XG5cbiAgICB0aGlzLnN0YXR1c1RleHQuc2V0VGV4dCh0aGlzLmh5ZHJvLnN0YXR1c01lc3NhZ2UpO1xuICAgIGNvbnN0IHRvbmVDb2xvcnM6IFJlY29yZDxIeWRyYXVsaWNTdGF0ZVsnc3RhdHVzVG9uZSddLCBzdHJpbmc+ID0ge1xuICAgICAgaW5mbzogJyNmZWYzYzcnLFxuICAgICAgZ29vZDogJyM0YWRlODAnLFxuICAgICAgd2FybjogJyNmYmJmMjQnLFxuICAgICAgZGFuZ2VyOiAnI2Y4NzE3MScsXG4gICAgfTtcbiAgICB0aGlzLnN0YXR1c1RleHQuc2V0Q29sb3IodG9uZUNvbG9yc1t0aGlzLmh5ZHJvLnN0YXR1c1RvbmVdKTtcbiAgICB0aGlzLmhpbnRUZXh0LnNldFRleHQoYFRJUDogJHtsdmwuaGludH1gKTtcblxuICAgIGlmICh0aGlzLmYxUmVhZG91dFRleHQpIHtcbiAgICAgIHRoaXMuZjFSZWFkb3V0VGV4dC5zZXRUZXh0KGAke3RoaXMuaHlkcm8uZm9yY2VGMX0ga05gKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQgfHwgdGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucGFkUHJldkJ1dHRvbnNbaWR4XTtcblxuICAgIHRoaXMuYnRuUHVtcCA9IHRoaXMuYnRuUHVtcCB8fCBwcmVzc2VkKDApIHx8IHByZXNzZWQoNyk7IC8vIEEgb3IgUlRcbiAgICB0aGlzLmJ0blZlbnQgPSB0aGlzLmJ0blZlbnQgfHwgcHJlc3NlZCgxKSB8fCBwcmVzc2VkKDIpOyAvLyBCIG9yIFhcbiAgICB0aGlzLmJ0bkxvd2VyID0gdGhpcy5idG5Mb3dlciB8fCBwcmVzc2VkKDMpIHx8IHByZXNzZWQoNik7IC8vIFkgb3IgTFRcblxuICAgIGlmIChqdXN0UHJlc3NlZCgxNCkpIHRoaXMuYWRqdXN0RjEoLTEpOyAvLyBELXBhZCBsZWZ0XG4gICAgaWYgKGp1c3RQcmVzc2VkKDE1KSkgdGhpcy5hZGp1c3RGMSgxKTsgIC8vIEQtcGFkIHJpZ2h0XG4gICAgaWYgKGp1c3RQcmVzc2VkKDQpIHx8IGp1c3RQcmVzc2VkKDUpKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHRoaXMuc2F2ZURhdGEub3duZWRDeWxpbmRlcnM7XG4gICAgICBjb25zdCBjdXJJZHggPSBvd25lZC5pbmRleE9mKHRoaXMuc2VsZWN0ZWRDeWxpbmRlcklkKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAoY3VySWR4ICsgKGp1c3RQcmVzc2VkKDUpID8gMSA6IC0xKSArIG93bmVkLmxlbmd0aCkgJSBvd25lZC5sZW5ndGg7XG4gICAgICB0aGlzLnNlbGVjdEN5bGluZGVyKG93bmVkW25leHRJZHhdKTtcbiAgICB9XG5cbiAgICB0aGlzLnBhZFByZXZCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuYWR2YW5jZVNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckN1dGF3YXlXb3JsZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5oeWRyby5pc1B1bXBpbmcgPSB0aGlzLmtleVB1bXAgfHwgdGhpcy5idG5QdW1wO1xuICAgIHRoaXMuaHlkcm8uaXNWZW50aW5nID0gdGhpcy5rZXlWZW50IHx8IHRoaXMuYnRuVmVudDtcbiAgICB0aGlzLmh5ZHJvLmlzUmVsZWFzaW5nID0gdGhpcy5rZXlMb3dlciB8fCB0aGlzLmJ0bkxvd2VyO1xuXG4gICAgY29uc3QgbWFudWFsRGVsdGEgPSB0aGlzLnBlbmRpbmdNYW51YWxMZXZlckRlbHRhO1xuICAgIHRoaXMucGVuZGluZ01hbnVhbExldmVyRGVsdGEgPSAwO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBldmVudHMgPSBzdGVwSHlkcmF1bGljUGh5c2ljcyhcbiAgICAgIHRoaXMuaHlkcm8sXG4gICAgICBsdmwsXG4gICAgICBkdCxcbiAgICAgIHRoaXMuZWxhcHNlZFNlYyxcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29vbGluZ0xldmVsLFxuICAgICAgbWFudWFsRGVsdGFcbiAgICApO1xuXG4gICAgdGhpcy5mbG93UGhhc2UgKz0gdGhpcy5oeWRyby5mbHVpZEZsb3cgKiBkdCAqIDIuNDtcblxuICAgIC8vIFRyaWdnZXIgYXVkaW8gJiBwYXJ0aWNsZSBWRlggZnJvbSBzaW11bGF0aW9uIGV2ZW50c1xuICAgIGlmIChldmVudHMucHVtcGVkRmx1aWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2h5ZHJhdWxpY19oaXNzJywgeyBjb29sZG93bk1zOiAzNjAsIHJhdGU6IDAuOTIgKyB0aGlzLmh5ZHJvLnByZXNzdXJlTVBhICogMC4xIH0pO1xuICAgICAgaWYgKHRoaXMuaHlkcm8ub3V0cHV0VmVsb2NpdHkgPiAwLjA0KSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ21ldGFsX2NyZWFrJywgeyBjb29sZG93bk1zOiA2NTAsIHJhdGU6IGx2bC5pc0RlbGljYXRlID8gMS4xNSA6IDAuOSB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGV2ZW50cy5pbnN1ZmZpY2llbnRGb3JjZSkge1xuICAgICAgYXVkaW8ucGxheSgnbGV2ZXJfY2xhbmsnLCB7IGNvb2xkb3duTXM6IDM4MCwgcmF0ZTogMC43MiB9KTtcbiAgICB9XG4gICAgaWYgKGV2ZW50cy5zbGFtRGFtYWdlID4gMCkge1xuICAgICAgYXVkaW8ucGxheSgnZGFtYWdlX2NydW5jaCcsIHsgY29vbGRvd25NczogNDIwIH0pO1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gMC4yNTtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSA2O1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmxheW91dEdlby5yaWdodEN5bFgsIHRoaXMubGF5b3V0R2VvLmZsb29yWSAtIDQwLCA4KTtcbiAgICB9XG4gICAgaWYgKGV2ZW50cy5oZWF0V2FybmluZykge1xuICAgICAgYXVkaW8ucGxheSgnYWxhcm1fYmVlcCcsIHsgY29vbGRvd25NczogNzAwIH0pO1xuICAgICAgdGhpcy5zcGF3blN0ZWFtKHRoaXMubGF5b3V0R2VvLmdhdWdlQ2VudGVyWCArIDQ2LCB0aGlzLmxheW91dEdlby5nYXVnZVkgLSAzMiwgMSk7XG4gICAgfVxuICAgIGlmIChldmVudHMudmVudGVkKSB7XG4gICAgICBhdWRpby5wbGF5KCd2ZW50X3N0ZWFtJywgeyBjb29sZG93bk1zOiA0ODAsIHZvbHVtZTogMC40IH0pO1xuICAgICAgdGhpcy5zcGF3blN0ZWFtKHRoaXMubGF5b3V0R2VvLmdhdWdlQ2VudGVyWCArIDQ2LCB0aGlzLmxheW91dEdlby5nYXVnZVkgLSAzMiwgMik7XG4gICAgfVxuICAgIGlmIChldmVudHMub3ZlcmhlYXRUcmlnZ2VyZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3ZlbnRfc3RlYW0nLCB7IGNvb2xkb3duTXM6IDEwMCwgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgYXVkaW8ucGxheSgnYWxhcm1fYmVlcCcsIHsgY29vbGRvd25NczogMTAwIH0pO1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gMC40NTtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSA5O1xuICAgICAgdGhpcy5zcGF3blN0ZWFtKHRoaXMubGF5b3V0R2VvLmdhdWdlQ2VudGVyWCArIDQ2LCB0aGlzLmxheW91dEdlby5nYXVnZVkgLSAzMiwgMTgpO1xuICAgIH1cbiAgICBpZiAoZXZlbnRzLnJlbGVhc2VkKSB7XG4gICAgICBhdWRpby5wbGF5KCdoeWRyYXVsaWNfaGlzcycsIHsgY29vbGRvd25NczogNDIwLCByYXRlOiAwLjc1IH0pO1xuICAgIH1cblxuICAgIGlmIChldmVudHMuZmFpbGVkSW50ZWdyaXR5KSB7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgdGhpcy5vcGVuR2FtZU92ZXJNb2RhbCgpO1xuICAgIH0gZWxzZSBpZiAoZXZlbnRzLmxvY2tlZEluKSB7XG4gICAgICB0aGlzLmhhbmRsZUxldmVsQ2xlYXIoKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsQ2xlYXIoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBhdWRpby5wbGF5KCdsZXZlbF9jbGVhcicpO1xuXG4gICAgY29uc3QgaW50ZWdyaXR5Qm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuaHlkcm8uaW50ZWdyaXR5ICogMik7XG4gICAgY29uc3QgbGV2ZWxTY29yZSA9IDUwMCArIGx2bC5pZCAqIDE1MCArIGludGVncml0eUJvbnVzO1xuICAgIGNvbnN0IGVhcm5lZENyZWRpdHMgPSBsdmwucmV3YXJkQ3JlZGl0cyArIE1hdGgucm91bmQodGhpcy5oeWRyby5pbnRlZ3JpdHkgKiAwLjUpO1xuXG4gICAgdGhpcy5zY29yZSArPSBsZXZlbFNjb3JlO1xuICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyArPSBlYXJuZWRDcmVkaXRzO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdExldmVsID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWxJbmRleCArIDIpKTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuXG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCA+PSBMRVZFTFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5vcGVuVmljdG9yeU1vZGFsKGxldmVsU2NvcmUsIGVhcm5lZENyZWRpdHMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm9wZW5TaG9wTW9kYWwodHJ1ZSwgbGV2ZWxTY29yZSwgZWFybmVkQ3JlZGl0cyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU2hvcE1vZGFsKGlzTGV2ZWxDbGVhcjogYm9vbGVhbiwgbGV2ZWxTY29yZSA9IDAsIGVhcm5lZENyZWRpdHMgPSAwKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdzaG9wJztcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3QgeyB3LCBoIH0gPSB0aGlzLmxheW91dEdlbztcbiAgICBjb25zdCBtU2NhbGUgPSBNYXRoLm1pbigxLCAodyAtIDI4KSAvIDY2MCwgKGggLSAyOCkgLyA0MTApO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShtU2NhbGUpO1xuXG4gICAgLy8gRGltIGJhY2tkcm9wXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIHcgLyBtU2NhbGUgKyA0MCwgaCAvIG1TY2FsZSArIDQwLCAweDBhMDgwNiwgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4MTgxNTExLCAwLjk4KTtcbiAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLTMyMCwgLTE5NSwgNjQwLCAzOTAsIDEwKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMywgMHhkNDk0MzQsIDEpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC0zMjAsIC0xOTUsIDY0MCwgMzkwLCAxMCk7XG5cbiAgICBjb25zdCB0aXRsZVN0ciA9IGlzTGV2ZWxDbGVhclxuICAgICAgPyBgQkFZIDAke3RoaXMuY3VycmVudExldmVsKCkuaWR9IENMRUFSRUQhIFx1MjAyMiBHQVJBR0UgVVBHUkFERVNgXG4gICAgICA6ICdHQVJBR0UgQ1lMSU5ERVIgJiBDT09MSU5HIEJBWSc7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE2NiwgdGl0bGVTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VtbWFyeVN0ciA9IGlzTGV2ZWxDbGVhclxuICAgICAgPyBgRlx1MjA4MT0ke3RoaXMuaHlkcm8uZm9yY2VGMX1rTiBcdTIxOTIgRlx1MjA4Mj0ke3RoaXMuaHlkcm8uZm9yY2VGMi50b0ZpeGVkKDApfWtOICB8ICArJCR7ZWFybmVkQ3JlZGl0c30gQ1JFRElUUyAgfCAgKyR7bGV2ZWxTY29yZX0gUFRTICB8ICBCQUxBTkNFOiAkJHt0aGlzLnNhdmVEYXRhLmNyZWRpdHN9YFxuICAgICAgOiBgQ1JFRElUUyBBVkFJTEFCTEU6ICQke3RoaXMuc2F2ZURhdGEuY3JlZGl0c30gIFx1MjAyMiAgU1dBUCBXSURFUiBBXHUyMDgyIEZPUiBISUdIRVIgRk9SQ0UgTVVMVElQTElFUmA7XG4gICAgY29uc3Qgc3VtbWFyeSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTM0LCBzdW1tYXJ5U3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNWRkZDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtkaW0sIHBsYXRlLCB0aXRsZSwgc3VtbWFyeV0pO1xuXG4gICAgLy8gQ3lsaW5kZXIgdXBncmFkZSBjYXJkcyAoNCBwdXJjaGFzYWJsZSBjeWxpbmRlcnMgaW4gYSAyeDIgZ3JpZClcbiAgICBjb25zdCB1cGdyYWRlQ3lscyA9IENZTElOREVSUy5maWx0ZXIoKGMpID0+IGMuY29zdCA+IDApO1xuICAgIHVwZ3JhZGVDeWxzLmZvckVhY2goKGN5bDogQ3lsaW5kZXJEZWYsIGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSAyO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyAyKTtcbiAgICAgIGNvbnN0IGN4ID0gY29sID09PSAwID8gLTE1MiA6IDE1MjtcbiAgICAgIGNvbnN0IGN5ID0gcm93ID09PSAwID8gLTYyIDogMjY7XG4gICAgICBjb25zdCBvd25lZCA9IHRoaXMuc2F2ZURhdGEub3duZWRDeWxpbmRlcnMuaW5jbHVkZXMoY3lsLmlkKTtcbiAgICAgIGNvbnN0IGNhbkJ1eSA9ICFvd25lZCAmJiB0aGlzLnNhdmVEYXRhLmNyZWRpdHMgPj0gY3lsLmNvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZC5maWxsU3R5bGUob3duZWQgPyAweDFlMmMxZCA6IGNhbkJ1eSA/IDB4MmIyMjE2IDogMHgxZTFiMTgsIDEpO1xuICAgICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSAxNDIsIGN5IC0gMzYsIDI4NCwgNzIsIDcpO1xuICAgICAgY2FyZC5saW5lU3R5bGUoMiwgb3duZWQgPyAweDRhZGU4MCA6IGNhbkJ1eSA/IDB4ZjU5ZTBiIDogMHg1MjQ4M2MsIDEpO1xuICAgICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDE0MiwgY3kgLSAzNiwgMjg0LCA3MiwgNyk7XG5cbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCAtIDEyOCwgY3kgLSAyMCwgYCR7Y3lsLm5hbWV9IENZTElOREVSYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZGMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGRlc2NUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCAtIDEyOCwgY3kgKyA0LCBjeWwuZGVzYywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNjYmJiYTQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4ICsgMTI4LCBjeSAtIDgsIG93bmVkID8gJ09XTkVEJyA6IGAkJHtjeWwuY29zdH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBvd25lZCA/ICcjNGFkZTgwJyA6IGNhbkJ1eSA/ICcjZmJiZjI0JyA6ICcjOGE3ZTcwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoY3gsIGN5LCAyODQsIDcyKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBjYW5CdXkgfSlcbiAgICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBpZiAoIWNhbkJ1eSkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyAtPSBjeWwuY29zdDtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLm93bmVkQ3lsaW5kZXJzLnB1c2goY3lsLmlkKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ3lsaW5kZXJJZCA9IGN5bC5pZDtcbiAgICAgICAgICB0aGlzLmh5ZHJvLmFyZWFBMiA9IGN5bC5hcmVhQ20yO1xuICAgICAgICAgIHJlY2FsY1Bhc2NhbCh0aGlzLmh5ZHJvKTtcbiAgICAgICAgICBhdWRpby5wbGF5KCdjeWxpbmRlcl9zd2FwJyk7XG4gICAgICAgICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoQ3lsaW5kZXJCdXR0b25zKCk7XG4gICAgICAgICAgdGhpcy5vcGVuU2hvcE1vZGFsKGlzTGV2ZWxDbGVhciwgbGV2ZWxTY29yZSwgZWFybmVkQ3JlZGl0cyk7XG4gICAgICAgIH0pO1xuXG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbY2FyZCwgbmFtZVR4dCwgZGVzY1R4dCwgYnRuVHh0LCB6b25lXSk7XG4gICAgfSk7XG5cbiAgICAvLyBDb29saW5nIEZpbnMgdXBncmFkZSBiYXJcbiAgICBjb25zdCBjb29sTHYgPSB0aGlzLnNhdmVEYXRhLmNvb2xpbmdMZXZlbDtcbiAgICBjb25zdCBjb29sTWF4ZWQgPSBjb29sTHYgPj0gQ09PTElOR19DT1NUUy5sZW5ndGg7XG4gICAgY29uc3QgY29vbENvc3QgPSBjb29sTWF4ZWQgPyAwIDogQ09PTElOR19DT1NUU1tjb29sTHZdO1xuICAgIGNvbnN0IGNhbkJ1eUNvb2wgPSAhY29vbE1heGVkICYmIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyA+PSBjb29sQ29zdDtcblxuICAgIGNvbnN0IGNvb2xDYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb29sQ2FyZC5maWxsU3R5bGUoY29vbE1heGVkID8gMHgxZTJjMWQgOiBjYW5CdXlDb29sID8gMHgxYzI4MzIgOiAweDFlMWIxOCwgMSk7XG4gICAgY29vbENhcmQuZmlsbFJvdW5kZWRSZWN0KC0yOTQsIDc4LCA1ODgsIDQ4LCA3KTtcbiAgICBjb29sQ2FyZC5saW5lU3R5bGUoMiwgY29vbE1heGVkID8gMHg0YWRlODAgOiBjYW5CdXlDb29sID8gMHgzOGJkZjggOiAweDUyNDgzYywgMSk7XG4gICAgY29vbENhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLTI5NCwgNzgsIDU4OCwgNDgsIDcpO1xuXG4gICAgY29uc3QgY29vbFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0yNzgsIDEwMiwgYE9JTCBDT09MSU5HIEZJTlMgKExWICR7Y29vbEx2fS8yKSBcdTIwMTQgUmVkdWNlcyBvdmVyaGVhdCByYXRlIGJ5ICR7KGNvb2xMdiArIDEpICogMjJ9JWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgY29vbEJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyNzgsIDEwMiwgY29vbE1heGVkID8gJ01BWEVEJyA6IGBCVVkgJCR7Y29vbENvc3R9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGNvb2xNYXhlZCA/ICcjNGFkZTgwJyA6IGNhbkJ1eUNvb2wgPyAnIzM4YmRmOCcgOiAnIzhhN2U3MCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgY29uc3QgY29vbFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMTAyLCA1ODgsIDQ4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogY2FuQnV5Q29vbCB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKCFjYW5CdXlDb29sKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2F2ZURhdGEuY3JlZGl0cyAtPSBjb29sQ29zdDtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5jb29saW5nTGV2ZWwgKz0gMTtcbiAgICAgICAgYXVkaW8ucGxheSgnY3lsaW5kZXJfc3dhcCcpO1xuICAgICAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgdGhpcy5vcGVuU2hvcE1vZGFsKGlzTGV2ZWxDbGVhciwgbGV2ZWxTY29yZSwgZWFybmVkQ3JlZGl0cyk7XG4gICAgICB9KTtcblxuICAgIC8vIENvbnRpbnVlIC8gTmV4dCBKb2IgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGN0YUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjdGFCZy5maWxsU3R5bGUoMHhlMDk2MjIsIDEpO1xuICAgIGN0YUJnLmZpbGxSb3VuZGVkUmVjdCgtMTIwLCAxMzgsIDI0MCwgNDQsIDcpO1xuICAgIGN0YUJnLmxpbmVTdHlsZSgyLCAweGZkZTY4YSwgMSk7XG4gICAgY3RhQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTEyMCwgMTM4LCAyNDAsIDQ0LCA3KTtcblxuICAgIGNvbnN0IGN0YVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTYwLCBpc0xldmVsQ2xlYXIgPyAnTkVYVCBKT0IgXHUyMTkyJyA6ICdCQUNLIFRPIEJBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMTMwNycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgY3RhWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAxNjAsIDI0MCwgNDQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5KCdsZXZlcl9jbGFuaycpO1xuICAgICAgICBpZiAoaXNMZXZlbENsZWFyKSB7XG4gICAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgICAgIHRoaXMucmVmcmVzaEN5bGluZGVyQnV0dG9ucygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSkucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2Nvb2xDYXJkLCBjb29sVGl0bGUsIGNvb2xCdG4sIGNvb2xab25lLCBjdGFCZywgY3RhVGV4dCwgY3RhWm9uZV0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuR2FtZU92ZXJNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgY29uc3QgeyB3LCBoIH0gPSB0aGlzLmxheW91dEdlbztcbiAgICBjb25zdCBtU2NhbGUgPSBNYXRoLm1pbigxLCAodyAtIDI4KSAvIDUyMCwgKGggLSAyOCkgLyAzMDApO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShtU2NhbGUpO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIHcgLyBtU2NhbGUgKyA0MCwgaCAvIG1TY2FsZSArIDQwLCAweDBhMDgwNiwgMC43NSkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4MWYxMzEyLCAwLjk4KTtcbiAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLTI1MCwgLTEzMCwgNTAwLCAyNjAsIDEwKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMywgMHhlZjQ0NDQsIDEpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC0yNTAsIC0xMzAsIDUwMCwgMjYwLCAxMCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtODIsICdTVFJVQ1RVUkUgREFNQUdFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmODcxNzEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IG1zZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTIwLFxuICAgICAgICAnRXhjZXNzIGZvcmNlIG9yIG92ZXJoZWF0IGRyb3AgYnVja2xlZCB0aGUgc3Bhbi5cXG5NYXRjaCBGXHUyMDgyIGluc2lkZSB0aGUgc2FmZSBiYW5kIGFuZCB2ZW50IGhlYXQgZWFybHkhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmM2U4ZTgnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmV0cnlCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcmV0cnlCZy5maWxsU3R5bGUoMHhlMDk2MjIsIDEpO1xuICAgIHJldHJ5QmcuZmlsbFJvdW5kZWRSZWN0KC0xMTAsIDQ4LCAyMjAsIDQ4LCA3KTtcbiAgICByZXRyeUJnLmxpbmVTdHlsZSgyLCAweGZkZTY4YSwgMSk7XG4gICAgcmV0cnlCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTEwLCA0OCwgMjIwLCA0OCwgNyk7XG5cbiAgICBjb25zdCByZXRyeVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA3MiwgJ1JFVFJZIEpPQicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMTMwNycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcmV0cnlab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDcyLCAyMjAsIDQ4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheSgnbGV2ZXJfY2xhbmsnKTtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtkaW0sIHBsYXRlLCB0aXRsZSwgbXNnLCByZXRyeUJnLCByZXRyeVR4dCwgcmV0cnlab25lXSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5WaWN0b3J5TW9kYWwobGV2ZWxTY29yZTogbnVtYmVyLCBlYXJuZWRDcmVkaXRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMubGF5b3V0R2VvO1xuICAgIGNvbnN0IG1TY2FsZSA9IE1hdGgubWluKDEsICh3IC0gMjgpIC8gNTYwLCAoaCAtIDI4KSAvIDMyMCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKG1TY2FsZSk7XG5cbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgdyAvIG1TY2FsZSArIDQwLCBoIC8gbVNjYWxlICsgNDAsIDB4MGEwODA2LCAwLjc2KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgxNjFiMTQsIDAuOTgpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtMjcwLCAtMTQ1LCA1NDAsIDI5MCwgMTApO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgzLCAweDRhZGU4MCwgMSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLTI3MCwgLTE0NSwgNTQwLCAyOTAsIDEwKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC05NiwgJ0FMTCBCQVlTIENMRUFSRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTU0LCAnTUFTVEVSIEhZRFJBVUxJQyBFTkdJTkVFUiBcdTIwMjIgUEFTQ0FMXHUyMDE5UyBQUklOQ0lQTEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICBgRklOQUwgU0NPUkU6ICR7dGhpcy5zY29yZX0gKCske2xldmVsU2NvcmV9KVxcblRPVEFMIENSRURJVFM6ICQke3RoaXMuc2F2ZURhdGEuY3JlZGl0c30gKCskJHtlYXJuZWRDcmVkaXRzfSlcXG5FdmVyeSBtb25zdGVyIHRydWNrICYgZGVsaWNhdGUgYnJpZGdlIHNwYW4gbGlmdGVkIHNhZmVseSFgLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U1ZjVlNScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBwbGF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXlCZy5maWxsU3R5bGUoMHhlMDk2MjIsIDEpO1xuICAgIHBsYXlCZy5maWxsUm91bmRlZFJlY3QoLTEyMCwgNjgsIDI0MCwgNDgsIDcpO1xuICAgIHBsYXlCZy5saW5lU3R5bGUoMiwgMHhmZGU2OGEsIDEpO1xuICAgIHBsYXlCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTIwLCA2OCwgMjQwLCA0OCwgNyk7XG5cbiAgICBjb25zdCBwbGF5VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDkyLCAnUExBWSBORVcgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxYjEzMDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHBsYXlab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDkyLCAyNDAsIDQ4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheSgnbGV2ZXJfY2xhbmsnKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogMCwgcmVzZXRSdW46IHRydWUgfSk7XG4gICAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtkaW0sIHBsYXRlLCB0aXRsZSwgc3ViLCBzdGF0cywgcGxheUJnLCBwbGF5VHh0LCBwbGF5Wm9uZV0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0ZWFtKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gOTApIGJyZWFrO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NSxcbiAgICAgICAgdnk6IC01NSAtIE1hdGgucmFuZG9tKCkgKiA3NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIGNvbG9yOiAweGUyZThmMCxcbiAgICAgICAgYWxwaGE6IDAuNzIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gOTApIGJyZWFrO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgwLFxuICAgICAgICB2eTogLTkwIC0gTWF0aC5yYW5kb20oKSAqIDExMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBjb2xvcjogMHhmYmJmMjQsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucGFydGljbGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmNvbG9yID09PSAweGZiYmYyNCkge1xuICAgICAgICBwLnZ5ICs9IDM2MCAqIGR0OyAvLyBncmF2aXR5IGZvciBzcGFya3NcbiAgICAgIH1cbiAgICAgIGNvbnN0IHQgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsU3R5bGUocC5jb2xvciwgcC5hbHBoYSAqIHQpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAocC5jb2xvciA9PT0gMHhlMmU4ZjAgPyAxICsgKDEgLSB0KSAqIDAuOSA6IHQpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckN1dGF3YXlXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53b3JsZEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB7XG4gICAgICB3LFxuICAgICAgZmxvb3JZLFxuICAgICAgcGl0WSxcbiAgICAgIGxlZnRDeWxYLFxuICAgICAgcmlnaHRDeWxYLFxuICAgICAgZ2F1Z2VDZW50ZXJYLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgbGV2ZXJQaXZvdFgsXG4gICAgICBsZXZlclBpdm90WSxcbiAgICAgIGxldmVyTGVuLFxuICAgICAgbWF4TGlmdFB4LFxuICAgICAgc3ByaXRlU2NhbGUsXG4gICAgICBjb21wYWN0LFxuICAgIH0gPSB0aGlzLmxheW91dEdlbztcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY3lsID0gZ2V0Q3lsaW5kZXJCeUlkKHRoaXMuc2VsZWN0ZWRDeWxpbmRlcklkKTtcblxuICAgIGNvbnN0IHNoYWtlWCA9IHRoaXMuc2hha2VUaW1lciA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5IDogMDtcbiAgICBjb25zdCBzaGFrZVkgPSB0aGlzLnNoYWtlVGltZXIgPiAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zaGFrZUludGVuc2l0eSA6IDA7XG5cbiAgICAvLyAxLiBDdXRhd2F5IHN1YnRlcnJhbmVhbiBoeWRyYXVsaWMgcGl0IHJlY2Vzc1xuICAgIGcuZmlsbFN0eWxlKDB4MGYwZDBiLCAwLjg0KTtcbiAgICBnLmZpbGxSZWN0KDAsIGZsb29yWSwgdywgcGl0WSAtIGZsb29yWSArIDQwKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDRhM2YzNCwgMSk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBmbG9vclksIHcsIGZsb29yWSk7XG5cbiAgICAvLyAyLiBIeWRyYXVsaWMgQ3lsaW5kZXIgRGltZW5zaW9uc1xuICAgIGNvbnN0IGN5bFRvcFkgPSBmbG9vclkgLSAyO1xuICAgIGNvbnN0IGN5bEggPSBNYXRoLm1heCg2NiwgcGl0WSAtIGN5bFRvcFkgLSA4KTtcbiAgICBjb25zdCBsZWZ0VyA9IGNvbXBhY3QgPyAzNiA6IDQ2O1xuICAgIGNvbnN0IHJpZ2h0VyA9IE1hdGgucm91bmQoKGNvbXBhY3QgPyA2OCA6IDg4KSAqIGN5bC53aWR0aFNjYWxlKTtcblxuICAgIC8vIENvbXB1dGUgcGlzdG9uIHBvc2l0aW9uc1xuICAgIGNvbnN0IGlucHV0U3Ryb2tlUHggPSB0aGlzLmh5ZHJvLmxldmVyQW5nbGUgKiAoY3lsSCAqIDAuNTIpO1xuICAgIGNvbnN0IGlucHV0UGlzdG9uWSA9IGN5bFRvcFkgKyAxMiArIGlucHV0U3Ryb2tlUHg7XG5cbiAgICBjb25zdCBsaWZ0RnJhYyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHRoaXMuaHlkcm8ub3V0cHV0SGVpZ2h0TSAvIGx2bC5tYXhIZWlnaHRNKSk7XG4gICAgY29uc3QgbGlmdFB4ID0gbGlmdEZyYWMgKiBtYXhMaWZ0UHg7XG4gICAgY29uc3Qgb3V0cHV0UGxhdGZvcm1ZID0gZmxvb3JZIC0gMTQgLSBsaWZ0UHg7XG4gICAgY29uc3Qgb3V0cHV0UGlzdG9uWSA9IGN5bFRvcFkgKyBjeWxIICogMC42MiAtIGxpZnRGcmFjICogKGN5bEggKiAwLjQ0KTtcblxuICAgIC8vIDMuIENvbm5lY3RpbmcgQW1iZXIgSHlkcmF1bGljIFBpcGUgKFUtcGlwZSBiZXR3ZWVuIExlZnQgYW5kIFJpZ2h0IEN5bGluZGVycylcbiAgICBjb25zdCBwaXBlWSA9IHBpdFkgLSA2O1xuICAgIGNvbnN0IHByZXNzdXJlR2xvdyA9IE1hdGgubWluKDEsIDAuNTUgKyB0aGlzLmh5ZHJvLnByZXNzdXJlTVBhICogMC4yMik7XG4gICAgY29uc3Qgb2lsQ29sb3IgPSB0aGlzLmh5ZHJvLmhlYXQgPiA3NSA/IDB4Zjk3MzE2IDogMHhmNTllMGI7XG5cbiAgICAvLyBPdXRlciBzdGVlbCBwaXBlIGphY2tldFxuICAgIGcubGluZVN0eWxlKGNvbXBhY3QgPyAxOCA6IDI0LCAweDJhMjUyMCwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0Q3lsWCwgY3lsVG9wWSArIGN5bEggLSA4KTtcbiAgICBnLmxpbmVUbyhsZWZ0Q3lsWCwgcGlwZVkpO1xuICAgIGcubGluZVRvKHJpZ2h0Q3lsWCwgcGlwZVkpO1xuICAgIGcubGluZVRvKHJpZ2h0Q3lsWCwgY3lsVG9wWSArIGN5bEggLSA4KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIElubmVyIGdsb3dpbmcgYW1iZXIgb2lsIGNoYW5uZWxcbiAgICBnLmxpbmVTdHlsZShjb21wYWN0ID8gMTAgOiAxNCwgb2lsQ29sb3IsIHByZXNzdXJlR2xvdyk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhsZWZ0Q3lsWCwgY3lsVG9wWSArIGN5bEggLSA4KTtcbiAgICBnLmxpbmVUbyhsZWZ0Q3lsWCwgcGlwZVkpO1xuICAgIGcubGluZVRvKHJpZ2h0Q3lsWCwgcGlwZVkpO1xuICAgIGcubGluZVRvKHJpZ2h0Q3lsWCwgY3lsVG9wWSArIGN5bEggLSA4KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFuaW1hdGVkIGZsdWlkIGJ1YmJsZXMgYWxvbmcgaG9yaXpvbnRhbCBwaXBlXG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuOSk7XG4gICAgY29uc3QgYnViYmxlQ291bnQgPSA4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnViYmxlQ291bnQ7IGkrKykge1xuICAgICAgbGV0IGZyYWMgPSAodGhpcy5mbG93UGhhc2UgKyBpIC8gYnViYmxlQ291bnQpICUgMTtcbiAgICAgIGlmIChmcmFjIDwgMCkgZnJhYyArPSAxO1xuICAgICAgY29uc3QgYnggPSBsZWZ0Q3lsWCArIChyaWdodEN5bFggLSBsZWZ0Q3lsWCkgKiBmcmFjO1xuICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBwaXBlWSwgY29tcGFjdCA/IDIuNSA6IDMuNSk7XG4gICAgfVxuXG4gICAgLy8gQnJhc3MgcGlwZSBmbGFuZ2VzXG4gICAgZy5maWxsU3R5bGUoMHhiODdiMjIsIDEpO1xuICAgIGcuZmlsbFJlY3QobGVmdEN5bFggLSAxNiwgcGlwZVkgLSAxMiwgMzIsIDYpO1xuICAgIGcuZmlsbFJlY3QocmlnaHRDeWxYIC0gMTYsIHBpcGVZIC0gMTIsIDMyLCA2KTtcblxuICAgIC8vIDQuIExFRlQgSU5QVVQgQ1lMSU5ERVIgKEExKVxuICAgIGcuZmlsbFN0eWxlKDB4MWYxYjE4LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0Q3lsWCAtIGxlZnRXIC8gMiAtIDYsIGN5bFRvcFksIGxlZnRXICsgMTIsIGN5bEgsIDQpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4OWM4Yjc4LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRDeWxYIC0gbGVmdFcgLyAyIC0gNiwgY3lsVG9wWSwgbGVmdFcgKyAxMiwgY3lsSCwgNCk7XG5cbiAgICAvLyBBbWJlciBvaWwgaW5zaWRlIExlZnQgQ3lsaW5kZXJcbiAgICBjb25zdCBsZWZ0T2lsSCA9IE1hdGgubWF4KDgsIGN5bFRvcFkgKyBjeWxIIC0gaW5wdXRQaXN0b25ZKTtcbiAgICBnLmZpbGxTdHlsZShvaWxDb2xvciwgMC45KTtcbiAgICBnLmZpbGxSZWN0KGxlZnRDeWxYIC0gbGVmdFcgLyAyLCBpbnB1dFBpc3RvblksIGxlZnRXLCBsZWZ0T2lsSCk7XG5cbiAgICAvLyBJbnB1dCBQaXN0b24gSGVhZCAmIFJvZFxuICAgIGcuZmlsbFN0eWxlKDB4ZDQ5NDM0LCAxKTtcbiAgICBnLmZpbGxSZWN0KGxlZnRDeWxYIC0gbGVmdFcgLyAyLCBpbnB1dFBpc3RvblkgLSAxMCwgbGVmdFcsIDEwKTtcbiAgICBnLmZpbGxTdHlsZSgweDk0YTNiOCwgMSk7XG4gICAgZy5maWxsUmVjdChsZWZ0Q3lsWCAtIDYsIGlucHV0UGlzdG9uWSAtIDU2LCAxMiwgNDYpO1xuXG4gICAgLy8gU3RhY2tlZCBDYXN0LUlyb24gQ291bnRlcndlaWdodCBQbGF0ZXMgc2hvd2luZyBGMSB2aXN1YWxseSFcbiAgICBjb25zdCBwbGF0ZUNvdW50ID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oOCwgTWF0aC5yb3VuZCh0aGlzLmh5ZHJvLmZvcmNlRjEgLyA0KSkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGxhdGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBweSA9IGlucHV0UGlzdG9uWSAtIDYyIC0gaSAqIDc7XG4gICAgICBnLmZpbGxTdHlsZShpICUgMiA9PT0gMCA/IDB4NDc1NTY5IDogMHgzMzQxNTUsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QobGVmdEN5bFggLSAyNCwgcHksIDQ4LCA2LCAyKTtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4OTRhM2I4LCAwLjcpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0Q3lsWCAtIDI0LCBweSwgNDgsIDYsIDIpO1xuICAgIH1cblxuICAgIC8vIDUuIEJSQVNTIEhZRFJBVUxJQyBMRVZFUiAoSW50ZXJhY3RpdmUhKVxuICAgIGcuZmlsbFN0eWxlKDB4M2EzMjI4LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZXZlclBpdm90WCAtIDE2LCBsZXZlclBpdm90WSAtIDgsIDMyLCAyMiwgNCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhkNDk0MzQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QobGV2ZXJQaXZvdFggLSAxNiwgbGV2ZXJQaXZvdFkgLSA4LCAzMiwgMjIsIDQpO1xuXG4gICAgLy8gTGV2ZXIgYXJtIGFuZ2xlOiAtNTAgZGVnICh1cCkgdG8gKzI1IGRlZyAocHVsbGVkIGRvd24pXG4gICAgY29uc3QgYW5nbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCgtNTAgKyB0aGlzLmh5ZHJvLmxldmVyQW5nbGUgKiA3NSk7XG4gICAgY29uc3QgaGFuZGxlWCA9IGxldmVyUGl2b3RYICsgTWF0aC5jb3MoYW5nbGVSYWQpICogbGV2ZXJMZW47XG4gICAgY29uc3QgaGFuZGxlWSA9IGxldmVyUGl2b3RZICsgTWF0aC5zaW4oYW5nbGVSYWQpICogbGV2ZXJMZW47XG5cbiAgICAvLyBMaW5rYWdlIGJhciBmcm9tIGxldmVyIHRvIGlucHV0IHBpc3RvbiByb2RcbiAgICBnLmxpbmVTdHlsZSg0LCAweDk0YTNiOCwgMC45KTtcbiAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgbGV2ZXJQaXZvdFggKyBNYXRoLmNvcyhhbmdsZVJhZCkgKiAobGV2ZXJMZW4gKiAwLjQ1KSxcbiAgICAgIGxldmVyUGl2b3RZICsgTWF0aC5zaW4oYW5nbGVSYWQpICogKGxldmVyTGVuICogMC40NSksXG4gICAgICBsZWZ0Q3lsWCxcbiAgICAgIGlucHV0UGlzdG9uWSAtIDQ2XG4gICAgKTtcblxuICAgIC8vIEJyYXNzIGxldmVyIHJvZCAmIHJlZC9icmFzcyBncmlwXG4gICAgZy5saW5lU3R5bGUoNywgMHhkNDk0MzQsIDEpO1xuICAgIGcubGluZUJldHdlZW4obGV2ZXJQaXZvdFgsIGxldmVyUGl2b3RZLCBoYW5kbGVYLCBoYW5kbGVZKTtcbiAgICBnLmZpbGxTdHlsZSgweGI5MWMxYywgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGhhbmRsZVgsIGhhbmRsZVksIGNvbXBhY3QgPyAxMCA6IDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZkZTY4YSwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoaGFuZGxlWCwgaGFuZGxlWSwgY29tcGFjdCA/IDEwIDogMTIpO1xuXG4gICAgLy8gNi4gUklHSFQgT1VUUFVUIENZTElOREVSIChBMilcbiAgICBnLmZpbGxTdHlsZSgweDFmMWIxOCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocmlnaHRDeWxYIC0gcmlnaHRXIC8gMiAtIDgsIGN5bFRvcFksIHJpZ2h0VyArIDE2LCBjeWxILCA1KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZDQ5NDM0LCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHJpZ2h0Q3lsWCAtIHJpZ2h0VyAvIDIgLSA4LCBjeWxUb3BZLCByaWdodFcgKyAxNiwgY3lsSCwgNSk7XG5cbiAgICAvLyBBbWJlciBvaWwgaW5zaWRlIFJpZ2h0IEN5bGluZGVyXG4gICAgY29uc3QgcmlnaHRPaWxIID0gTWF0aC5tYXgoMTAsIGN5bFRvcFkgKyBjeWxIIC0gb3V0cHV0UGlzdG9uWSk7XG4gICAgZy5maWxsU3R5bGUob2lsQ29sb3IsIDAuOTIpO1xuICAgIGcuZmlsbFJlY3QocmlnaHRDeWxYIC0gcmlnaHRXIC8gMiwgb3V0cHV0UGlzdG9uWSwgcmlnaHRXLCByaWdodE9pbEgpO1xuICAgIC8vIE9pbCBzcGVjdWxhciBoaWdobGlnaHRcbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgMC4yNSk7XG4gICAgZy5maWxsUmVjdChyaWdodEN5bFggLSByaWdodFcgLyAyICsgNCwgb3V0cHV0UGlzdG9uWSArIDMsIDEwLCBNYXRoLm1heCg0LCByaWdodE9pbEggLSA2KSk7XG5cbiAgICAvLyBPdXRwdXQgUGlzdG9uIEhlYWQgJiBIZWF2eSBTdGVlbCBMaWZ0IFJhbVxuICAgIGcuZmlsbFN0eWxlKDB4ZDQ5NDM0LCAxKTtcbiAgICBnLmZpbGxSZWN0KHJpZ2h0Q3lsWCAtIHJpZ2h0VyAvIDIsIG91dHB1dFBpc3RvblkgLSAxMiwgcmlnaHRXLCAxMik7XG4gICAgY29uc3QgcmFtVyA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigzNCwgcmlnaHRXICogMC4zNCkpO1xuICAgIGcuZmlsbFN0eWxlKDB4Y2JkNWUxLCAxKTtcbiAgICBnLmZpbGxSZWN0KHJpZ2h0Q3lsWCAtIHJhbVcgLyAyLCBvdXRwdXRQbGF0Zm9ybVkgKyAxMCwgcmFtVywgTWF0aC5tYXgoMTAsIG91dHB1dFBpc3RvblkgLSAxMiAtIChvdXRwdXRQbGF0Zm9ybVkgKyAxMCkpKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDQ3NTU2OSwgMSk7XG4gICAgZy5zdHJva2VSZWN0KHJpZ2h0Q3lsWCAtIHJhbVcgLyAyLCBvdXRwdXRQbGF0Zm9ybVkgKyAxMCwgcmFtVywgTWF0aC5tYXgoMTAsIG91dHB1dFBpc3RvblkgLSAxMiAtIChvdXRwdXRQbGF0Zm9ybVkgKyAxMCkpKTtcblxuICAgIC8vIEhlYXZ5IFN0ZWVsIExpZnQgUGxhdGZvcm0gd2l0aCBIYXphcmQgU3RyaXBlc1xuICAgIGNvbnN0IHBsYXRXID0gY29tcGFjdCA/IDIyMCA6IDI4NTtcbiAgICBnLmZpbGxTdHlsZSgweDMzNDE1NSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocmlnaHRDeWxYIC0gcGxhdFcgLyAyICsgc2hha2VYLCBvdXRwdXRQbGF0Zm9ybVkgKyBzaGFrZVksIHBsYXRXLCAxNCwgMyk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmNTllMGIsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRDeWxYIC0gcGxhdFcgLyAyICsgc2hha2VYLCBvdXRwdXRQbGF0Zm9ybVkgKyBzaGFrZVksIHBsYXRXLCAxNCwgMyk7XG5cbiAgICAvLyBQb3NpdGlvbiB0aGUgc3RyYW5kZWQgTW9uc3RlciBUcnVjayAvIExvYWRlciAvIEJyaWRnZSBTcGFuIGNsZWFubHkgb24gdGhlIGxpZnQgcGxhdGZvcm1cbiAgICBjb25zdCBpc0JyaWRnZSA9IGx2bC5zcHJpdGVLZXkuc3RhcnRzV2l0aCgnYnJpZGdlJyk7XG4gICAgY29uc3QgbG9hZFNjYWxlID0gTWF0aC5tYXgoMC4zMiwgTWF0aC5taW4oMC42Miwgc3ByaXRlU2NhbGUgKiAoaXNCcmlkZ2UgPyAwLjU2IDogMC41MikpKTtcbiAgICB0aGlzLmxvYWRTcHJpdGUuc2V0U2NhbGUobG9hZFNjYWxlKTtcbiAgICB0aGlzLmxvYWRTcHJpdGUuc2V0UG9zaXRpb24ocmlnaHRDeWxYICsgc2hha2VYLCBvdXRwdXRQbGF0Zm9ybVkgKyA0ICsgc2hha2VZKTtcblxuICAgIC8vIFN1YnRsZSBzdHJlc3MgdGludCBvbiBkZWxpY2F0ZSBsb2FkIGlmIHNsYW1taW5nXG4gICAgaWYgKHRoaXMuaHlkcm8uZm9yY2VGMiA+IGx2bC5zYWZlTWF4Rm9yY2VLTiAmJiB0aGlzLmh5ZHJvLmlzUHVtcGluZykge1xuICAgICAgdGhpcy5sb2FkU3ByaXRlLnNldFRpbnQoMHhmZjk5OTkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgLy8gNy4gQU5BTE9HIFBSRVNTVVJFICYgSEVBVCBHQVVHRVMgKENlbnRlciBNYW5pZm9sZClcbiAgICBjb25zdCBnYXVnZVIgPSBjb21wYWN0ID8gMjggOiAzNjtcbiAgICBjb25zdCBwR2F1Z2VYID0gZ2F1Z2VDZW50ZXJYIC0gKGNvbXBhY3QgPyA0MCA6IDUwKTtcbiAgICBjb25zdCB0R2F1Z2VYID0gZ2F1Z2VDZW50ZXJYICsgKGNvbXBhY3QgPyA0MCA6IDUwKTtcblxuICAgIC8vIEJyYXNzIG1hbmlmb2xkIHN0YW5kIGNvbm5lY3RpbmcgdG8gcGlwZVxuICAgIGcubGluZVN0eWxlKDYsIDB4Nzg1OTI4LCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHBHYXVnZVgsIGdhdWdlWSArIGdhdWdlUiwgcEdhdWdlWCwgcGlwZVkpO1xuICAgIGcubGluZUJldHdlZW4odEdhdWdlWCwgZ2F1Z2VZICsgZ2F1Z2VSLCB0R2F1Z2VYLCBwaXBlWSk7XG5cbiAgICB0aGlzLmRyYXdBbmFsb2dHYXVnZShcbiAgICAgIGcsXG4gICAgICBwR2F1Z2VYLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgZ2F1Z2VSLFxuICAgICAgTWF0aC5taW4oMSwgdGhpcy5oeWRyby5kaXNwbGF5ZWRQcmVzc3VyZU1QYSAvIDMuNSksXG4gICAgICAweGY1OWUwYixcbiAgICAgIDB4ZWY0NDQ0XG4gICAgKTtcbiAgICB0aGlzLmRyYXdBbmFsb2dHYXVnZShcbiAgICAgIGcsXG4gICAgICB0R2F1Z2VYLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgZ2F1Z2VSLFxuICAgICAgTWF0aC5taW4oMSwgdGhpcy5oeWRyby5oZWF0IC8gMTAwKSxcbiAgICAgIDB4NGFkZTgwLFxuICAgICAgMHhlZjQ0NDRcbiAgICApO1xuXG4gICAgLy8gOC4gUklHSFQtU0lERSBDTEVBUkFOQ0UgUlVMRVIgJiBUQVJHRVQgWk9ORSBCQU5EXG4gICAgY29uc3QgcnVsZXJYID0gTWF0aC5taW4odyAtIDY0LCByaWdodEN5bFggKyBwbGF0VyAvIDIgKyAyNCk7XG4gICAgY29uc3QgcnVsZXJCb3R0b21ZID0gZmxvb3JZIC0gMTQ7XG4gICAgY29uc3QgcnVsZXJUb3BZID0gcnVsZXJCb3R0b21ZIC0gbWF4TGlmdFB4O1xuXG4gICAgLy8gUnVsZXIgdHJhY2tcbiAgICBnLmZpbGxTdHlsZSgweDE4MTUxMiwgMC45KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChydWxlclggLSA4LCBydWxlclRvcFkgLSA4LCAxNiwgbWF4TGlmdFB4ICsgMTYsIDQpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4Nzg2YTU4LCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocnVsZXJYIC0gOCwgcnVsZXJUb3BZIC0gOCwgMTYsIG1heExpZnRQeCArIDE2LCA0KTtcblxuICAgIC8vIFRhcmdldCBjbGVhcmFuY2Ugem9uZSAoZ2xvd2luZyBlbWVyYWxkIGdyZWVuKVxuICAgIGNvbnN0IHRhcmdldE1pbkZyYWMgPSBNYXRoLm1heCgwLCAobHZsLnRhcmdldEhlaWdodE0gLSBsdmwudG9sZXJhbmNlTSkgLyBsdmwubWF4SGVpZ2h0TSk7XG4gICAgY29uc3QgdGFyZ2V0TWF4RnJhYyA9IE1hdGgubWluKDEsIChsdmwudGFyZ2V0SGVpZ2h0TSArIGx2bC50b2xlcmFuY2VNKSAvIGx2bC5tYXhIZWlnaHRNKTtcbiAgICBjb25zdCB6b25lVG9wWSA9IHJ1bGVyQm90dG9tWSAtIHRhcmdldE1heEZyYWMgKiBtYXhMaWZ0UHg7XG4gICAgY29uc3Qgem9uZUJvdFkgPSBydWxlckJvdHRvbVkgLSB0YXJnZXRNaW5GcmFjICogbWF4TGlmdFB4O1xuICAgIGNvbnN0IGluVGFyZ2V0ID0gTWF0aC5hYnModGhpcy5oeWRyby5vdXRwdXRIZWlnaHRNIC0gbHZsLnRhcmdldEhlaWdodE0pIDw9IGx2bC50b2xlcmFuY2VNO1xuXG4gICAgZy5maWxsU3R5bGUoMHgyMmM1NWUsIGluVGFyZ2V0ID8gMC41NSA6IDAuMzApO1xuICAgIGcuZmlsbFJlY3QocnVsZXJYIC0gNiwgem9uZVRvcFksIDEyLCBNYXRoLm1heCg2LCB6b25lQm90WSAtIHpvbmVUb3BZKSk7XG4gICAgLy8gRGFzaGVkIGhvcml6b250YWwgdGFyZ2V0IGxhc2VyIGxpbmUgYWNyb3NzIHJpZ2h0IGJheVxuICAgIGcubGluZVN0eWxlKDIsIDB4NGFkZTgwLCBpblRhcmdldCA/IDAuOTUgOiAwLjU1KTtcbiAgICBjb25zdCB0YXJnZXRDZW50ZXJZID0gcnVsZXJCb3R0b21ZIC0gKGx2bC50YXJnZXRIZWlnaHRNIC8gbHZsLm1heEhlaWdodE0pICogbWF4TGlmdFB4O1xuICAgIGcubGluZUJldHdlZW4ocmlnaHRDeWxYIC0gcGxhdFcgLyAyIC0gMTAsIHRhcmdldENlbnRlclksIHJ1bGVyWCAtIDEwLCB0YXJnZXRDZW50ZXJZKTtcblxuICAgIC8vIEN1cnJlbnQgcGxhdGZvcm0gaGVpZ2h0IG1hcmtlclxuICAgIGcuZmlsbFN0eWxlKGluVGFyZ2V0ID8gMHg0YWRlODAgOiAweGZiYmYyNCwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUoXG4gICAgICBydWxlclggLSAxMCxcbiAgICAgIG91dHB1dFBsYXRmb3JtWSxcbiAgICAgIHJ1bGVyWCAtIDE4LFxuICAgICAgb3V0cHV0UGxhdGZvcm1ZIC0gNSxcbiAgICAgIHJ1bGVyWCAtIDE4LFxuICAgICAgb3V0cHV0UGxhdGZvcm1ZICsgNVxuICAgICk7XG5cbiAgICAvLyBMb2NrLUluIFByb2dyZXNzIEFyYyB3aGVuIGhvbGRpbmcgaW5zaWRlIFRhcmdldCBab25lXG4gICAgaWYgKHRoaXMuaHlkcm8ubG9ja1RpbWVyID4gMC4wMikge1xuICAgICAgY29uc3QgbG9ja0ZyYWMgPSBNYXRoLm1pbigxLCB0aGlzLmh5ZHJvLmxvY2tUaW1lciAvIExPQ0tfSE9MRF9TRUNPTkRTKTtcbiAgICAgIGcubGluZVN0eWxlKDUsIDB4NGFkZTgwLCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhyaWdodEN5bFgsIHRhcmdldENlbnRlclkgLSA0NiwgMjIsIC1NYXRoLlBJIC8gMiwgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBsb2NrRnJhYyk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiB3b3JsZCBsYWJlbHMgY2xlYW5seSBiZXNpZGUgY3lsaW5kZXJzIChjbGVhciBvZiBib3R0b20gY29uc29sZSlcbiAgICB0aGlzLmExV29ybGRMYWJlbFxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdEN5bFggLSBsZWZ0VyAvIDIgLSAxMiwgY3lsVG9wWSArIGN5bEggKiAwLjUyKVxuICAgICAgLnNldFRleHQoYEFcdTIwODE9JHt0aGlzLmh5ZHJvLmFyZWFBMX1jbVx1MDBCMmApO1xuICAgIHRoaXMuYTJXb3JsZExhYmVsXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXRQb3NpdGlvbihyaWdodEN5bFggKyByaWdodFcgLyAyICsgMTIsIGN5bFRvcFkgKyBjeWxIICogMC41MilcbiAgICAgIC5zZXRUZXh0KGBBXHUyMDgyPSR7dGhpcy5oeWRyby5hcmVhQTJ9Y21cdTAwQjIgKCR7dGhpcy5oeWRyby5hcmVhQTIgLyB0aGlzLmh5ZHJvLmFyZWFBMX1cdTAwRDcpYCk7XG5cbiAgICB0aGlzLmdhdWdlUHJlc3NMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHBHYXVnZVgsIGdhdWdlWSArIGdhdWdlUiArIDEzKVxuICAgICAgLnNldFRleHQoYFA6ICR7dGhpcy5oeWRyby5kaXNwbGF5ZWRQcmVzc3VyZU1QYS50b0ZpeGVkKDIpfSBNUGFgKTtcbiAgICB0aGlzLmdhdWdlVGVtcExhYmVsXG4gICAgICAuc2V0UG9zaXRpb24odEdhdWdlWCwgZ2F1Z2VZICsgZ2F1Z2VSICsgMTMpXG4gICAgICAuc2V0VGV4dChgSEVBVDogJHtNYXRoLnJvdW5kKHRoaXMuaHlkcm8uaGVhdCl9JWApXG4gICAgICAuc2V0Q29sb3IodGhpcy5oeWRyby5oZWF0ID49IDc1ID8gJyNmODcxNzEnIDogdGhpcy5oeWRyby5oZWF0ID49IDQ1ID8gJyNmYmJmMjQnIDogJyM0YWRlODAnKTtcblxuICAgIHRoaXMucnVsZXJMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHJ1bGVyWCArIDEyLCBvdXRwdXRQbGF0Zm9ybVkpXG4gICAgICAuc2V0VGV4dChgJHt0aGlzLmh5ZHJvLm91dHB1dEhlaWdodE0udG9GaXhlZCgyKX1tYClcbiAgICAgIC5zZXRDb2xvcihpblRhcmdldCA/ICcjNGFkZTgwJyA6ICcjZmVmM2M3Jyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbmFsb2dHYXVnZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBmcmFjOiBudW1iZXIsXG4gICAgbm9ybWFsQ29sb3I6IG51bWJlcixcbiAgICBkYW5nZXJDb2xvcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIEJyYXNzIGJlemVsICYgZGFyayBkaWFsIGZhY2VcbiAgICBnLmZpbGxTdHlsZSgweDE4MTUxMiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcik7XG4gICAgZy5saW5lU3R5bGUoMywgMHhkNDk0MzQsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG5cbiAgICAvLyBTYWZlICYgRGFuZ2VyIGFyYyBzZWdtZW50c1xuICAgIGcubGluZVN0eWxlKDQsIG5vcm1hbENvbG9yLCAwLjgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCByIC0gNiwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMTM1KSwgUGhhc2VyLk1hdGguRGVnVG9SYWQoMzE1KSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSg0LCBkYW5nZXJDb2xvciwgMC45KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKGN4LCBjeSwgciAtIDYsIFBoYXNlci5NYXRoLkRlZ1RvUmFkKDMxNSksIFBoYXNlci5NYXRoLkRlZ1RvUmFkKDQwNSkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTmVlZGxlXG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGZyYWMpKTtcbiAgICBjb25zdCBuZWVkbGVSYWQgPSBQaGFzZXIuTWF0aC5EZWdUb1JhZCgxMzUgKyBjbGFtcGVkICogMjcwKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmVmM2M3LCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSwgY3ggKyBNYXRoLmNvcyhuZWVkbGVSYWQpICogKHIgLSA4KSwgY3kgKyBNYXRoLnNpbihuZWVkbGVSYWQpICogKHIgLSA4KSk7XG4gICAgZy5maWxsU3R5bGUoMHhkNDk0MzQsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlblN0YXRlO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5saXZlcyA9IHRoaXMubGl2ZXM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGV2ZWwgPSB0aGlzLmxldmVsSW5kZXggKyAxO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNyZWRpdHMgPSB0aGlzLnNhdmVEYXRhLmNyZWRpdHM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgZm9yY2VGMTogdGhpcy5oeWRyby5mb3JjZUYxLFxuICAgICAgYXJlYUExOiB0aGlzLmh5ZHJvLmFyZWFBMSxcbiAgICAgIGFyZWFBMjogdGhpcy5oeWRyby5hcmVhQTIsXG4gICAgICBmb3JjZUYyOiB0aGlzLmh5ZHJvLmZvcmNlRjIsXG4gICAgICBwcmVzc3VyZU1QYTogdGhpcy5oeWRyby5wcmVzc3VyZU1QYSxcbiAgICAgIG91dHB1dEhlaWdodE06IHRoaXMuaHlkcm8ub3V0cHV0SGVpZ2h0TSxcbiAgICAgIGhlYXQ6IHRoaXMuaHlkcm8uaGVhdCxcbiAgICAgIGludGVncml0eTogdGhpcy5oeWRyby5pbnRlZ3JpdHksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgdGhpcy5hZHZhbmNlU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5yZW5kZXJDdXRhd2F5V29ybGQoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDeWxpbmRlckRlZiwgTGV2ZWxEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IElOUFVUX0FSRUFfQTFfQ00yID0gMTA7IC8vIEZpeGVkIEExID0gMTAgY21eMiA9PiAxIGtOIC8gMTAgY21eMiA9IDEuMCBNUGFcblxuZXhwb3J0IGNvbnN0IENZTElOREVSUzogQ3lsaW5kZXJEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnY3lsXzIwJyxcbiAgICBuYW1lOiAnMjAgY21cdTAwQjIgKDJcdTAwRDcpJyxcbiAgICBhcmVhQ20yOiAyMCxcbiAgICBjb3N0OiAwLFxuICAgIHdpZHRoU2NhbGU6IDAuNjIsXG4gICAgZGVzYzogJ0Zhc3Qgc3Ryb2tlICgxOjIpLCBsb3cgZm9yY2UgbXVsdGlwbGllci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjeWxfNDAnLFxuICAgIG5hbWU6ICc0MCBjbVx1MDBCMiAoNFx1MDBENyknLFxuICAgIGFyZWFDbTI6IDQwLFxuICAgIGNvc3Q6IDAsXG4gICAgd2lkdGhTY2FsZTogMC44MCxcbiAgICBkZXNjOiAnQmFsYW5jZWQgZ2FyYWdlIGN5bGluZGVyICgxOjQgc3Ryb2tlKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjeWxfNjAnLFxuICAgIG5hbWU6ICc2MCBjbVx1MDBCMiAoNlx1MDBENyknLFxuICAgIGFyZWFDbTI6IDYwLFxuICAgIGNvc3Q6IDEyMCxcbiAgICB3aWR0aFNjYWxlOiAwLjk2LFxuICAgIGRlc2M6ICdIZWF2eS1kdXR5IDZcdTAwRDcgbGlmdCBjeWxpbmRlci4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjeWxfODAnLFxuICAgIG5hbWU6ICc4MCBjbVx1MDBCMiAoOFx1MDBENyknLFxuICAgIGFyZWFDbTI6IDgwLFxuICAgIGNvc3Q6IDIyMCxcbiAgICB3aWR0aFNjYWxlOiAxLjEyLFxuICAgIGRlc2M6ICdJbmR1c3RyaWFsIDhcdTAwRDcgYnJpZGdlIGN5bGluZGVyLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N5bF8xMDAnLFxuICAgIG5hbWU6ICcxMDAgY21cdTAwQjIgKDEwXHUwMEQ3KScsXG4gICAgYXJlYUNtMjogMTAwLFxuICAgIGNvc3Q6IDM0MCxcbiAgICB3aWR0aFNjYWxlOiAxLjI4LFxuICAgIGRlc2M6ICdIaWdoLWNhcGFjaXR5IDEwXHUwMEQ3IG1lZ2EgY3lsaW5kZXIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3lsXzEyMCcsXG4gICAgbmFtZTogJzEyMCBjbVx1MDBCMiAoMTJcdTAwRDcpJyxcbiAgICBhcmVhQ20yOiAxMjAsXG4gICAgY29zdDogNDgwLFxuICAgIHdpZHRoU2NhbGU6IDEuNDQsXG4gICAgZGVzYzogJ01heC10b3JxdWUgMTJcdTAwRDcgdmlhZHVjdCBjeWxpbmRlci4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IENPT0xJTkdfQ09TVFMgPSBbMTUwLCAzMDBdO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdDUlVTSEVSIE1PTlNURVIgVFJVQ0snLFxuICAgIHN1YnRpdGxlOiAnQkFZIDAxIFx1MjAyMiBDSEFTU0lTIENMRUFSQU5DRScsXG4gICAgc3ByaXRlS2V5OiAnbW9uc3Rlcl90cnVjaycsXG4gICAgbG9hZFdlaWdodEtOOiA0MCxcbiAgICBzYWZlTWF4Rm9yY2VLTjogNzUsXG4gICAgdGFyZ2V0SGVpZ2h0TTogMS4xMCxcbiAgICB0b2xlcmFuY2VNOiAwLjE0LFxuICAgIG1heEhlaWdodE06IDEuODUsXG4gICAgaXNEZWxpY2F0ZTogZmFsc2UsXG4gICAgcHJlc3N1cmVOb2lzZTogMC4wNCxcbiAgICBoZWF0UmF0ZU11bHQ6IDAuNzUsXG4gICAgcmV3YXJkQ3JlZGl0czogMTYwLFxuICAgIGhpbnQ6ICdTZXQgRjEgXHUwMEQ3IChBMi9BMSkgXHUyMjY1IDQwIGtOLiBUcnkgQTIgPSA0MCBjbVx1MDBCMiAoNFx1MDBENykgd2l0aCBGMSA9IDEyIGtOIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ1FVQVJSWSBIRUFWWSBMT0FERVInLFxuICAgIHN1YnRpdGxlOiAnQkFZIDAyIFx1MjAyMiBBWExFIFNVU1BFTlNJT04gTElGVCcsXG4gICAgc3ByaXRlS2V5OiAnYXJtb3JlZF9sb2FkZXInLFxuICAgIGxvYWRXZWlnaHRLTjogNzIsXG4gICAgc2FmZU1heEZvcmNlS046IDExNSxcbiAgICB0YXJnZXRIZWlnaHRNOiAxLjI1LFxuICAgIHRvbGVyYW5jZU06IDAuMTMsXG4gICAgbWF4SGVpZ2h0TTogMS44NSxcbiAgICBpc0RlbGljYXRlOiBmYWxzZSxcbiAgICBwcmVzc3VyZU5vaXNlOiAwLjA3LFxuICAgIGhlYXRSYXRlTXVsdDogMC45NSxcbiAgICByZXdhcmRDcmVkaXRzOiAyMjAsXG4gICAgaGludDogJ0hpZ2ggcHJlc3N1cmUgaGVhdHMgdGhlIG9pbCEgU3dhcCBpbiBhIDYwIGNtXHUwMEIyIGN5bGluZGVyIHRvIGN1dCBQLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0VBU1QgU1BBTiBUUlVTUyBCUklER0UnLFxuICAgIHN1YnRpdGxlOiAnQkFZIDAzIFx1MjAyMiBERUxJQ0FURSBHSVJERVIgQUxJR05NRU5UJyxcbiAgICBzcHJpdGVLZXk6ICdicmlkZ2Vfc3BhbicsXG4gICAgbG9hZFdlaWdodEtOOiAxMDgsXG4gICAgc2FmZU1heEZvcmNlS046IDEzMixcbiAgICB0YXJnZXRIZWlnaHRNOiAxLjE1LFxuICAgIHRvbGVyYW5jZU06IDAuMTEsXG4gICAgbWF4SGVpZ2h0TTogMS44NSxcbiAgICBpc0RlbGljYXRlOiB0cnVlLFxuICAgIHByZXNzdXJlTm9pc2U6IDAuMDksXG4gICAgaGVhdFJhdGVNdWx0OiAxLjA1LFxuICAgIHJld2FyZENyZWRpdHM6IDI5MCxcbiAgICBoaW50OiAnREVMSUNBVEUgU1BBTjogTWF0Y2ggRjIgY2xlYW5seSBiZXR3ZWVuIDEwOFx1MjAxMzEzMiBrTiBzbyBnaXJkZXJzIGRvblx1MjAxOXQgYnVja2xlIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ1NVU1BFTlNJT04gREVDSyBHSVJERVInLFxuICAgIHN1YnRpdGxlOiAnQkFZIDA0IFx1MjAyMiBGUkFHSUxFIENBQkxFIEFOQ0hPUlMnLFxuICAgIHNwcml0ZUtleTogJ2JyaWRnZV9hcmNoJyxcbiAgICBsb2FkV2VpZ2h0S046IDE1MixcbiAgICBzYWZlTWF4Rm9yY2VLTjogMTc2LFxuICAgIHRhcmdldEhlaWdodE06IDEuMzAsXG4gICAgdG9sZXJhbmNlTTogMC4xMCxcbiAgICBtYXhIZWlnaHRNOiAxLjg1LFxuICAgIGlzRGVsaWNhdGU6IHRydWUsXG4gICAgcHJlc3N1cmVOb2lzZTogMC4xMixcbiAgICBoZWF0UmF0ZU11bHQ6IDEuMTUsXG4gICAgcmV3YXJkQ3JlZGl0czogMzgwLFxuICAgIGhpbnQ6ICdVc2UgODBcdTIwMTMxMDAgY21cdTAwQjIgY3lsaW5kZXIhIFZlbnQgc3RlYW0gYmVmb3JlIHRlbXBlcmF0dXJlIGhpdHMgMTAwJS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdHUkFORCBWSUFEVUNUIEFSQ0gnLFxuICAgIHN1YnRpdGxlOiAnQkFZIDA1IFx1MjAyMiBNQVNURVIgUFJFQ0lTSU9OIExJRlQnLFxuICAgIHNwcml0ZUtleTogJ2JyaWRnZV9hcmNoJyxcbiAgICBsb2FkV2VpZ2h0S046IDIxMCxcbiAgICBzYWZlTWF4Rm9yY2VLTjogMjM2LFxuICAgIHRhcmdldEhlaWdodE06IDEuNDAsXG4gICAgdG9sZXJhbmNlTTogMC4wOSxcbiAgICBtYXhIZWlnaHRNOiAxLjg1LFxuICAgIGlzRGVsaWNhdGU6IHRydWUsXG4gICAgcHJlc3N1cmVOb2lzZTogMC4xNSxcbiAgICBoZWF0UmF0ZU11bHQ6IDEuMjUsXG4gICAgcmV3YXJkQ3JlZGl0czogNTAwLFxuICAgIGhpbnQ6ICdVcGdyYWRlIHRvIDEwMFx1MjAxMzEyMCBjbVx1MDBCMiEgS2VlcCBGMiBpbnNpZGUgMjEwXHUyMDEzMjM2IGtOIGFuZCBwYWNlIHN0cm9rZXMuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDeWxpbmRlckJ5SWQoaWQ6IHN0cmluZyk6IEN5bGluZGVyRGVmIHtcbiAgcmV0dXJuIENZTElOREVSUy5maW5kKChjKSA9PiBjLmlkID09PSBpZCkgPz8gQ1lMSU5ERVJTWzFdO1xufVxuIiwgImltcG9ydCB7IElOUFVUX0FSRUFfQTFfQ00yIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgSHlkcmF1bGljU3RhdGUsIExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RlcEV2ZW50cyB7XG4gIHB1bXBlZEZsdWlkOiBib29sZWFuO1xuICBpbnN1ZmZpY2llbnRGb3JjZTogYm9vbGVhbjtcbiAgc2xhbURhbWFnZTogbnVtYmVyO1xuICBvdmVyaGVhdFRyaWdnZXJlZDogYm9vbGVhbjtcbiAgaGVhdFdhcm5pbmc6IGJvb2xlYW47XG4gIHZlbnRlZDogYm9vbGVhbjtcbiAgcmVsZWFzZWQ6IGJvb2xlYW47XG4gIGxvY2tlZEluOiBib29sZWFuO1xuICBmYWlsZWRJbnRlZ3JpdHk6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjb25zdCBMT0NLX0hPTERfU0VDT05EUyA9IDEuMzU7XG5leHBvcnQgY29uc3QgU1RST0tFX1BFUl9GVUxMX1BVTExfTSA9IDEuNjsgLy8gMS42IG0gZmx1aWQgZGlzcGxhY2VtZW50IHN0cm9rZSBwZXIgbGV2ZXIgcHVsbFxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbEh5ZHJhdWxpY1N0YXRlKGFyZWFBMjogbnVtYmVyLCBpbml0aWFsRjE6IG51bWJlcik6IEh5ZHJhdWxpY1N0YXRlIHtcbiAgY29uc3QgcHJlc3N1cmVNUGEgPSBpbml0aWFsRjEgLyBJTlBVVF9BUkVBX0ExX0NNMjtcbiAgY29uc3QgZm9yY2VGMiA9IGluaXRpYWxGMSAqIChhcmVhQTIgLyBJTlBVVF9BUkVBX0ExX0NNMik7XG4gIHJldHVybiB7XG4gICAgYXJlYUExOiBJTlBVVF9BUkVBX0ExX0NNMixcbiAgICBhcmVhQTIsXG4gICAgZm9yY2VGMTogaW5pdGlhbEYxLFxuICAgIHByZXNzdXJlTVBhLFxuICAgIGRpc3BsYXllZFByZXNzdXJlTVBhOiBwcmVzc3VyZU1QYSxcbiAgICBmb3JjZUYyLFxuICAgIGlucHV0U3Ryb2tlTTogMCxcbiAgICBsZXZlckFuZ2xlOiAwLFxuICAgIG91dHB1dEhlaWdodE06IDAsXG4gICAgb3V0cHV0VmVsb2NpdHk6IDAsXG4gICAgZmx1aWRGbG93OiAwLFxuICAgIGhlYXQ6IDAsXG4gICAgaW50ZWdyaXR5OiAxMDAsXG4gICAgbG9ja1RpbWVyOiAwLFxuICAgIGlzT3ZlcmhlYXRlZDogZmFsc2UsXG4gICAgb3ZlcmhlYXRUaW1lcjogMCxcbiAgICBpc1B1bXBpbmc6IGZhbHNlLFxuICAgIGlzUmVsZWFzaW5nOiBmYWxzZSxcbiAgICBpc1ZlbnRpbmc6IGZhbHNlLFxuICAgIHN0YXR1c01lc3NhZ2U6ICdNQVRDSCBGMiBUTyBMT0FEIFdFSUdIVCwgVEhFTiBQVUxMIExFVkVSJyxcbiAgICBzdGF0dXNUb25lOiAnaW5mbycsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWNhbGNQYXNjYWwoc3RhdGU6IEh5ZHJhdWxpY1N0YXRlKTogdm9pZCB7XG4gIHN0YXRlLnByZXNzdXJlTVBhID0gc3RhdGUuZm9yY2VGMSAvIHN0YXRlLmFyZWFBMTtcbiAgc3RhdGUuZm9yY2VGMiA9IHN0YXRlLmZvcmNlRjEgKiAoc3RhdGUuYXJlYUEyIC8gc3RhdGUuYXJlYUExKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBIeWRyYXVsaWNQaHlzaWNzKFxuICBzdGF0ZTogSHlkcmF1bGljU3RhdGUsXG4gIGxldmVsOiBMZXZlbERlZixcbiAgZHQ6IG51bWJlcixcbiAgZWxhcHNlZFNlYzogbnVtYmVyLFxuICBjb29saW5nTGV2ZWw6IG51bWJlcixcbiAgbWFudWFsTGV2ZXJEZWx0YSA9IDBcbik6IFN0ZXBFdmVudHMge1xuICBjb25zdCBldmVudHM6IFN0ZXBFdmVudHMgPSB7XG4gICAgcHVtcGVkRmx1aWQ6IGZhbHNlLFxuICAgIGluc3VmZmljaWVudEZvcmNlOiBmYWxzZSxcbiAgICBzbGFtRGFtYWdlOiAwLFxuICAgIG92ZXJoZWF0VHJpZ2dlcmVkOiBmYWxzZSxcbiAgICBoZWF0V2FybmluZzogZmFsc2UsXG4gICAgdmVudGVkOiBmYWxzZSxcbiAgICByZWxlYXNlZDogZmFsc2UsXG4gICAgbG9ja2VkSW46IGZhbHNlLFxuICAgIGZhaWxlZEludGVncml0eTogZmFsc2UsXG4gIH07XG5cbiAgcmVjYWxjUGFzY2FsKHN0YXRlKTtcblxuICAvLyBMaXZlIHByZXNzdXJlIGdhdWdlIGZsdWN0dWF0aW9uIChpbmNyZWFzZXMgd2l0aCBwcmVzc3VyZSAmIGhlYXQpXG4gIGNvbnN0IG5vaXNlQW1wID0gbGV2ZWwucHJlc3N1cmVOb2lzZSAqICgwLjQgKyAwLjYgKiAoc3RhdGUuaGVhdCAvIDEwMCkpO1xuICBjb25zdCB3YXZlID1cbiAgICBNYXRoLnNpbihlbGFwc2VkU2VjICogNy4zKSAqIDAuNiArXG4gICAgTWF0aC5zaW4oZWxhcHNlZFNlYyAqIDE2LjkpICogMC40O1xuICBjb25zdCBhY3RpdmVQcmVzc3VyZSA9IHN0YXRlLmlzUHVtcGluZyB8fCBtYW51YWxMZXZlckRlbHRhID4gMC4wMDFcbiAgICA/IHN0YXRlLnByZXNzdXJlTVBhICogMS4wNlxuICAgIDogc3RhdGUucHJlc3N1cmVNUGEgKiAwLjk2O1xuICBzdGF0ZS5kaXNwbGF5ZWRQcmVzc3VyZU1QYSA9IE1hdGgubWF4KDAsIGFjdGl2ZVByZXNzdXJlICsgd2F2ZSAqIG5vaXNlQW1wKTtcblxuICAvLyBDb29saW5nIGZhY3RvciBmcm9tIGdhcmFnZSB1cGdyYWRlc1xuICBjb25zdCBjb29saW5nTXVsdCA9IDEgLSBjb29saW5nTGV2ZWwgKiAwLjIyOyAvLyAxLjAsIDAuNzgsIDAuNTZcblxuICAvLyBIYW5kbGUgb3ZlcmhlYXQgdmVudGluZyByZWNvdmVyeVxuICBpZiAoc3RhdGUuaXNPdmVyaGVhdGVkKSB7XG4gICAgc3RhdGUub3ZlcmhlYXRUaW1lciAtPSBkdDtcbiAgICBzdGF0ZS5oZWF0ID0gTWF0aC5tYXgoMjUsIHN0YXRlLmhlYXQgLSAzMiAqIGR0KTtcbiAgICBzdGF0ZS5mbHVpZEZsb3cgPSAtMC43O1xuICAgIHN0YXRlLmxldmVyQW5nbGUgPSBNYXRoLm1heCgwLCBzdGF0ZS5sZXZlckFuZ2xlIC0gMi40ICogZHQpO1xuICAgIHN0YXRlLmlucHV0U3Ryb2tlTSA9IHN0YXRlLmxldmVyQW5nbGUgKiBTVFJPS0VfUEVSX0ZVTExfUFVMTF9NO1xuICAgIHN0YXRlLm91dHB1dFZlbG9jaXR5ID0gMDtcbiAgICBzdGF0ZS5sb2NrVGltZXIgPSAwO1xuICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSAnT1ZFUkhFQVQhIFNZU1RFTSBWRU5USU5HIFBSRVNTVVJFLi4uJztcbiAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ2Rhbmdlcic7XG4gICAgaWYgKHN0YXRlLm92ZXJoZWF0VGltZXIgPD0gMCkge1xuICAgICAgc3RhdGUuaXNPdmVyaGVhdGVkID0gZmFsc2U7XG4gICAgICBzdGF0ZS5oZWF0ID0gTWF0aC5taW4oc3RhdGUuaGVhdCwgMzgpO1xuICAgICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9ICdQUkVTU1VSRSBTVEFCSUxJWkVEIFx1MjAxNCBSRVNVTUUgTElGVCc7XG4gICAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ3dhcm4nO1xuICAgIH1cbiAgICByZXR1cm4gZXZlbnRzO1xuICB9XG5cbiAgLy8gQWN0aXZlIG1hbnVhbCB2ZW50IHZhbHZlXG4gIGlmIChzdGF0ZS5pc1ZlbnRpbmcpIHtcbiAgICBpZiAoc3RhdGUuaGVhdCA+IDIpIHtcbiAgICAgIHN0YXRlLmhlYXQgPSBNYXRoLm1heCgwLCBzdGF0ZS5oZWF0IC0gNDYgKiBkdCk7XG4gICAgICAvLyBDb250cm9sbGVkIHRpbnkgYmxlZWQgZHJvcCBzbyB2ZW50aW5nIGhhcyB0YWN0aWxlIHdlaWdodFxuICAgICAgaWYgKHN0YXRlLm91dHB1dEhlaWdodE0gPiAwKSB7XG4gICAgICAgIHN0YXRlLm91dHB1dEhlaWdodE0gPSBNYXRoLm1heCgwLCBzdGF0ZS5vdXRwdXRIZWlnaHRNIC0gMC4wNSAqIGR0KTtcbiAgICAgIH1cbiAgICAgIHN0YXRlLmZsdWlkRmxvdyA9IC0wLjM1O1xuICAgICAgZXZlbnRzLnZlbnRlZCA9IHRydWU7XG4gICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ1ZFTlRJTkcgRVhDRVNTIEhFQVQgJiBQUkVTU1VSRS4uLic7XG4gICAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ2luZm8nO1xuICAgIH1cbiAgfVxuXG4gIC8vIEFjdGl2ZSByZWxlYXNlIHZhbHZlIChsb3dlcmluZyBsb2FkIGlmIG92ZXJzaG90KVxuICBpZiAoc3RhdGUuaXNSZWxlYXNpbmcgJiYgc3RhdGUub3V0cHV0SGVpZ2h0TSA+IDApIHtcbiAgICBjb25zdCBsb3dlclNwZWVkID0gMC40MjtcbiAgICBzdGF0ZS5vdXRwdXRIZWlnaHRNID0gTWF0aC5tYXgoMCwgc3RhdGUub3V0cHV0SGVpZ2h0TSAtIGxvd2VyU3BlZWQgKiBkdCk7XG4gICAgc3RhdGUub3V0cHV0VmVsb2NpdHkgPSAtbG93ZXJTcGVlZDtcbiAgICBzdGF0ZS5mbHVpZEZsb3cgPSAtMC42NTtcbiAgICBzdGF0ZS5oZWF0ID0gTWF0aC5tYXgoMCwgc3RhdGUuaGVhdCAtIDE0ICogZHQpO1xuICAgIHN0YXRlLmxvY2tUaW1lciA9IDA7XG4gICAgZXZlbnRzLnJlbGVhc2VkID0gdHJ1ZTtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ0JMRUVESU5HIFJFVFVSTiBWQUxWRSBcdTIwMTQgTE9XRVJJTkcgTE9BRCc7XG4gICAgc3RhdGUuc3RhdHVzVG9uZSA9ICdpbmZvJztcbiAgICByZXR1cm4gZXZlbnRzO1xuICB9XG5cbiAgLy8gQ29tcHV0ZSBsZXZlciBzdHJva2UgZGVsdGEgKGVpdGhlciBmcm9tIGJ1dHRvbiBob2xkIGF1dG8tY3ljbGUgb3IgZGlyZWN0IGRyYWcpXG4gIGxldCBzdHJva2VEZWx0YU0gPSAwO1xuICBpZiAobWFudWFsTGV2ZXJEZWx0YSA+IDApIHtcbiAgICBjb25zdCBuZXh0QW5nbGUgPSBNYXRoLm1pbigxLCBzdGF0ZS5sZXZlckFuZ2xlICsgbWFudWFsTGV2ZXJEZWx0YSk7XG4gICAgc3Ryb2tlRGVsdGFNID0gKG5leHRBbmdsZSAtIHN0YXRlLmxldmVyQW5nbGUpICogU1RST0tFX1BFUl9GVUxMX1BVTExfTTtcbiAgICBzdGF0ZS5sZXZlckFuZ2xlID0gbmV4dEFuZ2xlO1xuICB9IGVsc2UgaWYgKHN0YXRlLmlzUHVtcGluZykge1xuICAgIGNvbnN0IHB1bGxTcGVlZCA9IDEuMTU7IC8vIGZ1bGwgbGV2ZXIgcHVsbHMgcGVyIHNlY29uZFxuICAgIGNvbnN0IG5leHRBbmdsZSA9IHN0YXRlLmxldmVyQW5nbGUgKyBwdWxsU3BlZWQgKiBkdDtcbiAgICBpZiAobmV4dEFuZ2xlID49IDEuMCkge1xuICAgICAgc3Ryb2tlRGVsdGFNID0gKDEuMCAtIHN0YXRlLmxldmVyQW5nbGUpICogU1RST0tFX1BFUl9GVUxMX1BVTExfTTtcbiAgICAgIC8vIENoZWNrIHZhbHZlIHJlc2V0cyBsZXZlciBzbW9vdGhseSBmb3IgbmV4dCBzdHJva2VcbiAgICAgIHN0YXRlLmxldmVyQW5nbGUgPSAwLjA0O1xuICAgIH0gZWxzZSB7XG4gICAgICBzdHJva2VEZWx0YU0gPSAobmV4dEFuZ2xlIC0gc3RhdGUubGV2ZXJBbmdsZSkgKiBTVFJPS0VfUEVSX0ZVTExfUFVMTF9NO1xuICAgICAgc3RhdGUubGV2ZXJBbmdsZSA9IG5leHRBbmdsZTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgLy8gU3ByaW5nIHJldHVybiBsZXZlciB3aGVuIHJlbGVhc2VkIChvbmUtd2F5IGNoZWNrIHZhbHZlIGhvbGRzIG91dHB1dCBoZWlnaHQpXG4gICAgc3RhdGUubGV2ZXJBbmdsZSA9IE1hdGgubWF4KDAsIHN0YXRlLmxldmVyQW5nbGUgLSAyLjggKiBkdCk7XG4gIH1cbiAgc3RhdGUuaW5wdXRTdHJva2VNID0gc3RhdGUubGV2ZXJBbmdsZSAqIFNUUk9LRV9QRVJfRlVMTF9QVUxMX007XG5cbiAgLy8gQXBwbHkgUGFzY2FsJ3MgUHJpbmNpcGxlIGlmIGxldmVyIGlzIG1vdmluZyBkb3dud2FyZFxuICBpZiAoc3Ryb2tlRGVsdGFNID4gMC4wMDAxKSB7XG4gICAgY29uc3QgY2FuTGlmdCA9IHN0YXRlLmZvcmNlRjIgPj0gbGV2ZWwubG9hZFdlaWdodEtOO1xuICAgIGNvbnN0IHByZXNzdXJlU3RyZXNzID0gTWF0aC5tYXgoMCwgc3RhdGUucHJlc3N1cmVNUGEgLSAxLjUpO1xuICAgIGNvbnN0IGhlYXRHYWluID0gKDEyICsgcHJlc3N1cmVTdHJlc3MgKiAxNikgKiBsZXZlbC5oZWF0UmF0ZU11bHQgKiBjb29saW5nTXVsdCAqIGR0O1xuICAgIHN0YXRlLmhlYXQgPSBNYXRoLm1pbigxMDAsIHN0YXRlLmhlYXQgKyBoZWF0R2Fpbik7XG5cbiAgICBpZiAoIWNhbkxpZnQpIHtcbiAgICAgIGV2ZW50cy5pbnN1ZmZpY2llbnRGb3JjZSA9IHRydWU7XG4gICAgICBzdGF0ZS5mbHVpZEZsb3cgPSAwLjEyO1xuICAgICAgc3RhdGUub3V0cHV0VmVsb2NpdHkgPSAwO1xuICAgICAgc3RhdGUuaGVhdCA9IE1hdGgubWluKDEwMCwgc3RhdGUuaGVhdCArIDEwICogbGV2ZWwuaGVhdFJhdGVNdWx0ICogY29vbGluZ011bHQgKiBkdCk7XG4gICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYEYyICgke3N0YXRlLmZvcmNlRjIudG9GaXhlZCgwKX0ga04pIDwgTE9BRCAoJHtsZXZlbC5sb2FkV2VpZ2h0S059IGtOKSBcdTIwMTQgUkFJU0UgRjEgT1IgU1dBUCBXSURFUiBBMiFgO1xuICAgICAgc3RhdGUuc3RhdHVzVG9uZSA9ICd3YXJuJztcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ29uc2VydmF0aW9uIG9mIGZsdWlkIHZvbHVtZTogZDIgPSBkMSAqIChBMSAvIEEyKVxuICAgICAgY29uc3QgYXJlYVJhdGlvID0gc3RhdGUuYXJlYUExIC8gc3RhdGUuYXJlYUEyO1xuICAgICAgLy8gRXhjZXNzIGZvcmNlIHNwZWVkcyB1cCBsaWZ0IHNsaWdodGx5LCBidXQgdG9vIG11Y2ggZXhjZXNzIHNsYW1zIGRlbGljYXRlIHN0cnVjdHVyZXNcbiAgICAgIGNvbnN0IGV4Y2Vzc0tOID0gc3RhdGUuZm9yY2VGMiAtIGxldmVsLmxvYWRXZWlnaHRLTjtcbiAgICAgIGNvbnN0IGV4Y2Vzc0ZhY3RvciA9IE1hdGgubWluKDEuNjUsIDEgKyAoZXhjZXNzS04gLyBNYXRoLm1heCgyMCwgbGV2ZWwubG9hZFdlaWdodEtOKSkgKiAwLjY1KTtcbiAgICAgIGNvbnN0IGRkMiA9IHN0cm9rZURlbHRhTSAqIGFyZWFSYXRpbyAqIGV4Y2Vzc0ZhY3RvcjtcblxuICAgICAgY29uc3QgcHJldkggPSBzdGF0ZS5vdXRwdXRIZWlnaHRNO1xuICAgICAgc3RhdGUub3V0cHV0SGVpZ2h0TSA9IE1hdGgubWluKGxldmVsLm1heEhlaWdodE0sIHN0YXRlLm91dHB1dEhlaWdodE0gKyBkZDIpO1xuICAgICAgc3RhdGUub3V0cHV0VmVsb2NpdHkgPSAoc3RhdGUub3V0cHV0SGVpZ2h0TSAtIHByZXZIKSAvIE1hdGgubWF4KGR0LCAwLjAwMSk7XG4gICAgICBzdGF0ZS5mbHVpZEZsb3cgPSBNYXRoLm1pbigxLCAwLjM1ICsgZXhjZXNzRmFjdG9yICogMC40NSk7XG4gICAgICBldmVudHMucHVtcGVkRmx1aWQgPSB0cnVlO1xuXG4gICAgICAvLyBEZWxpY2F0ZSBzdHJ1Y3R1cmUgc2xhbS9zdHJlc3MgY2hlY2tcbiAgICAgIGlmIChzdGF0ZS5mb3JjZUYyID4gbGV2ZWwuc2FmZU1heEZvcmNlS04pIHtcbiAgICAgICAgY29uc3Qgb3ZlclJhdGlvID0gKHN0YXRlLmZvcmNlRjIgLSBsZXZlbC5zYWZlTWF4Rm9yY2VLTikgLyAyNTtcbiAgICAgICAgY29uc3QgZG1nID0gKGxldmVsLmlzRGVsaWNhdGUgPyAyNiA6IDEwKSAqIE1hdGgubWluKDIuNSwgMC41ICsgb3ZlclJhdGlvKSAqIGR0O1xuICAgICAgICBzdGF0ZS5pbnRlZ3JpdHkgPSBNYXRoLm1heCgwLCBzdGF0ZS5pbnRlZ3JpdHkgLSBkbWcpO1xuICAgICAgICBldmVudHMuc2xhbURhbWFnZSA9IGRtZztcbiAgICAgICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBFWENFU1MgRk9SQ0UhIEYyICgke3N0YXRlLmZvcmNlRjIudG9GaXhlZCgwKX0ga04pID4gU0FGRSBMSU1JVCAoJHtsZXZlbC5zYWZlTWF4Rm9yY2VLTn0ga04pIWA7XG4gICAgICAgIHN0YXRlLnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcbiAgICAgIH0gZWxzZSBpZiAoc3RhdGUub3V0cHV0SGVpZ2h0TSA+PSBsZXZlbC5tYXhIZWlnaHRNIC0gMC4wMSkge1xuICAgICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ01BWCBMSUZUIFJFQUNIRUQgXHUyMDE0IFVTRSBSRUxFQVNFIFZBTFZFIFRPIExPV0VSJztcbiAgICAgICAgc3RhdGUuc3RhdHVzVG9uZSA9ICd3YXJuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgTElGVElORyBTTU9PVEhMWSBcdTIwMjIgZDIgPSBkMSBcdTAwRDcgKCR7c3RhdGUuYXJlYUExfS8ke3N0YXRlLmFyZWFBMn0pYDtcbiAgICAgICAgc3RhdGUuc3RhdHVzVG9uZSA9ICdnb29kJztcbiAgICAgIH1cbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgc3RhdGUub3V0cHV0VmVsb2NpdHkgKj0gTWF0aC5tYXgoMCwgMSAtIDEyICogZHQpO1xuICAgIHN0YXRlLmZsdWlkRmxvdyAqPSBNYXRoLm1heCgwLCAxIC0gNyAqIGR0KTtcbiAgICAvLyBQYXNzaXZlIGNvb2xpbmcgd2hlbiBub3QgcHVtcGluZ1xuICAgIGNvbnN0IHBhc3NpdmVDb29sID0gKDkuNSArIGNvb2xpbmdMZXZlbCAqIDQuNSkgKiBkdDtcbiAgICBzdGF0ZS5oZWF0ID0gTWF0aC5tYXgoMCwgc3RhdGUuaGVhdCAtIHBhc3NpdmVDb29sKTtcbiAgfVxuXG4gIC8vIEhlYXQgd2FybmluZ3MgYW5kIG92ZXJoZWF0IHRyaWdnZXJcbiAgaWYgKHN0YXRlLmhlYXQgPj0gMTAwKSB7XG4gICAgc3RhdGUuaXNPdmVyaGVhdGVkID0gdHJ1ZTtcbiAgICBzdGF0ZS5vdmVyaGVhdFRpbWVyID0gMi4wO1xuICAgIHN0YXRlLm91dHB1dEhlaWdodE0gPSBNYXRoLm1heCgwLCBzdGF0ZS5vdXRwdXRIZWlnaHRNIC0gMC4zMik7XG4gICAgaWYgKGxldmVsLmlzRGVsaWNhdGUpIHtcbiAgICAgIHN0YXRlLmludGVncml0eSA9IE1hdGgubWF4KDAsIHN0YXRlLmludGVncml0eSAtIDE4KTtcbiAgICAgIGV2ZW50cy5zbGFtRGFtYWdlICs9IDE4O1xuICAgIH1cbiAgICBzdGF0ZS5sb2NrVGltZXIgPSAwO1xuICAgIGV2ZW50cy5vdmVyaGVhdFRyaWdnZXJlZCA9IHRydWU7XG4gIH0gZWxzZSBpZiAoc3RhdGUuaGVhdCA+PSA3NSkge1xuICAgIGV2ZW50cy5oZWF0V2FybmluZyA9IHRydWU7XG4gICAgaWYgKHN0YXRlLnN0YXR1c1RvbmUgIT09ICdkYW5nZXInKSB7XG4gICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ0hJR0ggVEVNUCEgVEFQIFZFTlQgVkFMVkUgW1ZdIFRPIEJMRUVEIEhFQVQhJztcbiAgICAgIHN0YXRlLnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcbiAgICB9XG4gIH1cblxuICAvLyBTdHJ1Y3R1cmFsIGZhaWx1cmUgY2hlY2tcbiAgaWYgKHN0YXRlLmludGVncml0eSA8PSAwKSB7XG4gICAgc3RhdGUuaW50ZWdyaXR5ID0gMDtcbiAgICBldmVudHMuZmFpbGVkSW50ZWdyaXR5ID0gdHJ1ZTtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ1NUUlVDVFVSQUwgRkFJTFVSRSEgR0lSREVSIERBTUFHRUQuJztcbiAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ2Rhbmdlcic7XG4gICAgcmV0dXJuIGV2ZW50cztcbiAgfVxuXG4gIC8vIFRhcmdldCBjbGVhcmFuY2Ugem9uZSBjaGVja1xuICBjb25zdCBkaXN0VG9UYXJnZXQgPSBNYXRoLmFicyhzdGF0ZS5vdXRwdXRIZWlnaHRNIC0gbGV2ZWwudGFyZ2V0SGVpZ2h0TSk7XG4gIGNvbnN0IGluWm9uZSA9IGRpc3RUb1RhcmdldCA8PSBsZXZlbC50b2xlcmFuY2VNO1xuICBpZiAoaW5ab25lICYmICFzdGF0ZS5pc1B1bXBpbmcgJiYgIXN0YXRlLmlzUmVsZWFzaW5nICYmIE1hdGguYWJzKHN0YXRlLm91dHB1dFZlbG9jaXR5KSA8IDAuMTUpIHtcbiAgICBzdGF0ZS5sb2NrVGltZXIgPSBNYXRoLm1pbihMT0NLX0hPTERfU0VDT05EUywgc3RhdGUubG9ja1RpbWVyICsgZHQpO1xuICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgQ0xFQVJBTkNFIEFMSUdORUQgXHUyMDE0IExPQ0tJTkcgU0FGRVRZIENIT0NLUyAoJHtNYXRoLnJvdW5kKChzdGF0ZS5sb2NrVGltZXIgLyBMT0NLX0hPTERfU0VDT05EUykgKiAxMDApfSUpYDtcbiAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ2dvb2QnO1xuICAgIGlmIChzdGF0ZS5sb2NrVGltZXIgPj0gTE9DS19IT0xEX1NFQ09ORFMpIHtcbiAgICAgIGV2ZW50cy5sb2NrZWRJbiA9IHRydWU7XG4gICAgfVxuICB9IGVsc2UgaWYgKGluWm9uZSkge1xuICAgIHN0YXRlLmxvY2tUaW1lciA9IE1hdGgubWF4KDAsIHN0YXRlLmxvY2tUaW1lciAtIGR0ICogMC4zNSk7XG4gICAgaWYgKHN0YXRlLnN0YXR1c1RvbmUgIT09ICdkYW5nZXInKSB7XG4gICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ0lOIFRBUkdFVCBaT05FIFx1MjAxNCBSRUxFQVNFIExFVkVSIFRPIExPQ0sgQ0hPQ0tTISc7XG4gICAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ2dvb2QnO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBzdGF0ZS5sb2NrVGltZXIgPSBNYXRoLm1heCgwLCBzdGF0ZS5sb2NrVGltZXIgLSBkdCAqIDEuNCk7XG4gICAgaWYgKHN0YXRlLm91dHB1dEhlaWdodE0gPiBsZXZlbC50YXJnZXRIZWlnaHRNICsgbGV2ZWwudG9sZXJhbmNlTSAmJiAhc3RhdGUuaXNQdW1waW5nICYmIHN0YXRlLnN0YXR1c1RvbmUgIT09ICdkYW5nZXInKSB7XG4gICAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gJ09WRVJTSE9UIFRBUkdFVCBcdTIwMTQgSE9MRCBMT1dFUiBWQUxWRSBbUl0gVE8gQUxJR04nO1xuICAgICAgc3RhdGUuc3RhdHVzVG9uZSA9ICd3YXJuJztcbiAgICB9IGVsc2UgaWYgKCFzdGF0ZS5pc1B1bXBpbmcgJiYgIXN0YXRlLmlzVmVudGluZyAmJiBzdGF0ZS5zdGF0dXNUb25lICE9PSAnZGFuZ2VyJykge1xuICAgICAgaWYgKHN0YXRlLmZvcmNlRjIgPCBsZXZlbC5sb2FkV2VpZ2h0S04pIHtcbiAgICAgICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBORUVEIEYyIFx1MjI2NSAke2xldmVsLmxvYWRXZWlnaHRLTn0ga04gKENVUlJFTlQ6ICR7c3RhdGUuZm9yY2VGMi50b0ZpeGVkKDApfSBrTilgO1xuICAgICAgICBzdGF0ZS5zdGF0dXNUb25lID0gJ3dhcm4nO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5mb3JjZUYyID4gbGV2ZWwuc2FmZU1heEZvcmNlS04pIHtcbiAgICAgICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBDQVVUSU9OOiBGMiAoJHtzdGF0ZS5mb3JjZUYyLnRvRml4ZWQoMCl9IGtOKSBFWENFRURTIFNBRkUgTElNSVQgKCR7bGV2ZWwuc2FmZU1heEZvcmNlS059IGtOKWA7XG4gICAgICAgIHN0YXRlLnN0YXR1c1RvbmUgPSAnZGFuZ2VyJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgUkVBRFk6IFAgPSAke3N0YXRlLnByZXNzdXJlTVBhLnRvRml4ZWQoMil9IE1QYSBcdTIxOTIgRjIgPSAke3N0YXRlLmZvcmNlRjIudG9GaXhlZCgwKX0ga04uIFBVTEwgTEVWRVIhYDtcbiAgICAgICAgc3RhdGUuc3RhdHVzVG9uZSA9ICdpbmZvJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gZXZlbnRzO1xufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3ByZXNzdXJlX2xpZnRfZ2FyYWdlX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGNyZWRpdHM6IDYwLFxuICBvd25lZEN5bGluZGVyczogWydjeWxfMjAnLCAnY3lsXzQwJ10sXG4gIGNvb2xpbmdMZXZlbDogMCxcbiAgYmVzdFNjb3JlOiAwLFxuICBoaWdoZXN0TGV2ZWw6IDEsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDEyMDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKGRhdGEgJiYgdHlwZW9mIGRhdGEgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHJldHVybiBub3JtYWxpemVTYXZlKGRhdGEpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3ID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNBVkVfS0VZKSA/PyBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHJhdykge1xuICAgICAgICByZXR1cm4gbm9ybWFsaXplU2F2ZShKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT4pO1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCBiYWNrIGNsZWFubHlcbiAgfVxuICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIG93bmVkQ3lsaW5kZXJzOiBbLi4uREVGQVVMVF9TQVZFLm93bmVkQ3lsaW5kZXJzXSB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKHNhdmU6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHBheWxvYWQgPSBub3JtYWxpemVTYXZlKHNhdmUpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU0FWRV9LRVksIHBheWxvYWQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkocGF5bG9hZCk7XG4gICAgICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIHNlcmlhbGl6ZWQpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIGFscmVhZHkgc3RvcmVkIGluIG1lbW9yeUZhbGxiYWNrXG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgcGVyc2lzdGVuY2UgZmFpbHVyZVxuICB9XG59XG5cbmZ1bmN0aW9uIG5vcm1hbGl6ZVNhdmUocmF3OiBQYXJ0aWFsPFNhdmVEYXRhPik6IFNhdmVEYXRhIHtcbiAgY29uc3Qgb3duZWQgPSBBcnJheS5pc0FycmF5KHJhdy5vd25lZEN5bGluZGVycykgPyByYXcub3duZWRDeWxpbmRlcnMuZmlsdGVyKChzKSA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycpIDogW107XG4gIGlmICghb3duZWQuaW5jbHVkZXMoJ2N5bF8yMCcpKSBvd25lZC5wdXNoKCdjeWxfMjAnKTtcbiAgaWYgKCFvd25lZC5pbmNsdWRlcygnY3lsXzQwJykpIG93bmVkLnB1c2goJ2N5bF80MCcpO1xuICByZXR1cm4ge1xuICAgIGNyZWRpdHM6IHR5cGVvZiByYXcuY3JlZGl0cyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy5jcmVkaXRzKSA/IE1hdGgubWF4KDAsIE1hdGgucm91bmQocmF3LmNyZWRpdHMpKSA6IERFRkFVTFRfU0FWRS5jcmVkaXRzLFxuICAgIG93bmVkQ3lsaW5kZXJzOiBvd25lZCxcbiAgICBjb29saW5nTGV2ZWw6IHR5cGVvZiByYXcuY29vbGluZ0xldmVsID09PSAnbnVtYmVyJyA/IE1hdGgubWF4KDAsIE1hdGgubWluKDIsIE1hdGgucm91bmQocmF3LmNvb2xpbmdMZXZlbCkpKSA6IDAsXG4gICAgYmVzdFNjb3JlOiB0eXBlb2YgcmF3LmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHJhdy5iZXN0U2NvcmUpKSA6IDAsXG4gICAgaGlnaGVzdExldmVsOiB0eXBlb2YgcmF3LmhpZ2hlc3RMZXZlbCA9PT0gJ251bWJlcicgPyBNYXRoLm1heCgxLCBNYXRoLm1pbig1LCBNYXRoLnJvdW5kKHJhdy5oaWdoZXN0TGV2ZWwpKSkgOiAxLFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztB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QVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxZQUFZLFdBQVc7QUFBQSxFQUM1QztBQUVBLGVBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxhQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDN0QsTUFBRSxlQUFlO0FBQUEsRUFDbkIsQ0FBQztBQUNELGFBQVcsUUFBUSxpQkFBaUIsd0JBQXdCLE1BQU07QUFDaEUsUUFBSSxjQUFjLFdBQVcsVUFBVTtBQUNyQyxpQkFBVyxNQUFNLFFBQVE7QUFBQSxJQUMzQjtBQUFBLEVBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiYXVkaW8iLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
