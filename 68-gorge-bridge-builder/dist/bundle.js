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

  // ../tmp/pf-build-phaser-shim-mVGgOO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mVGgOO/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    unlocked = false;
    muted = false;
    bgm = null;
    river = null;
    engine = null;
    sfx = {};
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_blueprint.mp3"],
        loop: true,
        volume: 0.34
      });
      this.river = new import_howler.Howl({
        src: ["assets/audio/river_ambience.wav"],
        loop: true,
        volume: 0.14
      });
      this.engine = new import_howler.Howl({
        src: ["assets/audio/truck_engine.wav"],
        loop: true,
        volume: 0.24
      });
      const oneShots = [
        ["place_wood", "assets/audio/place_wood.wav", 0.55],
        ["place_steel", "assets/audio/place_steel.wav", 0.52],
        ["place_road", "assets/audio/place_road.wav", 0.55],
        ["delete", "assets/audio/delete.wav", 0.45],
        ["snap_steel", "assets/audio/snap_steel.wav", 0.85],
        ["snap_wood", "assets/audio/snap_wood.wav", 0.82],
        ["splash", "assets/audio/splash.wav", 0.72],
        ["victory", "assets/audio/victory.wav", 0.7],
        ["ui_click", "assets/audio/ui_click.wav", 0.4]
      ];
      for (const [key, src, volume] of oneShots) {
        this.sfx[key] = new import_howler.Howl({ src: [src], volume });
      }
      if (!this.muted) {
        this.bgm.play();
        this.river.play();
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.unlocked) {
        if (this.bgm && !this.bgm.playing()) this.bgm.play();
        if (this.river && !this.river.playing()) this.river.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playPlace(material) {
      this.play(`place_${material}`);
    }
    playSnap(material) {
      const key = material === "wood" ? "snap_wood" : "snap_steel";
      this.play(key);
    }
    play(key) {
      if (!this.unlocked || this.muted) return;
      const h = this.sfx[key];
      if (h) h.play();
    }
    setEngineRunning(running) {
      if (!this.unlocked || !this.engine) return;
      if (running) {
        if (!this.engine.playing()) this.engine.play();
      } else {
        if (this.engine.playing()) this.engine.stop();
      }
    }
    setFloodIntensity(intensity01) {
      if (!this.river) return;
      const clamped = Math.max(0, Math.min(1, intensity01));
      this.river.volume(0.12 + clamped * 0.24);
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "gorge_bridge_builder_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    unlockedLevel: 3,
    // Allow players to explore all 4 gorges or progress in order
    totalFundsEarned: 0,
    levels: {},
    muted: false
  };
  function readLocalSafe(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function writeLocalSafe(key, val) {
    memoryStore.set(key, val);
    try {
      window.localStorage.setItem(key, val);
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      let raw = null;
      if (window.pillowfort?.storage?.get) {
        raw = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
      } else {
        raw = readLocalSafe(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_SAVE, levels: {} };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: typeof parsed.unlockedLevel === "number" ? parsed.unlockedLevel : DEFAULT_SAVE.unlockedLevel,
        totalFundsEarned: typeof parsed.totalFundsEarned === "number" ? parsed.totalFundsEarned : 0,
        levels: parsed.levels && typeof parsed.levels === "object" ? parsed.levels : {},
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE, levels: {} };
    }
  }
  function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    if (window.pillowfort?.storage?.set) {
      void window.pillowfort.storage.set(STORAGE_KEY, serialized).catch(() => {
        writeLocalSafe(STORAGE_KEY, serialized);
      });
    } else {
      writeLocalSafe(STORAGE_KEY, serialized);
    }
  }

  // src/scenes/BridgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/levels.ts
  var GRID_SIZE = 64;
  var MATERIALS = {
    road: {
      id: "road",
      label: "Roadway Deck",
      costPerUnit: 90,
      weightPerUnit: 110,
      maxLengthUnits: 2.3,
      stiffness: 0.92,
      maxTension: 560,
      maxCompression: 520,
      thickness: 12,
      baseColor: 4674921,
      highlightColor: 9741240
    },
    wood: {
      id: "wood",
      label: "Wood Truss",
      costPerUnit: 55,
      weightPerUnit: 65,
      maxLengthUnits: 2.85,
      stiffness: 0.88,
      maxTension: 500,
      maxCompression: 460,
      thickness: 8,
      baseColor: 12744744,
      highlightColor: 16103779
    },
    steel: {
      id: "steel",
      label: "Steel Truss",
      costPerUnit: 135,
      weightPerUnit: 140,
      maxLengthUnits: 3.3,
      stiffness: 0.98,
      maxTension: 1120,
      maxCompression: 1050,
      thickness: 9,
      baseColor: 6583435,
      highlightColor: 13358561
    }
  };
  var LEVELS = [
    {
      id: 0,
      name: "1. Narrow Creek",
      subtitle: "Build a Warren triangular truss to carry a 4.5t cargo truck.",
      spanUnits: 6,
      gridCols: 6,
      deckGy: 0,
      minGy: -3,
      maxGy: 3,
      anchors: [
        { gx: 0, gy: 0 },
        { gx: 0, gy: 1 },
        { gx: 6, gy: 0 },
        { gx: 6, gy: 1 }
      ],
      budget: 1450,
      weightLimitKg: 1750,
      truckType: "cargo",
      truckMass: 24,
      truckSpeed: 108,
      waterBaseGy: 2.6,
      waterRiseRate: 0.04,
      waterMaxGy: 1.9,
      riverCurrentSpeed: 55,
      engineerTip: "Triangles lock geometry! Build road along the deck & wood triangles above.",
      hintEdges: [
        // Roadway deck across span 0..6 in 3 segments of 2 units
        { ax: 0, ay: 0, bx: 2, by: 0, material: "road" },
        { ax: 2, ay: 0, bx: 4, by: 0, material: "road" },
        { ax: 4, ay: 0, bx: 6, by: 0, material: "road" },
        // Warren truss above deck
        { ax: 0, ay: 0, bx: 1, by: -1, material: "wood" },
        { ax: 1, ay: -1, bx: 2, by: 0, material: "wood" },
        { ax: 2, ay: 0, bx: 3, by: -1, material: "wood" },
        { ax: 3, ay: -1, bx: 4, by: 0, material: "wood" },
        { ax: 4, ay: 0, bx: 5, by: -1, material: "wood" },
        { ax: 5, ay: -1, bx: 6, by: 0, material: "wood" },
        // Top chord (in compression!)
        { ax: 1, ay: -1, bx: 3, by: -1, material: "wood" },
        { ax: 3, ay: -1, bx: 5, by: -1, material: "wood" }
      ]
    },
    {
      id: 1,
      name: "2. Twin-Pier Canyon",
      subtitle: "Use the central stone pier \u2014 but beware rising floodwaters!",
      spanUnits: 8,
      gridCols: 8,
      deckGy: 0,
      minGy: -3,
      maxGy: 3,
      anchors: [
        { gx: 0, gy: 0 },
        { gx: 0, gy: 1 },
        { gx: 4, gy: 2, isPier: true, pierIntegrityMax: 100 },
        { gx: 8, gy: 0 },
        { gx: 8, gy: 1 }
      ],
      budget: 2750,
      weightLimitKg: 3100,
      truckType: "cargo",
      truckMass: 30,
      truckSpeed: 105,
      waterBaseGy: 2.95,
      waterRiseRate: 0.095,
      waterMaxGy: 1.6,
      riverCurrentSpeed: 82,
      engineerTip: "Brace down to the stone pier, and add top steel chords in case floodwaters rise!",
      hintEdges: [
        // Deck
        { ax: 0, ay: 0, bx: 2, by: 0, material: "road" },
        { ax: 2, ay: 0, bx: 4, by: 0, material: "road" },
        { ax: 4, ay: 0, bx: 6, by: 0, material: "road" },
        { ax: 6, ay: 0, bx: 8, by: 0, material: "road" },
        // Pier V-braces
        { ax: 2, ay: 0, bx: 4, by: 2, material: "wood" },
        { ax: 4, ay: 0, bx: 4, by: 2, material: "steel" },
        { ax: 6, ay: 0, bx: 4, by: 2, material: "wood" },
        // Upper truss
        { ax: 0, ay: 0, bx: 1, by: -1, material: "wood" },
        { ax: 1, ay: -1, bx: 2, by: 0, material: "wood" },
        { ax: 2, ay: 0, bx: 3, by: -1, material: "wood" },
        { ax: 3, ay: -1, bx: 4, by: 0, material: "wood" },
        { ax: 4, ay: 0, bx: 5, by: -1, material: "wood" },
        { ax: 5, ay: -1, bx: 6, by: 0, material: "wood" },
        { ax: 6, ay: 0, bx: 7, by: -1, material: "wood" },
        { ax: 7, ay: -1, bx: 8, by: 0, material: "wood" },
        // Top chord
        { ax: 1, ay: -1, bx: 3, by: -1, material: "wood" },
        { ax: 3, ay: -1, bx: 5, by: -1, material: "steel" },
        { ax: 5, ay: -1, bx: 7, by: -1, material: "wood" }
      ]
    },
    {
      id: 2,
      name: "3. Deep Flooded Gorge",
      subtitle: "No mid-pier! Span the surging floodwaters with an arched steel-and-wood truss.",
      spanUnits: 10,
      gridCols: 10,
      deckGy: 0,
      minGy: -3,
      maxGy: 3,
      anchors: [
        { gx: 0, gy: 0 },
        { gx: 0, gy: 1 },
        { gx: 0, gy: 2 },
        { gx: 10, gy: 0 },
        { gx: 10, gy: 1 },
        { gx: 10, gy: 2 }
      ],
      budget: 4850,
      weightLimitKg: 5200,
      truckType: "heavy",
      truckMass: 34,
      truckSpeed: 98,
      waterBaseGy: 2.5,
      waterRiseRate: 0.11,
      waterMaxGy: 1.2,
      riverCurrentSpeed: 112,
      engineerTip: "Deep gorge! Use the lower cliff anchors for diagonal steel struts and build high.",
      hintEdges: [
        // Deck (5 segments of 2 units)
        { ax: 0, ay: 0, bx: 2, by: 0, material: "road" },
        { ax: 2, ay: 0, bx: 4, by: 0, material: "road" },
        { ax: 4, ay: 0, bx: 6, by: 0, material: "road" },
        { ax: 6, ay: 0, bx: 8, by: 0, material: "road" },
        { ax: 8, ay: 0, bx: 10, by: 0, material: "road" },
        // Lower cliff wall struts
        { ax: 0, ay: 2, bx: 2, by: 0, material: "steel" },
        { ax: 10, ay: 2, bx: 8, by: 0, material: "steel" },
        // Upper Pratt/Warren steel-reinforced truss
        { ax: 0, ay: 0, bx: 2, by: -2, material: "steel" },
        { ax: 2, ay: -2, bx: 2, by: 0, material: "wood" },
        { ax: 2, ay: -2, bx: 4, by: 0, material: "wood" },
        { ax: 2, ay: -2, bx: 4, by: -2, material: "steel" },
        { ax: 4, ay: -2, bx: 4, by: 0, material: "wood" },
        { ax: 4, ay: -2, bx: 6, by: 0, material: "wood" },
        { ax: 4, ay: -2, bx: 6, by: -2, material: "steel" },
        { ax: 6, ay: -2, bx: 6, by: 0, material: "wood" },
        { ax: 6, ay: -2, bx: 8, by: 0, material: "wood" },
        { ax: 6, ay: -2, bx: 8, by: -2, material: "steel" },
        { ax: 8, ay: -2, bx: 8, by: 0, material: "wood" },
        { ax: 8, ay: -2, bx: 10, by: 0, material: "steel" },
        // Extra symmetry diagonal on left side
        { ax: 4, ay: 0, bx: 6, by: -2, material: "wood" }
      ]
    },
    {
      id: 3,
      name: "4. Heavy Freight Crossing",
      subtitle: "Maximum load! Carry the industrial steel hauler across a wide raging canyon.",
      spanUnits: 12,
      gridCols: 12,
      deckGy: 0,
      minGy: -3,
      maxGy: 3,
      anchors: [
        { gx: 0, gy: 0 },
        { gx: 0, gy: 2 },
        { gx: 6, gy: 2, isPier: true, pierIntegrityMax: 95 },
        { gx: 12, gy: 0 },
        { gx: 12, gy: 2 }
      ],
      budget: 6500,
      weightLimitKg: 7e3,
      truckType: "heavy",
      truckMass: 40,
      truckSpeed: 96,
      waterBaseGy: 2.9,
      waterRiseRate: 0.125,
      waterMaxGy: 1.45,
      riverCurrentSpeed: 130,
      engineerTip: "Heavy steel hauler! Combine steel chords at the center with light wood diagonals.",
      hintEdges: [
        // Deck
        { ax: 0, ay: 0, bx: 2, by: 0, material: "road" },
        { ax: 2, ay: 0, bx: 4, by: 0, material: "road" },
        { ax: 4, ay: 0, bx: 6, by: 0, material: "road" },
        { ax: 6, ay: 0, bx: 8, by: 0, material: "road" },
        { ax: 8, ay: 0, bx: 10, by: 0, material: "road" },
        { ax: 10, ay: 0, bx: 12, by: 0, material: "road" },
        // Cliff and pier supports
        { ax: 0, ay: 2, bx: 2, by: 0, material: "steel" },
        { ax: 4, ay: 0, bx: 6, by: 2, material: "steel" },
        { ax: 6, ay: 0, bx: 6, by: 2, material: "steel" },
        { ax: 8, ay: 0, bx: 6, by: 2, material: "steel" },
        { ax: 12, ay: 2, bx: 10, by: 0, material: "steel" },
        // Upper truss
        { ax: 0, ay: 0, bx: 2, by: -2, material: "steel" },
        { ax: 2, ay: -2, bx: 2, by: 0, material: "wood" },
        { ax: 2, ay: -2, bx: 4, by: 0, material: "wood" },
        { ax: 2, ay: -2, bx: 4, by: -2, material: "steel" },
        { ax: 4, ay: -2, bx: 4, by: 0, material: "wood" },
        { ax: 4, ay: -2, bx: 6, by: 0, material: "wood" },
        { ax: 4, ay: -2, bx: 6, by: -2, material: "steel" },
        { ax: 6, ay: -2, bx: 6, by: 0, material: "wood" },
        { ax: 6, ay: -2, bx: 8, by: 0, material: "wood" },
        { ax: 6, ay: -2, bx: 8, by: -2, material: "steel" },
        { ax: 8, ay: -2, bx: 8, by: 0, material: "wood" },
        { ax: 8, ay: -2, bx: 10, by: 0, material: "wood" },
        { ax: 8, ay: -2, bx: 10, by: -2, material: "steel" },
        { ax: 10, ay: -2, bx: 10, by: 0, material: "wood" },
        { ax: 10, ay: -2, bx: 12, by: 0, material: "steel" }
      ]
    }
  ];

  // src/physics/TrussSolver.ts
  var GRAVITY = 480;
  var SUBSTEPS = 10;
  var CONSTRAINT_ITERS = 16;
  var DAMPING = 0.9982;
  var FORCE_SCALE = 8200;
  var TrussSolver = class {
    nodes = [];
    beams = [];
    truck;
    waterY = 0;
    simTime = 0;
    peakStress = 0;
    snappedCount = 0;
    level;
    originX = 0;
    deckY = 0;
    leftRoadX = 0;
    rightRoadX = 0;
    wheelbase = 82;
    nextNodeId = 1;
    nextBeamId = 1;
    nodeMap = /* @__PURE__ */ new Map();
    constructor() {
      this.truck = this.createDefaultTruck(0, 0);
    }
    createDefaultTruck(x, y) {
      return {
        x,
        y,
        vx: 0,
        vy: 0,
        angle: 0,
        wheelAngle: 0,
        rearWheelX: x - this.wheelbase * 0.5,
        rearWheelY: y,
        frontWheelX: x + this.wheelbase * 0.5,
        frontWheelY: y,
        onRoad: true,
        inWater: false,
        splashed: false,
        reachedGoal: false,
        suspensionOffset: 0
      };
    }
    initLevel(level, originX, deckY) {
      this.level = level;
      this.originX = originX;
      this.deckY = deckY;
      this.leftRoadX = originX;
      this.rightRoadX = originX + level.spanUnits * GRID_SIZE;
      this.wheelbase = level.truckType === "heavy" ? 96 : 80;
      this.nodes = [];
      this.beams = [];
      this.nodeMap.clear();
      this.nextNodeId = 1;
      this.nextBeamId = 1;
      this.simTime = 0;
      this.peakStress = 0;
      this.snappedCount = 0;
      this.waterY = deckY + level.waterBaseGy * GRID_SIZE;
      for (const a of level.anchors) {
        this.addNodeGrid(a.gx, a.gy, true, true, Boolean(a.isPier), a.pierIntegrityMax ?? 100);
      }
      this.resetSimulationState();
    }
    gridToWorld(gx, gy) {
      return {
        x: this.originX + gx * GRID_SIZE,
        y: this.deckY + gy * GRID_SIZE
      };
    }
    worldToGrid(wx, wy) {
      const gx = Math.round((wx - this.originX) / GRID_SIZE);
      const gy = Math.round((wy - this.deckY) / GRID_SIZE);
      return { gx, gy };
    }
    findNodeAtGrid(gx, gy) {
      return this.nodes.find((n) => n.gx === gx && n.gy === gy);
    }
    findNodeNear(wx, wy, radius) {
      let best;
      let bestDist = radius;
      for (const n of this.nodes) {
        const d = Math.hypot(n.x - wx, n.y - wy);
        if (d <= bestDist) {
          bestDist = d;
          best = n;
        }
      }
      return best;
    }
    addNodeGrid(gx, gy, pinned = false, isAnchor = false, isPier = false, pierIntegrityMax = 100) {
      const existing = this.findNodeAtGrid(gx, gy);
      if (existing) return existing;
      const pos = this.gridToWorld(gx, gy);
      const node = {
        id: this.nextNodeId++,
        x: pos.x,
        y: pos.y,
        oldX: pos.x,
        oldY: pos.y,
        initX: pos.x,
        initY: pos.y,
        gx,
        gy,
        pinned,
        isAnchor,
        isPier,
        pierIntegrity: pierIntegrityMax,
        pierIntegrityMax,
        eroded: false,
        mass: 1,
        invMass: pinned ? 0 : 1
      };
      this.nodes.push(node);
      this.nodeMap.set(node.id, node);
      return node;
    }
    findBeamBetween(idA, idB) {
      return this.beams.find(
        (b) => b.nodeA === idA && b.nodeB === idB || b.nodeA === idB && b.nodeB === idA
      );
    }
    addBeam(nodeAId, nodeBId, material) {
      if (nodeAId === nodeBId) return null;
      if (this.findBeamBetween(nodeAId, nodeBId)) return null;
      const a = this.nodeMap.get(nodeAId);
      const b = this.nodeMap.get(nodeBId);
      if (!a || !b) return null;
      const restLength = Math.hypot(b.initX - a.initX, b.initY - a.initY);
      const lengthUnits = restLength / GRID_SIZE;
      const spec = MATERIALS[material];
      if (lengthUnits > spec.maxLengthUnits + 0.08) return null;
      const beam = {
        id: this.nextBeamId++,
        nodeA: nodeAId,
        nodeB: nodeBId,
        material,
        restLength,
        lengthUnits,
        cost: Math.round(lengthUnits * spec.costPerUnit),
        weightKg: Math.round(lengthUnits * spec.weightPerUnit),
        stiffness: spec.stiffness,
        maxTension: spec.maxTension,
        maxCompression: spec.maxCompression,
        broken: false,
        stress: 0,
        peakStress: 0,
        snapTime: 0
      };
      this.beams.push(beam);
      this.recomputeMasses();
      return beam;
    }
    removeBeam(beamId) {
      const idx = this.beams.findIndex((b) => b.id === beamId);
      if (idx === -1) return null;
      const [removed] = this.beams.splice(idx, 1);
      this.pruneOrphanNodes();
      this.recomputeMasses();
      return removed;
    }
    removeNode(nodeId) {
      const node = this.nodeMap.get(nodeId);
      if (!node || node.isAnchor) return false;
      this.beams = this.beams.filter((b) => b.nodeA !== nodeId && b.nodeB !== nodeId);
      this.pruneOrphanNodes();
      this.recomputeMasses();
      return true;
    }
    clearNonAnchorStructure() {
      this.beams = [];
      this.nodes = this.nodes.filter((n) => n.isAnchor);
      this.nodeMap.clear();
      for (const n of this.nodes) this.nodeMap.set(n.id, n);
      this.recomputeMasses();
    }
    pruneOrphanNodes() {
      const used = /* @__PURE__ */ new Set();
      for (const b of this.beams) {
        used.add(b.nodeA);
        used.add(b.nodeB);
      }
      this.nodes = this.nodes.filter((n) => n.isAnchor || used.has(n.id));
      this.nodeMap.clear();
      for (const n of this.nodes) this.nodeMap.set(n.id, n);
    }
    getBudgetUsed() {
      let total = 0;
      for (const b of this.beams) total += b.cost;
      return total;
    }
    getWeightUsedKg() {
      let total = 0;
      for (const b of this.beams) total += b.weightKg;
      return total;
    }
    recomputeMasses() {
      for (const n of this.nodes) {
        n.mass = 0.55;
      }
      for (const b of this.beams) {
        const a = this.nodeMap.get(b.nodeA);
        const bn = this.nodeMap.get(b.nodeB);
        const halfMass = b.weightKg / 120 * 0.5;
        if (a) a.mass += halfMass;
        if (bn) bn.mass += halfMass;
      }
      for (const n of this.nodes) {
        const isPinned = n.pinned && !n.eroded;
        n.invMass = isPinned ? 0 : 1 / Math.max(0.5, n.mass);
      }
    }
    resetSimulationState() {
      this.simTime = 0;
      this.peakStress = 0;
      this.snappedCount = 0;
      this.waterY = this.deckY + this.level.waterBaseGy * GRID_SIZE;
      for (const n of this.nodes) {
        n.x = n.initX;
        n.y = n.initY;
        n.oldX = n.initX;
        n.oldY = n.initY;
        n.eroded = false;
        n.pierIntegrity = n.pierIntegrityMax;
      }
      for (const b of this.beams) {
        b.broken = false;
        b.stress = 0;
        b.peakStress = 0;
        b.snapTime = 0;
      }
      this.recomputeMasses();
      const startX = this.leftRoadX - 96;
      this.truck = this.createDefaultTruck(startX, this.deckY);
    }
    getNode(id) {
      return this.nodeMap.get(id);
    }
    /** Find road surface Y at a given world X, plus the supporting beam (if on bridge) and barycentric t. */
    sampleRoadSurface(wx, refY) {
      if (wx <= this.leftRoadX + 4) {
        if (refY <= this.deckY + 34) {
          return { y: this.deckY, beam: null, t: 0 };
        }
      }
      if (wx >= this.rightRoadX - 4) {
        if (refY <= this.deckY + 38) {
          return { y: this.deckY, beam: null, t: 1 };
        }
      }
      let best = null;
      let bestDist = 42;
      for (const b of this.beams) {
        if (b.broken || b.material !== "road") continue;
        const a = this.nodeMap.get(b.nodeA);
        const bn = this.nodeMap.get(b.nodeB);
        if (!a || !bn) continue;
        const minX = Math.min(a.x, bn.x) - 3;
        const maxX = Math.max(a.x, bn.x) + 3;
        if (wx < minX || wx > maxX) continue;
        const dx = bn.x - a.x;
        if (Math.abs(dx) < 1e-3) continue;
        const rawT = (wx - a.x) / dx;
        const t = Math.max(0, Math.min(1, rawT));
        const surfY = a.y + (bn.y - a.y) * t;
        const dy = surfY - refY;
        if (dy >= -28 && dy <= bestDist) {
          bestDist = dy;
          best = { y: surfY, beam: b, t };
        }
      }
      return best;
    }
    step(dt) {
      const clampedDt = Math.min(dt, 1 / 30);
      const subDt = clampedDt / SUBSTEPS;
      const subDtSq = subDt * subDt;
      const snaps = [];
      let splashedNow = false;
      let pierErodedNow = false;
      this.simTime += clampedDt;
      const minWaterY = this.deckY + this.level.waterMaxGy * GRID_SIZE;
      if (this.waterY > minWaterY) {
        this.waterY = Math.max(
          minWaterY,
          this.waterY - this.level.waterRiseRate * GRID_SIZE * clampedDt
        );
      }
      const beamAccum = new Float32Array(this.beams.length);
      for (let s = 0; s < SUBSTEPS; s++) {
        for (const n of this.nodes) {
          if (n.isPier && !n.eroded) {
            if (this.waterY <= n.y + 32) {
              const depthFactor = Math.min(2.2, 0.7 + (n.y + 32 - this.waterY) / 48);
              n.pierIntegrity = Math.max(0, n.pierIntegrity - 18 * depthFactor * subDt);
              if (n.pierIntegrity <= 0) {
                n.eroded = true;
                n.invMass = 1 / Math.max(0.6, n.mass);
                pierErodedNow = true;
              }
            }
          }
          if (n.invMass === 0) {
            n.x = n.initX;
            n.y = n.initY;
            n.oldX = n.initX;
            n.oldY = n.initY;
            continue;
          }
          const vx = (n.x - n.oldX) * DAMPING;
          const vy = (n.y - n.oldY) * DAMPING;
          n.oldX = n.x;
          n.oldY = n.y;
          let ax = 0;
          let ay = GRAVITY;
          if (n.y > this.waterY) {
            const subDepth = Math.min(1, (n.y - this.waterY) / 40);
            ax += this.level.riverCurrentSpeed * 4.5 * subDepth;
            ay -= GRAVITY * 0.45 * subDepth;
            n.x += vx * 0.88 + ax * subDtSq;
            n.y += vy * 0.86 + ay * subDtSq;
          } else {
            n.x += vx + ax * subDtSq;
            n.y += vy + ay * subDtSq;
          }
        }
        this.stepTruckSubstep(subDt, subDtSq);
        for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
          for (let i = 0; i < this.beams.length; i++) {
            const b = this.beams[i];
            if (b.broken) continue;
            const a = this.nodeMap.get(b.nodeA);
            const bn = this.nodeMap.get(b.nodeB);
            if (!a || !bn) continue;
            const invSum = a.invMass + bn.invMass;
            if (invSum === 0) continue;
            const dx = bn.x - a.x;
            const dy = bn.y - a.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 1e-5) continue;
            const stretch = dist - b.restLength;
            const correction = stretch / dist * b.stiffness;
            const corrX = dx * correction;
            const corrY = dy * correction;
            const wA = a.invMass / invSum;
            const wB = bn.invMass / invSum;
            a.x += corrX * wA;
            a.y += corrY * wA;
            bn.x -= corrX * wB;
            bn.y -= corrY * wB;
            beamAccum[i] += stretch * b.stiffness;
          }
        }
      }
      let framePeak = 0;
      for (let i = 0; i < this.beams.length; i++) {
        const b = this.beams[i];
        if (b.broken) continue;
        const avgCorrection = beamAccum[i] / SUBSTEPS;
        const axialForce = avgCorrection * FORCE_SCALE;
        const rawStress = axialForce >= 0 ? axialForce / b.maxTension : axialForce / b.maxCompression;
        b.stress = b.stress * 0.65 + rawStress * 0.35;
        const absStress = Math.abs(b.stress);
        if (absStress > b.peakStress) b.peakStress = absStress;
        if (absStress > framePeak) framePeak = absStress;
        if (absStress > this.peakStress) this.peakStress = absStress;
        if (this.simTime > 0.12 && absStress >= 1) {
          b.broken = true;
          b.snapTime = this.simTime;
          this.snappedCount++;
          const a = this.nodeMap.get(b.nodeA);
          const bn = this.nodeMap.get(b.nodeB);
          if (a && bn) {
            snaps.push({
              beamId: b.id,
              material: b.material,
              x: (a.x + bn.x) * 0.5,
              y: (a.y + bn.y) * 0.5,
              ax: a.x,
              ay: a.y,
              bx: bn.x,
              by: bn.y,
              mode: b.stress >= 0 ? "tension" : "compression"
            });
          }
        }
      }
      if (!this.truck.splashed && this.truck.y > this.waterY + 12) {
        this.truck.splashed = true;
        this.truck.inWater = true;
        splashedNow = true;
      }
      return {
        snaps,
        peakStress: framePeak,
        splashedNow,
        pierErodedNow
      };
    }
    stepTruckSubstep(subDt, subDtSq) {
      const tr = this.truck;
      if (tr.reachedGoal) {
        tr.vx *= 0.96;
        tr.x += tr.vx * subDt;
        return;
      }
      const halfBase = this.wheelbase * 0.5;
      const cosA = Math.cos(tr.angle);
      const sinA = Math.sin(tr.angle);
      const rearX = tr.x - halfBase * cosA;
      const rearY = tr.y - halfBase * sinA;
      const frontX = tr.x + halfBase * cosA;
      const frontY = tr.y + halfBase * sinA;
      const rearHit = this.sampleRoadSurface(rearX, rearY);
      const frontHit = this.sampleRoadSurface(frontX, frontY);
      const hasSupport = Boolean(rearHit || frontHit);
      tr.onRoad = hasSupport;
      if (hasSupport && !tr.inWater) {
        const targetSpeed = this.level.truckSpeed;
        tr.vx += (targetSpeed - tr.vx) * Math.min(1, 5.5 * subDt);
      } else if (tr.inWater) {
        tr.vx *= 0.985;
      }
      tr.x += tr.vx * subDt;
      tr.wheelAngle += tr.vx * subDt / 14;
      const nextRearX = tr.x - halfBase * Math.cos(tr.angle);
      const nextFrontX = tr.x + halfBase * Math.cos(tr.angle);
      const rHit2 = this.sampleRoadSurface(nextRearX, tr.y - halfBase * Math.sin(tr.angle));
      const fHit2 = this.sampleRoadSurface(nextFrontX, tr.y + halfBase * Math.sin(tr.angle));
      const axleLoad = this.level.truckMass * GRAVITY * 0.5;
      if (rHit2 && fHit2) {
        const midY = (rHit2.y + fHit2.y) * 0.5;
        const targetAngle = Math.atan2(fHit2.y - rHit2.y, Math.max(20, nextFrontX - nextRearX));
        tr.vy = (midY - tr.y) / Math.max(subDt, 1e-4) * 0.2;
        tr.y = tr.y * 0.4 + midY * 0.6;
        tr.angle = tr.angle * 0.7 + targetAngle * 0.3;
        tr.suspensionOffset = Math.sin(this.simTime * 18) * 1.1;
        this.applyWheelLoad(rHit2.beam, rHit2.t, axleLoad, subDtSq);
        this.applyWheelLoad(fHit2.beam, fHit2.t, axleLoad, subDtSq);
      } else if (rHit2 || fHit2) {
        const hit = rHit2 || fHit2;
        tr.vy += GRAVITY * 0.65 * subDt;
        tr.y += tr.vy * subDt;
        if (tr.y > hit.y + 8) tr.y = hit.y + 8;
        tr.angle += (rHit2 ? 1.45 : -1.45) * subDt;
        this.applyWheelLoad(hit.beam, hit.t, axleLoad * 1.15, subDtSq);
      } else {
        if (tr.y > this.waterY) {
          tr.vy += GRAVITY * 0.25 * subDt;
          tr.vy *= 0.96;
          tr.vx += (this.level.riverCurrentSpeed * 0.5 - tr.vx) * subDt;
        } else {
          tr.vy += GRAVITY * subDt;
        }
        tr.y += tr.vy * subDt;
        tr.angle += 0.45 * subDt;
      }
      tr.rearWheelX = tr.x - halfBase * Math.cos(tr.angle);
      tr.rearWheelY = tr.y - halfBase * Math.sin(tr.angle);
      tr.frontWheelX = tr.x + halfBase * Math.cos(tr.angle);
      tr.frontWheelY = tr.y + halfBase * Math.sin(tr.angle);
      if (!tr.inWater && tr.rearWheelX >= this.rightRoadX + 28) {
        tr.reachedGoal = true;
      }
    }
    applyWheelLoad(beam, t, loadForce, subDtSq) {
      if (!beam || beam.broken) return;
      const a = this.nodeMap.get(beam.nodeA);
      const b = this.nodeMap.get(beam.nodeB);
      if (!a || !b) return;
      const wA = 1 - t;
      const wB = t;
      if (a.invMass > 0) a.y += loadForce * wA * a.invMass * subDtSq;
      if (b.invMass > 0) b.y += loadForce * wB * b.invMass * subDtSq;
    }
  };

  // src/scenes/BridgeScene.ts
  var BridgeScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    solver = new TrussSolver();
    audio;
    screen = "title";
    currentLevelIndex = 0;
    currentLevel = LEVELS[0];
    activeTool = "road";
    showHint = true;
    isPaused = false;
    // World layout coordinates
    originX = 320;
    deckY = 340;
    worldW = 1280;
    worldH = 720;
    // Display objects
    bgSky;
    cliffLeft;
    cliffLeftExt;
    cliffRight;
    cliffRightExt;
    pierSprites = /* @__PURE__ */ new Map();
    gridGraphics;
    hintGraphics;
    bridgeGraphics;
    previewGraphics;
    fxGraphics;
    waterBack;
    waterFront;
    waterDepthRect;
    truckSprite;
    flagGraphics;
    // Drafting interaction state
    isDragging = false;
    dragStartGrid = null;
    hoverGrid = null;
    undoStack = [];
    // VFX
    debris = [];
    sparks = [];
    resultTriggered = false;
    failTimer = 0;
    exhaustTimer = 0;
    resizeHandler;
    constructor() {
      super({ key: "BridgeScene" });
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      this.isDragging = false;
      this.dragStartGrid = null;
      this.hoverGrid = null;
      this.debris = [];
      this.sparks = [];
      this.resultTriggered = false;
      this.failTimer = 0;
    }
    preload() {
      this.load.image("gorge_sky", "assets/backgrounds/gorge_sky.png");
      this.load.image("water_tile", "assets/backgrounds/water_tile.png");
      this.load.image("cliff_bank", "assets/sprites/cliff_bank.png");
      this.load.image("stone_pier", "assets/sprites/stone_pier.png");
      this.load.image("truck_cargo", "assets/sprites/truck_cargo.png");
      this.load.image("truck_heavy", "assets/sprites/truck_heavy.png");
    }
    create() {
      this.bgSky = this.add.image(0, 0, "gorge_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGraphics = this.add.graphics().setDepth(2);
      this.hintGraphics = this.add.graphics().setDepth(3);
      this.cliffLeftExt = this.add.image(0, 0, "cliff_bank").setOrigin(342 / 512, 46 / 512).setDepth(4);
      this.cliffRightExt = this.add.image(0, 0, "cliff_bank").setFlipX(true).setOrigin(1 - 342 / 512, 46 / 512).setDepth(4);
      this.cliffLeft = this.add.image(0, 0, "cliff_bank").setOrigin(342 / 512, 46 / 512).setDepth(5);
      this.cliffRight = this.add.image(0, 0, "cliff_bank").setFlipX(true).setOrigin(1 - 342 / 512, 46 / 512).setDepth(5);
      this.flagGraphics = this.add.graphics().setDepth(6);
      this.bridgeGraphics = this.add.graphics().setDepth(10);
      this.previewGraphics = this.add.graphics().setDepth(12);
      this.truckSprite = this.add.image(0, 0, "truck_cargo").setOrigin(0.5, 249 / 256).setDepth(14);
      this.waterDepthRect = this.add.rectangle(0, 0, 3600, 600, 748426, 0.9).setOrigin(0.5, 0).setDepth(15);
      this.waterBack = this.add.tileSprite(0, 0, 3600, 340, "water_tile").setOrigin(0.5, 0.72).setTileScale(0.42, 0.34).setAlpha(0.75).setTint(9684477).setDepth(16);
      this.waterFront = this.add.tileSprite(0, 0, 3600, 340, "water_tile").setOrigin(0.5, 0.7).setTileScale(0.52, 0.36).setAlpha(0.95).setDepth(17);
      this.fxGraphics = this.add.graphics().setDepth(20);
      this.loadLevel(0, false);
      this.input.mouse?.disableContextMenu();
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startFromTitle();
          }
          return;
        }
        if (ev.key === "1") this.setTool("road");
        else if (ev.key === "2") this.setTool("wood");
        else if (ev.key === "3") this.setTool("steel");
        else if (ev.key === "4" || ev.key === "x" || ev.key === "X") this.setTool("delete");
        else if ((ev.key === "z" || ev.key === "Z") && this.screen === "playing") this.undo();
        else if (ev.code === "Space") {
          ev.preventDefault();
          if (this.screen === "playing") this.startLoadTest();
          else if (this.screen === "testing" || this.screen === "gameover") this.stopLoadTest();
        } else if (ev.key === "r" || ev.key === "R") {
          if (this.screen === "testing" || this.screen === "gameover") this.stopLoadTest();
        }
      });
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
      });
      this.updateCameraLayout();
      this.eventsBus.emit("scene-ready");
    }
    startFromTitle() {
      this.audio?.unlock();
      this.audio?.play("ui_click");
      this.screen = "playing";
      this.eventsBus.emit("screen-changed", this.screen);
      this.emitTelemetry();
    }
    loadLevel(index, switchToPlaying = true) {
      const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.currentLevelIndex = safeIdx;
      this.currentLevel = LEVELS[safeIdx];
      this.showHint = safeIdx === 0;
      this.undoStack = [];
      this.debris = [];
      this.sparks = [];
      this.resultTriggered = false;
      this.failTimer = 0;
      const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
      this.worldW = Math.max(1180, spanPx + 560);
      this.worldH = 680;
      this.originX = (this.worldW - spanPx) * 0.5;
      this.deckY = 330;
      this.solver.initLevel(this.currentLevel, this.originX, this.deckY);
      this.bgSky.setPosition(this.worldW * 0.5, this.worldH * 0.48);
      const bgScale = Math.max(this.worldW / 2048, this.worldH / 1024) * 1.18;
      this.bgSky.setScale(bgScale);
      const cliffScale = 0.88;
      this.cliffLeft.setPosition(this.originX, this.deckY).setScale(cliffScale);
      this.cliffLeftExt.setPosition(this.originX - 208, this.deckY).setScale(cliffScale * 1.4, cliffScale);
      this.cliffRight.setPosition(this.originX + spanPx, this.deckY).setScale(cliffScale);
      this.cliffRightExt.setPosition(this.originX + spanPx + 208, this.deckY).setScale(cliffScale * 1.4, cliffScale);
      for (const spr of this.pierSprites.values()) spr.destroy();
      this.pierSprites.clear();
      for (const node of this.solver.nodes) {
        if (node.isPier) {
          const pier = this.add.image(node.initX, node.initY, "stone_pier").setOrigin(0.5, 126 / 512).setScale(0.56).setDepth(6);
          this.pierSprites.set(node.id, pier);
        }
      }
      const isHeavy = this.currentLevel.truckType === "heavy";
      this.truckSprite.setTexture(isHeavy ? "truck_heavy" : "truck_cargo");
      this.truckSprite.setOrigin(0.5, isHeavy ? 251 / 256 : 249 / 256);
      this.truckSprite.setScale(isHeavy ? 0.36 : 0.34);
      this.drawApproachRoadsAndFlag();
      this.drawBlueprintGrid();
      if (switchToPlaying) {
        this.screen = "playing";
        this.audio?.setEngineRunning(false);
        this.eventsBus.emit("screen-changed", this.screen);
      }
      this.updateCameraLayout();
      this.eventsBus.emit("level-loaded", this.currentLevelIndex, this.currentLevel);
      this.emitTelemetry();
    }
    setTool(tool) {
      this.activeTool = tool;
      this.audio?.play("ui_click");
      this.eventsBus.emit("tool-changed", tool);
    }
    toggleHint() {
      this.showHint = !this.showHint;
      this.audio?.play("ui_click");
      return this.showHint;
    }
    loadHintBridge() {
      if (this.screen === "testing") this.stopLoadTest();
      this.pushUndo();
      this.solver.clearNonAnchorStructure();
      for (const e of this.currentLevel.hintEdges) {
        const a = this.solver.addNodeGrid(e.ax, e.ay, false, false);
        const b = this.solver.addNodeGrid(e.bx, e.by, false, false);
        this.solver.addBeam(a.id, b.id, e.material);
      }
      this.solver.resetSimulationState();
      this.emitTelemetry();
    }
    clearBridge() {
      if (this.screen !== "playing") return;
      if (this.solver.beams.length === 0) return;
      this.pushUndo();
      this.solver.clearNonAnchorStructure();
      this.audio?.play("delete");
      this.emitTelemetry();
    }
    undo() {
      if (this.screen !== "playing" || this.undoStack.length === 0) return;
      const snap = this.undoStack.pop();
      this.solver.clearNonAnchorStructure();
      for (const n of snap.nodes) {
        this.solver.addNodeGrid(n.gx, n.gy, false, false);
      }
      for (const b of snap.beams) {
        const a = this.solver.addNodeGrid(b.ax, b.ay, false, false);
        const bn = this.solver.addNodeGrid(b.bx, b.by, false, false);
        this.solver.addBeam(a.id, bn.id, b.material);
      }
      this.audio?.play("delete");
      this.emitTelemetry();
    }
    pushUndo() {
      const snap = {
        nodes: this.solver.nodes.filter((n) => !n.isAnchor).map((n) => ({ gx: n.gx, gy: n.gy })),
        beams: this.solver.beams.map((b) => {
          const a = this.solver.getNode(b.nodeA);
          const bn = this.solver.getNode(b.nodeB);
          if (!a || !bn) return null;
          return { ax: a.gx, ay: a.gy, bx: bn.gx, by: bn.gy, material: b.material };
        }).filter((x) => x !== null)
      };
      this.undoStack.push(snap);
      if (this.undoStack.length > 35) this.undoStack.shift();
    }
    startLoadTest() {
      if (this.screen !== "playing") return;
      this.audio?.unlock();
      if (this.solver.getBudgetUsed() > this.currentLevel.budget) {
        this.eventsBus.emit("tip-update", "Over budget! Remove or swap steel for wood.");
        this.audio?.play("delete");
        return;
      }
      this.solver.resetSimulationState();
      this.debris = [];
      this.sparks = [];
      this.resultTriggered = false;
      this.failTimer = 0;
      this.screen = "testing";
      this.audio?.play("ui_click");
      this.audio?.setEngineRunning(true);
      this.eventsBus.emit("screen-changed", this.screen);
      this.emitTelemetry();
    }
    stopLoadTest() {
      this.solver.resetSimulationState();
      this.debris = [];
      this.sparks = [];
      this.resultTriggered = false;
      this.failTimer = 0;
      this.screen = "playing";
      this.audio?.setEngineRunning(false);
      this.audio?.setFloodIntensity(0.1);
      for (const spr of this.pierSprites.values()) {
        spr.clearTint();
        spr.setAlpha(1);
      }
      this.eventsBus.emit("screen-changed", this.screen);
      this.emitTelemetry();
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
      const desiredW = spanPx + 360;
      const desiredH = 540;
      const usableH = Math.max(240, vh - (vh < 460 ? 100 : 140));
      const zoom = Math.min(vw / desiredW, usableH / desiredH);
      cam.setZoom(Math.max(0.45, Math.min(1.35, zoom)));
      cam.centerOn(this.originX + spanPx * 0.5, this.deckY + 18);
    }
    isGridValid(gx, gy) {
      return gx >= 0 && gx <= this.currentLevel.gridCols && gy >= this.currentLevel.minGy && gy <= this.currentLevel.maxGy;
    }
    onPointerMove(pointer) {
      if (this.screen !== "playing") {
        this.hoverGrid = null;
        return;
      }
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const g = this.solver.worldToGrid(worldPt.x, worldPt.y);
      this.hoverGrid = this.isGridValid(g.gx, g.gy) ? g : null;
    }
    onPointerDown(pointer) {
      this.audio?.unlock();
      if (this.screen !== "playing") return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (pointer.rightButtonDown() || this.activeTool === "delete") {
        this.tryDeleteAt(worldPt.x, worldPt.y);
        return;
      }
      const g = this.solver.worldToGrid(worldPt.x, worldPt.y);
      if (!this.isGridValid(g.gx, g.gy)) return;
      this.isDragging = true;
      this.dragStartGrid = g;
      this.hoverGrid = g;
    }
    onPointerUp(pointer) {
      if (!this.isDragging || !this.dragStartGrid || this.screen !== "playing") {
        this.isDragging = false;
        this.dragStartGrid = null;
        return;
      }
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const endG = this.solver.worldToGrid(worldPt.x, worldPt.y);
      if (this.activeTool !== "delete" && this.isGridValid(endG.gx, endG.gy) && (endG.gx !== this.dragStartGrid.gx || endG.gy !== this.dragStartGrid.gy)) {
        this.tryPlaceBeam(this.dragStartGrid, endG, this.activeTool);
      }
      this.isDragging = false;
      this.dragStartGrid = null;
    }
    tryPlaceBeam(startG, endG, material) {
      const distUnits = Math.hypot(endG.gx - startG.gx, endG.gy - startG.gy);
      const spec = MATERIALS[material];
      if (distUnits > spec.maxLengthUnits + 0.08) {
        this.eventsBus.emit(
          "tip-update",
          `Too long for ${spec.label}! Max span is ${spec.maxLengthUnits.toFixed(1)} grid units.`
        );
        this.audio?.play("delete");
        return;
      }
      const estCost = Math.round(distUnits * spec.costPerUnit);
      if (this.solver.getBudgetUsed() + estCost > this.currentLevel.budget) {
        this.eventsBus.emit("tip-update", "Not enough budget for that member! Try Wood or shorten span.");
        this.audio?.play("delete");
        return;
      }
      this.pushUndo();
      const nodeA = this.solver.addNodeGrid(startG.gx, startG.gy, false, false);
      const nodeB = this.solver.addNodeGrid(endG.gx, endG.gy, false, false);
      const beam = this.solver.addBeam(nodeA.id, nodeB.id, material);
      if (beam) {
        this.audio?.playPlace(material);
        if (this.showHint && this.solver.beams.length >= 6) {
        }
        this.emitTelemetry();
      } else {
        this.undoStack.pop();
      }
    }
    tryDeleteAt(wx, wy) {
      let bestBeam = null;
      let bestDist = 20;
      for (const b of this.solver.beams) {
        const a = this.solver.getNode(b.nodeA);
        const bn = this.solver.getNode(b.nodeB);
        if (!a || !bn) continue;
        const d = this.pointToSegmentDist(wx, wy, a.x, a.y, bn.x, bn.y);
        if (d < bestDist) {
          bestDist = d;
          bestBeam = b;
        }
      }
      if (bestBeam) {
        this.pushUndo();
        this.solver.removeBeam(bestBeam.id);
        this.audio?.play("delete");
        this.emitTelemetry();
        return;
      }
      const node = this.solver.findNodeNear(wx, wy, 22);
      if (node && !node.isAnchor) {
        this.pushUndo();
        this.solver.removeNode(node.id);
        this.audio?.play("delete");
        this.emitTelemetry();
      }
    }
    pointToSegmentDist(px, py, ax, ay, bx, by) {
      const dx = bx - ax;
      const dy = by - ay;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1e-4) return Math.hypot(px - ax, py - ay);
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }
    stepSimulation(dt) {
      const riverSpeed = this.currentLevel.riverCurrentSpeed;
      this.waterBack.tilePositionX -= riverSpeed * 0.55 * dt;
      this.waterFront.tilePositionX -= riverSpeed * 1 * dt;
      if (this.screen === "testing" && !this.isPaused) {
        const res = this.solver.step(dt);
        for (const ev of res.snaps) {
          this.onBeamSnap(ev);
        }
        if (res.splashedNow) {
          this.audio?.play("splash");
          this.spawnWaterSplash(this.solver.truck.x, this.solver.waterY);
          this.cameras.main.shake(220, 8e-3);
        }
        if (res.pierErodedNow) {
          this.audio?.play("snap_steel");
          this.eventsBus.emit("tip-update", "Floodwaters eroded the stone pier foundation!");
          this.cameras.main.shake(180, 6e-3);
        }
        const baseWaterY = this.deckY + this.currentLevel.waterBaseGy * GRID_SIZE;
        const maxWaterY = this.deckY + this.currentLevel.waterMaxGy * GRID_SIZE;
        const floodRatio = baseWaterY > maxWaterY ? (baseWaterY - this.solver.waterY) / (baseWaterY - maxWaterY) : 0;
        this.audio?.setFloodIntensity(floodRatio);
        for (const n of this.solver.nodes) {
          if (!n.isPier) continue;
          const spr = this.pierSprites.get(n.id);
          if (!spr) continue;
          if (n.eroded) {
            spr.setAlpha(0.35);
            spr.setTint(9741240);
          } else if (n.pierIntegrity < n.pierIntegrityMax) {
            spr.setTint(16557477);
          } else {
            spr.clearTint();
          }
        }
        this.exhaustTimer += dt;
        if (this.exhaustTimer > 0.16 && !this.solver.truck.inWater) {
          this.exhaustTimer = 0;
          this.sparks.push({
            x: this.solver.truck.x - 10,
            y: this.solver.truck.y - 44,
            vx: -25 + Math.random() * 12,
            vy: -28 - Math.random() * 14,
            color: 14870768,
            size: 5 + Math.random() * 3,
            life: 0.55,
            maxLife: 0.55
          });
        }
        if (!this.resultTriggered) {
          const tr = this.solver.truck;
          if (tr.reachedGoal) {
            this.resultTriggered = true;
            this.audio?.setEngineRunning(false);
            if (this.solver.snappedCount === 0) {
              this.audio?.play("victory");
              this.screen = "gameover";
              this.emitResult(true, "Freight truck crossed safely with zero snapped members!");
            } else {
              this.screen = "gameover";
              this.emitResult(
                false,
                `${this.solver.snappedCount} beam(s) snapped during the crossing! Reinforce red/blue hot spots.`
              );
            }
          } else if (tr.inWater || tr.y > this.deckY + 260) {
            this.failTimer += dt;
            if (this.failTimer >= 1.1) {
              this.resultTriggered = true;
              this.audio?.setEngineRunning(false);
              this.screen = "gameover";
              this.emitResult(
                false,
                this.solver.snappedCount > 0 ? "Structural failure! A beam buckled under load \u2014 check red compression & blue tension zones." : "The freight truck plunged into the gorge! Connect a continuous roadway deck."
              );
            }
          } else if (this.solver.simTime > 16) {
            this.resultTriggered = true;
            this.audio?.setEngineRunning(false);
            this.screen = "gameover";
            this.emitResult(false, "Truck stalled on the bridge! Flatten the roadway slope.");
          }
        }
        this.emitTelemetry();
      }
      this.updateFX(dt);
      this.renderDynamicFrame();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 1 / 20);
      this.stepSimulation(dt);
    }
    onBeamSnap(ev) {
      this.audio?.playSnap(ev.material);
      this.cameras.main.shake(140, 5e-3);
      const spec = MATERIALS[ev.material];
      const angle = Math.atan2(ev.by - ev.ay, ev.bx - ev.ax);
      const halfLen = Math.hypot(ev.bx - ev.ax, ev.by - ev.ay) * 0.45;
      const color = ev.mode === "tension" ? 3718648 : 16007006;
      for (const dir of [-1, 1]) {
        this.debris.push({
          x: ev.x + Math.cos(angle) * halfLen * 0.4 * dir,
          y: ev.y + Math.sin(angle) * halfLen * 0.4 * dir,
          vx: dir * (40 + Math.random() * 55),
          vy: -50 - Math.random() * 60,
          angle,
          vAngle: dir * (2.5 + Math.random() * 4),
          length: halfLen,
          color: spec.baseColor,
          thickness: spec.thickness * 0.85,
          life: 2.2
        });
      }
      const sparkColor = ev.material === "wood" ? 16103779 : 16707722;
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 140;
        this.sparks.push({
          x: ev.x,
          y: ev.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 50,
          color: i % 3 === 0 ? color : sparkColor,
          size: 3 + Math.random() * 3,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
    }
    spawnWaterSplash(x, y) {
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI * (0.15 + Math.random() * 0.7);
        const spd = 90 + Math.random() * 180;
        this.sparks.push({
          x: x + (Math.random() - 0.5) * 40,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          color: i % 2 === 0 ? 14742270 : 3718648,
          size: 4 + Math.random() * 5,
          life: 0.7 + Math.random() * 0.4,
          maxLife: 1.1
        });
      }
    }
    updateFX(dt) {
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.vy += 460 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.angle += d.vAngle * dt;
        d.life -= dt;
        if (d.life <= 0) this.debris.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.vy += 320 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.sparks.splice(i, 1);
      }
    }
    emitResult(won, reason) {
      const cost = this.solver.getBudgetUsed();
      const weight = this.solver.getWeightUsedKg();
      const underWeight = weight <= this.currentLevel.weightLimitKg;
      const underBudget85 = cost <= this.currentLevel.budget * 0.88;
      const stars = won ? 1 + (underWeight ? 1 : 0) + (underBudget85 ? 1 : 0) : 0;
      const bonus = won ? (underWeight ? 250 : 0) + Math.max(0, this.currentLevel.budget - cost) : 0;
      this.eventsBus.emit("screen-changed", this.screen);
      this.eventsBus.emit("test-result", {
        won,
        reason,
        stars,
        cost,
        budget: this.currentLevel.budget,
        weight,
        weightLimit: this.currentLevel.weightLimitKg,
        underWeight,
        peakStress: Math.round(this.solver.peakStress * 100),
        bonus,
        levelIndex: this.currentLevelIndex,
        hasNext: this.currentLevelIndex < LEVELS.length - 1
      });
    }
    emitTelemetry() {
      this.eventsBus.emit("telemetry", {
        screen: this.screen,
        budgetUsed: this.solver.getBudgetUsed(),
        budgetMax: this.currentLevel.budget,
        weightUsed: this.solver.getWeightUsedKg(),
        weightLimit: this.currentLevel.weightLimitKg,
        peakStress: Math.round(this.solver.peakStress * 100),
        snappedCount: this.solver.snappedCount,
        canUndo: this.undoStack.length > 0,
        beamCount: this.solver.beams.length
      });
    }
    drawApproachRoadsAndFlag() {
      const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
      const rightStart = this.originX + spanPx;
      const fg = this.flagGraphics;
      fg.clear();
      const fx = rightStart + 72;
      const fy = this.deckY - 6;
      fg.lineStyle(3, 1976635, 1);
      fg.lineBetween(fx, fy, fx, fy - 54);
      fg.fillStyle(1096065, 1);
      fg.fillTriangle(fx, fy - 54, fx + 34, fy - 42, fx, fy - 30);
      fg.lineStyle(1.5, 16777215, 0.9);
      fg.strokeTriangle(fx, fy - 54, fx + 34, fy - 42, fx, fy - 30);
    }
    drawBlueprintGrid() {
      const g = this.gridGraphics;
      g.clear();
      const cols = this.currentLevel.gridCols;
      const minGy = this.currentLevel.minGy;
      const maxGy = this.currentLevel.maxGy;
      const x0 = this.originX;
      const x1 = this.originX + cols * GRID_SIZE;
      const y0 = this.deckY + minGy * GRID_SIZE;
      const y1 = this.deckY + maxGy * GRID_SIZE;
      g.fillStyle(798024, 0.13);
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.lineStyle(1, 959977, 0.22);
      for (let gx = 0; gx <= cols; gx++) {
        const wx = this.originX + gx * GRID_SIZE;
        g.lineBetween(wx, y0, wx, y1);
      }
      for (let gy = minGy; gy <= maxGy; gy++) {
        const wy = this.deckY + gy * GRID_SIZE;
        g.lineBetween(x0, wy, x1, wy);
      }
      g.lineStyle(2, 16498468, 0.35);
      g.lineBetween(x0, this.deckY, x1, this.deckY);
      g.fillStyle(14742270, 0.55);
      for (let gx = 0; gx <= cols; gx++) {
        for (let gy = minGy; gy <= maxGy; gy++) {
          g.fillCircle(this.originX + gx * GRID_SIZE, this.deckY + gy * GRID_SIZE, 2.5);
        }
      }
    }
    renderDynamicFrame() {
      const wy = this.solver.waterY;
      this.waterBack.setPosition(this.worldW * 0.5, wy - 4);
      this.waterFront.setPosition(this.worldW * 0.5, wy + 8);
      this.waterDepthRect.setPosition(this.worldW * 0.5, wy + 72);
      this.gridGraphics.setAlpha(this.screen === "playing" ? 1 : 0.22);
      this.hintGraphics.clear();
      if (this.screen === "playing" && this.showHint) {
        for (const e of this.currentLevel.hintEdges) {
          const a = this.solver.gridToWorld(e.ax, e.ay);
          const b = this.solver.gridToWorld(e.bx, e.by);
          const col = e.material === "road" ? 16317180 : e.material === "steel" ? 9684477 : 16639626;
          this.drawDashedLine(this.hintGraphics, a.x, a.y, b.x, b.y, col, 0.42, 3);
        }
      }
      const bg = this.bridgeGraphics;
      bg.clear();
      for (const b of this.solver.beams) {
        if (b.broken) continue;
        const a = this.solver.getNode(b.nodeA);
        const bn = this.solver.getNode(b.nodeB);
        if (!a || !bn) continue;
        const spec = MATERIALS[b.material];
        const absStress = Math.min(1.2, Math.abs(b.stress));
        const isTesting = this.screen === "testing" || this.screen === "gameover";
        if (isTesting && absStress > 0.25) {
          const glowColor = b.stress >= 0 ? 3718648 : 16007006;
          const glowAlpha = Math.min(0.68, (absStress - 0.2) * 0.78);
          bg.lineStyle(spec.thickness + 10, glowColor, glowAlpha);
          bg.lineBetween(a.x, a.y, bn.x, bn.y);
        }
        let strokeColor = spec.baseColor;
        if (isTesting && absStress > 0.08) {
          const target = b.stress >= 0 ? 2450411 : 14427686;
          const brightTarget = b.stress >= 0 ? 3718648 : 16722474;
          const t = Math.min(1, absStress * 1.15);
          strokeColor = this.lerpColor(spec.baseColor, absStress > 0.65 ? brightTarget : target, t);
        }
        bg.lineStyle(spec.thickness + 3, 988970, 0.92);
        bg.lineBetween(a.x, a.y, bn.x, bn.y);
        bg.lineStyle(spec.thickness, strokeColor, 1);
        bg.lineBetween(a.x, a.y, bn.x, bn.y);
        if (b.material === "road") {
          bg.lineStyle(2, 16707722, isTesting && absStress > 0.5 ? 0.35 : 0.7);
          bg.lineBetween(a.x, a.y - 2, bn.x, bn.y - 2);
        } else if (b.material === "steel") {
          bg.lineStyle(2, spec.highlightColor, isTesting && absStress > 0.4 ? 0.25 : 0.5);
          bg.lineBetween(a.x, a.y, bn.x, bn.y);
        }
      }
      for (const n of this.solver.nodes) {
        if (n.isAnchor) {
          const fill = n.eroded ? 6583435 : n.isPier ? 16096779 : 15680580;
          bg.fillStyle(988970, 1);
          bg.fillCircle(n.x, n.y, 10);
          bg.fillStyle(fill, 1);
          bg.fillCircle(n.x, n.y, 7);
          bg.fillStyle(16777215, 0.85);
          bg.fillCircle(n.x, n.y, 2.5);
          if (n.isPier && !n.eroded && n.pierIntegrity < n.pierIntegrityMax) {
            const pct = n.pierIntegrity / n.pierIntegrityMax;
            bg.fillStyle(988970, 0.85);
            bg.fillRect(n.x - 24, n.y + 14, 48, 7);
            bg.fillStyle(pct > 0.4 ? 16096779 : 15680580, 1);
            bg.fillRect(n.x - 23, n.y + 15, 46 * pct, 5);
          }
        } else {
          bg.fillStyle(988970, 1);
          bg.fillCircle(n.x, n.y, 7);
          bg.fillStyle(16317180, 1);
          bg.fillCircle(n.x, n.y, 4.5);
        }
      }
      const pg = this.previewGraphics;
      pg.clear();
      if (this.screen === "playing" && this.hoverGrid) {
        const hp = this.solver.gridToWorld(this.hoverGrid.gx, this.hoverGrid.gy);
        const cursorCol = this.activeTool === "delete" ? 15680580 : 16498468;
        pg.lineStyle(2.5, cursorCol, 0.95);
        pg.strokeCircle(hp.x, hp.y, 11);
        if (this.isDragging && this.dragStartGrid && this.activeTool !== "delete") {
          const sp = this.solver.gridToWorld(this.dragStartGrid.gx, this.dragStartGrid.gy);
          const distUnits = Math.hypot(
            this.hoverGrid.gx - this.dragStartGrid.gx,
            this.hoverGrid.gy - this.dragStartGrid.gy
          );
          const spec = MATERIALS[this.activeTool];
          const estCost = Math.round(distUnits * spec.costPerUnit);
          const valid = distUnits > 0.1 && distUnits <= spec.maxLengthUnits + 0.08 && this.solver.getBudgetUsed() + estCost <= this.currentLevel.budget;
          const previewCol = valid ? 3462041 : 15680580;
          pg.lineStyle(spec.thickness, previewCol, 0.72);
          pg.lineBetween(sp.x, sp.y, hp.x, hp.y);
          pg.fillStyle(previewCol, 1);
          pg.fillCircle(sp.x, sp.y, 6);
          pg.fillCircle(hp.x, hp.y, 6);
        }
      }
      const tr = this.solver.truck;
      this.truckSprite.setPosition(tr.x, tr.y + tr.suspensionOffset);
      this.truckSprite.setRotation(tr.angle);
      const fg = this.fxGraphics;
      fg.clear();
      for (const d of this.debris) {
        const alpha = Math.min(1, d.life);
        const dx = Math.cos(d.angle) * d.length * 0.5;
        const dy = Math.sin(d.angle) * d.length * 0.5;
        fg.lineStyle(d.thickness + 2, 988970, alpha);
        fg.lineBetween(d.x - dx, d.y - dy, d.x + dx, d.y + dy);
        fg.lineStyle(d.thickness, d.color, alpha);
        fg.lineBetween(d.x - dx, d.y - dy, d.x + dx, d.y + dy);
      }
      for (const p of this.sparks) {
        const alpha = Math.max(0, p.life / p.maxLife);
        fg.fillStyle(p.color, alpha);
        fg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
    }
    drawDashedLine(g, ax, ay, bx, by, color, alpha, width) {
      const dist = Math.hypot(bx - ax, by - ay);
      const dash = 10;
      const gap = 7;
      const steps = Math.max(1, Math.floor(dist / (dash + gap)));
      const dx = (bx - ax) / dist;
      const dy = (by - ay) / dist;
      g.lineStyle(width, color, alpha);
      for (let i = 0; i <= steps; i++) {
        const start = i * (dash + gap);
        const end = Math.min(dist, start + dash);
        if (end <= start) break;
        g.lineBetween(ax + dx * start, ay + dy * start, ax + dx * end, ay + dy * end);
      }
    }
    lerpColor(c1, c2, t) {
      const r1 = c1 >> 16 & 255;
      const g1 = c1 >> 8 & 255;
      const b1 = c1 & 255;
      const r2 = c2 >> 16 & 255;
      const g2 = c2 >> 8 & 255;
      const b2 = c2 & 255;
      const r = Math.round(r1 + (r2 - r1) * t);
      const g = Math.round(g1 + (g2 - g1) * t);
      const b = Math.round(b1 + (b2 - b1) * t);
      return r << 16 | g << 8 | b;
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    saveData;
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    bottomBar = document.getElementById("bottom-bar");
    liveBanner = document.getElementById("live-banner");
    resultModal = document.getElementById("result-modal");
    levelModal = document.getElementById("level-modal");
    levelTitleEl = document.getElementById("level-title");
    engineerTipEl = document.getElementById("engineer-tip");
    budgetTextEl = document.getElementById("budget-text");
    budgetFillEl = document.getElementById("budget-fill");
    weightTextEl = document.getElementById("weight-text");
    weightFillEl = document.getElementById("weight-fill");
    btnStart = document.getElementById("btn-start-game");
    btnTest = document.getElementById("btn-test");
    btnUndo = document.getElementById("btn-undo");
    btnClear = document.getElementById("btn-clear");
    btnHint = document.getElementById("btn-hint");
    btnMute = document.getElementById("btn-mute");
    btnLevels = document.getElementById("level-select-btn");
    btnCloseLevels = document.getElementById("btn-close-levels");
    btnRetry = document.getElementById("btn-retry-level");
    btnNext = document.getElementById("btn-next-level");
    levelListEl = document.getElementById("level-list");
    toolButtons = Array.from(document.querySelectorAll(".tool-btn"));
    constructor(scene, audio, saveData) {
      this.scene = scene;
      this.audio = audio;
      this.saveData = saveData;
      this.bindDomEvents();
      this.bindSceneEvents();
      this.updateMuteLabel();
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        this.scene.startFromTitle();
      });
      for (const btn of this.toolButtons) {
        btn.addEventListener("click", () => {
          const tool = btn.dataset.tool;
          if (tool) this.scene.setTool(tool);
        });
      }
      this.btnUndo.addEventListener("click", () => this.scene.undo());
      this.btnClear.addEventListener("click", () => this.scene.clearBridge());
      this.btnTest.addEventListener("click", () => {
        if (this.scene.screen === "playing") {
          this.scene.startLoadTest();
        } else {
          this.scene.stopLoadTest();
        }
      });
      this.btnHint.addEventListener("click", () => {
        const on = this.scene.toggleHint();
        this.btnHint.style.borderColor = on ? "#fbbf24" : "";
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteLabel();
      });
      this.btnLevels.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.renderLevelList();
        this.levelModal.classList.remove("hidden");
      });
      this.btnCloseLevels.addEventListener("click", () => {
        this.audio.play("ui_click");
        this.levelModal.classList.add("hidden");
      });
      this.btnRetry.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        this.scene.stopLoadTest();
      });
      this.btnNext.addEventListener("click", () => {
        this.resultModal.classList.add("hidden");
        const nextIdx = Math.min(LEVELS.length - 1, this.scene.currentLevelIndex + 1);
        this.scene.loadLevel(nextIdx, true);
      });
    }
    bindSceneEvents() {
      const bus = this.scene.eventsBus;
      bus.on("screen-changed", (screen) => {
        this.syncScreenVisibility(screen);
      });
      bus.on("level-loaded", (_idx, level) => {
        this.levelTitleEl.textContent = level.name;
        this.engineerTipEl.textContent = level.engineerTip;
        this.btnHint.style.borderColor = this.scene.showHint ? "#fbbf24" : "";
        this.resultModal.classList.add("hidden");
      });
      bus.on("tool-changed", (tool) => {
        for (const btn of this.toolButtons) {
          btn.classList.toggle("active", btn.dataset.tool === tool);
        }
      });
      bus.on("tip-update", (msg) => {
        this.engineerTipEl.textContent = msg;
      });
      bus.on(
        "telemetry",
        (t) => {
          this.budgetTextEl.textContent = `$${t.budgetUsed} / $${t.budgetMax}`;
          const budgetPct = Math.min(100, t.budgetUsed / Math.max(1, t.budgetMax) * 100);
          this.budgetFillEl.style.width = `${budgetPct}%`;
          const overBudget = t.budgetUsed > t.budgetMax;
          this.budgetTextEl.classList.toggle("over", overBudget);
          this.budgetFillEl.style.background = overBudget ? "#ef4444" : "#f59e0b";
          this.weightTextEl.textContent = `${t.weightUsed} / ${t.weightLimit} kg`;
          const weightPct = Math.min(100, t.weightUsed / Math.max(1, t.weightLimit) * 100);
          this.weightFillEl.style.width = `${weightPct}%`;
          const underWeight = t.weightUsed <= t.weightLimit;
          this.weightTextEl.classList.toggle("bonus", underWeight);
          this.weightTextEl.classList.toggle("over", !underWeight);
          this.weightFillEl.style.background = underWeight ? "#34d399" : "#f59e0b";
          this.btnUndo.disabled = !t.canUndo || t.screen !== "playing";
          this.btnClear.disabled = t.beamCount === 0 || t.screen !== "playing";
          if (t.screen === "testing") {
            this.liveBanner.textContent = t.snappedCount > 0 ? `STRUCTURAL FAILURE \u2014 ${t.snappedCount} MEMBER(S) SNAPPED!` : `LOAD TEST ACTIVE \u2014 Peak Stress: ${t.peakStress}%`;
            this.liveBanner.style.borderColor = t.snappedCount > 0 ? "#ef4444" : t.peakStress > 75 ? "#f59e0b" : "#38bdf8";
          }
        }
      );
      bus.on(
        "test-result",
        (res) => {
          const titleEl = document.getElementById("result-title");
          const starsEl = document.getElementById("result-stars");
          const subEl = document.getElementById("result-subtitle");
          const costEl = document.getElementById("stat-cost");
          const weightEl = document.getElementById("stat-weight");
          const stressEl = document.getElementById("stat-stress");
          const bonusEl = document.getElementById("stat-bonus");
          titleEl.textContent = res.won ? "BRIDGE CERTIFIED!" : "BRIDGE FAILED!";
          titleEl.className = `modal-title ${res.won ? "win" : "fail"}`;
          starsEl.textContent = res.won ? "\u2605".repeat(res.stars) + "\u2606".repeat(3 - res.stars) : "\u2606\u2606\u2606";
          subEl.textContent = res.reason;
          costEl.textContent = `$${res.cost} / $${res.budget}`;
          weightEl.textContent = `${res.weight} / ${res.weightLimit} kg`;
          stressEl.textContent = `${res.peakStress}%`;
          bonusEl.textContent = res.won ? `+$${res.bonus}` : "$0";
          this.btnNext.classList.toggle("hidden", !res.won || !res.hasNext);
          this.resultModal.classList.remove("hidden");
          if (res.won) {
            const prev = this.saveData.levels[res.levelIndex];
            this.saveData.levels[res.levelIndex] = {
              completed: true,
              stars: Math.max(prev?.stars ?? 0, res.stars),
              bestCost: prev ? Math.min(prev.bestCost, res.cost) : res.cost,
              bestWeight: prev ? Math.min(prev.bestWeight, res.weight) : res.weight
            };
            this.saveData.totalFundsEarned += res.bonus;
            persistSaveData(this.saveData);
          }
        }
      );
    }
    syncScreenVisibility(screen) {
      const isTitle = screen === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topBar.classList.toggle("hidden", isTitle);
      this.bottomBar.classList.toggle("hidden", isTitle);
      this.liveBanner.classList.toggle("hidden", screen !== "testing");
      const isTesting = screen === "testing" || screen === "gameover";
      this.btnTest.textContent = isTesting ? "STOP & EDIT" : "TEST BRIDGE";
      this.btnTest.classList.toggle("testing", isTesting);
      for (const btn of this.toolButtons) {
        btn.disabled = isTesting;
      }
    }
    renderLevelList() {
      this.levelListEl.innerHTML = "";
      for (let i = 0; i < LEVELS.length; i++) {
        const lvl = LEVELS[i];
        const prog = this.saveData.levels[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-item-btn${i === this.scene.currentLevelIndex ? " current" : ""}`;
        const stars = prog?.completed ? "\u2605".repeat(prog.stars) + "\u2606".repeat(3 - prog.stars) : "\u2606\u2606\u2606";
        btn.innerHTML = `
        <div>
          <div style="font-size:15px;">${lvl.name}</div>
          <div class="level-item-meta">Budget $${lvl.budget} \xB7 Weight Bonus ${lvl.weightLimitKg}kg</div>
        </div>
        <div style="color:#fbbf24;font-size:16px;letter-spacing:2px;">${stars}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.play("ui_click");
          this.levelModal.classList.add("hidden");
          this.scene.loadLevel(i, true);
        });
        this.levelListEl.appendChild(btn);
      }
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const saveData = { ...DEFAULT_SAVE, levels: {} };
    const audio = new AudioManager(saveData.muted);
    const bridgeScene = new BridgeScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0e2439",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [bridgeScene]
    });
    bridgeScene.audio = audio;
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    void loadSaveData().then((loaded) => {
      Object.assign(saveData, loaded);
      audio.setMuted(saveData.muted);
    });
    bridgeScene.eventsBus.once("scene-ready", () => {
      new HudController(bridgeScene, audio, saveData);
    });
    window.game = {
      get state() {
        const tr = bridgeScene.solver.truck;
        return {
          screen: bridgeScene.screen,
          score: saveData.totalFundsEarned,
          lives: Math.max(0, 1 - bridgeScene.solver.snappedCount),
          levelIndex: bridgeScene.currentLevelIndex,
          levelName: bridgeScene.currentLevel.name,
          budgetUsed: bridgeScene.solver.getBudgetUsed(),
          budgetMax: bridgeScene.currentLevel.budget,
          weightUsed: bridgeScene.solver.getWeightUsedKg(),
          weightLimit: bridgeScene.currentLevel.weightLimitKg,
          beamCount: bridgeScene.solver.beams.length,
          nodeCount: bridgeScene.solver.nodes.length,
          peakStress: Math.round(bridgeScene.solver.peakStress * 100),
          snappedCount: bridgeScene.solver.snappedCount,
          waterLevelY: Math.round(bridgeScene.solver.waterY),
          player: {
            x: Math.round(tr.x),
            y: Math.round(tr.y),
            reachedGoal: tr.reachedGoal,
            inWater: tr.inWater
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          bridgeScene.stepSimulation(dt);
        }
      },
      pause() {
        bridgeScene.isPaused = true;
      },
      resume() {
        bridgeScene.isPaused = false;
      },
      startLevel(index) {
        bridgeScene.loadLevel(index, true);
      },
      loadHintBridge() {
        bridgeScene.loadHintBridge();
      },
      startTest() {
        bridgeScene.startLoadTest();
      },
      stopTest() {
        bridgeScene.stopLoadTest();
      }
    };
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW1WR2dPTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvQnJpZGdlU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9waHlzaWNzL1RydXNzU29sdmVyLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQnJpZGdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9CcmlkZ2VTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuLyoqXG4gKiBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBwYXRjaCB0byBwcmV2ZW50IDEtMnB4IG1pcG1hcCBib3JkZXIgc2VhbXNcbiAqIHdoZW4gdHJpbGluZWFyIG1pcG1hcHBpbmcgaXMgYWN0aXZlLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIEBmb250LWZhY2UgdHlwb2dyYXBoeSB3aXRob3V0IGhhbmdpbmdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3Qgc2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgbGV2ZWxzOiB7fSB9O1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoc2F2ZURhdGEubXV0ZWQpO1xuICBjb25zdCBicmlkZ2VTY2VuZSA9IG5ldyBCcmlkZ2VTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUyNDM5JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgICBzY2VuZTogW2JyaWRnZVNjZW5lXSxcbiAgfSk7XG5cbiAgYnJpZGdlU2NlbmUuYXVkaW8gPSBhdWRpbztcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzc2lvbiBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBPYmplY3QuYXNzaWduKHNhdmVEYXRhLCBsb2FkZWQpO1xuICAgIGF1ZGlvLnNldE11dGVkKHNhdmVEYXRhLm11dGVkKTtcbiAgfSk7XG5cbiAgLy8gV2lyZSBIVUQgb25jZSBzY2VuZSBpcyBpbml0aWFsaXplZFxuICBicmlkZ2VTY2VuZS5ldmVudHNCdXMub25jZSgnc2NlbmUtcmVhZHknLCAoKSA9PiB7XG4gICAgbmV3IEh1ZENvbnRyb2xsZXIoYnJpZGdlU2NlbmUsIGF1ZGlvLCBzYXZlRGF0YSk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiB2ZXJpZmljYXRpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3QgdHIgPSBicmlkZ2VTY2VuZS5zb2x2ZXIudHJ1Y2s7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IGJyaWRnZVNjZW5lLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNhdmVEYXRhLnRvdGFsRnVuZHNFYXJuZWQsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCAxIC0gYnJpZGdlU2NlbmUuc29sdmVyLnNuYXBwZWRDb3VudCksXG4gICAgICAgIGxldmVsSW5kZXg6IGJyaWRnZVNjZW5lLmN1cnJlbnRMZXZlbEluZGV4LFxuICAgICAgICBsZXZlbE5hbWU6IGJyaWRnZVNjZW5lLmN1cnJlbnRMZXZlbC5uYW1lLFxuICAgICAgICBidWRnZXRVc2VkOiBicmlkZ2VTY2VuZS5zb2x2ZXIuZ2V0QnVkZ2V0VXNlZCgpLFxuICAgICAgICBidWRnZXRNYXg6IGJyaWRnZVNjZW5lLmN1cnJlbnRMZXZlbC5idWRnZXQsXG4gICAgICAgIHdlaWdodFVzZWQ6IGJyaWRnZVNjZW5lLnNvbHZlci5nZXRXZWlnaHRVc2VkS2coKSxcbiAgICAgICAgd2VpZ2h0TGltaXQ6IGJyaWRnZVNjZW5lLmN1cnJlbnRMZXZlbC53ZWlnaHRMaW1pdEtnLFxuICAgICAgICBiZWFtQ291bnQ6IGJyaWRnZVNjZW5lLnNvbHZlci5iZWFtcy5sZW5ndGgsXG4gICAgICAgIG5vZGVDb3VudDogYnJpZGdlU2NlbmUuc29sdmVyLm5vZGVzLmxlbmd0aCxcbiAgICAgICAgcGVha1N0cmVzczogTWF0aC5yb3VuZChicmlkZ2VTY2VuZS5zb2x2ZXIucGVha1N0cmVzcyAqIDEwMCksXG4gICAgICAgIHNuYXBwZWRDb3VudDogYnJpZGdlU2NlbmUuc29sdmVyLnNuYXBwZWRDb3VudCxcbiAgICAgICAgd2F0ZXJMZXZlbFk6IE1hdGgucm91bmQoYnJpZGdlU2NlbmUuc29sdmVyLndhdGVyWSksXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQodHIueCksXG4gICAgICAgICAgeTogTWF0aC5yb3VuZCh0ci55KSxcbiAgICAgICAgICByZWFjaGVkR29hbDogdHIucmVhY2hlZEdvYWwsXG4gICAgICAgICAgaW5XYXRlcjogdHIuaW5XYXRlcixcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IDEgLyA2MDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBicmlkZ2VTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGJyaWRnZVNjZW5lLmxvYWRMZXZlbChpbmRleCwgdHJ1ZSk7XG4gICAgfSxcbiAgICBsb2FkSGludEJyaWRnZSgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLmxvYWRIaW50QnJpZGdlKCk7XG4gICAgfSxcbiAgICBzdGFydFRlc3QoKSB7XG4gICAgICBicmlkZ2VTY2VuZS5zdGFydExvYWRUZXN0KCk7XG4gICAgfSxcbiAgICBzdG9wVGVzdCgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLnN0b3BMb2FkVGVzdCgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5pbXBvcnQgdHlwZSB7IE1hdGVyaWFsVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcml2ZXI6IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbmdpbmU6IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFJlY29yZDxzdHJpbmcsIEhvd2w+ID0ge307XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgIH0pO1xuICAgIHRoaXMucml2ZXIgPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL3JpdmVyX2FtYmllbmNlLndhdiddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4xNCxcbiAgICB9KTtcbiAgICB0aGlzLmVuZ2luZSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vdHJ1Y2tfZW5naW5lLndhdiddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yNCxcbiAgICB9KTtcblxuICAgIGNvbnN0IG9uZVNob3RzOiBBcnJheTxbc3RyaW5nLCBzdHJpbmcsIG51bWJlcl0+ID0gW1xuICAgICAgWydwbGFjZV93b29kJywgJ2Fzc2V0cy9hdWRpby9wbGFjZV93b29kLndhdicsIDAuNTVdLFxuICAgICAgWydwbGFjZV9zdGVlbCcsICdhc3NldHMvYXVkaW8vcGxhY2Vfc3RlZWwud2F2JywgMC41Ml0sXG4gICAgICBbJ3BsYWNlX3JvYWQnLCAnYXNzZXRzL2F1ZGlvL3BsYWNlX3JvYWQud2F2JywgMC41NV0sXG4gICAgICBbJ2RlbGV0ZScsICdhc3NldHMvYXVkaW8vZGVsZXRlLndhdicsIDAuNDVdLFxuICAgICAgWydzbmFwX3N0ZWVsJywgJ2Fzc2V0cy9hdWRpby9zbmFwX3N0ZWVsLndhdicsIDAuODVdLFxuICAgICAgWydzbmFwX3dvb2QnLCAnYXNzZXRzL2F1ZGlvL3NuYXBfd29vZC53YXYnLCAwLjgyXSxcbiAgICAgIFsnc3BsYXNoJywgJ2Fzc2V0cy9hdWRpby9zcGxhc2gud2F2JywgMC43Ml0sXG4gICAgICBbJ3ZpY3RvcnknLCAnYXNzZXRzL2F1ZGlvL3ZpY3Rvcnkud2F2JywgMC43MF0sXG4gICAgICBbJ3VpX2NsaWNrJywgJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLCAwLjQwXSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBba2V5LCBzcmMsIHZvbHVtZV0gb2Ygb25lU2hvdHMpIHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7IHNyYzogW3NyY10sIHZvbHVtZSB9KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIHRoaXMucml2ZXIucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIGlmICh0aGlzLnJpdmVyICYmICF0aGlzLnJpdmVyLnBsYXlpbmcoKSkgdGhpcy5yaXZlci5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGxhY2UobWF0ZXJpYWw6IE1hdGVyaWFsVHlwZSk6IHZvaWQge1xuICAgIHRoaXMucGxheShgcGxhY2VfJHttYXRlcmlhbH1gKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U25hcChtYXRlcmlhbDogTWF0ZXJpYWxUeXBlKTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gbWF0ZXJpYWwgPT09ICd3b29kJyA/ICdzbmFwX3dvb2QnIDogJ3NuYXBfc3RlZWwnO1xuICAgIHRoaXMucGxheShrZXkpO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGggPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmIChoKSBoLnBsYXkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFbmdpbmVSdW5uaW5nKHJ1bm5pbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuZW5naW5lKSByZXR1cm47XG4gICAgaWYgKHJ1bm5pbmcpIHtcbiAgICAgIGlmICghdGhpcy5lbmdpbmUucGxheWluZygpKSB0aGlzLmVuZ2luZS5wbGF5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmVuZ2luZS5wbGF5aW5nKCkpIHRoaXMuZW5naW5lLnN0b3AoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0Rmxvb2RJbnRlbnNpdHkoaW50ZW5zaXR5MDE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5yaXZlcikgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBpbnRlbnNpdHkwMSkpO1xuICAgIHRoaXMucml2ZXIudm9sdW1lKDAuMTIgKyBjbGFtcGVkICogMC4yNCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2dvcmdlX2JyaWRnZV9idWlsZGVyX3YxJztcbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHVubG9ja2VkTGV2ZWw6IDMsIC8vIEFsbG93IHBsYXllcnMgdG8gZXhwbG9yZSBhbGwgNCBnb3JnZXMgb3IgcHJvZ3Jlc3MgaW4gb3JkZXJcbiAgdG90YWxGdW5kc0Vhcm5lZDogMCxcbiAgbGV2ZWxzOiB7fSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gcmVhZExvY2FsU2FmZShrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFNhZmUoa2V5OiBzdHJpbmcsIHZhbDogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBcdTIwMTQgaW4tbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgdXBkYXRlZFxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGxldCByYXc6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0KSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldChTVE9SQUdFX0tFWSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDUwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHJlYWRMb2NhbFNhZmUoU1RPUkFHRV9LRVkpO1xuICAgIH1cbiAgICBpZiAoIXJhdykgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBsZXZlbHM6IHt9IH07XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICB1bmxvY2tlZExldmVsOiB0eXBlb2YgcGFyc2VkLnVubG9ja2VkTGV2ZWwgPT09ICdudW1iZXInID8gcGFyc2VkLnVubG9ja2VkTGV2ZWwgOiBERUZBVUxUX1NBVkUudW5sb2NrZWRMZXZlbCxcbiAgICAgIHRvdGFsRnVuZHNFYXJuZWQ6IHR5cGVvZiBwYXJzZWQudG90YWxGdW5kc0Vhcm5lZCA9PT0gJ251bWJlcicgPyBwYXJzZWQudG90YWxGdW5kc0Vhcm5lZCA6IDAsXG4gICAgICBsZXZlbHM6IHBhcnNlZC5sZXZlbHMgJiYgdHlwZW9mIHBhcnNlZC5sZXZlbHMgPT09ICdvYmplY3QnID8gcGFyc2VkLmxldmVscyA6IHt9LFxuICAgICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGxldmVsczoge30gfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICB2b2lkIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKS5jYXRjaCgoKSA9PiB7XG4gICAgICB3cml0ZUxvY2FsU2FmZShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVMb2NhbFNhZmUoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEdSSURfU0laRSwgTEVWRUxTLCBNQVRFUklBTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgVHJ1c3NTb2x2ZXIgfSBmcm9tICcuLi9waHlzaWNzL1RydXNzU29sdmVyJztcbmltcG9ydCB0eXBlIHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU2NyZWVuLFxuICBMZXZlbENvbmZpZyxcbiAgTWF0ZXJpYWxUeXBlLFxuICBTbmFwRXZlbnQsXG4gIFRvb2xUeXBlLFxuICBUcnVzc0JlYW0sXG4gIFRydXNzTm9kZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRGVicmlzUGllY2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgdkFuZ2xlOiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICB0aGlja25lc3M6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVW5kb1NuYXBzaG90IHtcbiAgbm9kZXM6IEFycmF5PHsgZ3g6IG51bWJlcjsgZ3k6IG51bWJlciB9PjtcbiAgYmVhbXM6IEFycmF5PHsgYXg6IG51bWJlcjsgYXk6IG51bWJlcjsgYng6IG51bWJlcjsgYnk6IG51bWJlcjsgbWF0ZXJpYWw6IE1hdGVyaWFsVHlwZSB9Pjtcbn1cblxuZXhwb3J0IGNsYXNzIEJyaWRnZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGV2ZW50c0J1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcbiAgcHVibGljIHNvbHZlciA9IG5ldyBUcnVzc1NvbHZlcigpO1xuICBwdWJsaWMgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG5cbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBjdXJyZW50TGV2ZWxJbmRleCA9IDA7XG4gIHB1YmxpYyBjdXJyZW50TGV2ZWw6IExldmVsQ29uZmlnID0gTEVWRUxTWzBdO1xuICBwdWJsaWMgYWN0aXZlVG9vbDogVG9vbFR5cGUgPSAncm9hZCc7XG4gIHB1YmxpYyBzaG93SGludCA9IHRydWU7XG4gIHB1YmxpYyBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIFdvcmxkIGxheW91dCBjb29yZGluYXRlc1xuICBwcml2YXRlIG9yaWdpblggPSAzMjA7XG4gIHByaXZhdGUgZGVja1kgPSAzNDA7XG4gIHByaXZhdGUgd29ybGRXID0gMTI4MDtcbiAgcHJpdmF0ZSB3b3JsZEggPSA3MjA7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdTa3khOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2xpZmZMZWZ0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaWZmTGVmdEV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjbGlmZlJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaWZmUmlnaHRFeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGllclNwcml0ZXM6IE1hcDxudW1iZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgZ3JpZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpbnRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBicmlkZ2VHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmV2aWV3R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXRlckJhY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB3YXRlckZyb250ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd2F0ZXJEZXB0aFJlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRydWNrU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZsYWdHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBEcmFmdGluZyBpbnRlcmFjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRHcmlkOiB7IGd4OiBudW1iZXI7IGd5OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyR3JpZDogeyBneDogbnVtYmVyOyBneTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmRvU3RhY2s6IFVuZG9TbmFwc2hvdFtdID0gW107XG5cbiAgLy8gVkZYXG4gIHByaXZhdGUgZGVicmlzOiBEZWJyaXNQaWVjZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSByZXN1bHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmYWlsVGltZXIgPSAwO1xuICBwcml2YXRlIGV4aGF1c3RUaW1lciA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCcmlkZ2VTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBhdWRpbz86IEF1ZGlvTWFuYWdlciB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydEdyaWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJHcmlkID0gbnVsbDtcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yZXN1bHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxUaW1lciA9IDA7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvcmdlX3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvZ29yZ2Vfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvd2F0ZXJfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsaWZmX2JhbmsnLCAnYXNzZXRzL3Nwcml0ZXMvY2xpZmZfYmFuay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0b25lX3BpZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3RvbmVfcGllci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RydWNrX2NhcmdvJywgJ2Fzc2V0cy9zcHJpdGVzL3RydWNrX2NhcmdvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJ1Y2tfaGVhdnknLCAnYXNzZXRzL3Nwcml0ZXMvdHJ1Y2tfaGVhdnkucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIDEuIEJhY2tncm91bmQgc2t5XG4gICAgdGhpcy5iZ1NreSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnb3JnZV9za3knKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQmx1ZXByaW50IGdyaWQgJiBoaW50IGxheWVyXG4gICAgdGhpcy5ncmlkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuaGludEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIDMuIENsaWZmIGFidXRtZW50cyAmIHNlYW1sZXNzIHJhc3RlciBjbGlmZiBjb250aW51YXRpb25zXG4gICAgdGhpcy5jbGlmZkxlZnRFeHQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2xpZmZfYmFuaycpLnNldE9yaWdpbigzNDIgLyA1MTIsIDQ2IC8gNTEyKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmNsaWZmUmlnaHRFeHQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjbGlmZl9iYW5rJylcbiAgICAgIC5zZXRGbGlwWCh0cnVlKVxuICAgICAgLnNldE9yaWdpbigxIC0gMzQyIC8gNTEyLCA0NiAvIDUxMilcbiAgICAgIC5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmNsaWZmTGVmdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjbGlmZl9iYW5rJykuc2V0T3JpZ2luKDM0MiAvIDUxMiwgNDYgLyA1MTIpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuY2xpZmZSaWdodCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2NsaWZmX2JhbmsnKVxuICAgICAgLnNldEZsaXBYKHRydWUpXG4gICAgICAuc2V0T3JpZ2luKDEgLSAzNDIgLyA1MTIsIDQ2IC8gNTEyKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5mbGFnR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNC4gQnJpZGdlIHRydXNzICYgcHJldmlldyBncmFwaGljc1xuICAgIHRoaXMuYnJpZGdlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnByZXZpZXdHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gNS4gRnJlaWdodCB0cnVjayBzcHJpdGVcbiAgICB0aGlzLnRydWNrU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RydWNrX2NhcmdvJykuc2V0T3JpZ2luKDAuNSwgMjQ5IC8gMjU2KS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA2LiBSdXNoaW5nIHJpdmVyIGZsb29kd2F0ZXJzIChpbGx1c3RyYXRlZCB3YXZlIGNyZXN0cyBhbGlnbmVkIHJpZ2h0IGF0IHdhdGVyWSlcbiAgICB0aGlzLndhdGVyRGVwdGhSZWN0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMzYwMCwgNjAwLCAweDBiNmI4YSwgMC45MClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLndhdGVyQmFjayA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCAzNjAwLCAzNDAsICd3YXRlcl90aWxlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjcyKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjQyLCAwLjM0KVxuICAgICAgLnNldEFscGhhKDAuNzUpXG4gICAgICAuc2V0VGludCgweDkzYzVmZClcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy53YXRlckZyb250ID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIDM2MDAsIDM0MCwgJ3dhdGVyX3RpbGUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuNTIsIDAuMzYpXG4gICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAvLyA3LiBTcGFya3MgJiBmYWxsaW5nIGRlYnJpcyBGWCBsYXllclxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gTG9hZCBMZXZlbCAwIGZvciBsaXZlIGFuaW1hdGVkIGJhY2tncm91bmQgYmVoaW5kIFRpdGxlIFNjcmVlblxuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZXYua2V5ID09PSAnMScpIHRoaXMuc2V0VG9vbCgncm9hZCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2V0VG9vbCgnd29vZCcpO1xuICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMycpIHRoaXMuc2V0VG9vbCgnc3RlZWwnKTtcbiAgICAgIGVsc2UgaWYgKGV2LmtleSA9PT0gJzQnIHx8IGV2LmtleSA9PT0gJ3gnIHx8IGV2LmtleSA9PT0gJ1gnKSB0aGlzLnNldFRvb2woJ2RlbGV0ZScpO1xuICAgICAgZWxzZSBpZiAoKGV2LmtleSA9PT0gJ3onIHx8IGV2LmtleSA9PT0gJ1onKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnVuZG8oKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3RhcnRMb2FkVGVzdCgpO1xuICAgICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB0aGlzLnN0b3BMb2FkVGVzdCgpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdyJyB8fCBldi5rZXkgPT09ICdSJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5zdG9wTG9hZFRlc3QoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGxheW91dFxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIH0pO1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NyZWVuLWNoYW5nZWQnLCB0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHN3aXRjaFRvUGxheWluZyA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlSWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCA9IHNhZmVJZHg7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBMRVZFTFNbc2FmZUlkeF07XG4gICAgdGhpcy5zaG93SGludCA9IHNhZmVJZHggPT09IDA7IC8vIFNob3cgc3RhcnRlciBibHVlcHJpbnQgaGludCBvbiBMZXZlbCAxIGJ5IGRlZmF1bHRcbiAgICB0aGlzLnVuZG9TdGFjayA9IFtdO1xuICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnJlc3VsdFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuZmFpbFRpbWVyID0gMDtcblxuICAgIC8vIFdvcmxkIGRpbWVuc2lvbnMgY2VudGVyZWQgYXJvdW5kIHRoZSBnb3JnZSBzcGFuXG4gICAgY29uc3Qgc3BhblB4ID0gdGhpcy5jdXJyZW50TGV2ZWwuc3BhblVuaXRzICogR1JJRF9TSVpFO1xuICAgIHRoaXMud29ybGRXID0gTWF0aC5tYXgoMTE4MCwgc3BhblB4ICsgNTYwKTtcbiAgICB0aGlzLndvcmxkSCA9IDY4MDtcbiAgICB0aGlzLm9yaWdpblggPSAodGhpcy53b3JsZFcgLSBzcGFuUHgpICogMC41O1xuICAgIHRoaXMuZGVja1kgPSAzMzA7XG5cbiAgICB0aGlzLnNvbHZlci5pbml0TGV2ZWwodGhpcy5jdXJyZW50TGV2ZWwsIHRoaXMub3JpZ2luWCwgdGhpcy5kZWNrWSk7XG5cbiAgICAvLyBQb3NpdGlvbiBiYWNrZ3JvdW5kICYgY2xpZmZzXG4gICAgdGhpcy5iZ1NreS5zZXRQb3NpdGlvbih0aGlzLndvcmxkVyAqIDAuNSwgdGhpcy53b3JsZEggKiAwLjQ4KTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodGhpcy53b3JsZFcgLyAyMDQ4LCB0aGlzLndvcmxkSCAvIDEwMjQpICogMS4xODtcbiAgICB0aGlzLmJnU2t5LnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgY2xpZmZTY2FsZSA9IDAuODg7XG4gICAgdGhpcy5jbGlmZkxlZnQuc2V0UG9zaXRpb24odGhpcy5vcmlnaW5YLCB0aGlzLmRlY2tZKS5zZXRTY2FsZShjbGlmZlNjYWxlKTtcbiAgICB0aGlzLmNsaWZmTGVmdEV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMub3JpZ2luWCAtIDIwOCwgdGhpcy5kZWNrWSlcbiAgICAgIC5zZXRTY2FsZShjbGlmZlNjYWxlICogMS40LCBjbGlmZlNjYWxlKTtcbiAgICB0aGlzLmNsaWZmUmlnaHRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLm9yaWdpblggKyBzcGFuUHgsIHRoaXMuZGVja1kpXG4gICAgICAuc2V0U2NhbGUoY2xpZmZTY2FsZSk7XG4gICAgdGhpcy5jbGlmZlJpZ2h0RXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5vcmlnaW5YICsgc3BhblB4ICsgMjA4LCB0aGlzLmRlY2tZKVxuICAgICAgLnNldFNjYWxlKGNsaWZmU2NhbGUgKiAxLjQsIGNsaWZmU2NhbGUpO1xuXG4gICAgLy8gUmVidWlsZCBwaWVyIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IHNwciBvZiB0aGlzLnBpZXJTcHJpdGVzLnZhbHVlcygpKSBzcHIuZGVzdHJveSgpO1xuICAgIHRoaXMucGllclNwcml0ZXMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG5vZGUgb2YgdGhpcy5zb2x2ZXIubm9kZXMpIHtcbiAgICAgIGlmIChub2RlLmlzUGllcikge1xuICAgICAgICBjb25zdCBwaWVyID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uobm9kZS5pbml0WCwgbm9kZS5pbml0WSwgJ3N0b25lX3BpZXInKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAxMjYgLyA1MTIpXG4gICAgICAgICAgLnNldFNjYWxlKDAuNTYpXG4gICAgICAgICAgLnNldERlcHRoKDYpO1xuICAgICAgICB0aGlzLnBpZXJTcHJpdGVzLnNldChub2RlLmlkLCBwaWVyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUcnVjayB0ZXh0dXJlICYgc2NhbGVcbiAgICBjb25zdCBpc0hlYXZ5ID0gdGhpcy5jdXJyZW50TGV2ZWwudHJ1Y2tUeXBlID09PSAnaGVhdnknO1xuICAgIHRoaXMudHJ1Y2tTcHJpdGUuc2V0VGV4dHVyZShpc0hlYXZ5ID8gJ3RydWNrX2hlYXZ5JyA6ICd0cnVja19jYXJnbycpO1xuICAgIHRoaXMudHJ1Y2tTcHJpdGUuc2V0T3JpZ2luKDAuNSwgaXNIZWF2eSA/IDI1MSAvIDI1NiA6IDI0OSAvIDI1Nik7XG4gICAgdGhpcy50cnVja1Nwcml0ZS5zZXRTY2FsZShpc0hlYXZ5ID8gMC4zNiA6IDAuMzQpO1xuXG4gICAgLy8gRHJhdyBzdGF0aWMgYXBwcm9hY2ggcm9hZHMgJiBmaW5pc2ggZmxhZ1xuICAgIHRoaXMuZHJhd0FwcHJvYWNoUm9hZHNBbmRGbGFnKCk7XG4gICAgdGhpcy5kcmF3Qmx1ZXByaW50R3JpZCgpO1xuXG4gICAgaWYgKHN3aXRjaFRvUGxheWluZykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmF1ZGlvPy5zZXRFbmdpbmVSdW5uaW5nKGZhbHNlKTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NjcmVlbi1jaGFuZ2VkJywgdGhpcy5zY3JlZW4pO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnbGV2ZWwtbG9hZGVkJywgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCwgdGhpcy5jdXJyZW50TGV2ZWwpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHNldFRvb2wodG9vbDogVG9vbFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0b29sO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9vbC1jaGFuZ2VkJywgdG9vbCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlSGludCgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNob3dIaW50ID0gIXRoaXMuc2hvd0hpbnQ7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgndWlfY2xpY2snKTtcbiAgICByZXR1cm4gdGhpcy5zaG93SGludDtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkSGludEJyaWRnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0ZXN0aW5nJykgdGhpcy5zdG9wTG9hZFRlc3QoKTtcbiAgICB0aGlzLnB1c2hVbmRvKCk7XG4gICAgdGhpcy5zb2x2ZXIuY2xlYXJOb25BbmNob3JTdHJ1Y3R1cmUoKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5jdXJyZW50TGV2ZWwuaGludEVkZ2VzKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5zb2x2ZXIuYWRkTm9kZUdyaWQoZS5heCwgZS5heSwgZmFsc2UsIGZhbHNlKTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNvbHZlci5hZGROb2RlR3JpZChlLmJ4LCBlLmJ5LCBmYWxzZSwgZmFsc2UpO1xuICAgICAgdGhpcy5zb2x2ZXIuYWRkQmVhbShhLmlkLCBiLmlkLCBlLm1hdGVyaWFsKTtcbiAgICB9XG4gICAgdGhpcy5zb2x2ZXIucmVzZXRTaW11bGF0aW9uU3RhdGUoKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckJyaWRnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNvbHZlci5iZWFtcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLnB1c2hVbmRvKCk7XG4gICAgdGhpcy5zb2x2ZXIuY2xlYXJOb25BbmNob3JTdHJ1Y3R1cmUoKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkZWxldGUnKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmRvKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMudW5kb1N0YWNrLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnVuZG9TdGFjay5wb3AoKSE7XG4gICAgdGhpcy5zb2x2ZXIuY2xlYXJOb25BbmNob3JTdHJ1Y3R1cmUoKTtcbiAgICBmb3IgKGNvbnN0IG4gb2Ygc25hcC5ub2Rlcykge1xuICAgICAgdGhpcy5zb2x2ZXIuYWRkTm9kZUdyaWQobi5neCwgbi5neSwgZmFsc2UsIGZhbHNlKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBiIG9mIHNuYXAuYmVhbXMpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNvbHZlci5hZGROb2RlR3JpZChiLmF4LCBiLmF5LCBmYWxzZSwgZmFsc2UpO1xuICAgICAgY29uc3QgYm4gPSB0aGlzLnNvbHZlci5hZGROb2RlR3JpZChiLmJ4LCBiLmJ5LCBmYWxzZSwgZmFsc2UpO1xuICAgICAgdGhpcy5zb2x2ZXIuYWRkQmVhbShhLmlkLCBibi5pZCwgYi5tYXRlcmlhbCk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2RlbGV0ZScpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXNoVW5kbygpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwOiBVbmRvU25hcHNob3QgPSB7XG4gICAgICBub2RlczogdGhpcy5zb2x2ZXIubm9kZXNcbiAgICAgICAgLmZpbHRlcigobikgPT4gIW4uaXNBbmNob3IpXG4gICAgICAgIC5tYXAoKG4pID0+ICh7IGd4OiBuLmd4LCBneTogbi5neSB9KSksXG4gICAgICBiZWFtczogdGhpcy5zb2x2ZXIuYmVhbXNcbiAgICAgICAgLm1hcCgoYikgPT4ge1xuICAgICAgICAgIGNvbnN0IGEgPSB0aGlzLnNvbHZlci5nZXROb2RlKGIubm9kZUEpO1xuICAgICAgICAgIGNvbnN0IGJuID0gdGhpcy5zb2x2ZXIuZ2V0Tm9kZShiLm5vZGVCKTtcbiAgICAgICAgICBpZiAoIWEgfHwgIWJuKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICByZXR1cm4geyBheDogYS5neCwgYXk6IGEuZ3ksIGJ4OiBibi5neCwgYnk6IGJuLmd5LCBtYXRlcmlhbDogYi5tYXRlcmlhbCB9O1xuICAgICAgICB9KVxuICAgICAgICAuZmlsdGVyKCh4KTogeCBpcyBOb25OdWxsYWJsZTx0eXBlb2YgeD4gPT4geCAhPT0gbnVsbCksXG4gICAgfTtcbiAgICB0aGlzLnVuZG9TdGFjay5wdXNoKHNuYXApO1xuICAgIGlmICh0aGlzLnVuZG9TdGFjay5sZW5ndGggPiAzNSkgdGhpcy51bmRvU3RhY2suc2hpZnQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydExvYWRUZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG5cbiAgICAvLyBWYWxpZGF0ZSBidWRnZXRcbiAgICBpZiAodGhpcy5zb2x2ZXIuZ2V0QnVkZ2V0VXNlZCgpID4gdGhpcy5jdXJyZW50TGV2ZWwuYnVkZ2V0KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0aXAtdXBkYXRlJywgJ092ZXIgYnVkZ2V0ISBSZW1vdmUgb3Igc3dhcCBzdGVlbCBmb3Igd29vZC4nKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2RlbGV0ZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc29sdmVyLnJlc2V0U2ltdWxhdGlvblN0YXRlKCk7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucmVzdWx0VHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5mYWlsVGltZXIgPSAwO1xuICAgIHRoaXMuc2NyZWVuID0gJ3Rlc3RpbmcnO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5hdWRpbz8uc2V0RW5naW5lUnVubmluZyh0cnVlKTtcbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzY3JlZW4tY2hhbmdlZCcsIHRoaXMuc2NyZWVuKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdG9wTG9hZFRlc3QoKTogdm9pZCB7XG4gICAgdGhpcy5zb2x2ZXIucmVzZXRTaW11bGF0aW9uU3RhdGUoKTtcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5yZXN1bHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxUaW1lciA9IDA7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5hdWRpbz8uc2V0RW5naW5lUnVubmluZyhmYWxzZSk7XG4gICAgdGhpcy5hdWRpbz8uc2V0Rmxvb2RJbnRlbnNpdHkoMC4xKTtcbiAgICBmb3IgKGNvbnN0IHNwciBvZiB0aGlzLnBpZXJTcHJpdGVzLnZhbHVlcygpKSB7XG4gICAgICBzcHIuY2xlYXJUaW50KCk7XG4gICAgICBzcHIuc2V0QWxwaGEoMSk7XG4gICAgfVxuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3NjcmVlbi1jaGFuZ2VkJywgdGhpcy5zY3JlZW4pO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IHNwYW5QeCA9IHRoaXMuY3VycmVudExldmVsLnNwYW5Vbml0cyAqIEdSSURfU0laRTtcbiAgICBjb25zdCBkZXNpcmVkVyA9IHNwYW5QeCArIDM2MDtcbiAgICBjb25zdCBkZXNpcmVkSCA9IDU0MDtcblxuICAgIC8vIFJlc2VydmUgdG9wICYgYm90dG9tIEhVRCBoZWFkcm9vbSBjbGVhbmx5XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDI0MCwgdmggLSAodmggPCA0NjAgPyAxMDAgOiAxNDApKTtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odncgLyBkZXNpcmVkVywgdXNhYmxlSCAvIGRlc2lyZWRIKTtcbiAgICBjYW0uc2V0Wm9vbShNYXRoLm1heCgwLjQ1LCBNYXRoLm1pbigxLjM1LCB6b29tKSkpO1xuICAgIGNhbS5jZW50ZXJPbih0aGlzLm9yaWdpblggKyBzcGFuUHggKiAwLjUsIHRoaXMuZGVja1kgKyAxOCk7XG4gIH1cblxuICBwcml2YXRlIGlzR3JpZFZhbGlkKGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgZ3ggPj0gMCAmJlxuICAgICAgZ3ggPD0gdGhpcy5jdXJyZW50TGV2ZWwuZ3JpZENvbHMgJiZcbiAgICAgIGd5ID49IHRoaXMuY3VycmVudExldmVsLm1pbkd5ICYmXG4gICAgICBneSA8PSB0aGlzLmN1cnJlbnRMZXZlbC5tYXhHeVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5ob3ZlckdyaWQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgY29uc3QgZyA9IHRoaXMuc29sdmVyLndvcmxkVG9HcmlkKHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICB0aGlzLmhvdmVyR3JpZCA9IHRoaXMuaXNHcmlkVmFsaWQoZy5neCwgZy5neSkgPyBnIDogbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICAvLyBSaWdodC1jbGljayBvciBEZWxldGUgbW9kZSByZW1vdmVzIGJlYW1zL25vZGVzXG4gICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkgfHwgdGhpcy5hY3RpdmVUb29sID09PSAnZGVsZXRlJykge1xuICAgICAgdGhpcy50cnlEZWxldGVBdCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZyA9IHRoaXMuc29sdmVyLndvcmxkVG9HcmlkKHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICBpZiAoIXRoaXMuaXNHcmlkVmFsaWQoZy5neCwgZy5neSkpIHJldHVybjtcblxuICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgdGhpcy5kcmFnU3RhcnRHcmlkID0gZztcbiAgICB0aGlzLmhvdmVyR3JpZCA9IGc7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXRoaXMuZHJhZ1N0YXJ0R3JpZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0R3JpZCA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGNvbnN0IGVuZEcgPSB0aGlzLnNvbHZlci53b3JsZFRvR3JpZCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG5cbiAgICBpZiAoXG4gICAgICB0aGlzLmFjdGl2ZVRvb2wgIT09ICdkZWxldGUnICYmXG4gICAgICB0aGlzLmlzR3JpZFZhbGlkKGVuZEcuZ3gsIGVuZEcuZ3kpICYmXG4gICAgICAoZW5kRy5neCAhPT0gdGhpcy5kcmFnU3RhcnRHcmlkLmd4IHx8IGVuZEcuZ3kgIT09IHRoaXMuZHJhZ1N0YXJ0R3JpZC5neSlcbiAgICApIHtcbiAgICAgIHRoaXMudHJ5UGxhY2VCZWFtKHRoaXMuZHJhZ1N0YXJ0R3JpZCwgZW5kRywgdGhpcy5hY3RpdmVUb29sKTtcbiAgICB9XG5cbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTdGFydEdyaWQgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlQbGFjZUJlYW0oXG4gICAgc3RhcnRHOiB7IGd4OiBudW1iZXI7IGd5OiBudW1iZXIgfSxcbiAgICBlbmRHOiB7IGd4OiBudW1iZXI7IGd5OiBudW1iZXIgfSxcbiAgICBtYXRlcmlhbDogTWF0ZXJpYWxUeXBlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3RVbml0cyA9IE1hdGguaHlwb3QoZW5kRy5neCAtIHN0YXJ0Ry5neCwgZW5kRy5neSAtIHN0YXJ0Ry5neSk7XG4gICAgY29uc3Qgc3BlYyA9IE1BVEVSSUFMU1ttYXRlcmlhbF07XG4gICAgaWYgKGRpc3RVbml0cyA+IHNwZWMubWF4TGVuZ3RoVW5pdHMgKyAwLjA4KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KFxuICAgICAgICAndGlwLXVwZGF0ZScsXG4gICAgICAgIGBUb28gbG9uZyBmb3IgJHtzcGVjLmxhYmVsfSEgTWF4IHNwYW4gaXMgJHtzcGVjLm1heExlbmd0aFVuaXRzLnRvRml4ZWQoMSl9IGdyaWQgdW5pdHMuYFxuICAgICAgKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2RlbGV0ZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGVzdENvc3QgPSBNYXRoLnJvdW5kKGRpc3RVbml0cyAqIHNwZWMuY29zdFBlclVuaXQpO1xuICAgIGlmICh0aGlzLnNvbHZlci5nZXRCdWRnZXRVc2VkKCkgKyBlc3RDb3N0ID4gdGhpcy5jdXJyZW50TGV2ZWwuYnVkZ2V0KSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0aXAtdXBkYXRlJywgJ05vdCBlbm91Z2ggYnVkZ2V0IGZvciB0aGF0IG1lbWJlciEgVHJ5IFdvb2Qgb3Igc2hvcnRlbiBzcGFuLicpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZGVsZXRlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wdXNoVW5kbygpO1xuICAgIGNvbnN0IG5vZGVBID0gdGhpcy5zb2x2ZXIuYWRkTm9kZUdyaWQoc3RhcnRHLmd4LCBzdGFydEcuZ3ksIGZhbHNlLCBmYWxzZSk7XG4gICAgY29uc3Qgbm9kZUIgPSB0aGlzLnNvbHZlci5hZGROb2RlR3JpZChlbmRHLmd4LCBlbmRHLmd5LCBmYWxzZSwgZmFsc2UpO1xuICAgIGNvbnN0IGJlYW0gPSB0aGlzLnNvbHZlci5hZGRCZWFtKG5vZGVBLmlkLCBub2RlQi5pZCwgbWF0ZXJpYWwpO1xuICAgIGlmIChiZWFtKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5UGxhY2UobWF0ZXJpYWwpO1xuICAgICAgaWYgKHRoaXMuc2hvd0hpbnQgJiYgdGhpcy5zb2x2ZXIuYmVhbXMubGVuZ3RoID49IDYpIHtcbiAgICAgICAgLy8gS2VlcCBoaW50IGF2YWlsYWJsZSB2aWEgdG9nZ2xlXG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmRvU3RhY2sucG9wKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cnlEZWxldGVBdCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gQ2hlY2sgYmVhbSBoaXQgKGRpc3RhbmNlIGZyb20gcG9pbnQgdG8gc2VnbWVudClcbiAgICBsZXQgYmVzdEJlYW06IFRydXNzQmVhbSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDIwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnNvbHZlci5iZWFtcykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuc29sdmVyLmdldE5vZGUoYi5ub2RlQSk7XG4gICAgICBjb25zdCBibiA9IHRoaXMuc29sdmVyLmdldE5vZGUoYi5ub2RlQik7XG4gICAgICBpZiAoIWEgfHwgIWJuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSB0aGlzLnBvaW50VG9TZWdtZW50RGlzdCh3eCwgd3ksIGEueCwgYS55LCBibi54LCBibi55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0QmVhbSA9IGI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGJlc3RCZWFtKSB7XG4gICAgICB0aGlzLnB1c2hVbmRvKCk7XG4gICAgICB0aGlzLnNvbHZlci5yZW1vdmVCZWFtKGJlc3RCZWFtLmlkKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2RlbGV0ZScpO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgbm9uLWFuY2hvciBub2RlIGhpdFxuICAgIGNvbnN0IG5vZGUgPSB0aGlzLnNvbHZlci5maW5kTm9kZU5lYXIod3gsIHd5LCAyMik7XG4gICAgaWYgKG5vZGUgJiYgIW5vZGUuaXNBbmNob3IpIHtcbiAgICAgIHRoaXMucHVzaFVuZG8oKTtcbiAgICAgIHRoaXMuc29sdmVyLnJlbW92ZU5vZGUobm9kZS5pZCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdkZWxldGUnKTtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9pbnRUb1NlZ21lbnREaXN0KFxuICAgIHB4OiBudW1iZXIsXG4gICAgcHk6IG51bWJlcixcbiAgICBheDogbnVtYmVyLFxuICAgIGF5OiBudW1iZXIsXG4gICAgYng6IG51bWJlcixcbiAgICBieTogbnVtYmVyXG4gICk6IG51bWJlciB7XG4gICAgY29uc3QgZHggPSBieCAtIGF4O1xuICAgIGNvbnN0IGR5ID0gYnkgLSBheTtcbiAgICBjb25zdCBsZW5TcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgIGlmIChsZW5TcSA8IDFlLTQpIHJldHVybiBNYXRoLmh5cG90KHB4IC0gYXgsIHB5IC0gYXkpO1xuICAgIGNvbnN0IHQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoKHB4IC0gYXgpICogZHggKyAocHkgLSBheSkgKiBkeSkgLyBsZW5TcSkpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKGF4ICsgdCAqIGR4KSwgcHkgLSAoYXkgKyB0ICogZHkpKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQW5pbWF0ZSByaXZlciBjdXJyZW50IGNvbnRpbnVvdXNseSBvbiBhbGwgc2NyZWVuc1xuICAgIGNvbnN0IHJpdmVyU3BlZWQgPSB0aGlzLmN1cnJlbnRMZXZlbC5yaXZlckN1cnJlbnRTcGVlZDtcbiAgICB0aGlzLndhdGVyQmFjay50aWxlUG9zaXRpb25YIC09IHJpdmVyU3BlZWQgKiAwLjU1ICogZHQ7XG4gICAgdGhpcy53YXRlckZyb250LnRpbGVQb3NpdGlvblggLT0gcml2ZXJTcGVlZCAqIDEuMCAqIGR0O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGVzdGluZycgJiYgIXRoaXMuaXNQYXVzZWQpIHtcbiAgICAgIGNvbnN0IHJlcyA9IHRoaXMuc29sdmVyLnN0ZXAoZHQpO1xuXG4gICAgICAvLyBIYW5kbGUgc25hcHBlZCBiZWFtc1xuICAgICAgZm9yIChjb25zdCBldiBvZiByZXMuc25hcHMpIHtcbiAgICAgICAgdGhpcy5vbkJlYW1TbmFwKGV2KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHJlcy5zcGxhc2hlZE5vdykge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzcGxhc2gnKTtcbiAgICAgICAgdGhpcy5zcGF3bldhdGVyU3BsYXNoKHRoaXMuc29sdmVyLnRydWNrLngsIHRoaXMuc29sdmVyLndhdGVyWSk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuICAgICAgfVxuXG4gICAgICBpZiAocmVzLnBpZXJFcm9kZWROb3cpIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnc25hcF9zdGVlbCcpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0aXAtdXBkYXRlJywgJ0Zsb29kd2F0ZXJzIGVyb2RlZCB0aGUgc3RvbmUgcGllciBmb3VuZGF0aW9uIScpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA2KTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIGZsb29kIGFtYmllbmNlIHZvbHVtZVxuICAgICAgY29uc3QgYmFzZVdhdGVyWSA9IHRoaXMuZGVja1kgKyB0aGlzLmN1cnJlbnRMZXZlbC53YXRlckJhc2VHeSAqIEdSSURfU0laRTtcbiAgICAgIGNvbnN0IG1heFdhdGVyWSA9IHRoaXMuZGVja1kgKyB0aGlzLmN1cnJlbnRMZXZlbC53YXRlck1heEd5ICogR1JJRF9TSVpFO1xuICAgICAgY29uc3QgZmxvb2RSYXRpbyA9XG4gICAgICAgIGJhc2VXYXRlclkgPiBtYXhXYXRlcllcbiAgICAgICAgICA/IChiYXNlV2F0ZXJZIC0gdGhpcy5zb2x2ZXIud2F0ZXJZKSAvIChiYXNlV2F0ZXJZIC0gbWF4V2F0ZXJZKVxuICAgICAgICAgIDogMDtcbiAgICAgIHRoaXMuYXVkaW8/LnNldEZsb29kSW50ZW5zaXR5KGZsb29kUmF0aW8pO1xuXG4gICAgICAvLyBVcGRhdGUgcGllciB2aXN1YWwgdGludCBpZiBlcm9kaW5nXG4gICAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5zb2x2ZXIubm9kZXMpIHtcbiAgICAgICAgaWYgKCFuLmlzUGllcikgY29udGludWU7XG4gICAgICAgIGNvbnN0IHNwciA9IHRoaXMucGllclNwcml0ZXMuZ2V0KG4uaWQpO1xuICAgICAgICBpZiAoIXNwcikgY29udGludWU7XG4gICAgICAgIGlmIChuLmVyb2RlZCkge1xuICAgICAgICAgIHNwci5zZXRBbHBoYSgwLjM1KTtcbiAgICAgICAgICBzcHIuc2V0VGludCgweDk0YTNiOCk7XG4gICAgICAgIH0gZWxzZSBpZiAobi5waWVySW50ZWdyaXR5IDwgbi5waWVySW50ZWdyaXR5TWF4KSB7XG4gICAgICAgICAgc3ByLnNldFRpbnQoMHhmY2E1YTUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNwci5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUcnVjayBleGhhdXN0IHB1ZmZzXG4gICAgICB0aGlzLmV4aGF1c3RUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmV4aGF1c3RUaW1lciA+IDAuMTYgJiYgIXRoaXMuc29sdmVyLnRydWNrLmluV2F0ZXIpIHtcbiAgICAgICAgdGhpcy5leGhhdXN0VGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLnNvbHZlci50cnVjay54IC0gMTAsXG4gICAgICAgICAgeTogdGhpcy5zb2x2ZXIudHJ1Y2sueSAtIDQ0LFxuICAgICAgICAgIHZ4OiAtMjUgKyBNYXRoLnJhbmRvbSgpICogMTIsXG4gICAgICAgICAgdnk6IC0yOCAtIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgICBjb2xvcjogMHhlMmU4ZjAsXG4gICAgICAgICAgc2l6ZTogNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgIGxpZmU6IDAuNTUsXG4gICAgICAgICAgbWF4TGlmZTogMC41NSxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEV2YWx1YXRlIFdpbiAvIExvc3NcbiAgICAgIGlmICghdGhpcy5yZXN1bHRUcmlnZ2VyZWQpIHtcbiAgICAgICAgY29uc3QgdHIgPSB0aGlzLnNvbHZlci50cnVjaztcbiAgICAgICAgaWYgKHRyLnJlYWNoZWRHb2FsKSB7XG4gICAgICAgICAgdGhpcy5yZXN1bHRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnNldEVuZ2luZVJ1bm5pbmcoZmFsc2UpO1xuICAgICAgICAgIGlmICh0aGlzLnNvbHZlci5zbmFwcGVkQ291bnQgPT09IDApIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3ZpY3RvcnknKTtcbiAgICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgICAgIHRoaXMuZW1pdFJlc3VsdCh0cnVlLCAnRnJlaWdodCB0cnVjayBjcm9zc2VkIHNhZmVseSB3aXRoIHplcm8gc25hcHBlZCBtZW1iZXJzIScpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgICB0aGlzLmVtaXRSZXN1bHQoXG4gICAgICAgICAgICAgIGZhbHNlLFxuICAgICAgICAgICAgICBgJHt0aGlzLnNvbHZlci5zbmFwcGVkQ291bnR9IGJlYW0ocykgc25hcHBlZCBkdXJpbmcgdGhlIGNyb3NzaW5nISBSZWluZm9yY2UgcmVkL2JsdWUgaG90IHNwb3RzLmBcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRyLmluV2F0ZXIgfHwgdHIueSA+IHRoaXMuZGVja1kgKyAyNjApIHtcbiAgICAgICAgICB0aGlzLmZhaWxUaW1lciArPSBkdDtcbiAgICAgICAgICBpZiAodGhpcy5mYWlsVGltZXIgPj0gMS4xKSB7XG4gICAgICAgICAgICB0aGlzLnJlc3VsdFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvPy5zZXRFbmdpbmVSdW5uaW5nKGZhbHNlKTtcbiAgICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgICAgIHRoaXMuZW1pdFJlc3VsdChcbiAgICAgICAgICAgICAgZmFsc2UsXG4gICAgICAgICAgICAgIHRoaXMuc29sdmVyLnNuYXBwZWRDb3VudCA+IDBcbiAgICAgICAgICAgICAgICA/ICdTdHJ1Y3R1cmFsIGZhaWx1cmUhIEEgYmVhbSBidWNrbGVkIHVuZGVyIGxvYWQgXHUyMDE0IGNoZWNrIHJlZCBjb21wcmVzc2lvbiAmIGJsdWUgdGVuc2lvbiB6b25lcy4nXG4gICAgICAgICAgICAgICAgOiAnVGhlIGZyZWlnaHQgdHJ1Y2sgcGx1bmdlZCBpbnRvIHRoZSBnb3JnZSEgQ29ubmVjdCBhIGNvbnRpbnVvdXMgcm9hZHdheSBkZWNrLidcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc29sdmVyLnNpbVRpbWUgPiAxNikge1xuICAgICAgICAgIHRoaXMucmVzdWx0VHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5zZXRFbmdpbmVSdW5uaW5nKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5lbWl0UmVzdWx0KGZhbHNlLCAnVHJ1Y2sgc3RhbGxlZCBvbiB0aGUgYnJpZGdlISBGbGF0dGVuIHRoZSByb2Fkd2F5IHNsb3BlLicpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlRlgoZHQpO1xuICAgIHRoaXMucmVuZGVyRHluYW1pY0ZyYW1lKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMSAvIDIwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgb25CZWFtU25hcChldjogU25hcEV2ZW50KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNuYXAoZXYubWF0ZXJpYWwpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE0MCwgMC4wMDUpO1xuXG4gICAgY29uc3Qgc3BlYyA9IE1BVEVSSUFMU1tldi5tYXRlcmlhbF07XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGV2LmJ5IC0gZXYuYXksIGV2LmJ4IC0gZXYuYXgpO1xuICAgIGNvbnN0IGhhbGZMZW4gPSBNYXRoLmh5cG90KGV2LmJ4IC0gZXYuYXgsIGV2LmJ5IC0gZXYuYXkpICogMC40NTtcbiAgICBjb25zdCBjb2xvciA9IGV2Lm1vZGUgPT09ICd0ZW5zaW9uJyA/IDB4MzhiZGY4IDogMHhmNDNmNWU7XG5cbiAgICAvLyBUd28gYnJva2VuIGJlYW0gaGFsdmVzIHR1bWJsaW5nIGRvd25cbiAgICBmb3IgKGNvbnN0IGRpciBvZiBbLTEsIDFdKSB7XG4gICAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgICAgeDogZXYueCArIE1hdGguY29zKGFuZ2xlKSAqIGhhbGZMZW4gKiAwLjQgKiBkaXIsXG4gICAgICAgIHk6IGV2LnkgKyBNYXRoLnNpbihhbmdsZSkgKiBoYWxmTGVuICogMC40ICogZGlyLFxuICAgICAgICB2eDogZGlyICogKDQwICsgTWF0aC5yYW5kb20oKSAqIDU1KSxcbiAgICAgICAgdnk6IC01MCAtIE1hdGgucmFuZG9tKCkgKiA2MCxcbiAgICAgICAgYW5nbGUsXG4gICAgICAgIHZBbmdsZTogZGlyICogKDIuNSArIE1hdGgucmFuZG9tKCkgKiA0KSxcbiAgICAgICAgbGVuZ3RoOiBoYWxmTGVuLFxuICAgICAgICBjb2xvcjogc3BlYy5iYXNlQ29sb3IsXG4gICAgICAgIHRoaWNrbmVzczogc3BlYy50aGlja25lc3MgKiAwLjg1LFxuICAgICAgICBsaWZlOiAyLjIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGFya3MgLyB3b29kIHNwbGludGVyc1xuICAgIGNvbnN0IHNwYXJrQ29sb3IgPSBldi5tYXRlcmlhbCA9PT0gJ3dvb2QnID8gMHhmNWI5NjMgOiAweGZlZjA4YTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogZXYueCxcbiAgICAgICAgeTogZXYueSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQgLSA1MCxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gY29sb3IgOiBzcGFya0NvbG9yLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgbWF4TGlmZTogMC44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldhdGVyU3BsYXNoKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gLU1hdGguUEkgKiAoMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjcpO1xuICAgICAgY29uc3Qgc3BkID0gOTAgKyBNYXRoLnJhbmRvbSgpICogMTgwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0MCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IDB4ZTBmMmZlIDogMHgzOGJkZjgsXG4gICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgbGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgbWF4TGlmZTogMS4xLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGWChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZGVicmlzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBkID0gdGhpcy5kZWJyaXNbaV07XG4gICAgICBkLnZ5ICs9IDQ2MCAqIGR0O1xuICAgICAgZC54ICs9IGQudnggKiBkdDtcbiAgICAgIGQueSArPSBkLnZ5ICogZHQ7XG4gICAgICBkLmFuZ2xlICs9IGQudkFuZ2xlICogZHQ7XG4gICAgICBkLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoZC5saWZlIDw9IDApIHRoaXMuZGVicmlzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBwLnZ5ICs9IDMyMCAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRSZXN1bHQod29uOiBib29sZWFuLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNvc3QgPSB0aGlzLnNvbHZlci5nZXRCdWRnZXRVc2VkKCk7XG4gICAgY29uc3Qgd2VpZ2h0ID0gdGhpcy5zb2x2ZXIuZ2V0V2VpZ2h0VXNlZEtnKCk7XG4gICAgY29uc3QgdW5kZXJXZWlnaHQgPSB3ZWlnaHQgPD0gdGhpcy5jdXJyZW50TGV2ZWwud2VpZ2h0TGltaXRLZztcbiAgICBjb25zdCB1bmRlckJ1ZGdldDg1ID0gY29zdCA8PSB0aGlzLmN1cnJlbnRMZXZlbC5idWRnZXQgKiAwLjg4O1xuICAgIGNvbnN0IHN0YXJzID0gd29uID8gMSArICh1bmRlcldlaWdodCA/IDEgOiAwKSArICh1bmRlckJ1ZGdldDg1ID8gMSA6IDApIDogMDtcbiAgICBjb25zdCBib251cyA9IHdvbiA/ICh1bmRlcldlaWdodCA/IDI1MCA6IDApICsgTWF0aC5tYXgoMCwgdGhpcy5jdXJyZW50TGV2ZWwuYnVkZ2V0IC0gY29zdCkgOiAwO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NyZWVuLWNoYW5nZWQnLCB0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndGVzdC1yZXN1bHQnLCB7XG4gICAgICB3b24sXG4gICAgICByZWFzb24sXG4gICAgICBzdGFycyxcbiAgICAgIGNvc3QsXG4gICAgICBidWRnZXQ6IHRoaXMuY3VycmVudExldmVsLmJ1ZGdldCxcbiAgICAgIHdlaWdodCxcbiAgICAgIHdlaWdodExpbWl0OiB0aGlzLmN1cnJlbnRMZXZlbC53ZWlnaHRMaW1pdEtnLFxuICAgICAgdW5kZXJXZWlnaHQsXG4gICAgICBwZWFrU3RyZXNzOiBNYXRoLnJvdW5kKHRoaXMuc29sdmVyLnBlYWtTdHJlc3MgKiAxMDApLFxuICAgICAgYm9udXMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmN1cnJlbnRMZXZlbEluZGV4LFxuICAgICAgaGFzTmV4dDogdGhpcy5jdXJyZW50TGV2ZWxJbmRleCA8IExFVkVMUy5sZW5ndGggLSAxLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RlbGVtZXRyeScsIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBidWRnZXRVc2VkOiB0aGlzLnNvbHZlci5nZXRCdWRnZXRVc2VkKCksXG4gICAgICBidWRnZXRNYXg6IHRoaXMuY3VycmVudExldmVsLmJ1ZGdldCxcbiAgICAgIHdlaWdodFVzZWQ6IHRoaXMuc29sdmVyLmdldFdlaWdodFVzZWRLZygpLFxuICAgICAgd2VpZ2h0TGltaXQ6IHRoaXMuY3VycmVudExldmVsLndlaWdodExpbWl0S2csXG4gICAgICBwZWFrU3RyZXNzOiBNYXRoLnJvdW5kKHRoaXMuc29sdmVyLnBlYWtTdHJlc3MgKiAxMDApLFxuICAgICAgc25hcHBlZENvdW50OiB0aGlzLnNvbHZlci5zbmFwcGVkQ291bnQsXG4gICAgICBjYW5VbmRvOiB0aGlzLnVuZG9TdGFjay5sZW5ndGggPiAwLFxuICAgICAgYmVhbUNvdW50OiB0aGlzLnNvbHZlci5iZWFtcy5sZW5ndGgsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcHByb2FjaFJvYWRzQW5kRmxhZygpOiB2b2lkIHtcbiAgICBjb25zdCBzcGFuUHggPSB0aGlzLmN1cnJlbnRMZXZlbC5zcGFuVW5pdHMgKiBHUklEX1NJWkU7XG4gICAgY29uc3QgcmlnaHRTdGFydCA9IHRoaXMub3JpZ2luWCArIHNwYW5QeDtcblxuICAgIC8vIEZpbmlzaCBjaGVja2VyZWQgZmxhZyBvbiByaWdodCBjbGlmZlxuICAgIGNvbnN0IGZnID0gdGhpcy5mbGFnR3JhcGhpY3M7XG4gICAgZmcuY2xlYXIoKTtcbiAgICBjb25zdCBmeCA9IHJpZ2h0U3RhcnQgKyA3MjtcbiAgICBjb25zdCBmeSA9IHRoaXMuZGVja1kgLSA2O1xuICAgIGZnLmxpbmVTdHlsZSgzLCAweDFlMjkzYiwgMSk7XG4gICAgZmcubGluZUJldHdlZW4oZngsIGZ5LCBmeCwgZnkgLSA1NCk7XG4gICAgZmcuZmlsbFN0eWxlKDB4MTBiOTgxLCAxKTtcbiAgICBmZy5maWxsVHJpYW5nbGUoZngsIGZ5IC0gNTQsIGZ4ICsgMzQsIGZ5IC0gNDIsIGZ4LCBmeSAtIDMwKTtcbiAgICBmZy5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgMC45KTtcbiAgICBmZy5zdHJva2VUcmlhbmdsZShmeCwgZnkgLSA1NCwgZnggKyAzNCwgZnkgLSA0MiwgZngsIGZ5IC0gMzApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qmx1ZXByaW50R3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ncmlkR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY29scyA9IHRoaXMuY3VycmVudExldmVsLmdyaWRDb2xzO1xuICAgIGNvbnN0IG1pbkd5ID0gdGhpcy5jdXJyZW50TGV2ZWwubWluR3k7XG4gICAgY29uc3QgbWF4R3kgPSB0aGlzLmN1cnJlbnRMZXZlbC5tYXhHeTtcblxuICAgIGNvbnN0IHgwID0gdGhpcy5vcmlnaW5YO1xuICAgIGNvbnN0IHgxID0gdGhpcy5vcmlnaW5YICsgY29scyAqIEdSSURfU0laRTtcbiAgICBjb25zdCB5MCA9IHRoaXMuZGVja1kgKyBtaW5HeSAqIEdSSURfU0laRTtcbiAgICBjb25zdCB5MSA9IHRoaXMuZGVja1kgKyBtYXhHeSAqIEdSSURfU0laRTtcblxuICAgIC8vIFN1YnRsZSBibHVlcHJpbnQgdGludCBzaGVldCBvdmVyIGJ1aWxkYWJsZSBnb3JnZSBhcmVhXG4gICAgZy5maWxsU3R5bGUoMHgwYzJkNDgsIDAuMTMpO1xuICAgIGcuZmlsbFJlY3QoeDAsIHkwLCB4MSAtIHgwLCB5MSAtIHkwKTtcblxuICAgIC8vIEdyaWQgbGluZXNcbiAgICBnLmxpbmVTdHlsZSgxLCAweDBlYTVlOSwgMC4yMik7XG4gICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8PSBjb2xzOyBneCsrKSB7XG4gICAgICBjb25zdCB3eCA9IHRoaXMub3JpZ2luWCArIGd4ICogR1JJRF9TSVpFO1xuICAgICAgZy5saW5lQmV0d2Vlbih3eCwgeTAsIHd4LCB5MSk7XG4gICAgfVxuICAgIGZvciAobGV0IGd5ID0gbWluR3k7IGd5IDw9IG1heEd5OyBneSsrKSB7XG4gICAgICBjb25zdCB3eSA9IHRoaXMuZGVja1kgKyBneSAqIEdSSURfU0laRTtcbiAgICAgIGcubGluZUJldHdlZW4oeDAsIHd5LCB4MSwgd3kpO1xuICAgIH1cblxuICAgIC8vIEhpZ2hsaWdodCByb2Fkd2F5IGRlY2sgZWxldmF0aW9uIGxpbmVcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZiYmYyNCwgMC4zNSk7XG4gICAgZy5saW5lQmV0d2Vlbih4MCwgdGhpcy5kZWNrWSwgeDEsIHRoaXMuZGVja1kpO1xuXG4gICAgLy8gR3JpZCBzbmFwIGRvdHNcbiAgICBnLmZpbGxTdHlsZSgweGUwZjJmZSwgMC41NSk7XG4gICAgZm9yIChsZXQgZ3ggPSAwOyBneCA8PSBjb2xzOyBneCsrKSB7XG4gICAgICBmb3IgKGxldCBneSA9IG1pbkd5OyBneSA8PSBtYXhHeTsgZ3krKykge1xuICAgICAgICBnLmZpbGxDaXJjbGUodGhpcy5vcmlnaW5YICsgZ3ggKiBHUklEX1NJWkUsIHRoaXMuZGVja1kgKyBneSAqIEdSSURfU0laRSwgMi41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNGcmFtZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBXYXRlciBlbGV2YXRpb24gJiBhbHBoYVxuICAgIGNvbnN0IHd5ID0gdGhpcy5zb2x2ZXIud2F0ZXJZO1xuICAgIHRoaXMud2F0ZXJCYWNrLnNldFBvc2l0aW9uKHRoaXMud29ybGRXICogMC41LCB3eSAtIDQpO1xuICAgIHRoaXMud2F0ZXJGcm9udC5zZXRQb3NpdGlvbih0aGlzLndvcmxkVyAqIDAuNSwgd3kgKyA4KTtcbiAgICB0aGlzLndhdGVyRGVwdGhSZWN0LnNldFBvc2l0aW9uKHRoaXMud29ybGRXICogMC41LCB3eSArIDcyKTtcblxuICAgIC8vIEZhZGUgZ3JpZCBzb2Z0bHkgZHVyaW5nIGxpdmUgdGVzdCBzbyBzdHJlc3MgaGVhdG1hcCBwb3BzXG4gICAgdGhpcy5ncmlkR3JhcGhpY3Muc2V0QWxwaGEodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IDEgOiAwLjIyKTtcblxuICAgIC8vIDIuIEhpbnQgYmx1ZXByaW50IGdob3N0IChvbmx5IGluIEJ1aWxkIE1vZGUgd2hlbiB0b2dnbGVkIG9uKVxuICAgIHRoaXMuaGludEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zaG93SGludCkge1xuICAgICAgZm9yIChjb25zdCBlIG9mIHRoaXMuY3VycmVudExldmVsLmhpbnRFZGdlcykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5zb2x2ZXIuZ3JpZFRvV29ybGQoZS5heCwgZS5heSk7XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLnNvbHZlci5ncmlkVG9Xb3JsZChlLmJ4LCBlLmJ5KTtcbiAgICAgICAgY29uc3QgY29sID0gZS5tYXRlcmlhbCA9PT0gJ3JvYWQnID8gMHhmOGZhZmMgOiBlLm1hdGVyaWFsID09PSAnc3RlZWwnID8gMHg5M2M1ZmQgOiAweGZkZTY4YTtcbiAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZSh0aGlzLmhpbnRHcmFwaGljcywgYS54LCBhLnksIGIueCwgYi55LCBjb2wsIDAuNDIsIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIERyYXcgYWxsIGludGFjdCBicmlkZ2UgYmVhbXMgd2l0aCBsaXZlIHRlbnNpb24gKEJsdWUpIC8gY29tcHJlc3Npb24gKENyaW1zb24pIGhlYXRtYXBcbiAgICBjb25zdCBiZyA9IHRoaXMuYnJpZGdlR3JhcGhpY3M7XG4gICAgYmcuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnNvbHZlci5iZWFtcykge1xuICAgICAgaWYgKGIuYnJva2VuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnNvbHZlci5nZXROb2RlKGIubm9kZUEpO1xuICAgICAgY29uc3QgYm4gPSB0aGlzLnNvbHZlci5nZXROb2RlKGIubm9kZUIpO1xuICAgICAgaWYgKCFhIHx8ICFibikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHNwZWMgPSBNQVRFUklBTFNbYi5tYXRlcmlhbF07XG4gICAgICBjb25zdCBhYnNTdHJlc3MgPSBNYXRoLm1pbigxLjIsIE1hdGguYWJzKGIuc3RyZXNzKSk7XG4gICAgICBjb25zdCBpc1Rlc3RpbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgICAvLyBHbG93IGF1cmEgZHVyaW5nIGxpdmUgbG9hZCB0ZXN0IHdoZW4gc3RyZXNzID4gMzAlXG4gICAgICBpZiAoaXNUZXN0aW5nICYmIGFic1N0cmVzcyA+IDAuMjUpIHtcbiAgICAgICAgY29uc3QgZ2xvd0NvbG9yID0gYi5zdHJlc3MgPj0gMCA/IDB4MzhiZGY4IDogMHhmNDNmNWU7XG4gICAgICAgIGNvbnN0IGdsb3dBbHBoYSA9IE1hdGgubWluKDAuNjgsIChhYnNTdHJlc3MgLSAwLjIpICogMC43OCk7XG4gICAgICAgIGJnLmxpbmVTdHlsZShzcGVjLnRoaWNrbmVzcyArIDEwLCBnbG93Q29sb3IsIGdsb3dBbHBoYSk7XG4gICAgICAgIGJnLmxpbmVCZXR3ZWVuKGEueCwgYS55LCBibi54LCBibi55KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcHV0ZSBiZWFtIHN0cm9rZSBjb2xvciAoYmxlbmQgZnJvbSBtYXRlcmlhbCBiYXNlIHRvd2FyZCBlbGVjdHJpYyBibHVlIG9yIGNyaW1zb24pXG4gICAgICBsZXQgc3Ryb2tlQ29sb3IgPSBzcGVjLmJhc2VDb2xvcjtcbiAgICAgIGlmIChpc1Rlc3RpbmcgJiYgYWJzU3RyZXNzID4gMC4wOCkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSBiLnN0cmVzcyA+PSAwID8gMHgyNTYzZWIgOiAweGRjMjYyNjtcbiAgICAgICAgY29uc3QgYnJpZ2h0VGFyZ2V0ID0gYi5zdHJlc3MgPj0gMCA/IDB4MzhiZGY4IDogMHhmZjJhMmE7XG4gICAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCBhYnNTdHJlc3MgKiAxLjE1KTtcbiAgICAgICAgc3Ryb2tlQ29sb3IgPSB0aGlzLmxlcnBDb2xvcihzcGVjLmJhc2VDb2xvciwgYWJzU3RyZXNzID4gMC42NSA/IGJyaWdodFRhcmdldCA6IHRhcmdldCwgdCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERhcmsgYXJjaGl0ZWN0dXJhbCBpbmsgb3V0bGluZVxuICAgICAgYmcubGluZVN0eWxlKHNwZWMudGhpY2tuZXNzICsgMywgMHgwZjE3MmEsIDAuOTIpO1xuICAgICAgYmcubGluZUJldHdlZW4oYS54LCBhLnksIGJuLngsIGJuLnkpO1xuXG4gICAgICAvLyBDb3JlIGJlYW0gYm9keVxuICAgICAgYmcubGluZVN0eWxlKHNwZWMudGhpY2tuZXNzLCBzdHJva2VDb2xvciwgMSk7XG4gICAgICBiZy5saW5lQmV0d2VlbihhLngsIGEueSwgYm4ueCwgYm4ueSk7XG5cbiAgICAgIC8vIFN1YnRsZSBtYXRlcmlhbCBkZXRhaWwgbGluZVxuICAgICAgaWYgKGIubWF0ZXJpYWwgPT09ICdyb2FkJykge1xuICAgICAgICBiZy5saW5lU3R5bGUoMiwgMHhmZWYwOGEsIGlzVGVzdGluZyAmJiBhYnNTdHJlc3MgPiAwLjUgPyAwLjM1IDogMC43KTtcbiAgICAgICAgYmcubGluZUJldHdlZW4oYS54LCBhLnkgLSAyLCBibi54LCBibi55IC0gMik7XG4gICAgICB9IGVsc2UgaWYgKGIubWF0ZXJpYWwgPT09ICdzdGVlbCcpIHtcbiAgICAgICAgYmcubGluZVN0eWxlKDIsIHNwZWMuaGlnaGxpZ2h0Q29sb3IsIGlzVGVzdGluZyAmJiBhYnNTdHJlc3MgPiAwLjQgPyAwLjI1IDogMC41KTtcbiAgICAgICAgYmcubGluZUJldHdlZW4oYS54LCBhLnksIGJuLngsIGJuLnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIERyYXcgc3RydWN0dXJhbCBqb2ludCBub2RlcyAocGlucywgYW5jaG9ycywgcGllcnMpXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMuc29sdmVyLm5vZGVzKSB7XG4gICAgICBpZiAobi5pc0FuY2hvcikge1xuICAgICAgICAvLyBBbmNob3IgZ3Vzc2V0IHBsYXRlXG4gICAgICAgIGNvbnN0IGZpbGwgPSBuLmVyb2RlZCA/IDB4NjQ3NDhiIDogbi5pc1BpZXIgPyAweGY1OWUwYiA6IDB4ZWY0NDQ0O1xuICAgICAgICBiZy5maWxsU3R5bGUoMHgwZjE3MmEsIDEpO1xuICAgICAgICBiZy5maWxsQ2lyY2xlKG4ueCwgbi55LCAxMCk7XG4gICAgICAgIGJnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgICAgYmcuZmlsbENpcmNsZShuLngsIG4ueSwgNyk7XG4gICAgICAgIGJnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC44NSk7XG4gICAgICAgIGJnLmZpbGxDaXJjbGUobi54LCBuLnksIDIuNSk7XG5cbiAgICAgICAgLy8gUGllciBlcm9zaW9uIGJhciB3aGVuIGZsb29kd2F0ZXIgZGFtYWdlcyBwaWVyXG4gICAgICAgIGlmIChuLmlzUGllciAmJiAhbi5lcm9kZWQgJiYgbi5waWVySW50ZWdyaXR5IDwgbi5waWVySW50ZWdyaXR5TWF4KSB7XG4gICAgICAgICAgY29uc3QgcGN0ID0gbi5waWVySW50ZWdyaXR5IC8gbi5waWVySW50ZWdyaXR5TWF4O1xuICAgICAgICAgIGJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC44NSk7XG4gICAgICAgICAgYmcuZmlsbFJlY3Qobi54IC0gMjQsIG4ueSArIDE0LCA0OCwgNyk7XG4gICAgICAgICAgYmcuZmlsbFN0eWxlKHBjdCA+IDAuNCA/IDB4ZjU5ZTBiIDogMHhlZjQ0NDQsIDEpO1xuICAgICAgICAgIGJnLmZpbGxSZWN0KG4ueCAtIDIzLCBuLnkgKyAxNSwgNDYgKiBwY3QsIDUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBiZy5maWxsU3R5bGUoMHgwZjE3MmEsIDEpO1xuICAgICAgICBiZy5maWxsQ2lyY2xlKG4ueCwgbi55LCA3KTtcbiAgICAgICAgYmcuZmlsbFN0eWxlKDB4ZjhmYWZjLCAxKTtcbiAgICAgICAgYmcuZmlsbENpcmNsZShuLngsIG4ueSwgNC41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBEcmFmdGluZyBwcmV2aWV3IGxpbmUgJiBob3ZlciBjdXJzb3JcbiAgICBjb25zdCBwZyA9IHRoaXMucHJldmlld0dyYXBoaWNzO1xuICAgIHBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5ob3ZlckdyaWQpIHtcbiAgICAgIGNvbnN0IGhwID0gdGhpcy5zb2x2ZXIuZ3JpZFRvV29ybGQodGhpcy5ob3ZlckdyaWQuZ3gsIHRoaXMuaG92ZXJHcmlkLmd5KTtcbiAgICAgIGNvbnN0IGN1cnNvckNvbCA9IHRoaXMuYWN0aXZlVG9vbCA9PT0gJ2RlbGV0ZScgPyAweGVmNDQ0NCA6IDB4ZmJiZjI0O1xuICAgICAgcGcubGluZVN0eWxlKDIuNSwgY3Vyc29yQ29sLCAwLjk1KTtcbiAgICAgIHBnLnN0cm9rZUNpcmNsZShocC54LCBocC55LCAxMSk7XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcgJiYgdGhpcy5kcmFnU3RhcnRHcmlkICYmIHRoaXMuYWN0aXZlVG9vbCAhPT0gJ2RlbGV0ZScpIHtcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLnNvbHZlci5ncmlkVG9Xb3JsZCh0aGlzLmRyYWdTdGFydEdyaWQuZ3gsIHRoaXMuZHJhZ1N0YXJ0R3JpZC5neSk7XG4gICAgICAgIGNvbnN0IGRpc3RVbml0cyA9IE1hdGguaHlwb3QoXG4gICAgICAgICAgdGhpcy5ob3ZlckdyaWQuZ3ggLSB0aGlzLmRyYWdTdGFydEdyaWQuZ3gsXG4gICAgICAgICAgdGhpcy5ob3ZlckdyaWQuZ3kgLSB0aGlzLmRyYWdTdGFydEdyaWQuZ3lcbiAgICAgICAgKTtcbiAgICAgICAgY29uc3Qgc3BlYyA9IE1BVEVSSUFMU1t0aGlzLmFjdGl2ZVRvb2xdO1xuICAgICAgICBjb25zdCBlc3RDb3N0ID0gTWF0aC5yb3VuZChkaXN0VW5pdHMgKiBzcGVjLmNvc3RQZXJVbml0KTtcbiAgICAgICAgY29uc3QgdmFsaWQgPVxuICAgICAgICAgIGRpc3RVbml0cyA+IDAuMSAmJlxuICAgICAgICAgIGRpc3RVbml0cyA8PSBzcGVjLm1heExlbmd0aFVuaXRzICsgMC4wOCAmJlxuICAgICAgICAgIHRoaXMuc29sdmVyLmdldEJ1ZGdldFVzZWQoKSArIGVzdENvc3QgPD0gdGhpcy5jdXJyZW50TGV2ZWwuYnVkZ2V0O1xuXG4gICAgICAgIGNvbnN0IHByZXZpZXdDb2wgPSB2YWxpZCA/IDB4MzRkMzk5IDogMHhlZjQ0NDQ7XG4gICAgICAgIHBnLmxpbmVTdHlsZShzcGVjLnRoaWNrbmVzcywgcHJldmlld0NvbCwgMC43Mik7XG4gICAgICAgIHBnLmxpbmVCZXR3ZWVuKHNwLngsIHNwLnksIGhwLngsIGhwLnkpO1xuICAgICAgICBwZy5maWxsU3R5bGUocHJldmlld0NvbCwgMSk7XG4gICAgICAgIHBnLmZpbGxDaXJjbGUoc3AueCwgc3AueSwgNik7XG4gICAgICAgIHBnLmZpbGxDaXJjbGUoaHAueCwgaHAueSwgNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUG9zaXRpb24gdHJ1Y2sgc3ByaXRlXG4gICAgY29uc3QgdHIgPSB0aGlzLnNvbHZlci50cnVjaztcbiAgICB0aGlzLnRydWNrU3ByaXRlLnNldFBvc2l0aW9uKHRyLngsIHRyLnkgKyB0ci5zdXNwZW5zaW9uT2Zmc2V0KTtcbiAgICB0aGlzLnRydWNrU3ByaXRlLnNldFJvdGF0aW9uKHRyLmFuZ2xlKTtcblxuICAgIC8vIDcuIERyYXcgZGVicmlzICYgc3BhcmsgcGFydGljbGVzXG4gICAgY29uc3QgZmcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZmcuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5taW4oMSwgZC5saWZlKTtcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3MoZC5hbmdsZSkgKiBkLmxlbmd0aCAqIDAuNTtcbiAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4oZC5hbmdsZSkgKiBkLmxlbmd0aCAqIDAuNTtcbiAgICAgIGZnLmxpbmVTdHlsZShkLnRoaWNrbmVzcyArIDIsIDB4MGYxNzJhLCBhbHBoYSk7XG4gICAgICBmZy5saW5lQmV0d2VlbihkLnggLSBkeCwgZC55IC0gZHksIGQueCArIGR4LCBkLnkgKyBkeSk7XG4gICAgICBmZy5saW5lU3R5bGUoZC50aGlja25lc3MsIGQuY29sb3IsIGFscGhhKTtcbiAgICAgIGZnLmxpbmVCZXR3ZWVuKGQueCAtIGR4LCBkLnkgLSBkeSwgZC54ICsgZHgsIGQueSArIGR5KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBmZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZmcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNSArIDAuNSAqIGFscGhhKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgYXg6IG51bWJlcixcbiAgICBheTogbnVtYmVyLFxuICAgIGJ4OiBudW1iZXIsXG4gICAgYnk6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgd2lkdGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChieCAtIGF4LCBieSAtIGF5KTtcbiAgICBjb25zdCBkYXNoID0gMTA7XG4gICAgY29uc3QgZ2FwID0gNztcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoZGlzdCAvIChkYXNoICsgZ2FwKSkpO1xuICAgIGNvbnN0IGR4ID0gKGJ4IC0gYXgpIC8gZGlzdDtcbiAgICBjb25zdCBkeSA9IChieSAtIGF5KSAvIGRpc3Q7XG4gICAgZy5saW5lU3R5bGUod2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3Qgc3RhcnQgPSBpICogKGRhc2ggKyBnYXApO1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4oZGlzdCwgc3RhcnQgKyBkYXNoKTtcbiAgICAgIGlmIChlbmQgPD0gc3RhcnQpIGJyZWFrO1xuICAgICAgZy5saW5lQmV0d2VlbihheCArIGR4ICogc3RhcnQsIGF5ICsgZHkgKiBzdGFydCwgYXggKyBkeCAqIGVuZCwgYXkgKyBkeSAqIGVuZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsZXJwQ29sb3IoYzE6IG51bWJlciwgYzI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCByMSA9IChjMSA+PiAxNikgJiAweGZmO1xuICAgIGNvbnN0IGcxID0gKGMxID4+IDgpICYgMHhmZjtcbiAgICBjb25zdCBiMSA9IGMxICYgMHhmZjtcbiAgICBjb25zdCByMiA9IChjMiA+PiAxNikgJiAweGZmO1xuICAgIGNvbnN0IGcyID0gKGMyID4+IDgpICYgMHhmZjtcbiAgICBjb25zdCBiMiA9IGMyICYgMHhmZjtcbiAgICBjb25zdCByID0gTWF0aC5yb3VuZChyMSArIChyMiAtIHIxKSAqIHQpO1xuICAgIGNvbnN0IGcgPSBNYXRoLnJvdW5kKGcxICsgKGcyIC0gZzEpICogdCk7XG4gICAgY29uc3QgYiA9IE1hdGgucm91bmQoYjEgKyAoYjIgLSBiMSkgKiB0KTtcbiAgICByZXR1cm4gKHIgPDwgMTYpIHwgKGcgPDwgOCkgfCBiO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBMZXZlbENvbmZpZywgTWF0ZXJpYWxTcGVjLCBNYXRlcmlhbFR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdSSURfU0laRSA9IDY0OyAvLyBXb3JsZCBwaXhlbHMgcGVyIGdyaWQgdW5pdFxuXG5leHBvcnQgY29uc3QgTUFURVJJQUxTOiBSZWNvcmQ8TWF0ZXJpYWxUeXBlLCBNYXRlcmlhbFNwZWM+ID0ge1xuICByb2FkOiB7XG4gICAgaWQ6ICdyb2FkJyxcbiAgICBsYWJlbDogJ1JvYWR3YXkgRGVjaycsXG4gICAgY29zdFBlclVuaXQ6IDkwLFxuICAgIHdlaWdodFBlclVuaXQ6IDExMCxcbiAgICBtYXhMZW5ndGhVbml0czogMi4zLFxuICAgIHN0aWZmbmVzczogMC45MixcbiAgICBtYXhUZW5zaW9uOiA1NjAsXG4gICAgbWF4Q29tcHJlc3Npb246IDUyMCxcbiAgICB0aGlja25lc3M6IDEyLFxuICAgIGJhc2VDb2xvcjogMHg0NzU1NjksXG4gICAgaGlnaGxpZ2h0Q29sb3I6IDB4OTRhM2I4LFxuICB9LFxuICB3b29kOiB7XG4gICAgaWQ6ICd3b29kJyxcbiAgICBsYWJlbDogJ1dvb2QgVHJ1c3MnLFxuICAgIGNvc3RQZXJVbml0OiA1NSxcbiAgICB3ZWlnaHRQZXJVbml0OiA2NSxcbiAgICBtYXhMZW5ndGhVbml0czogMi44NSxcbiAgICBzdGlmZm5lc3M6IDAuODgsXG4gICAgbWF4VGVuc2lvbjogNTAwLFxuICAgIG1heENvbXByZXNzaW9uOiA0NjAsXG4gICAgdGhpY2tuZXNzOiA4LFxuICAgIGJhc2VDb2xvcjogMHhjMjc4MjgsXG4gICAgaGlnaGxpZ2h0Q29sb3I6IDB4ZjViOTYzLFxuICB9LFxuICBzdGVlbDoge1xuICAgIGlkOiAnc3RlZWwnLFxuICAgIGxhYmVsOiAnU3RlZWwgVHJ1c3MnLFxuICAgIGNvc3RQZXJVbml0OiAxMzUsXG4gICAgd2VpZ2h0UGVyVW5pdDogMTQwLFxuICAgIG1heExlbmd0aFVuaXRzOiAzLjMsXG4gICAgc3RpZmZuZXNzOiAwLjk4LFxuICAgIG1heFRlbnNpb246IDExMjAsXG4gICAgbWF4Q29tcHJlc3Npb246IDEwNTAsXG4gICAgdGhpY2tuZXNzOiA5LFxuICAgIGJhc2VDb2xvcjogMHg2NDc0OGIsXG4gICAgaGlnaGxpZ2h0Q29sb3I6IDB4Y2JkNWUxLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIG5hbWU6ICcxLiBOYXJyb3cgQ3JlZWsnLFxuICAgIHN1YnRpdGxlOiAnQnVpbGQgYSBXYXJyZW4gdHJpYW5ndWxhciB0cnVzcyB0byBjYXJyeSBhIDQuNXQgY2FyZ28gdHJ1Y2suJyxcbiAgICBzcGFuVW5pdHM6IDYsXG4gICAgZ3JpZENvbHM6IDYsXG4gICAgZGVja0d5OiAwLFxuICAgIG1pbkd5OiAtMyxcbiAgICBtYXhHeTogMyxcbiAgICBhbmNob3JzOiBbXG4gICAgICB7IGd4OiAwLCBneTogMCB9LFxuICAgICAgeyBneDogMCwgZ3k6IDEgfSxcbiAgICAgIHsgZ3g6IDYsIGd5OiAwIH0sXG4gICAgICB7IGd4OiA2LCBneTogMSB9LFxuICAgIF0sXG4gICAgYnVkZ2V0OiAxNDUwLFxuICAgIHdlaWdodExpbWl0S2c6IDE3NTAsXG4gICAgdHJ1Y2tUeXBlOiAnY2FyZ28nLFxuICAgIHRydWNrTWFzczogMjQsXG4gICAgdHJ1Y2tTcGVlZDogMTA4LFxuICAgIHdhdGVyQmFzZUd5OiAyLjYsXG4gICAgd2F0ZXJSaXNlUmF0ZTogMC4wNCxcbiAgICB3YXRlck1heEd5OiAxLjksXG4gICAgcml2ZXJDdXJyZW50U3BlZWQ6IDU1LFxuICAgIGVuZ2luZWVyVGlwOiAnVHJpYW5nbGVzIGxvY2sgZ2VvbWV0cnkhIEJ1aWxkIHJvYWQgYWxvbmcgdGhlIGRlY2sgJiB3b29kIHRyaWFuZ2xlcyBhYm92ZS4nLFxuICAgIGhpbnRFZGdlczogW1xuICAgICAgLy8gUm9hZHdheSBkZWNrIGFjcm9zcyBzcGFuIDAuLjYgaW4gMyBzZWdtZW50cyBvZiAyIHVuaXRzXG4gICAgICB7IGF4OiAwLCBheTogMCwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiAyLCBheTogMCwgYng6IDQsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiA0LCBheTogMCwgYng6IDYsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICAvLyBXYXJyZW4gdHJ1c3MgYWJvdmUgZGVja1xuICAgICAgeyBheDogMCwgYXk6IDAsIGJ4OiAxLCBieTogLTEsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDEsIGF5OiAtMSwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiAyLCBheTogMCwgYng6IDMsIGJ5OiAtMSwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogMywgYXk6IC0xLCBieDogNCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNSwgYnk6IC0xLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiA1LCBheTogLTEsIGJ4OiA2LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgLy8gVG9wIGNob3JkIChpbiBjb21wcmVzc2lvbiEpXG4gICAgICB7IGF4OiAxLCBheTogLTEsIGJ4OiAzLCBieTogLTEsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDMsIGF5OiAtMSwgYng6IDUsIGJ5OiAtMSwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnMi4gVHdpbi1QaWVyIENhbnlvbicsXG4gICAgc3VidGl0bGU6ICdVc2UgdGhlIGNlbnRyYWwgc3RvbmUgcGllciBcdTIwMTQgYnV0IGJld2FyZSByaXNpbmcgZmxvb2R3YXRlcnMhJyxcbiAgICBzcGFuVW5pdHM6IDgsXG4gICAgZ3JpZENvbHM6IDgsXG4gICAgZGVja0d5OiAwLFxuICAgIG1pbkd5OiAtMyxcbiAgICBtYXhHeTogMyxcbiAgICBhbmNob3JzOiBbXG4gICAgICB7IGd4OiAwLCBneTogMCB9LFxuICAgICAgeyBneDogMCwgZ3k6IDEgfSxcbiAgICAgIHsgZ3g6IDQsIGd5OiAyLCBpc1BpZXI6IHRydWUsIHBpZXJJbnRlZ3JpdHlNYXg6IDEwMCB9LFxuICAgICAgeyBneDogOCwgZ3k6IDAgfSxcbiAgICAgIHsgZ3g6IDgsIGd5OiAxIH0sXG4gICAgXSxcbiAgICBidWRnZXQ6IDI3NTAsXG4gICAgd2VpZ2h0TGltaXRLZzogMzEwMCxcbiAgICB0cnVja1R5cGU6ICdjYXJnbycsXG4gICAgdHJ1Y2tNYXNzOiAzMCxcbiAgICB0cnVja1NwZWVkOiAxMDUsXG4gICAgd2F0ZXJCYXNlR3k6IDIuOTUsXG4gICAgd2F0ZXJSaXNlUmF0ZTogMC4wOTUsXG4gICAgd2F0ZXJNYXhHeTogMS42LFxuICAgIHJpdmVyQ3VycmVudFNwZWVkOiA4MixcbiAgICBlbmdpbmVlclRpcDogJ0JyYWNlIGRvd24gdG8gdGhlIHN0b25lIHBpZXIsIGFuZCBhZGQgdG9wIHN0ZWVsIGNob3JkcyBpbiBjYXNlIGZsb29kd2F0ZXJzIHJpc2UhJyxcbiAgICBoaW50RWRnZXM6IFtcbiAgICAgIC8vIERlY2tcbiAgICAgIHsgYXg6IDAsIGF5OiAwLCBieDogMiwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDIsIGF5OiAwLCBieDogNCwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNiwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDYsIGF5OiAwLCBieDogOCwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIC8vIFBpZXIgVi1icmFjZXNcbiAgICAgIHsgYXg6IDIsIGF5OiAwLCBieDogNCwgYnk6IDIsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNCwgYnk6IDIsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICB7IGF4OiA2LCBheTogMCwgYng6IDQsIGJ5OiAyLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICAvLyBVcHBlciB0cnVzc1xuICAgICAgeyBheDogMCwgYXk6IDAsIGJ4OiAxLCBieTogLTEsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDEsIGF5OiAtMSwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiAyLCBheTogMCwgYng6IDMsIGJ5OiAtMSwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogMywgYXk6IC0xLCBieDogNCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNSwgYnk6IC0xLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiA1LCBheTogLTEsIGJ4OiA2LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogNiwgYXk6IDAsIGJ4OiA3LCBieTogLTEsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDcsIGF5OiAtMSwgYng6IDgsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICAvLyBUb3AgY2hvcmRcbiAgICAgIHsgYXg6IDEsIGF5OiAtMSwgYng6IDMsIGJ5OiAtMSwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogMywgYXk6IC0xLCBieDogNSwgYnk6IC0xLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogNSwgYXk6IC0xLCBieDogNywgYnk6IC0xLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICczLiBEZWVwIEZsb29kZWQgR29yZ2UnLFxuICAgIHN1YnRpdGxlOiAnTm8gbWlkLXBpZXIhIFNwYW4gdGhlIHN1cmdpbmcgZmxvb2R3YXRlcnMgd2l0aCBhbiBhcmNoZWQgc3RlZWwtYW5kLXdvb2QgdHJ1c3MuJyxcbiAgICBzcGFuVW5pdHM6IDEwLFxuICAgIGdyaWRDb2xzOiAxMCxcbiAgICBkZWNrR3k6IDAsXG4gICAgbWluR3k6IC0zLFxuICAgIG1heEd5OiAzLFxuICAgIGFuY2hvcnM6IFtcbiAgICAgIHsgZ3g6IDAsIGd5OiAwIH0sXG4gICAgICB7IGd4OiAwLCBneTogMSB9LFxuICAgICAgeyBneDogMCwgZ3k6IDIgfSxcbiAgICAgIHsgZ3g6IDEwLCBneTogMCB9LFxuICAgICAgeyBneDogMTAsIGd5OiAxIH0sXG4gICAgICB7IGd4OiAxMCwgZ3k6IDIgfSxcbiAgICBdLFxuICAgIGJ1ZGdldDogNDg1MCxcbiAgICB3ZWlnaHRMaW1pdEtnOiA1MjAwLFxuICAgIHRydWNrVHlwZTogJ2hlYXZ5JyxcbiAgICB0cnVja01hc3M6IDM0LFxuICAgIHRydWNrU3BlZWQ6IDk4LFxuICAgIHdhdGVyQmFzZUd5OiAyLjUsXG4gICAgd2F0ZXJSaXNlUmF0ZTogMC4xMSxcbiAgICB3YXRlck1heEd5OiAxLjIsXG4gICAgcml2ZXJDdXJyZW50U3BlZWQ6IDExMixcbiAgICBlbmdpbmVlclRpcDogJ0RlZXAgZ29yZ2UhIFVzZSB0aGUgbG93ZXIgY2xpZmYgYW5jaG9ycyBmb3IgZGlhZ29uYWwgc3RlZWwgc3RydXRzIGFuZCBidWlsZCBoaWdoLicsXG4gICAgaGludEVkZ2VzOiBbXG4gICAgICAvLyBEZWNrICg1IHNlZ21lbnRzIG9mIDIgdW5pdHMpXG4gICAgICB7IGF4OiAwLCBheTogMCwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiAyLCBheTogMCwgYng6IDQsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiA0LCBheTogMCwgYng6IDYsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiA2LCBheTogMCwgYng6IDgsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiA4LCBheTogMCwgYng6IDEwLCBieTogMCwgbWF0ZXJpYWw6ICdyb2FkJyB9LFxuICAgICAgLy8gTG93ZXIgY2xpZmYgd2FsbCBzdHJ1dHNcbiAgICAgIHsgYXg6IDAsIGF5OiAyLCBieDogMiwgYnk6IDAsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICB7IGF4OiAxMCwgYXk6IDIsIGJ4OiA4LCBieTogMCwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIC8vIFVwcGVyIFByYXR0L1dhcnJlbiBzdGVlbC1yZWluZm9yY2VkIHRydXNzXG4gICAgICB7IGF4OiAwLCBheTogMCwgYng6IDIsIGJ5OiAtMiwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIHsgYXg6IDIsIGF5OiAtMiwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiAyLCBheTogLTIsIGJ4OiA0LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogMiwgYXk6IC0yLCBieDogNCwgYnk6IC0yLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogNCwgYXk6IC0yLCBieDogNCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAtMiwgYng6IDYsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiA0LCBheTogLTIsIGJ4OiA2LCBieTogLTIsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICB7IGF4OiA2LCBheTogLTIsIGJ4OiA2LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogNiwgYXk6IC0yLCBieDogOCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDYsIGF5OiAtMiwgYng6IDgsIGJ5OiAtMiwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIHsgYXg6IDgsIGF5OiAtMiwgYng6IDgsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiA4LCBheTogLTIsIGJ4OiAxMCwgYnk6IDAsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICAvLyBFeHRyYSBzeW1tZXRyeSBkaWFnb25hbCBvbiBsZWZ0IHNpZGVcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNiwgYnk6IC0yLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICc0LiBIZWF2eSBGcmVpZ2h0IENyb3NzaW5nJyxcbiAgICBzdWJ0aXRsZTogJ01heGltdW0gbG9hZCEgQ2FycnkgdGhlIGluZHVzdHJpYWwgc3RlZWwgaGF1bGVyIGFjcm9zcyBhIHdpZGUgcmFnaW5nIGNhbnlvbi4nLFxuICAgIHNwYW5Vbml0czogMTIsXG4gICAgZ3JpZENvbHM6IDEyLFxuICAgIGRlY2tHeTogMCxcbiAgICBtaW5HeTogLTMsXG4gICAgbWF4R3k6IDMsXG4gICAgYW5jaG9yczogW1xuICAgICAgeyBneDogMCwgZ3k6IDAgfSxcbiAgICAgIHsgZ3g6IDAsIGd5OiAyIH0sXG4gICAgICB7IGd4OiA2LCBneTogMiwgaXNQaWVyOiB0cnVlLCBwaWVySW50ZWdyaXR5TWF4OiA5NSB9LFxuICAgICAgeyBneDogMTIsIGd5OiAwIH0sXG4gICAgICB7IGd4OiAxMiwgZ3k6IDIgfSxcbiAgICBdLFxuICAgIGJ1ZGdldDogNjUwMCxcbiAgICB3ZWlnaHRMaW1pdEtnOiA3MDAwLFxuICAgIHRydWNrVHlwZTogJ2hlYXZ5JyxcbiAgICB0cnVja01hc3M6IDQwLFxuICAgIHRydWNrU3BlZWQ6IDk2LFxuICAgIHdhdGVyQmFzZUd5OiAyLjksXG4gICAgd2F0ZXJSaXNlUmF0ZTogMC4xMjUsXG4gICAgd2F0ZXJNYXhHeTogMS40NSxcbiAgICByaXZlckN1cnJlbnRTcGVlZDogMTMwLFxuICAgIGVuZ2luZWVyVGlwOiAnSGVhdnkgc3RlZWwgaGF1bGVyISBDb21iaW5lIHN0ZWVsIGNob3JkcyBhdCB0aGUgY2VudGVyIHdpdGggbGlnaHQgd29vZCBkaWFnb25hbHMuJyxcbiAgICBoaW50RWRnZXM6IFtcbiAgICAgIC8vIERlY2tcbiAgICAgIHsgYXg6IDAsIGF5OiAwLCBieDogMiwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDIsIGF5OiAwLCBieDogNCwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAwLCBieDogNiwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDYsIGF5OiAwLCBieDogOCwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIHsgYXg6IDgsIGF5OiAwLCBieDogMTAsIGJ5OiAwLCBtYXRlcmlhbDogJ3JvYWQnIH0sXG4gICAgICB7IGF4OiAxMCwgYXk6IDAsIGJ4OiAxMiwgYnk6IDAsIG1hdGVyaWFsOiAncm9hZCcgfSxcbiAgICAgIC8vIENsaWZmIGFuZCBwaWVyIHN1cHBvcnRzXG4gICAgICB7IGF4OiAwLCBheTogMiwgYng6IDIsIGJ5OiAwLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogNCwgYXk6IDAsIGJ4OiA2LCBieTogMiwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIHsgYXg6IDYsIGF5OiAwLCBieDogNiwgYnk6IDIsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICB7IGF4OiA4LCBheTogMCwgYng6IDYsIGJ5OiAyLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogMTIsIGF5OiAyLCBieDogMTAsIGJ5OiAwLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgLy8gVXBwZXIgdHJ1c3NcbiAgICAgIHsgYXg6IDAsIGF5OiAwLCBieDogMiwgYnk6IC0yLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogMiwgYXk6IC0yLCBieDogMiwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDIsIGF5OiAtMiwgYng6IDQsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiAyLCBheTogLTIsIGJ4OiA0LCBieTogLTIsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgICB7IGF4OiA0LCBheTogLTIsIGJ4OiA0LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogNCwgYXk6IC0yLCBieDogNiwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDQsIGF5OiAtMiwgYng6IDYsIGJ5OiAtMiwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIHsgYXg6IDYsIGF5OiAtMiwgYng6IDYsIGJ5OiAwLCBtYXRlcmlhbDogJ3dvb2QnIH0sXG4gICAgICB7IGF4OiA2LCBheTogLTIsIGJ4OiA4LCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogNiwgYXk6IC0yLCBieDogOCwgYnk6IC0yLCBtYXRlcmlhbDogJ3N0ZWVsJyB9LFxuICAgICAgeyBheDogOCwgYXk6IC0yLCBieDogOCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDgsIGF5OiAtMiwgYng6IDEwLCBieTogMCwgbWF0ZXJpYWw6ICd3b29kJyB9LFxuICAgICAgeyBheDogOCwgYXk6IC0yLCBieDogMTAsIGJ5OiAtMiwgbWF0ZXJpYWw6ICdzdGVlbCcgfSxcbiAgICAgIHsgYXg6IDEwLCBheTogLTIsIGJ4OiAxMCwgYnk6IDAsIG1hdGVyaWFsOiAnd29vZCcgfSxcbiAgICAgIHsgYXg6IDEwLCBheTogLTIsIGJ4OiAxMiwgYnk6IDAsIG1hdGVyaWFsOiAnc3RlZWwnIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgR1JJRF9TSVpFLCBNQVRFUklBTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUge1xuICBMZXZlbENvbmZpZyxcbiAgTWF0ZXJpYWxUeXBlLFxuICBTbmFwRXZlbnQsXG4gIFRydWNrU3RhdGUsXG4gIFRydXNzQmVhbSxcbiAgVHJ1c3NOb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IEdSQVZJVFkgPSA0ODA7IC8vIHB4L3NeMlxuY29uc3QgU1VCU1RFUFMgPSAxMDtcbmNvbnN0IENPTlNUUkFJTlRfSVRFUlMgPSAxNjtcbmNvbnN0IERBTVBJTkcgPSAwLjk5ODI7XG5jb25zdCBGT1JDRV9TQ0FMRSA9IDgyMDA7IC8vIENvbnZlcnRzIHBlci1zdWJzdGVwIGF4aWFsIGNvcnJlY3Rpb24gaW50byBheGlhbCBmb3JjZSB1bml0c1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0ZXBSZXN1bHQge1xuICBzbmFwczogU25hcEV2ZW50W107XG4gIHBlYWtTdHJlc3M6IG51bWJlcjtcbiAgc3BsYXNoZWROb3c6IGJvb2xlYW47XG4gIHBpZXJFcm9kZWROb3c6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBUcnVzc1NvbHZlciB7XG4gIHB1YmxpYyBub2RlczogVHJ1c3NOb2RlW10gPSBbXTtcbiAgcHVibGljIGJlYW1zOiBUcnVzc0JlYW1bXSA9IFtdO1xuICBwdWJsaWMgdHJ1Y2s6IFRydWNrU3RhdGU7XG4gIHB1YmxpYyB3YXRlclkgPSAwO1xuICBwdWJsaWMgc2ltVGltZSA9IDA7XG4gIHB1YmxpYyBwZWFrU3RyZXNzID0gMDtcbiAgcHVibGljIHNuYXBwZWRDb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSBsZXZlbCE6IExldmVsQ29uZmlnO1xuICBwcml2YXRlIG9yaWdpblggPSAwO1xuICBwcml2YXRlIGRlY2tZID0gMDtcbiAgcHJpdmF0ZSBsZWZ0Um9hZFggPSAwO1xuICBwcml2YXRlIHJpZ2h0Um9hZFggPSAwO1xuICBwcml2YXRlIHdoZWVsYmFzZSA9IDgyO1xuICBwcml2YXRlIG5leHROb2RlSWQgPSAxO1xuICBwcml2YXRlIG5leHRCZWFtSWQgPSAxO1xuICBwcml2YXRlIG5vZGVNYXAgPSBuZXcgTWFwPG51bWJlciwgVHJ1c3NOb2RlPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMudHJ1Y2sgPSB0aGlzLmNyZWF0ZURlZmF1bHRUcnVjaygwLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRGVmYXVsdFRydWNrKHg6IG51bWJlciwgeTogbnVtYmVyKTogVHJ1Y2tTdGF0ZSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgd2hlZWxBbmdsZTogMCxcbiAgICAgIHJlYXJXaGVlbFg6IHggLSB0aGlzLndoZWVsYmFzZSAqIDAuNSxcbiAgICAgIHJlYXJXaGVlbFk6IHksXG4gICAgICBmcm9udFdoZWVsWDogeCArIHRoaXMud2hlZWxiYXNlICogMC41LFxuICAgICAgZnJvbnRXaGVlbFk6IHksXG4gICAgICBvblJvYWQ6IHRydWUsXG4gICAgICBpbldhdGVyOiBmYWxzZSxcbiAgICAgIHNwbGFzaGVkOiBmYWxzZSxcbiAgICAgIHJlYWNoZWRHb2FsOiBmYWxzZSxcbiAgICAgIHN1c3BlbnNpb25PZmZzZXQ6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0TGV2ZWwobGV2ZWw6IExldmVsQ29uZmlnLCBvcmlnaW5YOiBudW1iZXIsIGRlY2tZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsID0gbGV2ZWw7XG4gICAgdGhpcy5vcmlnaW5YID0gb3JpZ2luWDtcbiAgICB0aGlzLmRlY2tZID0gZGVja1k7XG4gICAgdGhpcy5sZWZ0Um9hZFggPSBvcmlnaW5YO1xuICAgIHRoaXMucmlnaHRSb2FkWCA9IG9yaWdpblggKyBsZXZlbC5zcGFuVW5pdHMgKiBHUklEX1NJWkU7XG4gICAgdGhpcy53aGVlbGJhc2UgPSBsZXZlbC50cnVja1R5cGUgPT09ICdoZWF2eScgPyA5NiA6IDgwO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcbiAgICB0aGlzLmJlYW1zID0gW107XG4gICAgdGhpcy5ub2RlTWFwLmNsZWFyKCk7XG4gICAgdGhpcy5uZXh0Tm9kZUlkID0gMTtcbiAgICB0aGlzLm5leHRCZWFtSWQgPSAxO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5wZWFrU3RyZXNzID0gMDtcbiAgICB0aGlzLnNuYXBwZWRDb3VudCA9IDA7XG4gICAgdGhpcy53YXRlclkgPSBkZWNrWSArIGxldmVsLndhdGVyQmFzZUd5ICogR1JJRF9TSVpFO1xuXG4gICAgZm9yIChjb25zdCBhIG9mIGxldmVsLmFuY2hvcnMpIHtcbiAgICAgIHRoaXMuYWRkTm9kZUdyaWQoYS5neCwgYS5neSwgdHJ1ZSwgdHJ1ZSwgQm9vbGVhbihhLmlzUGllciksIGEucGllckludGVncml0eU1heCA/PyAxMDApO1xuICAgIH1cblxuICAgIHRoaXMucmVzZXRTaW11bGF0aW9uU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBncmlkVG9Xb3JsZChneDogbnVtYmVyLCBneTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5vcmlnaW5YICsgZ3ggKiBHUklEX1NJWkUsXG4gICAgICB5OiB0aGlzLmRlY2tZICsgZ3kgKiBHUklEX1NJWkUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB3b3JsZFRvR3JpZCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogeyBneDogbnVtYmVyOyBneTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGd4ID0gTWF0aC5yb3VuZCgod3ggLSB0aGlzLm9yaWdpblgpIC8gR1JJRF9TSVpFKTtcbiAgICBjb25zdCBneSA9IE1hdGgucm91bmQoKHd5IC0gdGhpcy5kZWNrWSkgLyBHUklEX1NJWkUpO1xuICAgIHJldHVybiB7IGd4LCBneSB9O1xuICB9XG5cbiAgcHVibGljIGZpbmROb2RlQXRHcmlkKGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiBUcnVzc05vZGUgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLm5vZGVzLmZpbmQoKG4pID0+IG4uZ3ggPT09IGd4ICYmIG4uZ3kgPT09IGd5KTtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kTm9kZU5lYXIod3g6IG51bWJlciwgd3k6IG51bWJlciwgcmFkaXVzOiBudW1iZXIpOiBUcnVzc05vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBiZXN0OiBUcnVzc05vZGUgfCB1bmRlZmluZWQ7XG4gICAgbGV0IGJlc3REaXN0ID0gcmFkaXVzO1xuICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChuLnggLSB3eCwgbi55IC0gd3kpO1xuICAgICAgaWYgKGQgPD0gYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gbjtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgYWRkTm9kZUdyaWQoXG4gICAgZ3g6IG51bWJlcixcbiAgICBneTogbnVtYmVyLFxuICAgIHBpbm5lZCA9IGZhbHNlLFxuICAgIGlzQW5jaG9yID0gZmFsc2UsXG4gICAgaXNQaWVyID0gZmFsc2UsXG4gICAgcGllckludGVncml0eU1heCA9IDEwMFxuICApOiBUcnVzc05vZGUge1xuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5maW5kTm9kZUF0R3JpZChneCwgZ3kpO1xuICAgIGlmIChleGlzdGluZykgcmV0dXJuIGV4aXN0aW5nO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvV29ybGQoZ3gsIGd5KTtcbiAgICBjb25zdCBub2RlOiBUcnVzc05vZGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Tm9kZUlkKyssXG4gICAgICB4OiBwb3MueCxcbiAgICAgIHk6IHBvcy55LFxuICAgICAgb2xkWDogcG9zLngsXG4gICAgICBvbGRZOiBwb3MueSxcbiAgICAgIGluaXRYOiBwb3MueCxcbiAgICAgIGluaXRZOiBwb3MueSxcbiAgICAgIGd4LFxuICAgICAgZ3ksXG4gICAgICBwaW5uZWQsXG4gICAgICBpc0FuY2hvcixcbiAgICAgIGlzUGllcixcbiAgICAgIHBpZXJJbnRlZ3JpdHk6IHBpZXJJbnRlZ3JpdHlNYXgsXG4gICAgICBwaWVySW50ZWdyaXR5TWF4LFxuICAgICAgZXJvZGVkOiBmYWxzZSxcbiAgICAgIG1hc3M6IDEsXG4gICAgICBpbnZNYXNzOiBwaW5uZWQgPyAwIDogMSxcbiAgICB9O1xuICAgIHRoaXMubm9kZXMucHVzaChub2RlKTtcbiAgICB0aGlzLm5vZGVNYXAuc2V0KG5vZGUuaWQsIG5vZGUpO1xuICAgIHJldHVybiBub2RlO1xuICB9XG5cbiAgcHVibGljIGZpbmRCZWFtQmV0d2VlbihpZEE6IG51bWJlciwgaWRCOiBudW1iZXIpOiBUcnVzc0JlYW0gfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmJlYW1zLmZpbmQoXG4gICAgICAoYikgPT4gKGIubm9kZUEgPT09IGlkQSAmJiBiLm5vZGVCID09PSBpZEIpIHx8IChiLm5vZGVBID09PSBpZEIgJiYgYi5ub2RlQiA9PT0gaWRBKVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgYWRkQmVhbShub2RlQUlkOiBudW1iZXIsIG5vZGVCSWQ6IG51bWJlciwgbWF0ZXJpYWw6IE1hdGVyaWFsVHlwZSk6IFRydXNzQmVhbSB8IG51bGwge1xuICAgIGlmIChub2RlQUlkID09PSBub2RlQklkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5maW5kQmVhbUJldHdlZW4obm9kZUFJZCwgbm9kZUJJZCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGEgPSB0aGlzLm5vZGVNYXAuZ2V0KG5vZGVBSWQpO1xuICAgIGNvbnN0IGIgPSB0aGlzLm5vZGVNYXAuZ2V0KG5vZGVCSWQpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCByZXN0TGVuZ3RoID0gTWF0aC5oeXBvdChiLmluaXRYIC0gYS5pbml0WCwgYi5pbml0WSAtIGEuaW5pdFkpO1xuICAgIGNvbnN0IGxlbmd0aFVuaXRzID0gcmVzdExlbmd0aCAvIEdSSURfU0laRTtcbiAgICBjb25zdCBzcGVjID0gTUFURVJJQUxTW21hdGVyaWFsXTtcbiAgICBpZiAobGVuZ3RoVW5pdHMgPiBzcGVjLm1heExlbmd0aFVuaXRzICsgMC4wOCkgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBiZWFtOiBUcnVzc0JlYW0gPSB7XG4gICAgICBpZDogdGhpcy5uZXh0QmVhbUlkKyssXG4gICAgICBub2RlQTogbm9kZUFJZCxcbiAgICAgIG5vZGVCOiBub2RlQklkLFxuICAgICAgbWF0ZXJpYWwsXG4gICAgICByZXN0TGVuZ3RoLFxuICAgICAgbGVuZ3RoVW5pdHMsXG4gICAgICBjb3N0OiBNYXRoLnJvdW5kKGxlbmd0aFVuaXRzICogc3BlYy5jb3N0UGVyVW5pdCksXG4gICAgICB3ZWlnaHRLZzogTWF0aC5yb3VuZChsZW5ndGhVbml0cyAqIHNwZWMud2VpZ2h0UGVyVW5pdCksXG4gICAgICBzdGlmZm5lc3M6IHNwZWMuc3RpZmZuZXNzLFxuICAgICAgbWF4VGVuc2lvbjogc3BlYy5tYXhUZW5zaW9uLFxuICAgICAgbWF4Q29tcHJlc3Npb246IHNwZWMubWF4Q29tcHJlc3Npb24sXG4gICAgICBicm9rZW46IGZhbHNlLFxuICAgICAgc3RyZXNzOiAwLFxuICAgICAgcGVha1N0cmVzczogMCxcbiAgICAgIHNuYXBUaW1lOiAwLFxuICAgIH07XG4gICAgdGhpcy5iZWFtcy5wdXNoKGJlYW0pO1xuICAgIHRoaXMucmVjb21wdXRlTWFzc2VzKCk7XG4gICAgcmV0dXJuIGJlYW07XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlQmVhbShiZWFtSWQ6IG51bWJlcik6IFRydXNzQmVhbSB8IG51bGwge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuYmVhbXMuZmluZEluZGV4KChiKSA9PiBiLmlkID09PSBiZWFtSWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBbcmVtb3ZlZF0gPSB0aGlzLmJlYW1zLnNwbGljZShpZHgsIDEpO1xuICAgIHRoaXMucHJ1bmVPcnBoYW5Ob2RlcygpO1xuICAgIHRoaXMucmVjb21wdXRlTWFzc2VzKCk7XG4gICAgcmV0dXJuIHJlbW92ZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlTm9kZShub2RlSWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVNYXAuZ2V0KG5vZGVJZCk7XG4gICAgaWYgKCFub2RlIHx8IG5vZGUuaXNBbmNob3IpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmJlYW1zID0gdGhpcy5iZWFtcy5maWx0ZXIoKGIpID0+IGIubm9kZUEgIT09IG5vZGVJZCAmJiBiLm5vZGVCICE9PSBub2RlSWQpO1xuICAgIHRoaXMucHJ1bmVPcnBoYW5Ob2RlcygpO1xuICAgIHRoaXMucmVjb21wdXRlTWFzc2VzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJOb25BbmNob3JTdHJ1Y3R1cmUoKTogdm9pZCB7XG4gICAgdGhpcy5iZWFtcyA9IFtdO1xuICAgIHRoaXMubm9kZXMgPSB0aGlzLm5vZGVzLmZpbHRlcigobikgPT4gbi5pc0FuY2hvcik7XG4gICAgdGhpcy5ub2RlTWFwLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHRoaXMubm9kZU1hcC5zZXQobi5pZCwgbik7XG4gICAgdGhpcy5yZWNvbXB1dGVNYXNzZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBwcnVuZU9ycGhhbk5vZGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHVzZWQgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFtcykge1xuICAgICAgdXNlZC5hZGQoYi5ub2RlQSk7XG4gICAgICB1c2VkLmFkZChiLm5vZGVCKTtcbiAgICB9XG4gICAgdGhpcy5ub2RlcyA9IHRoaXMubm9kZXMuZmlsdGVyKChuKSA9PiBuLmlzQW5jaG9yIHx8IHVzZWQuaGFzKG4uaWQpKTtcbiAgICB0aGlzLm5vZGVNYXAuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2RlcykgdGhpcy5ub2RlTWFwLnNldChuLmlkLCBuKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRCdWRnZXRVc2VkKCk6IG51bWJlciB7XG4gICAgbGV0IHRvdGFsID0gMDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFtcykgdG90YWwgKz0gYi5jb3N0O1xuICAgIHJldHVybiB0b3RhbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRXZWlnaHRVc2VkS2coKTogbnVtYmVyIHtcbiAgICBsZXQgdG90YWwgPSAwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB0b3RhbCArPSBiLndlaWdodEtnO1xuICAgIHJldHVybiB0b3RhbDtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVNYXNzZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG4ubWFzcyA9IDAuNTU7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5ub2RlTWFwLmdldChiLm5vZGVBKTtcbiAgICAgIGNvbnN0IGJuID0gdGhpcy5ub2RlTWFwLmdldChiLm5vZGVCKTtcbiAgICAgIGNvbnN0IGhhbGZNYXNzID0gKGIud2VpZ2h0S2cgLyAxMjApICogMC41O1xuICAgICAgaWYgKGEpIGEubWFzcyArPSBoYWxmTWFzcztcbiAgICAgIGlmIChibikgYm4ubWFzcyArPSBoYWxmTWFzcztcbiAgICB9XG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIGNvbnN0IGlzUGlubmVkID0gbi5waW5uZWQgJiYgIW4uZXJvZGVkO1xuICAgICAgbi5pbnZNYXNzID0gaXNQaW5uZWQgPyAwIDogMSAvIE1hdGgubWF4KDAuNSwgbi5tYXNzKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXRTaW11bGF0aW9uU3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnBlYWtTdHJlc3MgPSAwO1xuICAgIHRoaXMuc25hcHBlZENvdW50ID0gMDtcbiAgICB0aGlzLndhdGVyWSA9IHRoaXMuZGVja1kgKyB0aGlzLmxldmVsLndhdGVyQmFzZUd5ICogR1JJRF9TSVpFO1xuXG4gICAgZm9yIChjb25zdCBuIG9mIHRoaXMubm9kZXMpIHtcbiAgICAgIG4ueCA9IG4uaW5pdFg7XG4gICAgICBuLnkgPSBuLmluaXRZO1xuICAgICAgbi5vbGRYID0gbi5pbml0WDtcbiAgICAgIG4ub2xkWSA9IG4uaW5pdFk7XG4gICAgICBuLmVyb2RlZCA9IGZhbHNlO1xuICAgICAgbi5waWVySW50ZWdyaXR5ID0gbi5waWVySW50ZWdyaXR5TWF4O1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFtcykge1xuICAgICAgYi5icm9rZW4gPSBmYWxzZTtcbiAgICAgIGIuc3RyZXNzID0gMDtcbiAgICAgIGIucGVha1N0cmVzcyA9IDA7XG4gICAgICBiLnNuYXBUaW1lID0gMDtcbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVNYXNzZXMoKTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMubGVmdFJvYWRYIC0gOTY7XG4gICAgdGhpcy50cnVjayA9IHRoaXMuY3JlYXRlRGVmYXVsdFRydWNrKHN0YXJ0WCwgdGhpcy5kZWNrWSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Tm9kZShpZDogbnVtYmVyKTogVHJ1c3NOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5ub2RlTWFwLmdldChpZCk7XG4gIH1cblxuICAvKiogRmluZCByb2FkIHN1cmZhY2UgWSBhdCBhIGdpdmVuIHdvcmxkIFgsIHBsdXMgdGhlIHN1cHBvcnRpbmcgYmVhbSAoaWYgb24gYnJpZGdlKSBhbmQgYmFyeWNlbnRyaWMgdC4gKi9cbiAgcHJpdmF0ZSBzYW1wbGVSb2FkU3VyZmFjZShcbiAgICB3eDogbnVtYmVyLFxuICAgIHJlZlk6IG51bWJlclxuICApOiB7IHk6IG51bWJlcjsgYmVhbTogVHJ1c3NCZWFtIHwgbnVsbDsgdDogbnVtYmVyIH0gfCBudWxsIHtcbiAgICAvLyBMZWZ0IGNsaWZmIGFwcHJvYWNoXG4gICAgaWYgKHd4IDw9IHRoaXMubGVmdFJvYWRYICsgNCkge1xuICAgICAgaWYgKHJlZlkgPD0gdGhpcy5kZWNrWSArIDM0KSB7XG4gICAgICAgIHJldHVybiB7IHk6IHRoaXMuZGVja1ksIGJlYW06IG51bGwsIHQ6IDAgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gUmlnaHQgY2xpZmYgbGFuZGluZ1xuICAgIGlmICh3eCA+PSB0aGlzLnJpZ2h0Um9hZFggLSA0KSB7XG4gICAgICBpZiAocmVmWSA8PSB0aGlzLmRlY2tZICsgMzgpIHtcbiAgICAgICAgcmV0dXJuIHsgeTogdGhpcy5kZWNrWSwgYmVhbTogbnVsbCwgdDogMSB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCBiZXN0OiB7IHk6IG51bWJlcjsgYmVhbTogVHJ1c3NCZWFtOyB0OiBudW1iZXIgfSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDQyOyAvLyBnZW5lcm91cyBzbmFwIHdpbmRvdyBmb3IgZGVmb3JtZWQgZGVja1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIGlmIChiLmJyb2tlbiB8fCBiLm1hdGVyaWFsICE9PSAncm9hZCcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYSA9IHRoaXMubm9kZU1hcC5nZXQoYi5ub2RlQSk7XG4gICAgICBjb25zdCBibiA9IHRoaXMubm9kZU1hcC5nZXQoYi5ub2RlQik7XG4gICAgICBpZiAoIWEgfHwgIWJuKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgbWluWCA9IE1hdGgubWluKGEueCwgYm4ueCkgLSAzO1xuICAgICAgY29uc3QgbWF4WCA9IE1hdGgubWF4KGEueCwgYm4ueCkgKyAzO1xuICAgICAgaWYgKHd4IDwgbWluWCB8fCB3eCA+IG1heFgpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBkeCA9IGJuLnggLSBhLng7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpIDwgMWUtMykgY29udGludWU7XG4gICAgICBjb25zdCByYXdUID0gKHd4IC0gYS54KSAvIGR4O1xuICAgICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHJhd1QpKTtcbiAgICAgIGNvbnN0IHN1cmZZID0gYS55ICsgKGJuLnkgLSBhLnkpICogdDtcbiAgICAgIGNvbnN0IGR5ID0gc3VyZlkgLSByZWZZO1xuICAgICAgLy8gV2hlZWwgY2FuIHJpZGUgb24gc3VyZmFjZSBzbGlnaHRseSBhYm92ZSBvciBiZWxvdyBpdHMgcHJldmlvdXMgaGVpZ2h0XG4gICAgICBpZiAoZHkgPj0gLTI4ICYmIGR5IDw9IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZHk7XG4gICAgICAgIGJlc3QgPSB7IHk6IHN1cmZZLCBiZWFtOiBiLCB0IH07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IFN0ZXBSZXN1bHQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAxIC8gMzApO1xuICAgIGNvbnN0IHN1YkR0ID0gY2xhbXBlZER0IC8gU1VCU1RFUFM7XG4gICAgY29uc3Qgc3ViRHRTcSA9IHN1YkR0ICogc3ViRHQ7XG4gICAgY29uc3Qgc25hcHM6IFNuYXBFdmVudFtdID0gW107XG4gICAgbGV0IHNwbGFzaGVkTm93ID0gZmFsc2U7XG4gICAgbGV0IHBpZXJFcm9kZWROb3cgPSBmYWxzZTtcblxuICAgIHRoaXMuc2ltVGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyAxLiBSaXNpbmcgZmxvb2R3YXRlcnMgZHVyaW5nIExvYWQgVGVzdFxuICAgIGNvbnN0IG1pbldhdGVyWSA9IHRoaXMuZGVja1kgKyB0aGlzLmxldmVsLndhdGVyTWF4R3kgKiBHUklEX1NJWkU7XG4gICAgaWYgKHRoaXMud2F0ZXJZID4gbWluV2F0ZXJZKSB7XG4gICAgICB0aGlzLndhdGVyWSA9IE1hdGgubWF4KFxuICAgICAgICBtaW5XYXRlclksXG4gICAgICAgIHRoaXMud2F0ZXJZIC0gdGhpcy5sZXZlbC53YXRlclJpc2VSYXRlICogR1JJRF9TSVpFICogY2xhbXBlZER0XG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFRyYWNrIHBlci1iZWFtIGFjY3VtdWxhdGVkIGF4aWFsIGNvcnJlY3Rpb24gYWNyb3NzIHN1YnN0ZXBzXG4gICAgY29uc3QgYmVhbUFjY3VtID0gbmV3IEZsb2F0MzJBcnJheSh0aGlzLmJlYW1zLmxlbmd0aCk7XG5cbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IFNVQlNURVBTOyBzKyspIHtcbiAgICAgIC8vIEEuIFZlcmxldCBpbnRlZ3JhdGlvbiBmb3Igbm9kZXNcbiAgICAgIGZvciAoY29uc3QgbiBvZiB0aGlzLm5vZGVzKSB7XG4gICAgICAgIGlmIChuLmlzUGllciAmJiAhbi5lcm9kZWQpIHtcbiAgICAgICAgICAvLyBJZiBmbG9vZHdhdGVyIHJpc2VzIG5lYXIgb3Igb3ZlciB0aGUgcGllciBjYXAsIHJ1c2hpbmcgY3VycmVudHMgZXJvZGUgaXQhXG4gICAgICAgICAgaWYgKHRoaXMud2F0ZXJZIDw9IG4ueSArIDMyKSB7XG4gICAgICAgICAgICBjb25zdCBkZXB0aEZhY3RvciA9IE1hdGgubWluKDIuMiwgMC43ICsgKG4ueSArIDMyIC0gdGhpcy53YXRlclkpIC8gNDgpO1xuICAgICAgICAgICAgbi5waWVySW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgbi5waWVySW50ZWdyaXR5IC0gMTggKiBkZXB0aEZhY3RvciAqIHN1YkR0KTtcbiAgICAgICAgICAgIGlmIChuLnBpZXJJbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgICAgICAgICBuLmVyb2RlZCA9IHRydWU7XG4gICAgICAgICAgICAgIG4uaW52TWFzcyA9IDEgLyBNYXRoLm1heCgwLjYsIG4ubWFzcyk7XG4gICAgICAgICAgICAgIHBpZXJFcm9kZWROb3cgPSB0cnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChuLmludk1hc3MgPT09IDApIHtcbiAgICAgICAgICBuLnggPSBuLmluaXRYO1xuICAgICAgICAgIG4ueSA9IG4uaW5pdFk7XG4gICAgICAgICAgbi5vbGRYID0gbi5pbml0WDtcbiAgICAgICAgICBuLm9sZFkgPSBuLmluaXRZO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgdnggPSAobi54IC0gbi5vbGRYKSAqIERBTVBJTkc7XG4gICAgICAgIGNvbnN0IHZ5ID0gKG4ueSAtIG4ub2xkWSkgKiBEQU1QSU5HO1xuICAgICAgICBuLm9sZFggPSBuLng7XG4gICAgICAgIG4ub2xkWSA9IG4ueTtcblxuICAgICAgICBsZXQgYXggPSAwO1xuICAgICAgICBsZXQgYXkgPSBHUkFWSVRZO1xuXG4gICAgICAgIC8vIEh5ZHJvZHluYW1pYyBjdXJyZW50ICYgZHJhZyBpZiBzdWJtZXJnZWQgaW4gcml2ZXJcbiAgICAgICAgaWYgKG4ueSA+IHRoaXMud2F0ZXJZKSB7XG4gICAgICAgICAgY29uc3Qgc3ViRGVwdGggPSBNYXRoLm1pbigxLCAobi55IC0gdGhpcy53YXRlclkpIC8gNDApO1xuICAgICAgICAgIGF4ICs9IHRoaXMubGV2ZWwucml2ZXJDdXJyZW50U3BlZWQgKiA0LjUgKiBzdWJEZXB0aDtcbiAgICAgICAgICBheSAtPSBHUkFWSVRZICogMC40NSAqIHN1YkRlcHRoOyAvLyBwYXJ0aWFsIGJ1b3lhbmN5XG4gICAgICAgICAgLy8gSGVhdnkgd2F0ZXIgZHJhZ1xuICAgICAgICAgIG4ueCArPSB2eCAqIDAuODggKyBheCAqIHN1YkR0U3E7XG4gICAgICAgICAgbi55ICs9IHZ5ICogMC44NiArIGF5ICogc3ViRHRTcTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBuLnggKz0gdnggKyBheCAqIHN1YkR0U3E7XG4gICAgICAgICAgbi55ICs9IHZ5ICsgYXkgKiBzdWJEdFNxO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEIuIEFkdmFuY2UgdHJ1Y2sgJiBhcHBseSB3aGVlbCBsb2FkcyB0byByb2FkIGRlY2tcbiAgICAgIHRoaXMuc3RlcFRydWNrU3Vic3RlcChzdWJEdCwgc3ViRHRTcSk7XG5cbiAgICAgIC8vIEMuIEl0ZXJhdGl2ZSBheGlhbCBjb25zdHJhaW50IHNvbHZlclxuICAgICAgZm9yIChsZXQgaXRlciA9IDA7IGl0ZXIgPCBDT05TVFJBSU5UX0lURVJTOyBpdGVyKyspIHtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJlYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgYiA9IHRoaXMuYmVhbXNbaV07XG4gICAgICAgICAgaWYgKGIuYnJva2VuKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBhID0gdGhpcy5ub2RlTWFwLmdldChiLm5vZGVBKTtcbiAgICAgICAgICBjb25zdCBibiA9IHRoaXMubm9kZU1hcC5nZXQoYi5ub2RlQik7XG4gICAgICAgICAgaWYgKCFhIHx8ICFibikgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCBpbnZTdW0gPSBhLmludk1hc3MgKyBibi5pbnZNYXNzO1xuICAgICAgICAgIGlmIChpbnZTdW0gPT09IDApIGNvbnRpbnVlO1xuXG4gICAgICAgICAgY29uc3QgZHggPSBibi54IC0gYS54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gYm4ueSAtIGEueTtcbiAgICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICAgIGlmIChkaXN0IDwgMWUtNSkgY29udGludWU7XG5cbiAgICAgICAgICBjb25zdCBzdHJldGNoID0gZGlzdCAtIGIucmVzdExlbmd0aDsgLy8gPjAgdGVuc2lvbiwgPDAgY29tcHJlc3Npb25cbiAgICAgICAgICBjb25zdCBjb3JyZWN0aW9uID0gKHN0cmV0Y2ggLyBkaXN0KSAqIGIuc3RpZmZuZXNzO1xuICAgICAgICAgIGNvbnN0IGNvcnJYID0gZHggKiBjb3JyZWN0aW9uO1xuICAgICAgICAgIGNvbnN0IGNvcnJZID0gZHkgKiBjb3JyZWN0aW9uO1xuXG4gICAgICAgICAgY29uc3Qgd0EgPSBhLmludk1hc3MgLyBpbnZTdW07XG4gICAgICAgICAgY29uc3Qgd0IgPSBibi5pbnZNYXNzIC8gaW52U3VtO1xuXG4gICAgICAgICAgYS54ICs9IGNvcnJYICogd0E7XG4gICAgICAgICAgYS55ICs9IGNvcnJZICogd0E7XG4gICAgICAgICAgYm4ueCAtPSBjb3JyWCAqIHdCO1xuICAgICAgICAgIGJuLnkgLT0gY29yclkgKiB3QjtcblxuICAgICAgICAgIC8vIEFjY3VtdWxhdGUgdHJ1ZSBlbGFzdGljIGxvYWQgcHJvcG9ydGlvbmFsIHRvIGRpc3BsYWNlbWVudCBjb3JyZWN0aW9uXG4gICAgICAgICAgYmVhbUFjY3VtW2ldICs9IHN0cmV0Y2ggKiBiLnN0aWZmbmVzcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEQuIENvbXB1dGUgc21vb3RoZWQgc2lnbmVkIHN0cmVzcyAmIHRyaWdnZXIgaW5zdGFudGFuZW91cyBzbmFwcGluZyBpZiBvdmVybG9hZGVkXG4gICAgbGV0IGZyYW1lUGVhayA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJlYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5iZWFtc1tpXTtcbiAgICAgIGlmIChiLmJyb2tlbikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGF2Z0NvcnJlY3Rpb24gPSBiZWFtQWNjdW1baV0gLyBTVUJTVEVQUztcbiAgICAgIGNvbnN0IGF4aWFsRm9yY2UgPSBhdmdDb3JyZWN0aW9uICogRk9SQ0VfU0NBTEU7XG4gICAgICBjb25zdCByYXdTdHJlc3MgPVxuICAgICAgICBheGlhbEZvcmNlID49IDBcbiAgICAgICAgICA/IGF4aWFsRm9yY2UgLyBiLm1heFRlbnNpb25cbiAgICAgICAgICA6IGF4aWFsRm9yY2UgLyBiLm1heENvbXByZXNzaW9uOyAvLyBuZWdhdGl2ZSBmb3IgY29tcHJlc3Npb25cblxuICAgICAgLy8gU21vb3RoIGhlYXRtYXAgc2xpZ2h0bHkgd2hpbGUga2VlcGluZyBvdmVybG9hZCByZXNwb25zaXZlXG4gICAgICBiLnN0cmVzcyA9IGIuc3RyZXNzICogMC42NSArIHJhd1N0cmVzcyAqIDAuMzU7XG4gICAgICBjb25zdCBhYnNTdHJlc3MgPSBNYXRoLmFicyhiLnN0cmVzcyk7XG4gICAgICBpZiAoYWJzU3RyZXNzID4gYi5wZWFrU3RyZXNzKSBiLnBlYWtTdHJlc3MgPSBhYnNTdHJlc3M7XG4gICAgICBpZiAoYWJzU3RyZXNzID4gZnJhbWVQZWFrKSBmcmFtZVBlYWsgPSBhYnNTdHJlc3M7XG4gICAgICBpZiAoYWJzU3RyZXNzID4gdGhpcy5wZWFrU3RyZXNzKSB0aGlzLnBlYWtTdHJlc3MgPSBhYnNTdHJlc3M7XG5cbiAgICAgIC8vIEdyYWNlIHBlcmlvZCBvZiAwLjEycyBmb3IgaW5pdGlhbCBzdGF0aWMgc2V0dGxlIGJlZm9yZSBzbmFwcGluZ1xuICAgICAgaWYgKHRoaXMuc2ltVGltZSA+IDAuMTIgJiYgYWJzU3RyZXNzID49IDEuMCkge1xuICAgICAgICBiLmJyb2tlbiA9IHRydWU7XG4gICAgICAgIGIuc25hcFRpbWUgPSB0aGlzLnNpbVRpbWU7XG4gICAgICAgIHRoaXMuc25hcHBlZENvdW50Kys7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLm5vZGVNYXAuZ2V0KGIubm9kZUEpO1xuICAgICAgICBjb25zdCBibiA9IHRoaXMubm9kZU1hcC5nZXQoYi5ub2RlQik7XG4gICAgICAgIGlmIChhICYmIGJuKSB7XG4gICAgICAgICAgc25hcHMucHVzaCh7XG4gICAgICAgICAgICBiZWFtSWQ6IGIuaWQsXG4gICAgICAgICAgICBtYXRlcmlhbDogYi5tYXRlcmlhbCxcbiAgICAgICAgICAgIHg6IChhLnggKyBibi54KSAqIDAuNSxcbiAgICAgICAgICAgIHk6IChhLnkgKyBibi55KSAqIDAuNSxcbiAgICAgICAgICAgIGF4OiBhLngsXG4gICAgICAgICAgICBheTogYS55LFxuICAgICAgICAgICAgYng6IGJuLngsXG4gICAgICAgICAgICBieTogYm4ueSxcbiAgICAgICAgICAgIG1vZGU6IGIuc3RyZXNzID49IDAgPyAndGVuc2lvbicgOiAnY29tcHJlc3Npb24nLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRS4gQ2hlY2sgdHJ1Y2sgd2F0ZXIgc3BsYXNoXG4gICAgaWYgKCF0aGlzLnRydWNrLnNwbGFzaGVkICYmIHRoaXMudHJ1Y2sueSA+IHRoaXMud2F0ZXJZICsgMTIpIHtcbiAgICAgIHRoaXMudHJ1Y2suc3BsYXNoZWQgPSB0cnVlO1xuICAgICAgdGhpcy50cnVjay5pbldhdGVyID0gdHJ1ZTtcbiAgICAgIHNwbGFzaGVkTm93ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgc25hcHMsXG4gICAgICBwZWFrU3RyZXNzOiBmcmFtZVBlYWssXG4gICAgICBzcGxhc2hlZE5vdyxcbiAgICAgIHBpZXJFcm9kZWROb3csXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFRydWNrU3Vic3RlcChzdWJEdDogbnVtYmVyLCBzdWJEdFNxOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ciA9IHRoaXMudHJ1Y2s7XG4gICAgaWYgKHRyLnJlYWNoZWRHb2FsKSB7XG4gICAgICB0ci52eCAqPSAwLjk2O1xuICAgICAgdHIueCArPSB0ci52eCAqIHN1YkR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGhhbGZCYXNlID0gdGhpcy53aGVlbGJhc2UgKiAwLjU7XG4gICAgY29uc3QgY29zQSA9IE1hdGguY29zKHRyLmFuZ2xlKTtcbiAgICBjb25zdCBzaW5BID0gTWF0aC5zaW4odHIuYW5nbGUpO1xuXG4gICAgLy8gQ3VycmVudCB3aGVlbCB3b3JsZCBwb3NpdGlvbnNcbiAgICBjb25zdCByZWFyWCA9IHRyLnggLSBoYWxmQmFzZSAqIGNvc0E7XG4gICAgY29uc3QgcmVhclkgPSB0ci55IC0gaGFsZkJhc2UgKiBzaW5BO1xuICAgIGNvbnN0IGZyb250WCA9IHRyLnggKyBoYWxmQmFzZSAqIGNvc0E7XG4gICAgY29uc3QgZnJvbnRZID0gdHIueSArIGhhbGZCYXNlICogc2luQTtcblxuICAgIGNvbnN0IHJlYXJIaXQgPSB0aGlzLnNhbXBsZVJvYWRTdXJmYWNlKHJlYXJYLCByZWFyWSk7XG4gICAgY29uc3QgZnJvbnRIaXQgPSB0aGlzLnNhbXBsZVJvYWRTdXJmYWNlKGZyb250WCwgZnJvbnRZKTtcblxuICAgIGNvbnN0IGhhc1N1cHBvcnQgPSBCb29sZWFuKHJlYXJIaXQgfHwgZnJvbnRIaXQpO1xuICAgIHRyLm9uUm9hZCA9IGhhc1N1cHBvcnQ7XG5cbiAgICAvLyBEcml2ZSBmb3J3YXJkIHdoZW4gd2hlZWxzIGhhdmUgdHJhY3Rpb25cbiAgICBpZiAoaGFzU3VwcG9ydCAmJiAhdHIuaW5XYXRlcikge1xuICAgICAgY29uc3QgdGFyZ2V0U3BlZWQgPSB0aGlzLmxldmVsLnRydWNrU3BlZWQ7XG4gICAgICB0ci52eCArPSAodGFyZ2V0U3BlZWQgLSB0ci52eCkgKiBNYXRoLm1pbigxLCA1LjUgKiBzdWJEdCk7XG4gICAgfSBlbHNlIGlmICh0ci5pbldhdGVyKSB7XG4gICAgICB0ci52eCAqPSAwLjk4NTtcbiAgICB9XG5cbiAgICB0ci54ICs9IHRyLnZ4ICogc3ViRHQ7XG4gICAgdHIud2hlZWxBbmdsZSArPSAodHIudnggKiBzdWJEdCkgLyAxNDtcblxuICAgIC8vIFJlLXNhbXBsZSBhZnRlciBob3Jpem9udGFsIG1vdmVcbiAgICBjb25zdCBuZXh0UmVhclggPSB0ci54IC0gaGFsZkJhc2UgKiBNYXRoLmNvcyh0ci5hbmdsZSk7XG4gICAgY29uc3QgbmV4dEZyb250WCA9IHRyLnggKyBoYWxmQmFzZSAqIE1hdGguY29zKHRyLmFuZ2xlKTtcbiAgICBjb25zdCBySGl0MiA9IHRoaXMuc2FtcGxlUm9hZFN1cmZhY2UobmV4dFJlYXJYLCB0ci55IC0gaGFsZkJhc2UgKiBNYXRoLnNpbih0ci5hbmdsZSkpO1xuICAgIGNvbnN0IGZIaXQyID0gdGhpcy5zYW1wbGVSb2FkU3VyZmFjZShuZXh0RnJvbnRYLCB0ci55ICsgaGFsZkJhc2UgKiBNYXRoLnNpbih0ci5hbmdsZSkpO1xuXG4gICAgY29uc3QgYXhsZUxvYWQgPSB0aGlzLmxldmVsLnRydWNrTWFzcyAqIEdSQVZJVFkgKiAwLjU7XG5cbiAgICBpZiAockhpdDIgJiYgZkhpdDIpIHtcbiAgICAgIGNvbnN0IG1pZFkgPSAockhpdDIueSArIGZIaXQyLnkpICogMC41O1xuICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKGZIaXQyLnkgLSBySGl0Mi55LCBNYXRoLm1heCgyMCwgbmV4dEZyb250WCAtIG5leHRSZWFyWCkpO1xuICAgICAgdHIudnkgPSAobWlkWSAtIHRyLnkpIC8gTWF0aC5tYXgoc3ViRHQsIDFlLTQpICogMC4yO1xuICAgICAgdHIueSA9IHRyLnkgKiAwLjQgKyBtaWRZICogMC42O1xuICAgICAgdHIuYW5nbGUgPSB0ci5hbmdsZSAqIDAuNyArIHRhcmdldEFuZ2xlICogMC4zO1xuICAgICAgdHIuc3VzcGVuc2lvbk9mZnNldCA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDE4KSAqIDEuMTtcblxuICAgICAgdGhpcy5hcHBseVdoZWVsTG9hZChySGl0Mi5iZWFtLCBySGl0Mi50LCBheGxlTG9hZCwgc3ViRHRTcSk7XG4gICAgICB0aGlzLmFwcGx5V2hlZWxMb2FkKGZIaXQyLmJlYW0sIGZIaXQyLnQsIGF4bGVMb2FkLCBzdWJEdFNxKTtcbiAgICB9IGVsc2UgaWYgKHJIaXQyIHx8IGZIaXQyKSB7XG4gICAgICAvLyBPbmx5IG9uZSBheGxlIHN1cHBvcnRlZCBcdTIwMTQgdHJ1Y2sgYmVnaW5zIHRpcHBpbmcgaW50byB0aGUgZ2FwIVxuICAgICAgY29uc3QgaGl0ID0gKHJIaXQyIHx8IGZIaXQyKSE7XG4gICAgICB0ci52eSArPSBHUkFWSVRZICogMC42NSAqIHN1YkR0O1xuICAgICAgdHIueSArPSB0ci52eSAqIHN1YkR0O1xuICAgICAgaWYgKHRyLnkgPiBoaXQueSArIDgpIHRyLnkgPSBoaXQueSArIDg7XG4gICAgICB0ci5hbmdsZSArPSAockhpdDIgPyAxLjQ1IDogLTEuNDUpICogc3ViRHQ7XG4gICAgICB0aGlzLmFwcGx5V2hlZWxMb2FkKGhpdC5iZWFtLCBoaXQudCwgYXhsZUxvYWQgKiAxLjE1LCBzdWJEdFNxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRnJlZWZhbGwgaW50byB0aGUgcml2ZXIgZ29yZ2VcbiAgICAgIGlmICh0ci55ID4gdGhpcy53YXRlclkpIHtcbiAgICAgICAgdHIudnkgKz0gR1JBVklUWSAqIDAuMjUgKiBzdWJEdDtcbiAgICAgICAgdHIudnkgKj0gMC45NjtcbiAgICAgICAgdHIudnggKz0gKHRoaXMubGV2ZWwucml2ZXJDdXJyZW50U3BlZWQgKiAwLjUgLSB0ci52eCkgKiBzdWJEdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRyLnZ5ICs9IEdSQVZJVFkgKiBzdWJEdDtcbiAgICAgIH1cbiAgICAgIHRyLnkgKz0gdHIudnkgKiBzdWJEdDtcbiAgICAgIHRyLmFuZ2xlICs9IDAuNDUgKiBzdWJEdDtcbiAgICB9XG5cbiAgICB0ci5yZWFyV2hlZWxYID0gdHIueCAtIGhhbGZCYXNlICogTWF0aC5jb3ModHIuYW5nbGUpO1xuICAgIHRyLnJlYXJXaGVlbFkgPSB0ci55IC0gaGFsZkJhc2UgKiBNYXRoLnNpbih0ci5hbmdsZSk7XG4gICAgdHIuZnJvbnRXaGVlbFggPSB0ci54ICsgaGFsZkJhc2UgKiBNYXRoLmNvcyh0ci5hbmdsZSk7XG4gICAgdHIuZnJvbnRXaGVlbFkgPSB0ci55ICsgaGFsZkJhc2UgKiBNYXRoLnNpbih0ci5hbmdsZSk7XG5cbiAgICAvLyBHb2FsIGNoZWNrOiByZWFyIHdoZWVsIHNhZmVseSBvbnRvIHJpZ2h0IGNsaWZmIHJvYWRcbiAgICBpZiAoIXRyLmluV2F0ZXIgJiYgdHIucmVhcldoZWVsWCA+PSB0aGlzLnJpZ2h0Um9hZFggKyAyOCkge1xuICAgICAgdHIucmVhY2hlZEdvYWwgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlXaGVlbExvYWQoXG4gICAgYmVhbTogVHJ1c3NCZWFtIHwgbnVsbCxcbiAgICB0OiBudW1iZXIsXG4gICAgbG9hZEZvcmNlOiBudW1iZXIsXG4gICAgc3ViRHRTcTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICghYmVhbSB8fCBiZWFtLmJyb2tlbikgcmV0dXJuO1xuICAgIGNvbnN0IGEgPSB0aGlzLm5vZGVNYXAuZ2V0KGJlYW0ubm9kZUEpO1xuICAgIGNvbnN0IGIgPSB0aGlzLm5vZGVNYXAuZ2V0KGJlYW0ubm9kZUIpO1xuICAgIGlmICghYSB8fCAhYikgcmV0dXJuO1xuICAgIGNvbnN0IHdBID0gMSAtIHQ7XG4gICAgY29uc3Qgd0IgPSB0O1xuICAgIGlmIChhLmludk1hc3MgPiAwKSBhLnkgKz0gbG9hZEZvcmNlICogd0EgKiBhLmludk1hc3MgKiBzdWJEdFNxO1xuICAgIGlmIChiLmludk1hc3MgPiAwKSBiLnkgKz0gbG9hZEZvcmNlICogd0IgKiBiLmludk1hc3MgKiBzdWJEdFNxO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBCcmlkZ2VTY2VuZSB9IGZyb20gJy4uL3NjZW5lcy9CcmlkZ2VTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIExldmVsQ29uZmlnLCBTYXZlRGF0YSwgVG9vbFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogQnJpZGdlU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGE7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0b3BCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWJhcicpITtcbiAgcHJpdmF0ZSBib3R0b21CYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWJhcicpITtcbiAgcHJpdmF0ZSBsaXZlQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xpdmUtYmFubmVyJykhO1xuICBwcml2YXRlIHJlc3VsdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSBsZXZlbE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLW1vZGFsJykhO1xuXG4gIHByaXZhdGUgbGV2ZWxUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLXRpdGxlJykhO1xuICBwcml2YXRlIGVuZ2luZWVyVGlwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5naW5lZXItdGlwJykhO1xuICBwcml2YXRlIGJ1ZGdldFRleHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidWRnZXQtdGV4dCcpITtcbiAgcHJpdmF0ZSBidWRnZXRGaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnVkZ2V0LWZpbGwnKSE7XG4gIHByaXZhdGUgd2VpZ2h0VGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dlaWdodC10ZXh0JykhO1xuICBwcml2YXRlIHdlaWdodEZpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3ZWlnaHQtZmlsbCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGVzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blVuZG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkxldmVscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1zZWxlY3QtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xvc2VMZXZlbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWxldmVscycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeS1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBsZXZlbExpc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZXZlbC1saXN0JykhO1xuICBwcml2YXRlIHRvb2xCdXR0b25zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnRvb2wtYnRuJykpO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBCcmlkZ2VTY2VuZSwgYXVkaW86IEF1ZGlvTWFuYWdlciwgc2F2ZURhdGE6IFNhdmVEYXRhKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZURhdGE7XG5cbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTY2VuZUV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMudG9vbEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdG9vbCA9IGJ0bi5kYXRhc2V0LnRvb2wgYXMgVG9vbFR5cGU7XG4gICAgICAgIGlmICh0b29sKSB0aGlzLnNjZW5lLnNldFRvb2wodG9vbCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ0blVuZG8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnVuZG8oKSk7XG4gICAgdGhpcy5idG5DbGVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUuY2xlYXJCcmlkZ2UoKSk7XG5cbiAgICB0aGlzLmJ0blRlc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TG9hZFRlc3QoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RvcExvYWRUZXN0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBvbiA9IHRoaXMuc2NlbmUudG9nZ2xlSGludCgpO1xuICAgICAgdGhpcy5idG5IaW50LnN0eWxlLmJvcmRlckNvbG9yID0gb24gPyAnI2ZiYmYyNCcgOiAnJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGV2ZWxzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgICAgdGhpcy5yZW5kZXJMZXZlbExpc3QoKTtcbiAgICAgIHRoaXMubGV2ZWxNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VMZXZlbHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLmxldmVsTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RvcExvYWRUZXN0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgbmV4dElkeCA9IE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLnNjZW5lLmN1cnJlbnRMZXZlbEluZGV4ICsgMSk7XG4gICAgICB0aGlzLnNjZW5lLmxvYWRMZXZlbChuZXh0SWR4LCB0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNjZW5lRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuc2NlbmUuZXZlbnRzQnVzO1xuXG4gICAgYnVzLm9uKCdzY3JlZW4tY2hhbmdlZCcsIChzY3JlZW46IEdhbWVTY3JlZW4pID0+IHtcbiAgICAgIHRoaXMuc3luY1NjcmVlblZpc2liaWxpdHkoc2NyZWVuKTtcbiAgICB9KTtcblxuICAgIGJ1cy5vbignbGV2ZWwtbG9hZGVkJywgKF9pZHg6IG51bWJlciwgbGV2ZWw6IExldmVsQ29uZmlnKSA9PiB7XG4gICAgICB0aGlzLmxldmVsVGl0bGVFbC50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgICB0aGlzLmVuZ2luZWVyVGlwRWwudGV4dENvbnRlbnQgPSBsZXZlbC5lbmdpbmVlclRpcDtcbiAgICAgIHRoaXMuYnRuSGludC5zdHlsZS5ib3JkZXJDb2xvciA9IHRoaXMuc2NlbmUuc2hvd0hpbnQgPyAnI2ZiYmYyNCcgOiAnJztcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICBidXMub24oJ3Rvb2wtY2hhbmdlZCcsICh0b29sOiBUb29sVHlwZSkgPT4ge1xuICAgICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudG9vbCA9PT0gdG9vbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBidXMub24oJ3RpcC11cGRhdGUnLCAobXNnOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuZW5naW5lZXJUaXBFbC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB9KTtcblxuICAgIGJ1cy5vbihcbiAgICAgICd0ZWxlbWV0cnknLFxuICAgICAgKHQ6IHtcbiAgICAgICAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICAgICAgICBidWRnZXRVc2VkOiBudW1iZXI7XG4gICAgICAgIGJ1ZGdldE1heDogbnVtYmVyO1xuICAgICAgICB3ZWlnaHRVc2VkOiBudW1iZXI7XG4gICAgICAgIHdlaWdodExpbWl0OiBudW1iZXI7XG4gICAgICAgIHBlYWtTdHJlc3M6IG51bWJlcjtcbiAgICAgICAgc25hcHBlZENvdW50OiBudW1iZXI7XG4gICAgICAgIGNhblVuZG86IGJvb2xlYW47XG4gICAgICAgIGJlYW1Db3VudDogbnVtYmVyO1xuICAgICAgfSkgPT4ge1xuICAgICAgICB0aGlzLmJ1ZGdldFRleHRFbC50ZXh0Q29udGVudCA9IGAkJHt0LmJ1ZGdldFVzZWR9IC8gJCR7dC5idWRnZXRNYXh9YDtcbiAgICAgICAgY29uc3QgYnVkZ2V0UGN0ID0gTWF0aC5taW4oMTAwLCAodC5idWRnZXRVc2VkIC8gTWF0aC5tYXgoMSwgdC5idWRnZXRNYXgpKSAqIDEwMCk7XG4gICAgICAgIHRoaXMuYnVkZ2V0RmlsbEVsLnN0eWxlLndpZHRoID0gYCR7YnVkZ2V0UGN0fSVgO1xuICAgICAgICBjb25zdCBvdmVyQnVkZ2V0ID0gdC5idWRnZXRVc2VkID4gdC5idWRnZXRNYXg7XG4gICAgICAgIHRoaXMuYnVkZ2V0VGV4dEVsLmNsYXNzTGlzdC50b2dnbGUoJ292ZXInLCBvdmVyQnVkZ2V0KTtcbiAgICAgICAgdGhpcy5idWRnZXRGaWxsRWwuc3R5bGUuYmFja2dyb3VuZCA9IG92ZXJCdWRnZXQgPyAnI2VmNDQ0NCcgOiAnI2Y1OWUwYic7XG5cbiAgICAgICAgdGhpcy53ZWlnaHRUZXh0RWwudGV4dENvbnRlbnQgPSBgJHt0LndlaWdodFVzZWR9IC8gJHt0LndlaWdodExpbWl0fSBrZ2A7XG4gICAgICAgIGNvbnN0IHdlaWdodFBjdCA9IE1hdGgubWluKDEwMCwgKHQud2VpZ2h0VXNlZCAvIE1hdGgubWF4KDEsIHQud2VpZ2h0TGltaXQpKSAqIDEwMCk7XG4gICAgICAgIHRoaXMud2VpZ2h0RmlsbEVsLnN0eWxlLndpZHRoID0gYCR7d2VpZ2h0UGN0fSVgO1xuICAgICAgICBjb25zdCB1bmRlcldlaWdodCA9IHQud2VpZ2h0VXNlZCA8PSB0LndlaWdodExpbWl0O1xuICAgICAgICB0aGlzLndlaWdodFRleHRFbC5jbGFzc0xpc3QudG9nZ2xlKCdib251cycsIHVuZGVyV2VpZ2h0KTtcbiAgICAgICAgdGhpcy53ZWlnaHRUZXh0RWwuY2xhc3NMaXN0LnRvZ2dsZSgnb3ZlcicsICF1bmRlcldlaWdodCk7XG4gICAgICAgIHRoaXMud2VpZ2h0RmlsbEVsLnN0eWxlLmJhY2tncm91bmQgPSB1bmRlcldlaWdodCA/ICcjMzRkMzk5JyA6ICcjZjU5ZTBiJztcblxuICAgICAgICB0aGlzLmJ0blVuZG8uZGlzYWJsZWQgPSAhdC5jYW5VbmRvIHx8IHQuc2NyZWVuICE9PSAncGxheWluZyc7XG4gICAgICAgIHRoaXMuYnRuQ2xlYXIuZGlzYWJsZWQgPSB0LmJlYW1Db3VudCA9PT0gMCB8fCB0LnNjcmVlbiAhPT0gJ3BsYXlpbmcnO1xuXG4gICAgICAgIGlmICh0LnNjcmVlbiA9PT0gJ3Rlc3RpbmcnKSB7XG4gICAgICAgICAgdGhpcy5saXZlQmFubmVyLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgIHQuc25hcHBlZENvdW50ID4gMFxuICAgICAgICAgICAgICA/IGBTVFJVQ1RVUkFMIEZBSUxVUkUgXHUyMDE0ICR7dC5zbmFwcGVkQ291bnR9IE1FTUJFUihTKSBTTkFQUEVEIWBcbiAgICAgICAgICAgICAgOiBgTE9BRCBURVNUIEFDVElWRSBcdTIwMTQgUGVhayBTdHJlc3M6ICR7dC5wZWFrU3RyZXNzfSVgO1xuICAgICAgICAgIHRoaXMubGl2ZUJhbm5lci5zdHlsZS5ib3JkZXJDb2xvciA9XG4gICAgICAgICAgICB0LnNuYXBwZWRDb3VudCA+IDAgPyAnI2VmNDQ0NCcgOiB0LnBlYWtTdHJlc3MgPiA3NSA/ICcjZjU5ZTBiJyA6ICcjMzhiZGY4JztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG5cbiAgICBidXMub24oXG4gICAgICAndGVzdC1yZXN1bHQnLFxuICAgICAgKHJlczoge1xuICAgICAgICB3b246IGJvb2xlYW47XG4gICAgICAgIHJlYXNvbjogc3RyaW5nO1xuICAgICAgICBzdGFyczogbnVtYmVyO1xuICAgICAgICBjb3N0OiBudW1iZXI7XG4gICAgICAgIGJ1ZGdldDogbnVtYmVyO1xuICAgICAgICB3ZWlnaHQ6IG51bWJlcjtcbiAgICAgICAgd2VpZ2h0TGltaXQ6IG51bWJlcjtcbiAgICAgICAgdW5kZXJXZWlnaHQ6IGJvb2xlYW47XG4gICAgICAgIHBlYWtTdHJlc3M6IG51bWJlcjtcbiAgICAgICAgYm9udXM6IG51bWJlcjtcbiAgICAgICAgbGV2ZWxJbmRleDogbnVtYmVyO1xuICAgICAgICBoYXNOZXh0OiBib29sZWFuO1xuICAgICAgfSkgPT4ge1xuICAgICAgICBjb25zdCB0aXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC10aXRsZScpITtcbiAgICAgICAgY29uc3Qgc3RhcnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3RhcnMnKSE7XG4gICAgICAgIGNvbnN0IHN1YkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1zdWJ0aXRsZScpITtcbiAgICAgICAgY29uc3QgY29zdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtY29zdCcpITtcbiAgICAgICAgY29uc3Qgd2VpZ2h0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC13ZWlnaHQnKSE7XG4gICAgICAgIGNvbnN0IHN0cmVzc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RyZXNzJykhO1xuICAgICAgICBjb25zdCBib251c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYm9udXMnKSE7XG5cbiAgICAgICAgdGl0bGVFbC50ZXh0Q29udGVudCA9IHJlcy53b24gPyAnQlJJREdFIENFUlRJRklFRCEnIDogJ0JSSURHRSBGQUlMRUQhJztcbiAgICAgICAgdGl0bGVFbC5jbGFzc05hbWUgPSBgbW9kYWwtdGl0bGUgJHtyZXMud29uID8gJ3dpbicgOiAnZmFpbCd9YDtcbiAgICAgICAgc3RhcnNFbC50ZXh0Q29udGVudCA9IHJlcy53b24gPyAnXHUyNjA1Jy5yZXBlYXQocmVzLnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gcmVzLnN0YXJzKSA6ICdcdTI2MDZcdTI2MDZcdTI2MDYnO1xuICAgICAgICBzdWJFbC50ZXh0Q29udGVudCA9IHJlcy5yZWFzb247XG4gICAgICAgIGNvc3RFbC50ZXh0Q29udGVudCA9IGAkJHtyZXMuY29zdH0gLyAkJHtyZXMuYnVkZ2V0fWA7XG4gICAgICAgIHdlaWdodEVsLnRleHRDb250ZW50ID0gYCR7cmVzLndlaWdodH0gLyAke3Jlcy53ZWlnaHRMaW1pdH0ga2dgO1xuICAgICAgICBzdHJlc3NFbC50ZXh0Q29udGVudCA9IGAke3Jlcy5wZWFrU3RyZXNzfSVgO1xuICAgICAgICBib251c0VsLnRleHRDb250ZW50ID0gcmVzLndvbiA/IGArJCR7cmVzLmJvbnVzfWAgOiAnJDAnO1xuXG4gICAgICAgIHRoaXMuYnRuTmV4dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcmVzLndvbiB8fCAhcmVzLmhhc05leHQpO1xuICAgICAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgICAgIGlmIChyZXMud29uKSB7XG4gICAgICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2F2ZURhdGEubGV2ZWxzW3Jlcy5sZXZlbEluZGV4XTtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLmxldmVsc1tyZXMubGV2ZWxJbmRleF0gPSB7XG4gICAgICAgICAgICBjb21wbGV0ZWQ6IHRydWUsXG4gICAgICAgICAgICBzdGFyczogTWF0aC5tYXgocHJldj8uc3RhcnMgPz8gMCwgcmVzLnN0YXJzKSxcbiAgICAgICAgICAgIGJlc3RDb3N0OiBwcmV2ID8gTWF0aC5taW4ocHJldi5iZXN0Q29zdCwgcmVzLmNvc3QpIDogcmVzLmNvc3QsXG4gICAgICAgICAgICBiZXN0V2VpZ2h0OiBwcmV2ID8gTWF0aC5taW4ocHJldi5iZXN0V2VpZ2h0LCByZXMud2VpZ2h0KSA6IHJlcy53ZWlnaHQsXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLnRvdGFsRnVuZHNFYXJuZWQgKz0gcmVzLmJvbnVzO1xuICAgICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNTY3JlZW5WaXNpYmlsaXR5KHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzVGl0bGUpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuYm90dG9tQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMubGl2ZUJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0ZXN0aW5nJyk7XG5cbiAgICBjb25zdCBpc1Rlc3RpbmcgPSBzY3JlZW4gPT09ICd0ZXN0aW5nJyB8fCBzY3JlZW4gPT09ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5idG5UZXN0LnRleHRDb250ZW50ID0gaXNUZXN0aW5nID8gJ1NUT1AgJiBFRElUJyA6ICdURVNUIEJSSURHRSc7XG4gICAgdGhpcy5idG5UZXN0LmNsYXNzTGlzdC50b2dnbGUoJ3Rlc3RpbmcnLCBpc1Rlc3RpbmcpO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy50b29sQnV0dG9ucykge1xuICAgICAgYnRuLmRpc2FibGVkID0gaXNUZXN0aW5nO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyTGV2ZWxMaXN0KCk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMRVZFTFMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGx2bCA9IExFVkVMU1tpXTtcbiAgICAgIGNvbnN0IHByb2cgPSB0aGlzLnNhdmVEYXRhLmxldmVsc1tpXTtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgbGV2ZWwtaXRlbS1idG4ke2kgPT09IHRoaXMuc2NlbmUuY3VycmVudExldmVsSW5kZXggPyAnIGN1cnJlbnQnIDogJyd9YDtcbiAgICAgIGNvbnN0IHN0YXJzID0gcHJvZz8uY29tcGxldGVkID8gJ1x1MjYwNScucmVwZWF0KHByb2cuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBwcm9nLnN0YXJzKSA6ICdcdTI2MDZcdTI2MDZcdTI2MDYnO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjE1cHg7XCI+JHtsdmwubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtaXRlbS1tZXRhXCI+QnVkZ2V0ICQke2x2bC5idWRnZXR9IFx1MDBCNyBXZWlnaHQgQm9udXMgJHtsdmwud2VpZ2h0TGltaXRLZ31rZzwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImNvbG9yOiNmYmJmMjQ7Zm9udC1zaXplOjE2cHg7bGV0dGVyLXNwYWNpbmc6MnB4O1wiPiR7c3RhcnN9PC9kaXY+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgICAgIHRoaXMubGV2ZWxNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY2VuZS5sb2FkTGV2ZWwoaSwgdHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMubGV2ZWxMaXN0RWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxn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O0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUE7QUFBQSxRQUUvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUMvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLFFBQVE7QUFBQSxRQUNoRCxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQTtBQUFBLFFBRS9DLEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBO0FBQUEsUUFFaEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxPQUFPO0FBQUEsUUFDakQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxRQUFRO0FBQUEsUUFDbEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxPQUFPO0FBQUEsTUFDbkQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsU0FBUztBQUFBLFFBQ1AsRUFBRSxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDZixFQUFFLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUNmLEVBQUUsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQ2YsRUFBRSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDaEIsRUFBRSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDaEIsRUFBRSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFFBQVE7QUFBQSxNQUNSLGVBQWU7QUFBQSxNQUNmLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLG1CQUFtQjtBQUFBLE1BQ25CLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQTtBQUFBLFFBRVQsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDL0MsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUE7QUFBQSxRQUVoRCxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLFFBQVE7QUFBQSxRQUNoRCxFQUFFLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLFFBQVE7QUFBQTtBQUFBLFFBRWpELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsUUFBUTtBQUFBLFFBQ2pELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsUUFBUTtBQUFBLFFBQ2xELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsUUFBUTtBQUFBLFFBQ2xELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLFVBQVUsUUFBUTtBQUFBLFFBQ2xELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsT0FBTztBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBO0FBQUEsUUFFbEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxPQUFPO0FBQUEsTUFDbEQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsU0FBUztBQUFBLFFBQ1AsRUFBRSxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDZixFQUFFLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUNmLEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxRQUFRLE1BQU0sa0JBQWtCLEdBQUc7QUFBQSxRQUNuRCxFQUFFLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxRQUNoQixFQUFFLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLE1BQ1IsZUFBZTtBQUFBLE1BQ2YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osbUJBQW1CO0FBQUEsTUFDbkIsYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBO0FBQUEsUUFFVCxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUMvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUMvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUMvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUMvQyxFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQSxRQUNoRCxFQUFFLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxVQUFVLE9BQU87QUFBQTtBQUFBLFFBRWpELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBLFFBQ2hELEVBQUUsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBLFFBQ2hELEVBQUUsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLFVBQVUsUUFBUTtBQUFBO0FBQUEsUUFFbEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxRQUFRO0FBQUEsUUFDakQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDaEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsVUFBVSxPQUFPO0FBQUEsUUFDaEQsRUFBRSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJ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QUFBQSxVQUNqQyxhQUFhLEtBQUssTUFBTSxZQUFZLE9BQU8sTUFBTTtBQUFBLFVBQ2pELFFBQVE7QUFBQSxZQUNOLEdBQUcsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUFBLFlBQ2xCLEdBQUcsS0FBSyxNQUFNLEdBQUcsQ0FBQztBQUFBLFlBQ2xCLGFBQWEsR0FBRztBQUFBLFlBQ2hCLFNBQVMsR0FBRztBQUFBLFVBQ2Q7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxJQUFJO0FBQ2YsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHNCQUFZLGVBQWUsRUFBRTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFdBQVc7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFdBQVc7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsV0FBVyxPQUFlO0FBQ3hCLG9CQUFZLFVBQVUsT0FBTyxJQUFJO0FBQUEsTUFDbkM7QUFBQSxNQUNBLGlCQUFpQjtBQUNmLG9CQUFZLGVBQWU7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLG9CQUFZLGNBQWM7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsV0FBVztBQUNULG9CQUFZLGFBQWE7QUFBQSxNQUMzQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
