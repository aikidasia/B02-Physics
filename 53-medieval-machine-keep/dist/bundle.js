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

  // ../tmp/pf-build-phaser-shim-3kIqB5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-3kIqB5/phaser-global-shim.cjs"(exports, module) {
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

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    init(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      if (!this.bgm) {
        this.bgm = new import_howler.Howl({
          src: ["assets/audio/medieval_theme.mp3"],
          loop: true,
          volume: 0.34,
          preload: true
        });
      }
      const sfxDefs = {
        clunk: { path: "assets/audio/sfx_clunk.wav", vol: 0.72 },
        creak: { path: "assets/audio/sfx_creak.wav", vol: 0.55 },
        rope: { path: "assets/audio/sfx_rope.wav", vol: 0.55 },
        parchment: { path: "assets/audio/sfx_parchment.wav", vol: 0.5 },
        snap: { path: "assets/audio/sfx_snap.wav", vol: 0.52 },
        strain: { path: "assets/audio/sfx_strain.wav", vol: 0.62 },
        fanfare: { path: "assets/audio/sfx_fanfare.wav", vol: 0.68 },
        crumble: { path: "assets/audio/sfx_crumble.wav", vol: 0.65 }
      };
      for (const [name, cfg] of Object.entries(sfxDefs)) {
        if (!this.sfx[name]) {
          this.sfx[name] = new import_howler.Howl({
            src: [cfg.path],
            volume: cfg.vol,
            preload: true
          });
        }
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    }
    play(name, rate = 1) {
      if (this.muted) return;
      if (!this.unlocked) {
        this.unlocked = true;
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      }
      const sound = this.sfx[name];
      if (sound) {
        const id = sound.play();
        if (rate !== 1) {
          sound.rate(rate, id);
        }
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
  var soundManager = new SoundManager();

  // src/platform.ts
  var STORAGE_KEY = "medieval_machine_keep_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    unlockedLevel: 1,
    bestScore: 0,
    starsByLevel: {},
    muted: false
  };
  function normalizeSave(parsed) {
    if (!parsed || typeof parsed !== "object") {
      return { ...DEFAULT_SAVE, starsByLevel: {} };
    }
    return {
      unlockedLevel: typeof parsed.unlockedLevel === "number" ? Math.max(1, parsed.unlockedLevel) : 1,
      bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
      starsByLevel: parsed.starsByLevel && typeof parsed.starsByLevel === "object" ? { ...parsed.starsByLevel } : {},
      muted: Boolean(parsed.muted)
    };
  }
  async function loadSaveData() {
    if (window.pillowfort?.storage?.get) {
      try {
        const result = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) return normalizeSave(result);
      } catch {
      }
    }
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryStore.get(STORAGE_KEY) ?? null;
    }
    if (!raw) return { ...DEFAULT_SAVE, starsByLevel: {} };
    try {
      return normalizeSave(JSON.parse(raw));
    } catch {
      return { ...DEFAULT_SAVE, starsByLevel: {} };
    }
  }
  async function persistSaveData(data) {
    if (window.pillowfort?.storage?.set) {
      try {
        await window.pillowfort.storage.set(STORAGE_KEY, data);
        return;
      } catch {
      }
    }
    const serialized = JSON.stringify(data);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      memoryStore.set(STORAGE_KEY, serialized);
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }
  function vibrateLight(ms = 14) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const w = this.scale.width;
      const h = this.scale.height;
      const barBg = this.add.graphics();
      barBg.fillStyle(2825490, 1);
      barBg.fillRect(0, 0, w, h);
      const progressBox = this.add.graphics();
      progressBox.fillStyle(4861981, 0.9);
      progressBox.fillRoundedRect(w / 2 - 160, h / 2 - 14, 320, 28, 8);
      progressBox.lineStyle(2, 13933354, 1);
      progressBox.strokeRoundedRect(w / 2 - 160, h / 2 - 14, 320, 28, 8);
      const progressBar = this.add.graphics();
      const loadingText = this.add.text(w / 2, h / 2 - 38, "Unrolling Parchment Blueprints...", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "22px",
        color: "#f6e8c8"
      }).setOrigin(0.5);
      this.load.on("progress", (value) => {
        progressBar.clear();
        progressBar.fillStyle(13933354, 1);
        progressBar.fillRoundedRect(w / 2 - 154, h / 2 - 8, 308 * value, 16, 5);
      });
      this.load.on("complete", () => {
        progressBar.destroy();
        progressBox.destroy();
        loadingText.destroy();
      });
      this.load.image("castle_keep_bg", "assets/backgrounds/castle_keep_bg.png");
      this.load.image("castle_keep_wall", "assets/sprites/castle_keep_wall.png");
      this.load.image("builder", "assets/sprites/builder.png");
      this.load.image("master_builder", "assets/sprites/master_builder.png");
      this.load.image("stone_block", "assets/sprites/stone_block.png");
      this.load.image("fulcrum_wedge", "assets/sprites/fulcrum_wedge.png");
      this.load.image("pulley_wheel", "assets/sprites/pulley_wheel.png");
      this.load.image("wooden_beam", "assets/sprites/wooden_beam.png");
      this.load.image("lifting_wedge", "assets/sprites/lifting_wedge.png");
      this.load.spritesheet("builder_heave", "assets/sprites/builder_heave_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      if (!this.anims.exists("builder_idle_anim")) {
        this.anims.create({
          key: "builder_idle_anim",
          frames: this.anims.generateFrameNumbers("builder_heave", { frames: [0, 1, 2, 1] }),
          frameRate: 4,
          repeat: -1
        });
      }
      if (!this.anims.exists("builder_heave_anim")) {
        this.anims.create({
          key: "builder_heave_anim",
          frames: this.anims.generateFrameNumbers("builder_heave", { start: 4, end: 22 }),
          frameRate: 12,
          repeat: -1
        });
      }
      const defaultSave = {
        unlockedLevel: 1,
        bestScore: 0,
        starsByLevel: {},
        muted: false
      };
      this.registry.set("saveData", defaultSave);
      soundManager.init(false);
      loadSaveData().then((loaded) => {
        this.registry.set("saveData", loaded);
        if (loaded.muted && !soundManager.isMuted()) {
          soundManager.toggleMute();
        }
      }).catch(() => {
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVER_NOTCHES = [
    { effortArm: 2, loadArm: 6, ma: 0.33, normX: 0.25 },
    { effortArm: 3, loadArm: 5, ma: 0.6, normX: 0.375 },
    { effortArm: 4, loadArm: 4, ma: 1, normX: 0.5 },
    { effortArm: 5, loadArm: 3, ma: 1.67, normX: 0.625 },
    { effortArm: 6, loadArm: 3, ma: 2, normX: 0.67 },
    { effortArm: 6, loadArm: 2, ma: 3, normX: 0.75 },
    { effortArm: 8, loadArm: 2, ma: 4, normX: 0.82 }
  ];
  var PULLEY_TIERS = [
    { level: 0, label: "Fixed Pulley (1\xD7)", movableCount: 0, supportingStrands: 1, ma: 1 },
    { level: 1, label: "1 Movable Loop (2\xD7)", movableCount: 1, supportingStrands: 2, ma: 2 },
    { level: 2, label: "2 Movable Loops (4\xD7)", movableCount: 2, supportingStrands: 4, ma: 4 },
    { level: 3, label: "3 Movable Loops (6\xD7)", movableCount: 3, supportingStrands: 6, ma: 6 }
  ];
  var RAMP_TIERS = [
    { index: 0, label: "Steep (1.5\xD7)", lengthUnits: 1.5, heightUnits: 1, ma: 1.5, footX: 670 },
    { index: 1, label: "Medium (2.0\xD7)", lengthUnits: 2, heightUnits: 1, ma: 2, footX: 575 },
    { index: 2, label: "Gentle (3.0\xD7)", lengthUnits: 3, heightUnits: 1, ma: 3, footX: 455 },
    { index: 3, label: "Long (4.0\xD7)", lengthUnits: 4, heightUnits: 1, ma: 4, footX: 335 }
  ];
  var LEVELS = [
    {
      id: 1,
      title: "I. The Great Lever",
      shortTitle: "Lv 1: Lever",
      subtitle: "Slide the fulcrum closer to the stone to multiply builder force.",
      machineMode: "lever",
      blockWeight: 6,
      crewCount: 2,
      timeLimit: 75,
      targetHeightRatio: 0.36,
      initialFulcrumIndex: 2,
      // MA 1.0x
      optimalFulcrumIndex: 5,
      // MA 3.0x (6/2)
      hintText: "Move the fulcrum right to Notch 6 (Effort 6 / Load 2 = 3.0\xD7 MA)."
    },
    {
      id: 2,
      title: "II. Pulley Rigging",
      shortTitle: "Lv 2: Pulleys",
      subtitle: "Add movable pulley loops to halve effort & double rope pulled.",
      machineMode: "pulley",
      blockWeight: 8,
      crewCount: 2,
      timeLimit: 75,
      targetHeightRatio: 0.56,
      initialPulleyLevel: 0,
      // Fixed 1x
      optimalPulleyLevel: 2,
      // 4x (2 movable loops)
      hintText: "Rig 2 Movable Pulley Loops (4 supporting strands = 4.0\xD7 MA)."
    },
    {
      id: 3,
      title: "III. Ramp & Wedge",
      shortTitle: "Lv 3: Ramp",
      subtitle: "Extend the wooden ramp for a gentler slope and drive the wedge.",
      machineMode: "ramp_wedge",
      blockWeight: 9,
      crewCount: 3,
      timeLimit: 80,
      targetHeightRatio: 0.44,
      initialRampIndex: 0,
      // 1.5x
      needsWedge: true,
      optimalRampIndex: 2,
      // 3.0x
      optimalWedge: true,
      hintText: "Extend the ramp to 3.0\xD7 length and set the Lifting Wedge under the stone."
    },
    {
      id: 4,
      title: "IV. Compound Contraption",
      shortTitle: "Lv 4: Compound",
      subtitle: "Combine Lever + Pulley! Mechanical Advantages multiply together.",
      machineMode: "compound_lever_pulley",
      blockWeight: 16,
      crewCount: 2,
      timeLimit: 90,
      targetHeightRatio: 0.62,
      initialFulcrumIndex: 2,
      // 1.0x
      initialPulleyLevel: 0,
      // 1.0x
      optimalFulcrumIndex: 4,
      // 2.0x
      optimalPulleyLevel: 2,
      // 4.0x => 2 * 4 = 8.0x
      hintText: "Multiply MA: set Lever to 2.0\xD7 and Pulleys to 4.0\xD7 (2 \xD7 4 = 8.0\xD7 MA)."
    },
    {
      id: 5,
      title: "V. Grand Keep Keystone",
      shortTitle: "Lv 5: Keystone",
      subtitle: "Hoist the giant keystone using Ramp, Pulleys, and Keystone Wedge!",
      machineMode: "grand_keep",
      blockWeight: 24,
      crewCount: 3,
      timeLimit: 100,
      targetHeightRatio: 0.72,
      initialRampIndex: 0,
      // 1.5x
      initialPulleyLevel: 0,
      // 1.0x
      needsWedge: true,
      optimalRampIndex: 1,
      // 2.0x
      optimalPulleyLevel: 2,
      // 4.0x
      optimalWedge: true,
      // x1.25 => 10.0x
      hintText: "Set Ramp to 2.0\xD7+, Pulleys to 4.0\xD7, and place the Keystone Wedge!"
    }
  ];
  function evaluateContraption(level, fulcrumIndex, pulleyLevel, rampIndex, wedgePlaced) {
    let leverMA = 1;
    let pulleyMA = 1;
    let rampMA = 1;
    let wedgeBonus = 1;
    let formulaText = "";
    const notch = LEVER_NOTCHES[Math.max(0, Math.min(LEVER_NOTCHES.length - 1, fulcrumIndex))];
    const pulley = PULLEY_TIERS[Math.max(0, Math.min(PULLEY_TIERS.length - 1, pulleyLevel))];
    const ramp = RAMP_TIERS[Math.max(0, Math.min(RAMP_TIERS.length - 1, rampIndex))];
    switch (level.machineMode) {
      case "lever":
        leverMA = notch.ma;
        formulaText = `Effort ${notch.effortArm} \xF7 Load ${notch.loadArm} = ${leverMA.toFixed(1)}\xD7`;
        break;
      case "pulley":
        pulleyMA = pulley.ma;
        formulaText = `${pulley.supportingStrands} Rope Strand${pulley.supportingStrands > 1 ? "s" : ""} = ${pulleyMA.toFixed(1)}\xD7`;
        break;
      case "ramp_wedge":
        rampMA = ramp.ma;
        wedgeBonus = wedgePlaced ? 1.2 : 1;
        formulaText = wedgePlaced ? `Ramp ${ramp.lengthUnits.toFixed(1)}\xD7 \xD7 Wedge 1.2\xD7 = ${(rampMA * wedgeBonus).toFixed(1)}\xD7` : `Ramp ${ramp.lengthUnits.toFixed(1)}\xF71 = ${rampMA.toFixed(1)}\xD7 (No Wedge)`;
        break;
      case "compound_lever_pulley":
        leverMA = notch.ma;
        pulleyMA = pulley.ma;
        formulaText = `Lever ${leverMA.toFixed(1)}\xD7 \xD7 Pulley ${pulleyMA.toFixed(1)}\xD7 = ${(leverMA * pulleyMA).toFixed(1)}\xD7`;
        break;
      case "grand_keep":
        rampMA = ramp.ma;
        pulleyMA = pulley.ma;
        wedgeBonus = wedgePlaced ? 1.25 : 1;
        formulaText = `Ramp ${rampMA.toFixed(1)}\xD7 \xD7 Pulley ${pulleyMA.toFixed(1)}\xD7${wedgePlaced ? " \xD7 Wedge" : ""} = ${(rampMA * pulleyMA * wedgeBonus).toFixed(1)}\xD7`;
        break;
    }
    const ma = Math.round(leverMA * pulleyMA * rampMA * wedgeBonus * 100) / 100;
    const requiredEffort = level.blockWeight / ma;
    const wedgeMissing = Boolean(level.needsWedge && !wedgePlaced);
    const canLift = !wedgeMissing && level.crewCount * ma >= level.blockWeight - 0.01;
    const distanceMultiplier = Math.max(1, Math.round(ma * 10) / 10);
    return {
      ma,
      leverMA,
      pulleyMA,
      rampMA,
      wedgeBonus,
      requiredEffort,
      availableCrew: level.crewCount,
      distanceMultiplier,
      canLift,
      wedgeMissing,
      formulaText
    };
  }

  // src/ui/ParchmentTheme.ts
  var PALETTE = {
    parchmentLight: 16181448,
    parchmentMid: 15324067,
    parchmentDark: 13808508,
    inkDark: 3284754,
    inkMid: 6044708,
    inkHex: "#321f12",
    inkMidHex: "#5c3c24",
    gold: 13933354,
    goldBright: 16041038,
    goldHex: "#b37b16",
    crimson: 11087400,
    crimsonBright: 13187891,
    crimsonHex: "#9e241e",
    cobalt: 2773378,
    cobaltBright: 3894952,
    cobaltHex: "#254a78",
    emerald: 2846271,
    emeraldHex: "#236636",
    timber: 8080424,
    rope: 12160338
  };
  var FONT_DISPLAY = "MedievalSharp, Georgia, serif";
  var FONT_BODY = "Spectral, Georgia, serif";
  function drawParchmentPanel(g, x, y, w, h, radius = 10, fillColor = PALETTE.parchmentLight, borderColor = PALETTE.inkDark) {
    g.fillStyle(1970440, 0.28);
    g.fillRoundedRect(x + 3, y + 4, w, h, radius);
    g.fillStyle(fillColor, 0.96);
    g.fillRoundedRect(x, y, w, h, radius);
    g.fillStyle(16775658, 0.45);
    g.fillRoundedRect(x + 3, y + 3, w - 6, Math.min(18, h * 0.25), Math.max(4, radius - 3));
    g.lineStyle(2.5, borderColor, 1);
    g.strokeRoundedRect(x, y, w, h, radius);
    g.lineStyle(1, PALETTE.gold, 0.65);
    g.strokeRoundedRect(x + 4, y + 4, w - 8, h - 8, Math.max(3, radius - 3));
  }
  function createParchmentButton(scene, x, y, w, h, text, onClick, options) {
    const baseFill = options?.fill ?? PALETTE.parchmentMid;
    let currentFill = baseFill;
    const hoverFill = options?.hoverFill ?? PALETTE.goldBright;
    const textColor = options?.textColor ?? PALETTE.inkHex;
    const fontSize = options?.fontSize ?? "18px";
    const fontFamily = options?.fontFamily ?? FONT_DISPLAY;
    const radius = options?.radius ?? 8;
    const container = scene.add.container(x, y);
    const bg = scene.add.graphics();
    let isEnabled = true;
    const redraw = (fill, pressed = false) => {
      bg.clear();
      const ox = -w / 2;
      const oy = -h / 2 + (pressed ? 2 : 0);
      bg.fillStyle(1970440, pressed ? 0.15 : 0.3);
      bg.fillRoundedRect(ox + 2, oy + (pressed ? 1 : 3), w, h, radius);
      bg.fillStyle(fill, isEnabled ? 1 : 0.55);
      bg.fillRoundedRect(ox, oy, w, h, radius);
      bg.lineStyle(2, PALETTE.inkDark, isEnabled ? 1 : 0.5);
      bg.strokeRoundedRect(ox, oy, w, h, radius);
      bg.lineStyle(1, 16774356, 0.45);
      bg.strokeRoundedRect(ox + 3, oy + 3, w - 6, h - 6, Math.max(2, radius - 2));
    };
    redraw(currentFill);
    const label = scene.add.text(0, 0, text, {
      fontFamily,
      fontSize,
      color: textColor,
      fontStyle: "bold",
      align: "center"
    }).setOrigin(0.5);
    container.add([bg, label]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on("pointerover", () => {
      if (!isEnabled) return;
      redraw(hoverFill, false);
    });
    container.on("pointerout", () => {
      redraw(currentFill, false);
    });
    container.on("pointerdown", () => {
      if (!isEnabled) return;
      redraw(hoverFill, true);
      label.setY(2);
    });
    container.on("pointerup", () => {
      if (!isEnabled) return;
      redraw(currentFill, false);
      label.setY(0);
      onClick();
    });
    return {
      container,
      bg,
      label,
      setEnabled(enabled) {
        isEnabled = enabled;
        label.setAlpha(enabled ? 1 : 0.55);
        redraw(currentFill, false);
      },
      setText(nextText) {
        label.setText(nextText);
      },
      setFill(fill) {
        currentFill = fill;
        redraw(currentFill, false);
      }
    };
  }

  // src/scenes/GameScene.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var GROUND_Y = 540;
  var LEVER_LEFT_X = 250;
  var LEVER_RIGHT_X = 810;
  var GameScene = class extends import_phaser2.default.Scene {
    levelIndex = 0;
    level;
    score = 0;
    blueprintsLeft = 2;
    timeRemaining = 75;
    screenState = "playing";
    // Machine state
    fulcrumIndex = 2;
    pulleyLevel = 0;
    rampIndex = 0;
    wedgePlaced = false;
    blueprintActive = false;
    metrics;
    // Simulation state
    isSimulating = false;
    simSucceeded = false;
    simProgress = 0;
    simDuration = 2.1;
    strainElapsed = 0;
    elapsed = 0;
    tremorTimer = 0;
    gamepadCooldown = 0;
    // Drag state
    draggingFulcrum = false;
    draggingRamp = false;
    // Visuals
    bgImage;
    keepWall;
    gridGfx;
    machineGfx;
    blueprintGfx;
    targetGfx;
    particleGfx;
    stoneBlock;
    stoneWeightText;
    fulcrumSprite;
    beamSprite;
    wedgeSprite;
    upperPulleys = [];
    lowerPulleys = [];
    builders = [];
    // HUD elements
    timerBarGfx;
    timerText;
    scoreText;
    blueprintBtn;
    muteBtn;
    heaveBtn;
    wedgeBtn;
    // Telemetry text
    loadCrewText;
    maText;
    formulaText;
    effortText;
    tradeoffText;
    // Feedback toast
    toastContainer;
    toastBg;
    toastText;
    toastTimer = 0;
    // Modal container
    modalContainer;
    // Particles
    dustParticles = [];
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      const requestedId = data?.levelId ?? 1;
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, requestedId - 1));
      this.level = LEVELS[this.levelIndex];
      this.score = data?.score ?? 0;
      this.blueprintsLeft = data?.blueprintsLeft ?? 2;
      this.timeRemaining = this.level.timeLimit;
      this.screenState = "playing";
      this.fulcrumIndex = this.level.initialFulcrumIndex ?? 2;
      this.pulleyLevel = this.level.initialPulleyLevel ?? 0;
      this.rampIndex = this.level.initialRampIndex ?? 0;
      this.wedgePlaced = false;
      this.blueprintActive = false;
      this.isSimulating = false;
      this.simSucceeded = false;
      this.simProgress = 0;
      this.strainElapsed = 0;
      this.elapsed = 0;
      this.tremorTimer = 0;
      this.draggingFulcrum = false;
      this.draggingRamp = false;
      this.toastTimer = 0;
      this.upperPulleys = [];
      this.lowerPulleys = [];
      this.builders = [];
      this.dustParticles = [];
      this.modalContainer = void 0;
      this.fulcrumSprite = void 0;
      this.beamSprite = void 0;
      this.wedgeSprite = void 0;
      this.wedgeBtn = void 0;
    }
    create() {
      this.cameras.main.setBackgroundColor("#d8c092");
      this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, "castle_keep_bg").setDepth(0);
      this.keepWall = this.add.image(1110, 325, "castle_keep_wall").setDisplaySize(285, 560).setDepth(3);
      this.gridGfx = this.add.graphics().setDepth(2);
      this.targetGfx = this.add.graphics().setDepth(4);
      this.machineGfx = this.add.graphics().setDepth(6);
      this.blueprintGfx = this.add.graphics().setDepth(14);
      this.particleGfx = this.add.graphics().setDepth(18);
      this.drawBlueprintGrid();
      this.buildArenaSprites();
      this.buildTopHud();
      this.buildBottomTray();
      this.buildToast();
      this.bindInputs();
      this.recomputeMetrics();
      this.redrawScene();
      this.syncHandle();
      this.showToast(this.level.subtitle, 4);
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    getTargetSlotPos() {
      const minY = 205;
      const maxY = 425;
      const y = maxY - (maxY - minY) * this.level.targetHeightRatio;
      return { x: 964, y };
    }
    getLeverNotchX(index) {
      const clamped = Math.max(0, Math.min(LEVER_NOTCHES.length - 1, index));
      return LEVER_LEFT_X + (LEVER_RIGHT_X - LEVER_LEFT_X) * LEVER_NOTCHES[clamped].normX;
    }
    drawBlueprintGrid() {
      const g = this.gridGfx;
      g.clear();
      g.fillStyle(9337954, 0.72);
      g.fillRect(0, GROUND_Y, WORLD_W, 30);
      g.lineStyle(2.5, PALETTE.inkDark, 0.85);
      g.lineBetween(0, GROUND_Y, WORLD_W, GROUND_Y);
      g.lineStyle(1, PALETTE.inkMid, 0.14);
      for (let x = 140; x <= 940; x += 40) {
        g.lineBetween(x, 86, x, GROUND_Y);
      }
      for (let y = 100; y <= GROUND_Y; y += 40) {
        g.lineBetween(140, y, 940, y);
      }
      g.lineStyle(2, PALETTE.inkMid, 0.35);
      for (let x = 160; x <= 920; x += 80) {
        g.lineBetween(x, GROUND_Y - 5, x, GROUND_Y + 5);
      }
    }
    buildArenaSprites() {
      const mode = this.level.machineMode;
      const hasLever = mode === "lever" || mode === "compound_lever_pulley";
      const hasPulley = mode === "pulley" || mode === "compound_lever_pulley" || mode === "grand_keep";
      const hasWedge = Boolean(this.level.needsWedge);
      const target = this.getTargetSlotPos();
      this.add.text(target.x, target.y, "TARGET\nSLOT", {
        fontFamily: FONT_DISPLAY,
        fontSize: "15px",
        color: "#f4c44e",
        stroke: "#2b1d12",
        strokeThickness: 3,
        align: "center"
      }).setOrigin(0.5).setDepth(5);
      this.stoneBlock = this.add.image(810, GROUND_Y - 46, "stone_block").setScale(0.38).setDepth(9);
      this.stoneWeightText = this.add.text(810, GROUND_Y - 40, `${this.level.blockWeight} F`, {
        fontFamily: FONT_DISPLAY,
        fontSize: "20px",
        color: "#fff6e0",
        stroke: "#2b1d12",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(10);
      if (hasLever) {
        this.beamSprite = this.add.image(530, GROUND_Y - 68, "wooden_beam").setDisplaySize(LEVER_RIGHT_X - LEVER_LEFT_X + 50, 34).setDepth(8);
        this.fulcrumSprite = this.add.image(this.getLeverNotchX(this.fulcrumIndex), GROUND_Y - 30, "fulcrum_wedge").setScale(0.28).setDepth(9).setInteractive({ useHandCursor: true, draggable: false });
        this.fulcrumSprite.on("pointerdown", () => {
          if (this.screenState !== "playing" || this.isSimulating) return;
          this.draggingFulcrum = true;
          soundManager.unlockAndStartBgm();
        });
        LEVER_NOTCHES.forEach((_, idx) => {
          const nx = this.getLeverNotchX(idx);
          const zone = this.add.zone(nx, GROUND_Y - 22, 54, 62).setInteractive({ useHandCursor: true }).setDepth(11);
          zone.on("pointerdown", () => {
            if (this.screenState !== "playing" || this.isSimulating) return;
            soundManager.unlockAndStartBgm();
            this.setFulcrum(idx);
            this.draggingFulcrum = true;
          });
        });
      }
      if (hasPulley) {
        for (let i = 0; i < 3; i++) {
          const up = this.add.image(820, 155, "pulley_wheel").setScale(0.22).setDepth(10).setVisible(false);
          this.upperPulleys.push(up);
          const low = this.add.image(820, 420, "pulley_wheel").setScale(0.2).setDepth(10).setVisible(false);
          this.lowerPulleys.push(low);
        }
        const craneZone = this.add.zone(835, 165, 170, 95).setInteractive({ useHandCursor: true }).setDepth(12);
        craneZone.on("pointerdown", () => {
          if (this.screenState !== "playing" || this.isSimulating) return;
          soundManager.unlockAndStartBgm();
          this.setPulleyLevel((this.pulleyLevel + 1) % PULLEY_TIERS.length);
        });
      }
      if (mode === "ramp_wedge" || mode === "grand_keep") {
        RAMP_TIERS.forEach((tier, idx) => {
          const zone = this.add.zone(tier.footX, GROUND_Y - 12, 86, 62).setInteractive({ useHandCursor: true }).setDepth(11);
          zone.on("pointerdown", () => {
            if (this.screenState !== "playing" || this.isSimulating) return;
            soundManager.unlockAndStartBgm();
            this.setRampIndex(idx);
            this.draggingRamp = true;
          });
        });
      }
      if (hasWedge) {
        this.wedgeSprite = this.add.image(500, GROUND_Y - 18, "lifting_wedge").setScale(0.28).setDepth(10).setAlpha(0.32).setInteractive({ useHandCursor: true });
        this.wedgeSprite.on("pointerdown", () => {
          if (this.screenState !== "playing" || this.isSimulating) return;
          soundManager.unlockAndStartBgm();
          this.toggleWedge();
        });
      }
      for (let i = 0; i < this.level.crewCount; i++) {
        const b = this.add.sprite(200 + i * 44, GROUND_Y, "builder_heave", 0).setOrigin(0.5, 1).setScale(0.45).setDepth(11);
        b.play("builder_idle_anim");
        this.builders.push(b);
      }
    }
    buildTopHud() {
      const hudGfx = this.add.graphics().setDepth(20);
      drawParchmentPanel(hudGfx, 68, 8, 1200, 62, 10, PALETTE.parchmentLight);
      const prevBtn = createParchmentButton(
        this,
        98,
        39,
        38,
        38,
        "\u25C4",
        () => {
          const prev = this.levelIndex > 0 ? this.levelIndex : LEVELS.length;
          this.switchLevel(prev);
        },
        { fontSize: "18px", radius: 6 }
      );
      prevBtn.container.setDepth(22);
      this.add.text(255, 39, this.level.title, {
        fontFamily: FONT_DISPLAY,
        fontSize: "21px",
        color: PALETTE.inkHex
      }).setOrigin(0.5).setDepth(22);
      const nextBtn = createParchmentButton(
        this,
        412,
        39,
        38,
        38,
        "\u25BA",
        () => {
          const next = (this.levelIndex + 1) % LEVELS.length + 1;
          this.switchLevel(next);
        },
        { fontSize: "18px", radius: 6 }
      );
      nextBtn.container.setDepth(22);
      this.add.text(468, 22, "FOUNDATION TIMER", {
        fontFamily: FONT_DISPLAY,
        fontSize: "13px",
        color: PALETTE.inkMidHex
      }).setOrigin(0, 0.5).setDepth(22);
      this.timerBarGfx = this.add.graphics().setDepth(22);
      this.timerText = this.add.text(722, 39, `${Math.ceil(this.timeRemaining)}s`, {
        fontFamily: FONT_DISPLAY,
        fontSize: "21px",
        color: PALETTE.inkHex
      }).setOrigin(0.5).setDepth(22);
      this.scoreText = this.add.text(838, 39, `SCORE: ${this.score}`, {
        fontFamily: FONT_DISPLAY,
        fontSize: "18px",
        color: PALETTE.cobaltHex
      }).setOrigin(0.5).setDepth(22);
      this.blueprintBtn = createParchmentButton(
        this,
        988,
        39,
        146,
        42,
        `Blueprint \xD7${this.blueprintsLeft}`,
        () => this.activateMasterBlueprint(),
        {
          fill: PALETTE.cobalt,
          hoverFill: PALETTE.cobaltBright,
          textColor: "#fff6e0",
          fontSize: "15px",
          radius: 7
        }
      );
      this.blueprintBtn.container.setDepth(22);
      const resetBtn = createParchmentButton(
        this,
        1112,
        39,
        78,
        42,
        "Reset",
        () => this.resetContraption(),
        {
          fill: PALETTE.parchmentMid,
          hoverFill: PALETTE.goldBright,
          fontSize: "15px",
          radius: 7
        }
      );
      resetBtn.container.setDepth(22);
      this.muteBtn = createParchmentButton(
        this,
        1206,
        39,
        92,
        42,
        soundManager.isMuted() ? "Audio Off" : "Audio On",
        () => {
          soundManager.unlockAndStartBgm();
          const muted = soundManager.toggleMute();
          this.muteBtn.setText(muted ? "Audio Off" : "Audio On");
          const save = this.registry.get("saveData");
          if (save) {
            save.muted = muted;
            persistSaveData(save).catch(() => {
            });
          }
        },
        {
          fill: PALETTE.parchmentMid,
          hoverFill: PALETTE.goldBright,
          fontSize: "14px",
          radius: 7
        }
      );
      this.muteBtn.container.setDepth(22);
    }
    buildBottomTray() {
      const trayGfx = this.add.graphics().setDepth(20);
      trayGfx.fillStyle(PALETTE.timber, 1);
      trayGfx.lineStyle(2.5, PALETTE.inkDark, 1);
      trayGfx.fillRoundedRect(12, 560, 20, 152, 6);
      trayGfx.strokeRoundedRect(12, 560, 20, 152, 6);
      trayGfx.fillRoundedRect(1248, 560, 20, 152, 6);
      trayGfx.strokeRoundedRect(1248, 560, 20, 152, 6);
      drawParchmentPanel(trayGfx, 28, 566, 1224, 140, 10, PALETTE.parchmentLight);
      trayGfx.lineStyle(1.5, PALETTE.inkMid, 0.35);
      trayGfx.lineBetween(465, 580, 465, 694);
      trayGfx.lineBetween(1015, 580, 1015, 694);
      this.loadCrewText = this.add.text(46, 582, "", {
        fontFamily: FONT_BODY,
        fontSize: "16px",
        fontStyle: "bold",
        color: PALETTE.inkHex
      }).setDepth(22);
      this.maText = this.add.text(46, 608, "", {
        fontFamily: FONT_DISPLAY,
        fontSize: "23px",
        color: PALETTE.cobaltHex
      }).setDepth(22);
      this.formulaText = this.add.text(46, 637, "", {
        fontFamily: FONT_BODY,
        fontSize: "15px",
        color: PALETTE.inkMidHex
      }).setDepth(22);
      this.effortText = this.add.text(46, 661, "", {
        fontFamily: FONT_BODY,
        fontSize: "16px",
        fontStyle: "bold",
        color: PALETTE.emeraldHex
      }).setDepth(22);
      this.tradeoffText = this.add.text(46, 684, "", {
        fontFamily: FONT_BODY,
        fontSize: "14px",
        fontStyle: "bold",
        color: PALETTE.goldHex
      }).setDepth(22);
      this.buildMachineControls();
      this.heaveBtn = createParchmentButton(
        this,
        1132,
        636,
        198,
        86,
        "HEAVE!\n(SPACE)",
        () => this.triggerHeave(),
        {
          fill: PALETTE.crimson,
          hoverFill: PALETTE.crimsonBright,
          textColor: "#fff6e0",
          fontSize: "24px",
          radius: 12
        }
      );
      this.heaveBtn.container.setDepth(22);
    }
    buildMachineControls() {
      const mode = this.level.machineMode;
      const addGroupLabel = (x, text) => {
        this.add.text(x, 588, text, {
          fontFamily: FONT_DISPLAY,
          fontSize: "16px",
          color: PALETTE.inkMidHex
        }).setOrigin(0.5).setDepth(22);
      };
      if (mode === "lever") {
        addGroupLabel(740, "ADJUST FULCRUM POSITION (DRAG OR TAP)");
        createParchmentButton(this, 635, 646, 175, 52, "\u25C4 Slide Left", () => {
          this.setFulcrum(this.fulcrumIndex - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 845, 646, 175, 52, "Slide Right \u25BA", () => {
          this.setFulcrum(this.fulcrumIndex + 1);
        }).container.setDepth(22);
      } else if (mode === "pulley") {
        addGroupLabel(740, "RIG MOVABLE PULLEY LOOPS (HALVES EFFORT)");
        createParchmentButton(this, 635, 646, 175, 52, "\u2212 Remove Loop", () => {
          this.setPulleyLevel(this.pulleyLevel - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 845, 646, 175, 52, "+ Add Loop", () => {
          this.setPulleyLevel(this.pulleyLevel + 1);
        }).container.setDepth(22);
      } else if (mode === "ramp_wedge") {
        addGroupLabel(635, "WOODEN RAMP SLOPE");
        createParchmentButton(this, 560, 646, 134, 52, "Steeper", () => {
          this.setRampIndex(this.rampIndex - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 710, 646, 134, 52, "Longer \u25BA", () => {
          this.setRampIndex(this.rampIndex + 1);
        }).container.setDepth(22);
        addGroupLabel(900, "LIFTING WEDGE");
        this.wedgeBtn = createParchmentButton(
          this,
          900,
          646,
          175,
          52,
          "Drive Wedge",
          () => this.toggleWedge(),
          { fill: PALETTE.parchmentMid, hoverFill: PALETTE.goldBright, fontSize: "17px" }
        );
        this.wedgeBtn.container.setDepth(22);
      } else if (mode === "compound_lever_pulley") {
        addGroupLabel(605, "FULCRUM (LEVER)");
        createParchmentButton(this, 540, 646, 114, 52, "\u25C4 Left", () => {
          this.setFulcrum(this.fulcrumIndex - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 668, 646, 114, 52, "Right \u25BA", () => {
          this.setFulcrum(this.fulcrumIndex + 1);
        }).container.setDepth(22);
        addGroupLabel(870, "PULLEY HOIST");
        createParchmentButton(this, 806, 646, 114, 52, "\u2212 Loop", () => {
          this.setPulleyLevel(this.pulleyLevel - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 934, 646, 114, 52, "+ Loop", () => {
          this.setPulleyLevel(this.pulleyLevel + 1);
        }).container.setDepth(22);
      } else if (mode === "grand_keep") {
        addGroupLabel(560, "RAMP");
        createParchmentButton(this, 514, 646, 78, 52, "\u2212", () => {
          this.setRampIndex(this.rampIndex - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 606, 646, 78, 52, "+", () => {
          this.setRampIndex(this.rampIndex + 1);
        }).container.setDepth(22);
        addGroupLabel(745, "PULLEYS");
        createParchmentButton(this, 699, 646, 78, 52, "\u2212", () => {
          this.setPulleyLevel(this.pulleyLevel - 1);
        }).container.setDepth(22);
        createParchmentButton(this, 791, 646, 78, 52, "+", () => {
          this.setPulleyLevel(this.pulleyLevel + 1);
        }).container.setDepth(22);
        addGroupLabel(925, "KEYSTONE WEDGE");
        this.wedgeBtn = createParchmentButton(
          this,
          925,
          646,
          142,
          52,
          "Drive Wedge",
          () => this.toggleWedge(),
          { fill: PALETTE.parchmentMid, hoverFill: PALETTE.goldBright, fontSize: "15px" }
        );
        this.wedgeBtn.container.setDepth(22);
      }
    }
    buildToast() {
      this.toastContainer = this.add.container(WORLD_W / 2, 108).setDepth(30).setAlpha(0);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: FONT_BODY,
        fontSize: "17px",
        fontStyle: "bold",
        color: PALETTE.inkHex,
        align: "center"
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
    }
    showToast(message, duration = 2.8) {
      this.toastText.setText(message);
      const padX = 24;
      const w = Math.max(300, Math.min(820, this.toastText.width + padX * 2));
      const h = 42;
      this.toastBg.clear();
      drawParchmentPanel(this.toastBg, -w / 2, -h / 2, w, h, 9, PALETTE.parchmentLight);
      this.toastContainer.setAlpha(1);
      this.toastTimer = duration;
    }
    bindInputs() {
      this.input.on("pointermove", (pointer) => {
        if (this.screenState !== "playing" || this.isSimulating) return;
        if (!pointer.isDown) {
          this.draggingFulcrum = false;
          this.draggingRamp = false;
          return;
        }
        const wx = pointer.worldX;
        if (this.draggingFulcrum) {
          let bestIdx = this.fulcrumIndex;
          let bestDist = Infinity;
          LEVER_NOTCHES.forEach((_, idx) => {
            const d = Math.abs(wx - this.getLeverNotchX(idx));
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          if (bestIdx !== this.fulcrumIndex) {
            this.setFulcrum(bestIdx);
          }
        } else if (this.draggingRamp) {
          let bestIdx = this.rampIndex;
          let bestDist = Infinity;
          RAMP_TIERS.forEach((tier, idx) => {
            const d = Math.abs(wx - tier.footX);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          if (bestIdx !== this.rampIndex) {
            this.setRampIndex(bestIdx);
          }
        }
      });
      this.input.on("pointerup", () => {
        this.draggingFulcrum = false;
        this.draggingRamp = false;
      });
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-SPACE", () => {
        soundManager.unlockAndStartBgm();
        if (this.screenState === "playing") {
          this.triggerHeave();
        } else if (this.screenState === "levelcomplete") {
          this.advanceNextLevel();
        } else if (this.screenState === "gameover") {
          this.restartCurrentLevel();
        } else if (this.screenState === "victory") {
          this.scene.start("TitleScene");
        }
      });
      kb.on("keydown-ENTER", () => {
        soundManager.unlockAndStartBgm();
        if (this.screenState === "playing") {
          this.triggerHeave();
        } else if (this.screenState === "levelcomplete") {
          this.advanceNextLevel();
        } else if (this.screenState === "gameover") {
          this.restartCurrentLevel();
        }
      });
      kb.on("keydown-LEFT", () => this.adjustPrimary(-1));
      kb.on("keydown-A", () => this.adjustPrimary(-1));
      kb.on("keydown-RIGHT", () => this.adjustPrimary(1));
      kb.on("keydown-D", () => this.adjustPrimary(1));
      kb.on("keydown-UP", () => this.adjustSecondary(1));
      kb.on("keydown-W", () => this.adjustSecondary(1));
      kb.on("keydown-DOWN", () => this.adjustSecondary(-1));
      kb.on("keydown-S", () => this.adjustSecondary(-1));
      kb.on("keydown-E", () => {
        if (this.level.needsWedge) this.toggleWedge();
      });
      kb.on("keydown-B", () => this.activateMasterBlueprint());
      kb.on("keydown-R", () => {
        if (this.screenState === "playing") {
          this.resetContraption();
        } else if (this.screenState === "gameover") {
          this.restartCurrentLevel();
        }
      });
      kb.on("keydown-M", () => {
        const muted = soundManager.toggleMute();
        this.muteBtn.setText(muted ? "Audio Off" : "Audio On");
      });
    }
    adjustPrimary(delta) {
      if (this.screenState !== "playing" || this.isSimulating) return;
      soundManager.unlockAndStartBgm();
      if (this.level.machineMode === "lever" || this.level.machineMode === "compound_lever_pulley") {
        this.setFulcrum(this.fulcrumIndex + delta);
      } else if (this.level.machineMode === "pulley") {
        this.setPulleyLevel(this.pulleyLevel + delta);
      } else {
        this.setRampIndex(this.rampIndex + delta);
      }
    }
    adjustSecondary(delta) {
      if (this.screenState !== "playing" || this.isSimulating) return;
      soundManager.unlockAndStartBgm();
      if (this.level.machineMode === "pulley" || this.level.machineMode === "compound_lever_pulley" || this.level.machineMode === "grand_keep") {
        this.setPulleyLevel(this.pulleyLevel + delta);
      }
    }
    setFulcrum(index) {
      const next = Math.max(0, Math.min(LEVER_NOTCHES.length - 1, index));
      if (next === this.fulcrumIndex) return;
      this.fulcrumIndex = next;
      soundManager.play("snap", 0.92 + next * 0.04);
      vibrateLight(10);
      this.recomputeMetrics();
      this.redrawScene();
    }
    setPulleyLevel(level) {
      const next = Math.max(0, Math.min(PULLEY_TIERS.length - 1, level));
      if (next === this.pulleyLevel) return;
      this.pulleyLevel = next;
      soundManager.play("rope", 0.95 + next * 0.08);
      vibrateLight(10);
      this.recomputeMetrics();
      this.redrawScene();
    }
    setRampIndex(index) {
      const next = Math.max(0, Math.min(RAMP_TIERS.length - 1, index));
      if (next === this.rampIndex) return;
      this.rampIndex = next;
      soundManager.play("snap", 0.88 + next * 0.06);
      vibrateLight(10);
      this.recomputeMetrics();
      this.redrawScene();
    }
    toggleWedge() {
      if (this.screenState !== "playing" || this.isSimulating || !this.level.needsWedge) return;
      this.wedgePlaced = !this.wedgePlaced;
      soundManager.play(this.wedgePlaced ? "clunk" : "snap", 1.35);
      vibrateLight(14);
      if (this.wedgePlaced && this.wedgeSprite) {
        this.spawnDust(this.wedgeSprite.x, this.wedgeSprite.y, 10, 14205074);
      }
      this.recomputeMetrics();
      this.redrawScene();
    }
    resetContraption() {
      if (this.screenState !== "playing" || this.isSimulating) return;
      this.fulcrumIndex = this.level.initialFulcrumIndex ?? 2;
      this.pulleyLevel = this.level.initialPulleyLevel ?? 0;
      this.rampIndex = this.level.initialRampIndex ?? 0;
      this.wedgePlaced = false;
      soundManager.play("parchment");
      this.recomputeMetrics();
      this.redrawScene();
      this.showToast("Contraption reset to starting blueprint.", 1.8);
    }
    activateMasterBlueprint() {
      if (this.screenState !== "playing" || this.isSimulating) return;
      if (this.blueprintActive) {
        this.showToast(this.level.hintText, 3.6);
        return;
      }
      if (this.blueprintsLeft <= 0) {
        soundManager.play("strain", 1.2);
        this.showToast("No Master Blueprints remaining!", 2);
        return;
      }
      this.blueprintsLeft -= 1;
      this.blueprintActive = true;
      this.blueprintBtn.setText(`Blueprint \xD7${this.blueprintsLeft}`);
      soundManager.play("parchment", 1.05);
      vibrateLight(16);
      this.showToast(`Master Blueprint: ${this.level.hintText}`, 5);
      this.redrawScene();
      this.syncHandle();
    }
    recomputeMetrics() {
      this.metrics = evaluateContraption(
        this.level,
        this.fulcrumIndex,
        this.pulleyLevel,
        this.rampIndex,
        this.wedgePlaced
      );
      this.loadCrewText.setText(
        `STONE LOAD: ${this.level.blockWeight} Force   \u2022   CREW: ${this.level.crewCount} Builders`
      );
      this.maText.setText(`MECHANICAL ADVANTAGE: ${this.metrics.ma.toFixed(1)}\xD7`);
      this.formulaText.setText(this.metrics.formulaText);
      const effNeeded = this.metrics.requiredEffort.toFixed(1);
      if (this.metrics.wedgeMissing) {
        this.effortText.setText(`EFFORT: ${effNeeded} / ${this.metrics.availableCrew}  \u2022  DRIVE WEDGE FIRST!`);
        this.effortText.setColor(PALETTE.crimsonHex);
      } else if (this.metrics.canLift) {
        this.effortText.setText(`EFFORT NEEDED: ${effNeeded} / ${this.metrics.availableCrew} Builders  \u2022  READY!`);
        this.effortText.setColor(PALETTE.emeraldHex);
      } else {
        this.effortText.setText(`EFFORT NEEDED: ${effNeeded} / ${this.metrics.availableCrew} Builders  \u2022  TOO HEAVY!`);
        this.effortText.setColor(PALETTE.crimsonHex);
      }
      const tradeoffLabel = this.level.machineMode === "pulley" ? `Rope Pulled: ${this.metrics.distanceMultiplier.toFixed(1)}\xD7 longer` : this.level.machineMode === "ramp_wedge" ? `Push Distance: ${this.metrics.distanceMultiplier.toFixed(1)}\xD7 longer` : `Distance Tradeoff: ${this.metrics.distanceMultiplier.toFixed(1)}\xD7 farther`;
      this.tradeoffText.setText(tradeoffLabel);
      if (this.wedgeBtn) {
        this.wedgeBtn.setText(this.wedgePlaced ? "Wedge Set \u2713" : "Drive Wedge");
        this.wedgeBtn.setFill(this.wedgePlaced ? PALETTE.emerald : PALETTE.parchmentMid);
        this.wedgeBtn.label.setColor(this.wedgePlaced ? "#fff6e0" : PALETTE.inkHex);
      }
      this.syncHandle();
    }
    triggerHeave() {
      if (this.screenState !== "playing" || this.isSimulating) return;
      soundManager.unlockAndStartBgm();
      this.isSimulating = true;
      this.simProgress = 0;
      this.strainElapsed = 0;
      this.simSucceeded = this.metrics.canLift;
      this.heaveBtn.setEnabled(false);
      this.builders.forEach((b) => b.play("builder_heave_anim", true));
      soundManager.play("creak");
      if (this.simSucceeded) {
        soundManager.play("rope");
        this.showToast("Heave-ho! The contraption holds steady!", 1.8);
      } else {
        vibrateLight(25);
      }
      this.syncHandle();
    }
    spawnDust(x, y, count, color = 15259575) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 110;
        this.dustParticles.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 4 + Math.random() * 6,
          color
        });
      }
    }
    finishLiftSuccess() {
      this.isSimulating = false;
      this.builders.forEach((b) => b.play("builder_idle_anim", true));
      const target = this.getTargetSlotPos();
      this.spawnDust(target.x, target.y, 26, 16041038);
      this.spawnDust(target.x, target.y + 18, 16, 14205074);
      this.cameras.main.shake(180, 5e-3);
      soundManager.play("clunk");
      soundManager.play("fanfare");
      vibrateLight(30);
      const timeRatio = this.timeRemaining / this.level.timeLimit;
      const stars = timeRatio >= 0.55 ? 3 : timeRatio >= 0.25 ? 2 : 1;
      const levelBonus = 500 + Math.round(this.timeRemaining * 15);
      this.score += levelBonus;
      this.scoreText.setText(`SCORE: ${this.score}`);
      this.blueprintsLeft = Math.min(3, this.blueprintsLeft + 1);
      this.blueprintBtn.setText(`Blueprint \xD7${this.blueprintsLeft}`);
      const save = this.registry.get("saveData") ?? {
        unlockedLevel: 1,
        bestScore: 0,
        starsByLevel: {},
        muted: soundManager.isMuted()
      };
      save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, this.level.id + 1));
      save.bestScore = Math.max(save.bestScore, this.score);
      save.starsByLevel[this.level.id] = Math.max(save.starsByLevel[this.level.id] ?? 0, stars);
      this.registry.set("saveData", save);
      persistSaveData(save).catch(() => {
      });
      const isFinal = this.levelIndex >= LEVELS.length - 1;
      this.screenState = isFinal ? "victory" : "levelcomplete";
      this.syncHandle();
      this.showResultModal(
        isFinal ? "CASTLE KEEP RESTORED!" : "STONE LOCKED IN PLACE!",
        isFinal ? `You mastered every simple machine and crowned the Grand Keep!
Final Score: ${this.score}` : `Mechanical Advantage: ${this.metrics.ma.toFixed(1)}\xD7  \u2022  Time Bonus: +${levelBonus}
Rating: ${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}`,
        isFinal ? "PLAY AGAIN" : "NEXT LEVEL",
        () => isFinal ? this.scene.start("TitleScene") : this.advanceNextLevel(),
        "REPLAY LEVEL",
        () => this.restartCurrentLevel()
      );
    }
    finishLiftFail() {
      this.isSimulating = false;
      this.simProgress = 0;
      this.heaveBtn.setEnabled(true);
      this.builders.forEach((b) => b.play("builder_idle_anim", true));
      soundManager.play("strain");
      this.cameras.main.shake(150, 4e-3);
      if (this.metrics.wedgeMissing) {
        this.showToast("The stone is stuck flat! Drive the Lifting Wedge under its base first.", 3.4);
      } else {
        const neededMA = (this.level.blockWeight / this.level.crewCount).toFixed(1);
        this.showToast(
          `Too heavy for ${this.level.crewCount} builders! Increase MA to at least ${neededMA}\xD7 (now ${this.metrics.ma.toFixed(1)}\xD7).`,
          3.6
        );
      }
      this.redrawScene();
      this.syncHandle();
    }
    triggerFoundationGameOver() {
      if (this.screenState !== "playing") return;
      this.screenState = "gameover";
      this.isSimulating = false;
      this.heaveBtn.setEnabled(false);
      soundManager.play("crumble");
      this.cameras.main.shake(320, 9e-3);
      this.spawnDust(1010, 320, 30, 11048056);
      this.syncHandle();
      this.showResultModal(
        "FOUNDATION SETTLED CROOKED!",
        "The shifting stone settled before the block was hoisted into place.\nAdjust your simple machines faster and try again!",
        "RETRY LEVEL",
        () => this.restartCurrentLevel(),
        "TITLE SCREEN",
        () => this.scene.start("TitleScene")
      );
    }
    showResultModal(heading, body, primaryLabel, onPrimary, secondaryLabel, onSecondary) {
      if (this.modalContainer) {
        this.modalContainer.destroy();
      }
      const container = this.add.container(0, 0).setDepth(40);
      const scrim = this.add.graphics();
      scrim.fillStyle(1707783, 0.62);
      scrim.fillRect(-400, -400, WORLD_W + 800, WORLD_H + 800);
      container.add(scrim);
      const card = this.add.graphics();
      drawParchmentPanel(card, 310, 155, 660, 385, 16, PALETTE.parchmentLight);
      container.add(card);
      const portrait = this.add.image(405, 345, "master_builder").setScale(0.54);
      container.add(portrait);
      const title = this.add.text(695, 224, heading, {
        fontFamily: FONT_DISPLAY,
        fontSize: "32px",
        color: this.screenState === "gameover" ? PALETTE.crimsonHex : PALETTE.emeraldHex,
        align: "center"
      }).setOrigin(0.5);
      container.add(title);
      const desc = this.add.text(695, 315, body, {
        fontFamily: FONT_BODY,
        fontSize: "19px",
        color: PALETTE.inkHex,
        align: "center",
        lineSpacing: 8,
        wordWrap: { width: 430 }
      }).setOrigin(0.5);
      container.add(desc);
      const btn1 = createParchmentButton(this, 600, 455, 185, 56, primaryLabel, onPrimary, {
        fill: PALETTE.crimson,
        hoverFill: PALETTE.crimsonBright,
        textColor: "#fff6e0",
        fontSize: "20px",
        radius: 10
      });
      container.add(btn1.container);
      const btn2 = createParchmentButton(this, 805, 455, 175, 56, secondaryLabel, onSecondary, {
        fill: PALETTE.parchmentMid,
        hoverFill: PALETTE.goldBright,
        textColor: PALETTE.inkHex,
        fontSize: "18px",
        radius: 10
      });
      container.add(btn2.container);
      this.modalContainer = container;
    }
    switchLevel(levelId) {
      soundManager.unlockAndStartBgm();
      soundManager.play("parchment");
      this.scene.restart({ levelId, score: this.score, blueprintsLeft: this.blueprintsLeft });
    }
    advanceNextLevel() {
      const nextId = Math.min(LEVELS.length, this.level.id + 1);
      soundManager.play("parchment");
      this.scene.restart({ levelId: nextId, score: this.score, blueprintsLeft: this.blueprintsLeft });
    }
    restartCurrentLevel() {
      soundManager.play("parchment");
      this.scene.restart({
        levelId: this.level.id,
        score: this.score,
        blueprintsLeft: Math.max(1, this.blueprintsLeft)
      });
    }
    redrawScene() {
      const mode = this.level.machineMode;
      const target = this.getTargetSlotPos();
      let liftT = 0;
      if (this.isSimulating) {
        if (this.simSucceeded) {
          liftT = import_phaser2.default.Math.Easing.Cubic.InOut(Math.min(1, this.simProgress));
        } else {
          liftT = Math.sin(Math.min(1, this.strainElapsed / 0.95) * Math.PI) * 0.12;
        }
      } else if (this.screenState === "levelcomplete" || this.screenState === "victory") {
        liftT = 1;
      }
      const tg = this.targetGfx;
      tg.clear();
      const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
      const slotW = 104;
      const slotH = 82;
      tg.fillStyle(2825490, 0.55);
      tg.fillRoundedRect(target.x - slotW / 2, target.y - slotH / 2, slotW, slotH, 6);
      tg.lineStyle(3, PALETTE.goldBright, liftT >= 0.98 ? 0.25 : pulse);
      tg.strokeRoundedRect(target.x - slotW / 2, target.y - slotH / 2, slotW, slotH, 6);
      tg.fillStyle(PALETTE.goldBright, liftT >= 0.98 ? 0.05 : 0.16 * pulse);
      tg.fillRoundedRect(target.x - slotW / 2 + 4, target.y - slotH / 2 + 4, slotW - 8, slotH - 8, 4);
      const mg = this.machineGfx;
      mg.clear();
      if (mode === "lever") {
        this.renderLeverMode(mg, liftT, target);
      } else if (mode === "pulley") {
        this.renderPulleyMode(mg, liftT, target);
      } else if (mode === "ramp_wedge") {
        this.renderRampWedgeMode(mg, liftT, target);
      } else if (mode === "compound_lever_pulley") {
        this.renderCompoundLeverPulleyMode(mg, liftT, target);
      } else if (mode === "grand_keep") {
        this.renderGrandKeepMode(mg, liftT, target);
      }
      this.renderBlueprintOverlay();
      this.stoneWeightText.setPosition(this.stoneBlock.x, this.stoneBlock.y + 8);
    }
    renderLeverMode(mg, liftT, target) {
      const fulcrumX = this.getLeverNotchX(this.fulcrumIndex);
      const fulcrumTopY = GROUND_Y - 58;
      LEVER_NOTCHES.forEach((_, idx) => {
        const nx = this.getLeverNotchX(idx);
        const active = idx === this.fulcrumIndex;
        mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
        mg.lineStyle(2, PALETTE.inkDark, 1);
        mg.fillCircle(nx, GROUND_Y + 2, active ? 9 : 6);
        mg.strokeCircle(nx, GROUND_Y + 2, active ? 9 : 6);
      });
      this.fulcrumSprite?.setPosition(fulcrumX, GROUND_Y - 30);
      const startAngle = 0.21;
      const endAngle = -0.34;
      const angle = import_phaser2.default.Math.Linear(startAngle, endAngle, liftT);
      const beamMidOffset = (LEVER_LEFT_X + LEVER_RIGHT_X) / 2 - fulcrumX;
      const beamCenterX = fulcrumX + Math.cos(angle) * beamMidOffset;
      const beamCenterY = fulcrumTopY + Math.sin(angle) * beamMidOffset;
      this.beamSprite?.setPosition(beamCenterX, beamCenterY).setRotation(angle);
      const leftDist = LEVER_LEFT_X - fulcrumX;
      const rightDist = LEVER_RIGHT_X - fulcrumX;
      const leftEndX = fulcrumX + Math.cos(angle) * leftDist;
      const leftEndY = fulcrumTopY + Math.sin(angle) * leftDist;
      const rightEndX = fulcrumX + Math.cos(angle) * rightDist;
      const rightEndY = fulcrumTopY + Math.sin(angle) * rightDist;
      mg.lineStyle(3, PALETTE.cobalt, 0.85);
      mg.lineBetween(LEVER_LEFT_X, GROUND_Y + 18, fulcrumX - 6, GROUND_Y + 18);
      mg.lineStyle(3, PALETTE.crimson, 0.85);
      mg.lineBetween(fulcrumX + 6, GROUND_Y + 18, LEVER_RIGHT_X, GROUND_Y + 18);
      if (liftT < 0.72) {
        this.stoneBlock.setPosition(rightEndX, rightEndY - 46);
      } else {
        const slideT = (liftT - 0.72) / 0.28;
        const sx = import_phaser2.default.Math.Linear(rightEndX, target.x, slideT);
        const sy = import_phaser2.default.Math.Linear(rightEndY - 46, target.y, slideT);
        this.stoneBlock.setPosition(sx, sy);
      }
      this.builders.forEach((b, idx) => {
        const bx = leftEndX - 18 + idx * 46;
        b.setPosition(bx, GROUND_Y).setFlipX(false);
      });
    }
    renderPulleyMode(mg, liftT, target) {
      const craneY = 132;
      const hoistX = 815;
      this.drawCraneArm(mg, hoistX - 75, craneY);
      const tier = PULLEY_TIERS[this.pulleyLevel];
      const startY = GROUND_Y - 46;
      const raisedY = target.y;
      let stoneX = hoistX;
      let stoneY = import_phaser2.default.Math.Linear(startY, raisedY, Math.min(1, liftT / 0.78));
      if (liftT > 0.78) {
        const slideT = (liftT - 0.78) / 0.22;
        stoneX = import_phaser2.default.Math.Linear(hoistX, target.x, slideT);
        stoneY = raisedY;
      }
      this.stoneBlock.setPosition(stoneX, stoneY);
      const ropePullVisual = liftT * (55 + tier.supportingStrands * 22);
      this.renderPulleyRig(
        mg,
        hoistX,
        craneY + 34,
        stoneX,
        stoneY - 44,
        tier.movableCount,
        320,
        GROUND_Y - 56,
        ropePullVisual
      );
      this.drawRopeCoil(mg, 200, GROUND_Y - 6, tier.supportingStrands, liftT);
      this.builders.forEach((b, idx) => {
        const pullShift = liftT * 38;
        b.setPosition(345 - idx * 52 - pullShift, GROUND_Y).setFlipX(true);
      });
    }
    renderRampWedgeMode(mg, liftT, target) {
      const tier = RAMP_TIERS[this.rampIndex];
      const footX = tier.footX;
      const topX = 918;
      const topY = target.y + 38;
      this.drawWoodenRamp(mg, footX, GROUND_Y, topX, topY);
      RAMP_TIERS.forEach((r, idx) => {
        const active = idx === this.rampIndex;
        mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
        mg.lineStyle(2, PALETTE.inkDark, 1);
        mg.fillCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
        mg.strokeCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
      });
      const rampT = Math.min(1, liftT / 0.82);
      const onRampX = import_phaser2.default.Math.Linear(footX + 36, topX - 18, rampT);
      const onRampY = import_phaser2.default.Math.Linear(GROUND_Y - 46, topY - 46, rampT);
      if (liftT <= 0.82) {
        this.stoneBlock.setPosition(onRampX, onRampY);
      } else {
        const slideT = (liftT - 0.82) / 0.18;
        this.stoneBlock.setPosition(
          import_phaser2.default.Math.Linear(topX - 18, target.x, slideT),
          import_phaser2.default.Math.Linear(topY - 46, target.y, slideT)
        );
      }
      if (this.wedgeSprite) {
        const wx = footX + (this.wedgePlaced ? 8 : -24);
        const wy = GROUND_Y - 16;
        this.wedgeSprite.setPosition(wx, wy).setAlpha(this.wedgePlaced ? 1 : 0.38);
        if (!this.wedgePlaced) {
          mg.lineStyle(2, PALETTE.goldBright, 0.85);
          mg.strokeRoundedRect(footX - 30, GROUND_Y - 34, 64, 34, 6);
        }
      }
      this.builders.forEach((b, idx) => {
        const bx = onRampX - 74 - idx * 42;
        const clampedT = import_phaser2.default.Math.Clamp((bx - footX) / (topX - footX), 0, 1);
        const by = clampedT > 0 ? import_phaser2.default.Math.Linear(GROUND_Y, topY, clampedT) : GROUND_Y;
        b.setPosition(Math.max(120, bx), by).setFlipX(false);
      });
    }
    renderCompoundLeverPulleyMode(mg, liftT, target) {
      const craneY = 128;
      const hoistX = 835;
      this.drawCraneArm(mg, hoistX - 65, craneY);
      const tier = PULLEY_TIERS[this.pulleyLevel];
      const startY = GROUND_Y - 46;
      const raisedY = target.y;
      let stoneX = hoistX;
      let stoneY = import_phaser2.default.Math.Linear(startY, raisedY, Math.min(1, liftT / 0.8));
      if (liftT > 0.8) {
        const slideT = (liftT - 0.8) / 0.2;
        stoneX = import_phaser2.default.Math.Linear(hoistX, target.x, slideT);
        stoneY = raisedY;
      }
      this.stoneBlock.setPosition(stoneX, stoneY);
      const leverLeft = 185;
      const leverRight = 640;
      const notchNorm = LEVER_NOTCHES[this.fulcrumIndex].normX;
      const fulcrumX = leverLeft + (leverRight - leverLeft) * notchNorm;
      const fulcrumTopY = GROUND_Y - 58;
      LEVER_NOTCHES.forEach((_, idx) => {
        const nx = leverLeft + (leverRight - leverLeft) * LEVER_NOTCHES[idx].normX;
        const active = idx === this.fulcrumIndex;
        mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
        mg.lineStyle(2, PALETTE.inkDark, 1);
        mg.fillCircle(nx, GROUND_Y + 2, active ? 9 : 6);
        mg.strokeCircle(nx, GROUND_Y + 2, active ? 9 : 6);
      });
      this.fulcrumSprite?.setPosition(fulcrumX, GROUND_Y - 30);
      const angle = import_phaser2.default.Math.Linear(-0.22, 0.24, liftT);
      const beamMidOffset = (leverLeft + leverRight) / 2 - fulcrumX;
      this.beamSprite?.setDisplaySize(leverRight - leverLeft + 36, 32).setPosition(
        fulcrumX + Math.cos(angle) * beamMidOffset,
        fulcrumTopY + Math.sin(angle) * beamMidOffset
      ).setRotation(angle);
      const leftEndX = fulcrumX + Math.cos(angle) * (leverLeft - fulcrumX);
      const leftEndY = fulcrumTopY + Math.sin(angle) * (leverLeft - fulcrumX);
      const rightEndX = fulcrumX + Math.cos(angle) * (leverRight - fulcrumX);
      const rightEndY = fulcrumTopY + Math.sin(angle) * (leverRight - fulcrumX);
      this.renderPulleyRig(
        mg,
        hoistX,
        craneY + 34,
        stoneX,
        stoneY - 44,
        tier.movableCount,
        rightEndX,
        rightEndY,
        liftT * 90
      );
      this.builders.forEach((b, idx) => {
        b.setPosition(leftEndX - 10 + idx * 46, GROUND_Y).setFlipX(false);
      });
    }
    renderGrandKeepMode(mg, liftT, target) {
      const tier = RAMP_TIERS[this.rampIndex];
      const pulleyTier = PULLEY_TIERS[this.pulleyLevel];
      const footX = tier.footX;
      const topX = 918;
      const topY = target.y + 38;
      this.drawCraneArm(mg, 815, 118);
      this.drawWoodenRamp(mg, footX, GROUND_Y, topX, topY);
      RAMP_TIERS.forEach((r, idx) => {
        const active = idx === this.rampIndex;
        mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
        mg.lineStyle(2, PALETTE.inkDark, 1);
        mg.fillCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
        mg.strokeCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
      });
      const rampT = Math.min(1, liftT / 0.82);
      const onRampX = import_phaser2.default.Math.Linear(footX + 38, topX - 16, rampT);
      const onRampY = import_phaser2.default.Math.Linear(GROUND_Y - 46, topY - 46, rampT);
      if (liftT <= 0.82) {
        this.stoneBlock.setPosition(onRampX, onRampY);
      } else {
        const slideT = (liftT - 0.82) / 0.18;
        this.stoneBlock.setPosition(
          import_phaser2.default.Math.Linear(topX - 16, target.x, slideT),
          import_phaser2.default.Math.Linear(topY - 46, target.y, slideT)
        );
      }
      this.renderPulleyRig(
        mg,
        890,
        152,
        this.stoneBlock.x,
        this.stoneBlock.y - 42,
        pulleyTier.movableCount,
        235,
        GROUND_Y - 56,
        liftT * 110
      );
      if (this.wedgeSprite) {
        const wx = footX + (this.wedgePlaced ? 10 : -24);
        this.wedgeSprite.setPosition(wx, GROUND_Y - 16).setAlpha(this.wedgePlaced ? 1 : 0.38);
        if (!this.wedgePlaced) {
          mg.lineStyle(2, PALETTE.goldBright, 0.85);
          mg.strokeRoundedRect(footX - 30, GROUND_Y - 34, 64, 34, 6);
        }
      }
      this.builders.forEach((b, idx) => {
        const shift = liftT * 30;
        b.setPosition(250 - idx * 46 - shift, GROUND_Y).setFlipX(true);
      });
    }
    drawCraneArm(mg, leftX, y) {
      mg.fillStyle(PALETTE.timber, 1);
      mg.lineStyle(3, PALETTE.inkDark, 1);
      mg.fillRect(leftX, y, 990 - leftX, 22);
      mg.strokeRect(leftX, y, 990 - leftX, 22);
      mg.beginPath();
      mg.moveTo(975, y + 22);
      mg.lineTo(905, y + 88);
      mg.lineTo(975, y + 88);
      mg.closePath();
      mg.fillPath();
      mg.strokePath();
    }
    drawWoodenRamp(mg, footX, footY, topX, topY) {
      const posts = 3;
      mg.lineStyle(7, PALETTE.timber, 1);
      for (let i = 1; i <= posts; i++) {
        const t = i / (posts + 0.35);
        const px = import_phaser2.default.Math.Linear(footX, topX, t);
        const py = import_phaser2.default.Math.Linear(footY, topY, t);
        mg.lineBetween(px, py + 8, px, footY);
      }
      mg.lineStyle(2, PALETTE.inkDark, 0.85);
      for (let i = 1; i <= posts; i++) {
        const t = i / (posts + 0.35);
        const px = import_phaser2.default.Math.Linear(footX, topX, t);
        const py = import_phaser2.default.Math.Linear(footY, topY, t);
        mg.lineBetween(px - 3, py + 8, px - 3, footY);
        mg.lineBetween(px + 3, py + 8, px + 3, footY);
      }
      mg.lineStyle(18, PALETTE.timber, 1);
      mg.lineBetween(footX, footY - 4, topX, topY);
      mg.lineStyle(2.5, PALETTE.inkDark, 1);
      mg.lineBetween(footX, footY - 12, topX, topY - 9);
      mg.lineBetween(footX, footY + 4, topX, topY + 9);
    }
    renderPulleyRig(mg, topX, topY, loadX, loadY, movableCount, haulX, haulY, wheelSpin) {
      this.upperPulleys.forEach((p) => p.setVisible(false));
      this.lowerPulleys.forEach((p) => p.setVisible(false));
      const upperCount = Math.max(1, movableCount);
      const spacing = 36;
      const drawRope = (x1, y1, x2, y2) => {
        mg.lineStyle(5, PALETTE.inkDark, 1);
        mg.lineBetween(x1, y1, x2, y2);
        mg.lineStyle(2.5, PALETTE.rope, 1);
        mg.lineBetween(x1, y1, x2, y2);
      };
      const upXs = [];
      for (let i = 0; i < upperCount; i++) {
        const ux = topX + (i - (upperCount - 1) / 2) * spacing;
        upXs.push(ux);
        this.upperPulleys[i].setVisible(true).setPosition(ux, topY).setRotation(wheelSpin * 0.05);
      }
      if (movableCount === 0) {
        drawRope(haulX, haulY, upXs[0] - 12, topY);
        drawRope(upXs[0] + 8, topY + 12, loadX, loadY);
        return;
      }
      const lowXs = [];
      for (let i = 0; i < movableCount; i++) {
        const lx = loadX + (i - (movableCount - 1) / 2) * spacing;
        lowXs.push(lx);
        this.lowerPulleys[i].setVisible(true).setPosition(lx, loadY - 18).setRotation(-wheelSpin * 0.05);
        mg.lineStyle(3, PALETTE.inkDark, 1);
        mg.lineBetween(lx, loadY - 2, loadX, loadY + 6);
      }
      drawRope(haulX, haulY, upXs[0] - 12, topY);
      for (let i = 0; i < movableCount; i++) {
        drawRope(upXs[i] - 8, topY + 12, lowXs[i] - 8, loadY - 18);
        drawRope(lowXs[i] + 8, loadY - 18, upXs[i] + 10, topY + 10);
      }
    }
    drawRopeCoil(mg, x, y, strands, liftT) {
      const coils = Math.max(1, Math.round(strands * (1 + liftT * 0.8)));
      for (let i = 0; i < coils; i++) {
        const cy = y - i * 6;
        mg.fillStyle(PALETTE.rope, 1);
        mg.lineStyle(2, PALETTE.inkDark, 1);
        mg.fillRoundedRect(x - 24, cy - 4, 48, 8, 4);
        mg.strokeRoundedRect(x - 24, cy - 4, 48, 8, 4);
      }
    }
    renderBlueprintOverlay() {
      const g = this.blueprintGfx;
      g.clear();
      if (!this.blueprintActive || this.screenState !== "playing") return;
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 6);
      if (typeof this.level.optimalFulcrumIndex === "number") {
        const isCompound = this.level.machineMode === "compound_lever_pulley";
        const optX = isCompound ? 185 + (640 - 185) * LEVER_NOTCHES[this.level.optimalFulcrumIndex].normX : this.getLeverNotchX(this.level.optimalFulcrumIndex);
        g.lineStyle(4, PALETTE.goldBright, pulse);
        g.strokeCircle(optX, GROUND_Y - 24, 34 + pulse * 6);
        g.fillStyle(PALETTE.goldBright, 0.2 * pulse);
        g.fillCircle(optX, GROUND_Y - 24, 34);
      }
      if (typeof this.level.optimalPulleyLevel === "number") {
        const craneX = this.level.machineMode === "grand_keep" ? 890 : 825;
        g.lineStyle(4, PALETTE.goldBright, pulse);
        g.strokeRoundedRect(craneX - 68, 122, 136, 68, 12);
      }
      if (typeof this.level.optimalRampIndex === "number") {
        const optFootX = RAMP_TIERS[this.level.optimalRampIndex].footX;
        g.lineStyle(4, PALETTE.goldBright, pulse);
        g.strokeCircle(optFootX, GROUND_Y, 28 + pulse * 6);
      }
      if (this.level.optimalWedge && !this.wedgePlaced && this.wedgeSprite) {
        g.lineStyle(4, PALETTE.goldBright, pulse);
        g.strokeCircle(this.wedgeSprite.x, this.wedgeSprite.y, 32 + pulse * 5);
      }
    }
    updateTimerBar() {
      const ratio = import_phaser2.default.Math.Clamp(this.timeRemaining / this.level.timeLimit, 0, 1);
      const barX = 468;
      const barY = 38;
      const barW = 216;
      const barH = 18;
      const g = this.timerBarGfx;
      g.clear();
      g.fillStyle(4861981, 0.85);
      g.fillRoundedRect(barX, barY, barW, barH, 6);
      const fillColor = ratio > 0.45 ? PALETTE.emerald : ratio > 0.22 ? PALETTE.gold : PALETTE.crimsonBright;
      g.fillStyle(fillColor, 1);
      g.fillRoundedRect(barX + 2, barY + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);
      g.lineStyle(2, PALETTE.inkDark, 1);
      g.strokeRoundedRect(barX, barY, barW, barH, 6);
      this.timerText.setText(`${Math.ceil(this.timeRemaining)}s`);
      this.timerText.setColor(ratio <= 0.22 ? PALETTE.crimsonHex : PALETTE.inkHex);
    }
    pollHardwareGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const axisX = pad.axes[0] ?? 0;
      const axisY = pad.axes[1] ?? 0;
      const dLeft = pad.buttons[14]?.pressed || axisX < -0.5;
      const dRight = pad.buttons[15]?.pressed || axisX > 0.5;
      const dUp = pad.buttons[12]?.pressed || axisY < -0.5;
      const dDown = pad.buttons[13]?.pressed || axisY > 0.5;
      const btnA = pad.buttons[0]?.pressed;
      const btnX = pad.buttons[2]?.pressed;
      const btnY = pad.buttons[3]?.pressed;
      if (dLeft) {
        this.adjustPrimary(-1);
        this.gamepadCooldown = 0.22;
      } else if (dRight) {
        this.adjustPrimary(1);
        this.gamepadCooldown = 0.22;
      } else if (dUp) {
        this.adjustSecondary(1);
        this.gamepadCooldown = 0.22;
      } else if (dDown) {
        this.adjustSecondary(-1);
        this.gamepadCooldown = 0.22;
      } else if (btnA) {
        if (this.screenState === "playing") this.triggerHeave();
        else if (this.screenState === "levelcomplete") this.advanceNextLevel();
        else if (this.screenState === "gameover") this.restartCurrentLevel();
        this.gamepadCooldown = 0.35;
      } else if (btnX && this.level.needsWedge) {
        this.toggleWedge();
        this.gamepadCooldown = 0.3;
      } else if (btnY) {
        this.activateMasterBlueprint();
        this.gamepadCooldown = 0.35;
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastContainer.setAlpha(0);
        } else if (this.toastTimer < 0.35) {
          this.toastContainer.setAlpha(this.toastTimer / 0.35);
        }
      }
      const pg = this.particleGfx;
      pg.clear();
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const p = this.dustParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.dustParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        const alpha = 1 - p.life / p.maxLife;
        pg.fillStyle(p.color, alpha);
        pg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
      if (this.screenState === "playing") {
        if (!this.isSimulating || !this.simSucceeded) {
          this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        }
        this.updateTimerBar();
        if (this.timeRemaining <= 18 && this.timeRemaining > 0) {
          this.tremorTimer += dt;
          if (this.tremorTimer >= 0.75) {
            this.tremorTimer = 0;
            this.spawnDust(990 + Math.random() * 140, 140 + Math.random() * 240, 4, 11048056);
          }
        }
        if (this.timeRemaining <= 0 && !this.isSimulating) {
          this.triggerFoundationGameOver();
          return;
        }
        if (this.isSimulating) {
          if (this.simSucceeded) {
            this.simProgress += dt / this.simDuration;
            if (this.simProgress >= 1) {
              this.simProgress = 1;
              this.redrawScene();
              this.finishLiftSuccess();
              return;
            }
          } else {
            this.strainElapsed += dt;
            if (Math.random() < 0.25 && this.builders.length > 0) {
              const b = this.builders[Math.floor(Math.random() * this.builders.length)];
              this.spawnDust(b.x, b.y - 75, 1, 7584232);
            }
            if (this.strainElapsed >= 0.95) {
              this.finishLiftFail();
              return;
            }
          }
        }
        this.redrawScene();
        this.pollHardwareGamepad(dt);
      }
      this.syncHandle();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    applyLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = Math.min(width / WORLD_W, height / WORLD_H);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
      const visW = width / zoom;
      const visH = height / zoom;
      const bgScale = Math.max(visW / this.bgImage.width, visH / this.bgImage.height);
      this.bgImage.setScale(bgScale);
    }
    syncHandle() {
      const firstBuilder = this.builders[0];
      window.game = {
        state: {
          screen: this.screenState,
          level: this.level.id,
          score: this.score,
          lives: this.screenState === "gameover" ? 0 : 1,
          timeRemaining: Math.round(this.timeRemaining * 10) / 10,
          ma: this.metrics?.ma ?? 1,
          canLift: this.metrics?.canLift ?? false,
          isSimulating: this.isSimulating,
          blueprintsLeft: this.blueprintsLeft,
          player: {
            x: Math.round(firstBuilder?.x ?? 200),
            y: Math.round(firstBuilder?.y ?? GROUND_Y),
            crewCount: this.level.crewCount
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startLevel: (levelId) => this.switchLevel(levelId),
        triggerHeave: () => this.triggerHeave(),
        useBlueprint: () => this.activateMasterBlueprint()
      };
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var WORLD_W2 = 1280;
  var WORLD_H2 = 720;
  var TitleScene = class extends import_phaser3.default.Scene {
    _starting = false;
    resizeHandler;
    bgImage;
    animatedSprites = [];
    craneStone;
    craneRope;
    pulleyWheel;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this._starting = false;
      this.animatedSprites = [];
      this.elapsed = 0;
    }
    create() {
      this.cameras.main.setBackgroundColor("#d8c092");
      this.bgImage = this.add.image(WORLD_W2 / 2, WORLD_H2 / 2, "castle_keep_bg").setDepth(0);
      this.add.image(1105, 360, "castle_keep_wall").setDisplaySize(290, 580).setDepth(2);
      const craneGfx = this.add.graphics().setDepth(3);
      craneGfx.fillStyle(PALETTE.timber, 1);
      craneGfx.lineStyle(3, PALETTE.inkDark, 1);
      craneGfx.fillRect(885, 130, 155, 22);
      craneGfx.strokeRect(885, 130, 155, 22);
      craneGfx.beginPath();
      craneGfx.moveTo(975, 152);
      craneGfx.lineTo(925, 212);
      craneGfx.lineTo(975, 212);
      craneGfx.closePath();
      craneGfx.fillPath();
      craneGfx.strokePath();
      this.pulleyWheel = this.add.image(918, 178, "pulley_wheel").setScale(0.3).setDepth(5);
      this.craneRope = this.add.graphics().setDepth(4);
      this.craneStone = this.add.image(918, 365, "stone_block").setScale(0.42).setDepth(5);
      const b1 = this.add.sprite(245, 635, "builder_heave", 0).setOrigin(0.5, 1).setScale(0.56).setDepth(6);
      b1.play("builder_idle_anim");
      this.animatedSprites.push(b1);
      const b2 = this.add.sprite(318, 635, "builder_heave", 0).setOrigin(0.5, 1).setScale(0.54).setDepth(6);
      b2.play("builder_heave_anim");
      this.animatedSprites.push(b2);
      this.add.image(148, 505, "master_builder").setScale(0.86).setDepth(8);
      const panelGfx = this.add.graphics().setDepth(10);
      drawParchmentPanel(panelGfx, 250, 92, 600, 326, 16);
      panelGfx.fillStyle(PALETTE.crimson, 1);
      panelGfx.fillCircle(272, 114, 7);
      panelGfx.fillCircle(828, 114, 7);
      panelGfx.fillCircle(272, 396, 7);
      panelGfx.fillCircle(828, 396, 7);
      this.add.text(550, 146, "MEDIEVAL MACHINE KEEP", {
        fontFamily: FONT_DISPLAY,
        fontSize: "44px",
        color: PALETTE.inkHex,
        stroke: "#f6e8c8",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(11);
      this.add.text(550, 196, "Levers \u2022 Pulleys \u2022 Inclined Planes \u2022 Wedges", {
        fontFamily: FONT_BODY,
        fontSize: "20px",
        fontStyle: "bold",
        color: PALETTE.crimsonHex
      }).setOrigin(0.5).setDepth(11);
      this.add.text(
        550,
        244,
        "Multiply your small builder crew\u2019s force with simple machines\nto lift giant stone blocks before the castle foundation settles!",
        {
          fontFamily: FONT_BODY,
          fontSize: "18px",
          color: PALETTE.inkMidHex,
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5).setDepth(11);
      const playBtn = createParchmentButton(
        this,
        550,
        332,
        250,
        62,
        "START BUILDING",
        () => this.startGame(1),
        {
          fill: PALETTE.crimson,
          hoverFill: PALETTE.crimsonBright,
          textColor: "#fff6e0",
          fontSize: "26px",
          radius: 12
        }
      );
      playBtn.container.setDepth(12);
      this.tweens.add({
        targets: playBtn.container,
        scaleX: 1.03,
        scaleY: 1.03,
        duration: 950,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      const ribbonGfx = this.add.graphics().setDepth(10);
      drawParchmentPanel(ribbonGfx, 250, 434, 600, 74, 10, PALETTE.parchmentMid);
      this.add.text(550, 452, "SELECT BLUEPRINT", {
        fontFamily: FONT_DISPLAY,
        fontSize: "14px",
        color: PALETTE.inkMidHex
      }).setOrigin(0.5).setDepth(11);
      const startX = 314;
      const stepX = 118;
      LEVELS.forEach((lvl, idx) => {
        const btn = createParchmentButton(
          this,
          startX + idx * stepX,
          482,
          108,
          34,
          `${lvl.id}. ${lvl.shortTitle.split(": ")[1]}`,
          () => this.startGame(lvl.id),
          {
            fill: PALETTE.parchmentLight,
            hoverFill: PALETTE.goldBright,
            textColor: PALETTE.inkHex,
            fontSize: "14px",
            fontFamily: FONT_BODY,
            radius: 6
          }
        );
        btn.container.setDepth(12);
      });
      const hintStr = isCoarsePointer() ? "Tap & drag machines on the blueprint grid \u2022 Tap HEAVE to lift!" : "Drag or click machines on the grid \u2022 SPACE to Heave \u2022 R to Reset";
      this.add.text(600, 684, hintStr, {
        fontFamily: FONT_BODY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#2b1d12",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(12);
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame(1));
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame(1));
      this.syncHandle();
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
    }
    applyLayout(width, height) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = Math.min(width / WORLD_W2, height / WORLD_H2);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W2 / 2, WORLD_H2 / 2);
      const visW = width / zoom;
      const visH = height / zoom;
      const bgScale = Math.max(visW / this.bgImage.width, visH / this.bgImage.height);
      this.bgImage.setScale(bgScale);
    }
    startGame(levelId) {
      if (this._starting) return;
      this._starting = true;
      soundManager.unlockAndStartBgm();
      soundManager.play("parchment");
      this.scene.start("GameScene", { levelId, score: 0, blueprintsLeft: 2 });
    }
    syncHandle() {
      window.game = {
        state: {
          screen: "title",
          level: 1,
          score: 0,
          lives: 3,
          timeRemaining: 75,
          ma: 1,
          canLift: false,
          isSimulating: false,
          blueprintsLeft: 2,
          player: { x: 245, y: 635, crewCount: 2 }
        },
        sim: (seconds) => {
          this.elapsed += seconds;
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startLevel: (levelId) => this.startGame(levelId)
      };
    }
    update(_time, delta) {
      this.elapsed += delta / 1e3;
      const swayY = 365 + Math.sin(this.elapsed * 1.6) * 26;
      this.craneStone.setY(swayY);
      this.pulleyWheel.setRotation(Math.sin(this.elapsed * 1.6) * 0.45);
      this.craneRope.clear();
      this.craneRope.lineStyle(4, PALETTE.inkDark, 1);
      this.craneRope.lineBetween(918, 198, 918, swayY - 36);
      this.craneRope.lineStyle(2, PALETTE.rope, 1);
      this.craneRope.lineBetween(918, 198, 918, swayY - 36);
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-container");
    const width = container ? container.clientWidth || window.innerWidth : window.innerWidth;
    const height = container ? container.clientHeight || window.innerHeight : window.innerHeight;
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#2b1d12",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        autoCenter: import_phaser4.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [BootScene, TitleScene, GameScene]
    };
    const game = new import_phaser4.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600))
    ]).then(bootGame);
  } else {
    bootGame();
  }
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTNrSXFCNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvdWkvUGFyY2htZW50VGhlbWUudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcblxuZnVuY3Rpb24gYm9vdEdhbWUoKTogdm9pZCB7XG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpO1xuICBjb25zdCB3aWR0aCA9IGNvbnRhaW5lciA/IGNvbnRhaW5lci5jbGllbnRXaWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aCA6IHdpbmRvdy5pbm5lcldpZHRoO1xuICBjb25zdCBoZWlnaHQgPSBjb250YWluZXIgPyBjb250YWluZXIuY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCA6IHdpbmRvdy5pbm5lckhlaWdodDtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoLFxuICAgIGhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmIxZDEyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYW1lU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG4vLyBBd2FpdCBvZmZsaW5lIG1lZGlldmFsIGZvbnRzIGJlZm9yZSBib290aW5nIENhbnZhcy9XZWJHTCB0ZXh0IHJlbmRlcmluZ1xuaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gIFByb21pc2UucmFjZShbXG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gIF0pLnRoZW4oYm9vdEdhbWUpO1xufSBlbHNlIHtcbiAgYm9vdEdhbWUoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYXJCZy5maWxsU3R5bGUoMHgyYjFkMTIsIDEpO1xuICAgIGJhckJnLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcHJvZ3Jlc3NCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHByb2dyZXNzQm94LmZpbGxTdHlsZSgweDRhMzAxZCwgMC45KTtcbiAgICBwcm9ncmVzc0JveC5maWxsUm91bmRlZFJlY3QodyAvIDIgLSAxNjAsIGggLyAyIC0gMTQsIDMyMCwgMjgsIDgpO1xuICAgIHByb2dyZXNzQm94LmxpbmVTdHlsZSgyLCAweGQ0OWIyYSwgMSk7XG4gICAgcHJvZ3Jlc3NCb3guc3Ryb2tlUm91bmRlZFJlY3QodyAvIDIgLSAxNjAsIGggLyAyIC0gMTQsIDMyMCwgMjgsIDgpO1xuXG4gICAgY29uc3QgcHJvZ3Jlc3NCYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxvYWRpbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoIC8gMiAtIDM4LCAnVW5yb2xsaW5nIFBhcmNobWVudCBCbHVlcHJpbnRzLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTWVkaWV2YWxTaGFycCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmNmU4YzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsdWU6IG51bWJlcikgPT4ge1xuICAgICAgcHJvZ3Jlc3NCYXIuY2xlYXIoKTtcbiAgICAgIHByb2dyZXNzQmFyLmZpbGxTdHlsZSgweGQ0OWIyYSwgMSk7XG4gICAgICBwcm9ncmVzc0Jhci5maWxsUm91bmRlZFJlY3QodyAvIDIgLSAxNTQsIGggLyAyIC0gOCwgMzA4ICogdmFsdWUsIDE2LCA1KTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBwcm9ncmVzc0Jhci5kZXN0cm95KCk7XG4gICAgICBwcm9ncmVzc0JveC5kZXN0cm95KCk7XG4gICAgICBsb2FkaW5nVGV4dC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBMb2FkIGFsbCAyRCBpbGx1bWluYXRlZC1tYW51c2NyaXB0IHJhc3RlciBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhc3RsZV9rZWVwX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYXN0bGVfa2VlcF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhc3RsZV9rZWVwX3dhbGwnLCAnYXNzZXRzL3Nwcml0ZXMvY2FzdGxlX2tlZXBfd2FsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1aWxkZXInLCAnYXNzZXRzL3Nwcml0ZXMvYnVpbGRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hc3Rlcl9idWlsZGVyJywgJ2Fzc2V0cy9zcHJpdGVzL21hc3Rlcl9idWlsZGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RvbmVfYmxvY2snLCAnYXNzZXRzL3Nwcml0ZXMvc3RvbmVfYmxvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmdWxjcnVtX3dlZGdlJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1bGNydW1fd2VkZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwdWxsZXlfd2hlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvcHVsbGV5X3doZWVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29vZGVuX2JlYW0nLCAnYXNzZXRzL3Nwcml0ZXMvd29vZGVuX2JlYW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsaWZ0aW5nX3dlZGdlJywgJ2Fzc2V0cy9zcHJpdGVzL2xpZnRpbmdfd2VkZ2UucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1aWxkZXJfaGVhdmUnLCAnYXNzZXRzL3Nwcml0ZXMvYnVpbGRlcl9oZWF2ZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVnaXN0ZXIgYnVpbGRlciBhbmltYXRpb25zIG9uY2UgZ2xvYmFsbHlcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdidWlsZGVyX2lkbGVfYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2J1aWxkZXJfaWRsZV9hbmltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdidWlsZGVyX2hlYXZlJywgeyBmcmFtZXM6IFswLCAxLCAyLCAxXSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiA0LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYnVpbGRlcl9oZWF2ZV9hbmltJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYnVpbGRlcl9oZWF2ZV9hbmltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdidWlsZGVyX2hlYXZlJywgeyBzdGFydDogNCwgZW5kOiAyMiB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEluaXRpYWxpemUgZGVmYXVsdCBzYXZlIGltbWVkaWF0ZWx5IHNvIGJvb3QgbmV2ZXIgc3RhbGxzOyBoeWRyYXRlIGFzeW5jaHJvbm91c2x5XG4gICAgY29uc3QgZGVmYXVsdFNhdmU6IFNhdmVEYXRhID0ge1xuICAgICAgdW5sb2NrZWRMZXZlbDogMSxcbiAgICAgIGJlc3RTY29yZTogMCxcbiAgICAgIHN0YXJzQnlMZXZlbDoge30sXG4gICAgICBtdXRlZDogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBkZWZhdWx0U2F2ZSk7XG4gICAgc291bmRNYW5hZ2VyLmluaXQoZmFsc2UpO1xuXG4gICAgbG9hZFNhdmVEYXRhKClcbiAgICAgIC50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgbG9hZGVkKTtcbiAgICAgICAgaWYgKGxvYWRlZC5tdXRlZCAmJiAhc291bmRNYW5hZ2VyLmlzTXV0ZWQoKSkge1xuICAgICAgICAgIHNvdW5kTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge30pO1xuXG4gICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsdW5rJ1xuICB8ICdjcmVhaydcbiAgfCAncm9wZSdcbiAgfCAncGFyY2htZW50J1xuICB8ICdzbmFwJ1xuICB8ICdzdHJhaW4nXG4gIHwgJ2ZhbmZhcmUnXG4gIHwgJ2NydW1ibGUnO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeDogUGFydGlhbDxSZWNvcmQ8U2Z4TmFtZSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0KGluaXRpYWxNdXRlZCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcblxuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL21lZGlldmFsX3RoZW1lLm1wMyddLFxuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMzQsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBzZnhEZWZzOiBSZWNvcmQ8U2Z4TmFtZSwgeyBwYXRoOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0+ID0ge1xuICAgICAgY2x1bms6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfY2x1bmsud2F2Jywgdm9sOiAwLjcyIH0sXG4gICAgICBjcmVhazogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmVhay53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICAgIHJvcGU6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfcm9wZS53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICAgIHBhcmNobWVudDogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYXJjaG1lbnQud2F2Jywgdm9sOiAwLjUgfSxcbiAgICAgIHNuYXA6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLCB2b2w6IDAuNTIgfSxcbiAgICAgIHN0cmFpbjogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdHJhaW4ud2F2Jywgdm9sOiAwLjYyIH0sXG4gICAgICBmYW5mYXJlOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2Jywgdm9sOiAwLjY4IH0sXG4gICAgICBjcnVtYmxlOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2NydW1ibGUud2F2Jywgdm9sOiAwLjY1IH0sXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW25hbWUsIGNmZ10gb2YgT2JqZWN0LmVudHJpZXMoc2Z4RGVmcykgYXMgW1NmeE5hbWUsIHsgcGF0aDogc3RyaW5nOyB2b2w6IG51bWJlciB9XVtdKSB7XG4gICAgICBpZiAoIXRoaXMuc2Z4W25hbWVdKSB7XG4gICAgICAgIHRoaXMuc2Z4W25hbWVdID0gbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogW2NmZy5wYXRoXSxcbiAgICAgICAgICB2b2x1bWU6IGNmZy52b2wsXG4gICAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBIb3dsZXIuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhbbmFtZV07XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICBjb25zdCBpZCA9IHNvdW5kLnBsYXkoKTtcbiAgICAgIGlmIChyYXRlICE9PSAxLjApIHtcbiAgICAgICAgc291bmQucmF0ZShyYXRlLCBpZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmRNYW5hZ2VyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ21lZGlldmFsX21hY2hpbmVfa2VlcF9zYXZlX3YxJztcbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgdW5sb2NrZWRMZXZlbDogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBzdGFyc0J5TGV2ZWw6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBub3JtYWxpemVTYXZlKHBhcnNlZDogUGFydGlhbDxTYXZlRGF0YT4gfCBudWxsIHwgdW5kZWZpbmVkKTogU2F2ZURhdGEge1xuICBpZiAoIXBhcnNlZCB8fCB0eXBlb2YgcGFyc2VkICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgc3RhcnNCeUxldmVsOiB7fSB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgdW5sb2NrZWRMZXZlbDogdHlwZW9mIHBhcnNlZC51bmxvY2tlZExldmVsID09PSAnbnVtYmVyJyA/IE1hdGgubWF4KDEsIHBhcnNlZC51bmxvY2tlZExldmVsKSA6IDEsXG4gICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICBzdGFyc0J5TGV2ZWw6XG4gICAgICBwYXJzZWQuc3RhcnNCeUxldmVsICYmIHR5cGVvZiBwYXJzZWQuc3RhcnNCeUxldmVsID09PSAnb2JqZWN0J1xuICAgICAgICA/IHsgLi4ucGFyc2VkLnN0YXJzQnlMZXZlbCB9XG4gICAgICAgIDoge30sXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+PihTVE9SQUdFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyZXN1bHQpIHJldHVybiBub3JtYWxpemVTYXZlKHJlc3VsdCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWwgZmFsbGJhY2tcbiAgICB9XG4gIH1cblxuICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgdHJ5IHtcbiAgICByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICB9IGNhdGNoIHtcbiAgICByYXcgPSBtZW1vcnlTdG9yZS5nZXQoU1RPUkFHRV9LRVkpID8/IG51bGw7XG4gIH1cbiAgaWYgKCFyYXcpIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgc3RhcnNCeUxldmVsOiB7fSB9O1xuICB0cnkge1xuICAgIHJldHVybiBub3JtYWxpemVTYXZlKEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPik7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgc3RhcnNCeUxldmVsOiB7fSB9O1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoXG4gICAgfVxuICB9XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlTdG9yZS5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0NvYXJzZVBvaW50ZXIoKTogYm9vbGVhbiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdmlicmF0ZUxpZ2h0KG1zID0gMTQpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKG1zKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIG9uIHVuc3VwcG9ydGVkIGRldmljZXNcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIGV2YWx1YXRlQ29udHJhcHRpb24sXG4gIExFVkVSX05PVENIRVMsXG4gIExFVkVMUyxcbiAgUFVMTEVZX1RJRVJTLFxuICBSQU1QX1RJRVJTLFxufSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhLCB2aWJyYXRlTGlnaHQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb250cmFwdGlvbk1ldHJpY3MsIExldmVsQ29uZmlnLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGNyZWF0ZVBhcmNobWVudEJ1dHRvbixcbiAgZHJhd1BhcmNobWVudFBhbmVsLFxuICBGT05UX0JPRFksXG4gIEZPTlRfRElTUExBWSxcbiAgUEFMRVRURSxcbiAgUGFyY2htZW50QnV0dG9uLFxufSBmcm9tICcuLi91aS9QYXJjaG1lbnRUaGVtZSc7XG5cbmNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuY29uc3QgV09STERfSCA9IDcyMDtcbmNvbnN0IEdST1VORF9ZID0gNTQwO1xuY29uc3QgTEVWRVJfTEVGVF9YID0gMjUwO1xuY29uc3QgTEVWRVJfUklHSFRfWCA9IDgxMDtcblxuaW50ZXJmYWNlIEdhbWVTY2VuZURhdGEge1xuICBsZXZlbElkPzogbnVtYmVyO1xuICBzY29yZT86IG51bWJlcjtcbiAgYmx1ZXByaW50c0xlZnQ/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxDb25maWc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJsdWVwcmludHNMZWZ0ID0gMjtcbiAgcHJpdmF0ZSB0aW1lUmVtYWluaW5nID0gNzU7XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6ICdwbGF5aW5nJyB8ICdsZXZlbGNvbXBsZXRlJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3ZlcicgPSAncGxheWluZyc7XG5cbiAgLy8gTWFjaGluZSBzdGF0ZVxuICBwcml2YXRlIGZ1bGNydW1JbmRleCA9IDI7XG4gIHByaXZhdGUgcHVsbGV5TGV2ZWwgPSAwO1xuICBwcml2YXRlIHJhbXBJbmRleCA9IDA7XG4gIHByaXZhdGUgd2VkZ2VQbGFjZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBibHVlcHJpbnRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtZXRyaWNzITogQ29udHJhcHRpb25NZXRyaWNzO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBpc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1TdWNjZWVkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1Qcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgc2ltRHVyYXRpb24gPSAyLjE7XG4gIHByaXZhdGUgc3RyYWluRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgdHJlbW9yVGltZXIgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nRnVsY3J1bSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdnaW5nUmFtcCA9IGZhbHNlO1xuXG4gIC8vIFZpc3VhbHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGtlZXBXYWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbWFjaGluZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBibHVlcHJpbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGFyZ2V0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RvbmVCbG9jayE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdG9uZVdlaWdodFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmdWxjcnVtU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJlYW1TcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2VkZ2VTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdXBwZXJQdWxsZXlzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGxvd2VyUHVsbGV5czogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBidWlsZGVyczogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG5cbiAgLy8gSFVEIGVsZW1lbnRzXG4gIHByaXZhdGUgdGltZXJCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGltZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmx1ZXByaW50QnRuITogUGFyY2htZW50QnV0dG9uO1xuICBwcml2YXRlIG11dGVCdG4hOiBQYXJjaG1lbnRCdXR0b247XG4gIHByaXZhdGUgaGVhdmVCdG4hOiBQYXJjaG1lbnRCdXR0b247XG4gIHByaXZhdGUgd2VkZ2VCdG4/OiBQYXJjaG1lbnRCdXR0b247XG5cbiAgLy8gVGVsZW1ldHJ5IHRleHRcbiAgcHJpdmF0ZSBsb2FkQ3Jld1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtYVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JtdWxhVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVmZm9ydFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmFkZW9mZlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBGZWVkYmFjayB0b2FzdFxuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b2FzdEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIC8vIE1vZGFsIGNvbnRhaW5lclxuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBQYXJ0aWNsZXNcbiAgcHJpdmF0ZSBkdXN0UGFydGljbGVzOiB7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgbGlmZTogbnVtYmVyO1xuICAgIG1heExpZmU6IG51bWJlcjtcbiAgICBzaXplOiBudW1iZXI7XG4gICAgY29sb3I6IG51bWJlcjtcbiAgfVtdID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiBHYW1lU2NlbmVEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgcmVxdWVzdGVkSWQgPSBkYXRhPy5sZXZlbElkID8/IDE7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHJlcXVlc3RlZElkIC0gMSkpO1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICB0aGlzLnNjb3JlID0gZGF0YT8uc2NvcmUgPz8gMDtcbiAgICB0aGlzLmJsdWVwcmludHNMZWZ0ID0gZGF0YT8uYmx1ZXByaW50c0xlZnQgPz8gMjtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLmxldmVsLnRpbWVMaW1pdDtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuXG4gICAgdGhpcy5mdWxjcnVtSW5kZXggPSB0aGlzLmxldmVsLmluaXRpYWxGdWxjcnVtSW5kZXggPz8gMjtcbiAgICB0aGlzLnB1bGxleUxldmVsID0gdGhpcy5sZXZlbC5pbml0aWFsUHVsbGV5TGV2ZWwgPz8gMDtcbiAgICB0aGlzLnJhbXBJbmRleCA9IHRoaXMubGV2ZWwuaW5pdGlhbFJhbXBJbmRleCA/PyAwO1xuICAgIHRoaXMud2VkZ2VQbGFjZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJsdWVwcmludEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5pc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVN1Y2NlZWRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc3RyYWluRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnRyZW1vclRpbWVyID0gMDtcbiAgICB0aGlzLmRyYWdnaW5nRnVsY3J1bSA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ2dpbmdSYW1wID0gZmFsc2U7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMDtcblxuICAgIHRoaXMudXBwZXJQdWxsZXlzID0gW107XG4gICAgdGhpcy5sb3dlclB1bGxleXMgPSBbXTtcbiAgICB0aGlzLmJ1aWxkZXJzID0gW107XG4gICAgdGhpcy5kdXN0UGFydGljbGVzID0gW107XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHVuZGVmaW5lZDtcbiAgICB0aGlzLmZ1bGNydW1TcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5iZWFtU3ByaXRlID0gdW5kZWZpbmVkO1xuICAgIHRoaXMud2VkZ2VTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy53ZWRnZUJ0biA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZDhjMDkyJyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgS2VlcCBXYWxsXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAnY2FzdGxlX2tlZXBfYmcnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmtlZXBXYWxsID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgxMTEwLCAzMjUsICdjYXN0bGVfa2VlcF93YWxsJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgyODUsIDU2MClcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIC8vIERyYWZ0aW5nIGdyaWQgJiB0YXJnZXQgc2xvdCBncmFwaGljc1xuICAgIHRoaXMuZ3JpZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy50YXJnZXRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMubWFjaGluZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5ibHVlcHJpbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxOCk7XG5cbiAgICB0aGlzLmRyYXdCbHVlcHJpbnRHcmlkKCk7XG4gICAgdGhpcy5idWlsZEFyZW5hU3ByaXRlcygpO1xuICAgIHRoaXMuYnVpbGRUb3BIdWQoKTtcbiAgICB0aGlzLmJ1aWxkQm90dG9tVHJheSgpO1xuICAgIHRoaXMuYnVpbGRUb2FzdCgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5yZWRyYXdTY2VuZSgpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuXG4gICAgLy8gSW50cm8gdG9hc3Qgd2l0aCBsZXZlbCBvYmplY3RpdmVcbiAgICB0aGlzLnNob3dUb2FzdCh0aGlzLmxldmVsLnN1YnRpdGxlLCA0LjApO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUYXJnZXRTbG90UG9zKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgLy8gVGFyZ2V0IHNsb3Qgc2l0cyBjbGVhbmx5IG9uIHRoZSBsZWZ0IGZhY2Ugb2YgdGhlIGNhc3RsZSBrZWVwIHdhbGxcbiAgICBjb25zdCBtaW5ZID0gMjA1O1xuICAgIGNvbnN0IG1heFkgPSA0MjU7XG4gICAgY29uc3QgeSA9IG1heFkgLSAobWF4WSAtIG1pblkpICogdGhpcy5sZXZlbC50YXJnZXRIZWlnaHRSYXRpbztcbiAgICByZXR1cm4geyB4OiA5NjQsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TGV2ZXJOb3RjaFgoaW5kZXg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVSX05PVENIRVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICByZXR1cm4gTEVWRVJfTEVGVF9YICsgKExFVkVSX1JJR0hUX1ggLSBMRVZFUl9MRUZUX1gpICogTEVWRVJfTk9UQ0hFU1tjbGFtcGVkXS5ub3JtWDtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludEdyaWQoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ3JpZEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgY29iYmxlc3RvbmUgY291cnR5YXJkIHN0cmlwXG4gICAgZy5maWxsU3R5bGUoMHg4ZTdjNjIsIDAuNzIpO1xuICAgIGcuZmlsbFJlY3QoMCwgR1JPVU5EX1ksIFdPUkxEX1csIDMwKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuaW5rRGFyaywgMC44NSk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBHUk9VTkRfWSwgV09STERfVywgR1JPVU5EX1kpO1xuXG4gICAgLy8gRHJhZnRpbmcgcGFyY2htZW50IGdyaWQgb3ZlcmxheSBpbiB0aGUgY29uc3RydWN0aW9uIGFyZWFcbiAgICBnLmxpbmVTdHlsZSgxLCBQQUxFVFRFLmlua01pZCwgMC4xNCk7XG4gICAgZm9yIChsZXQgeCA9IDE0MDsgeCA8PSA5NDA7IHggKz0gNDApIHtcbiAgICAgIGcubGluZUJldHdlZW4oeCwgODYsIHgsIEdST1VORF9ZKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDEwMDsgeSA8PSBHUk9VTkRfWTsgeSArPSA0MCkge1xuICAgICAgZy5saW5lQmV0d2VlbigxNDAsIHksIDk0MCwgeSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGFyY2hpdGVjdHVyYWwgYm9yZGVyIHRpY2tzIGFsb25nIHRoZSBncm91bmQgcmFpbFxuICAgIGcubGluZVN0eWxlKDIsIFBBTEVUVEUuaW5rTWlkLCAwLjM1KTtcbiAgICBmb3IgKGxldCB4ID0gMTYwOyB4IDw9IDkyMDsgeCArPSA4MCkge1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCBHUk9VTkRfWSAtIDUsIHgsIEdST1VORF9ZICsgNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEFyZW5hU3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBtb2RlID0gdGhpcy5sZXZlbC5tYWNoaW5lTW9kZTtcbiAgICBjb25zdCBoYXNMZXZlciA9IG1vZGUgPT09ICdsZXZlcicgfHwgbW9kZSA9PT0gJ2NvbXBvdW5kX2xldmVyX3B1bGxleSc7XG4gICAgY29uc3QgaGFzUHVsbGV5ID1cbiAgICAgIG1vZGUgPT09ICdwdWxsZXknIHx8IG1vZGUgPT09ICdjb21wb3VuZF9sZXZlcl9wdWxsZXknIHx8IG1vZGUgPT09ICdncmFuZF9rZWVwJztcbiAgICBjb25zdCBoYXNXZWRnZSA9IEJvb2xlYW4odGhpcy5sZXZlbC5uZWVkc1dlZGdlKTtcblxuICAgIC8vIFRhcmdldCBzbG90IGxhYmVsIG9uIHRoZSBrZWVwIHdhbGxcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldFRhcmdldFNsb3RQb3MoKTtcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQodGFyZ2V0LngsIHRhcmdldC55LCAnVEFSR0VUXFxuU0xPVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmNGM0NGUnLFxuICAgICAgICBzdHJva2U6ICcjMmIxZDEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBTdG9uZSBibG9ja1xuICAgIHRoaXMuc3RvbmVCbG9jayA9IHRoaXMuYWRkLmltYWdlKDgxMCwgR1JPVU5EX1kgLSA0NiwgJ3N0b25lX2Jsb2NrJykuc2V0U2NhbGUoMC4zOCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5zdG9uZVdlaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODEwLCBHUk9VTkRfWSAtIDQwLCBgJHt0aGlzLmxldmVsLmJsb2NrV2VpZ2h0fSBGYCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIHN0cm9rZTogJyMyYjFkMTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gTGV2ZXIgYmVhbSAmIGRyYWdnYWJsZSBmdWxjcnVtXG4gICAgaWYgKGhhc0xldmVyKSB7XG4gICAgICB0aGlzLmJlYW1TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoNTMwLCBHUk9VTkRfWSAtIDY4LCAnd29vZGVuX2JlYW0nKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoTEVWRVJfUklHSFRfWCAtIExFVkVSX0xFRlRfWCArIDUwLCAzNClcbiAgICAgICAgLnNldERlcHRoKDgpO1xuXG4gICAgICB0aGlzLmZ1bGNydW1TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodGhpcy5nZXRMZXZlck5vdGNoWCh0aGlzLmZ1bGNydW1JbmRleCksIEdST1VORF9ZIC0gMzAsICdmdWxjcnVtX3dlZGdlJylcbiAgICAgICAgLnNldFNjYWxlKDAuMjgpXG4gICAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IGZhbHNlIH0pO1xuXG4gICAgICB0aGlzLmZ1bGNydW1TcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNTaW11bGF0aW5nKSByZXR1cm47XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdGdWxjcnVtID0gdHJ1ZTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB9KTtcblxuICAgICAgLy8gQ2xpY2thYmxlIG5vdGNoIGhpdCB0YXJnZXRzIGFsb25nIHRoZSBsZXZlciByYWlsXG4gICAgICBMRVZFUl9OT1RDSEVTLmZvckVhY2goKF8sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBueCA9IHRoaXMuZ2V0TGV2ZXJOb3RjaFgoaWR4KTtcbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUobngsIEdST1VORF9ZIC0gMjIsIDU0LCA2MilcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgICAgLnNldERlcHRoKDExKTtcbiAgICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc2V0RnVsY3J1bShpZHgpO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdGdWxjcnVtID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBQdWxsZXkgd2hlZWxzICh1cCB0byAzIHVwcGVyLCAzIGxvd2VyKVxuICAgIGlmIChoYXNQdWxsZXkpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHVwID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UoODIwLCAxNTUsICdwdWxsZXlfd2hlZWwnKVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjIyKVxuICAgICAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMudXBwZXJQdWxsZXlzLnB1c2godXApO1xuXG4gICAgICAgIGNvbnN0IGxvdyA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDgyMCwgNDIwLCAncHVsbGV5X3doZWVsJylcbiAgICAgICAgICAuc2V0U2NhbGUoMC4yKVxuICAgICAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMubG93ZXJQdWxsZXlzLnB1c2gobG93KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpY2thYmxlIHB1bGxleSByaWcgaG90c3BvdCBvbiB0aGUgY3JhbmUgYXJtXG4gICAgICBjb25zdCBjcmFuZVpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSg4MzUsIDE2NSwgMTcwLCA5NSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0RGVwdGgoMTIpO1xuICAgICAgY3JhbmVab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZXRQdWxsZXlMZXZlbCgodGhpcy5wdWxsZXlMZXZlbCArIDEpICUgUFVMTEVZX1RJRVJTLmxlbmd0aCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBSYW1wIGZvb3QgaW50ZXJhY3RpdmUgbWFya2Vyc1xuICAgIGlmIChtb2RlID09PSAncmFtcF93ZWRnZScgfHwgbW9kZSA9PT0gJ2dyYW5kX2tlZXAnKSB7XG4gICAgICBSQU1QX1RJRVJTLmZvckVhY2goKHRpZXIsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgICAgICAuem9uZSh0aWVyLmZvb3RYLCBHUk9VTkRfWSAtIDEyLCA4NiwgNjIpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAgIC5zZXREZXB0aCgxMSk7XG4gICAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5pc1NpbXVsYXRpbmcpIHJldHVybjtcbiAgICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNldFJhbXBJbmRleChpZHgpO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdSYW1wID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBMaWZ0aW5nIHdlZGdlIHNwcml0ZSAmIGludGVyYWN0aXZlIHNsb3RcbiAgICBpZiAoaGFzV2VkZ2UpIHtcbiAgICAgIHRoaXMud2VkZ2VTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoNTAwLCBHUk9VTkRfWSAtIDE4LCAnbGlmdGluZ193ZWRnZScpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI4KVxuICAgICAgICAuc2V0RGVwdGgoMTApXG4gICAgICAgIC5zZXRBbHBoYSgwLjMyKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICB0aGlzLndlZGdlU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy50b2dnbGVXZWRnZSgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gTWVkaWV2YWwgYnVpbGRlciBjcmV3XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxldmVsLmNyZXdDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZSgyMDAgKyBpICogNDQsIEdST1VORF9ZLCAnYnVpbGRlcl9oZWF2ZScsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC40NSlcbiAgICAgICAgLnNldERlcHRoKDExKTtcbiAgICAgIGIucGxheSgnYnVpbGRlcl9pZGxlX2FuaW0nKTtcbiAgICAgIHRoaXMuYnVpbGRlcnMucHVzaChiKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIC8vIFRvcCBwYXJjaG1lbnQgc3RyaXAgbGVhdmluZyA2NHB4IG9uIGZhciBsZWZ0IGZvciBob3N0IFBsYXkgbWVudSBvbiBwaG9uZXNcbiAgICBkcmF3UGFyY2htZW50UGFuZWwoaHVkR2Z4LCA2OCwgOCwgMTIwMCwgNjIsIDEwLCBQQUxFVFRFLnBhcmNobWVudExpZ2h0KTtcblxuICAgIC8vIExldmVsIG5hdmlnYXRpb24gJiB0aXRsZVxuICAgIGNvbnN0IHByZXZCdG4gPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gICAgICB0aGlzLFxuICAgICAgOTgsXG4gICAgICAzOSxcbiAgICAgIDM4LFxuICAgICAgMzgsXG4gICAgICAnXHUyNUM0JyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgY29uc3QgcHJldiA9IHRoaXMubGV2ZWxJbmRleCA+IDAgPyB0aGlzLmxldmVsSW5kZXggOiBMRVZFTFMubGVuZ3RoO1xuICAgICAgICB0aGlzLnN3aXRjaExldmVsKHByZXYpO1xuICAgICAgfSxcbiAgICAgIHsgZm9udFNpemU6ICcxOHB4JywgcmFkaXVzOiA2IH1cbiAgICApO1xuICAgIHByZXZCdG4uY29udGFpbmVyLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCgyNTUsIDM5LCB0aGlzLmxldmVsLnRpdGxlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIGNvbnN0IG5leHRCdG4gPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gICAgICB0aGlzLFxuICAgICAgNDEyLFxuICAgICAgMzksXG4gICAgICAzOCxcbiAgICAgIDM4LFxuICAgICAgJ1x1MjVCQScsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG5leHQgPSAoKHRoaXMubGV2ZWxJbmRleCArIDEpICUgTEVWRUxTLmxlbmd0aCkgKyAxO1xuICAgICAgICB0aGlzLnN3aXRjaExldmVsKG5leHQpO1xuICAgICAgfSxcbiAgICAgIHsgZm9udFNpemU6ICcxOHB4JywgcmFkaXVzOiA2IH1cbiAgICApO1xuICAgIG5leHRCdG4uY29udGFpbmVyLnNldERlcHRoKDIyKTtcblxuICAgIC8vIENlbnRlcjogRm91bmRhdGlvbiBTdGFiaWxpdHkgVGltZXJcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoNDY4LCAyMiwgJ0ZPVU5EQVRJT04gVElNRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rTWlkSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMudGltZXJCYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg3MjIsIDM5LCBgJHtNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKX1zYCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua0hleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICAvLyBSaWdodDogU2NvcmUgKyBNYXN0ZXIgQmx1ZXByaW50ICsgUmVzZXQgKyBNdXRlXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODM4LCAzOSwgYFNDT1JFOiAke3RoaXMuc2NvcmV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0RJU1BMQVksXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmNvYmFsdEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmJsdWVwcmludEJ0biA9IGNyZWF0ZVBhcmNobWVudEJ1dHRvbihcbiAgICAgIHRoaXMsXG4gICAgICA5ODgsXG4gICAgICAzOSxcbiAgICAgIDE0NixcbiAgICAgIDQyLFxuICAgICAgYEJsdWVwcmludCBcdTAwRDcke3RoaXMuYmx1ZXByaW50c0xlZnR9YCxcbiAgICAgICgpID0+IHRoaXMuYWN0aXZhdGVNYXN0ZXJCbHVlcHJpbnQoKSxcbiAgICAgIHtcbiAgICAgICAgZmlsbDogUEFMRVRURS5jb2JhbHQsXG4gICAgICAgIGhvdmVyRmlsbDogUEFMRVRURS5jb2JhbHRCcmlnaHQsXG4gICAgICAgIHRleHRDb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICByYWRpdXM6IDcsXG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLmJsdWVwcmludEJ0bi5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuXG4gICAgY29uc3QgcmVzZXRCdG4gPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gICAgICB0aGlzLFxuICAgICAgMTExMixcbiAgICAgIDM5LFxuICAgICAgNzgsXG4gICAgICA0MixcbiAgICAgICdSZXNldCcsXG4gICAgICAoKSA9PiB0aGlzLnJlc2V0Q29udHJhcHRpb24oKSxcbiAgICAgIHtcbiAgICAgICAgZmlsbDogUEFMRVRURS5wYXJjaG1lbnRNaWQsXG4gICAgICAgIGhvdmVyRmlsbDogUEFMRVRURS5nb2xkQnJpZ2h0LFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICByYWRpdXM6IDcsXG4gICAgICB9XG4gICAgKTtcbiAgICByZXNldEJ0bi5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gY3JlYXRlUGFyY2htZW50QnV0dG9uKFxuICAgICAgdGhpcyxcbiAgICAgIDEyMDYsXG4gICAgICAzOSxcbiAgICAgIDkyLFxuICAgICAgNDIsXG4gICAgICBzb3VuZE1hbmFnZXIuaXNNdXRlZCgpID8gJ0F1ZGlvIE9mZicgOiAnQXVkaW8gT24nLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLm11dGVCdG4uc2V0VGV4dChtdXRlZCA/ICdBdWRpbyBPZmYnIDogJ0F1ZGlvIE9uJyk7XG4gICAgICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKHNhdmUpIHtcbiAgICAgICAgICBzYXZlLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHNhdmUpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZmlsbDogUEFMRVRURS5wYXJjaG1lbnRNaWQsXG4gICAgICAgIGhvdmVyRmlsbDogUEFMRVRURS5nb2xkQnJpZ2h0LFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICByYWRpdXM6IDcsXG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLm11dGVCdG4uY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCb3R0b21UcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHRyYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICAvLyBEZWNvcmF0aXZlIHNjcm9sbCByb2xsZXJzIG9uIGxlZnQgJiByaWdodFxuICAgIHRyYXlHZnguZmlsbFN0eWxlKFBBTEVUVEUudGltYmVyLCAxKTtcbiAgICB0cmF5R2Z4LmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgdHJheUdmeC5maWxsUm91bmRlZFJlY3QoMTIsIDU2MCwgMjAsIDE1MiwgNik7XG4gICAgdHJheUdmeC5zdHJva2VSb3VuZGVkUmVjdCgxMiwgNTYwLCAyMCwgMTUyLCA2KTtcbiAgICB0cmF5R2Z4LmZpbGxSb3VuZGVkUmVjdCgxMjQ4LCA1NjAsIDIwLCAxNTIsIDYpO1xuICAgIHRyYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoMTI0OCwgNTYwLCAyMCwgMTUyLCA2KTtcblxuICAgIGRyYXdQYXJjaG1lbnRQYW5lbCh0cmF5R2Z4LCAyOCwgNTY2LCAxMjI0LCAxNDAsIDEwLCBQQUxFVFRFLnBhcmNobWVudExpZ2h0KTtcblxuICAgIC8vIFZlcnRpY2FsIGRpdmlkZXJzXG4gICAgdHJheUdmeC5saW5lU3R5bGUoMS41LCBQQUxFVFRFLmlua01pZCwgMC4zNSk7XG4gICAgdHJheUdmeC5saW5lQmV0d2Vlbig0NjUsIDU4MCwgNDY1LCA2OTQpO1xuICAgIHRyYXlHZngubGluZUJldHdlZW4oMTAxNSwgNTgwLCAxMDE1LCA2OTQpO1xuXG4gICAgLy8gTGVmdDogTGl2ZSBNZWNoYW5pY2FsIEFkdmFudGFnZSBUZWxlbWV0cnlcbiAgICB0aGlzLmxvYWRDcmV3VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg0NiwgNTgyLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtIZXgsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMubWFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQ2LCA2MDgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRElTUExBWSxcbiAgICAgICAgZm9udFNpemU6ICcyM3B4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuY29iYWx0SGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDQ2LCA2MzcsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfQk9EWSxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rTWlkSGV4LFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmVmZm9ydFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNDYsIDY2MSwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuZW1lcmFsZEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy50cmFkZW9mZlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNDYsIDY4NCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuZ29sZEhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgLy8gQ2VudGVyOiBNYWNoaW5lLXNwZWNpZmljIGFkanVzdG1lbnQgY29udHJvbHNcbiAgICB0aGlzLmJ1aWxkTWFjaGluZUNvbnRyb2xzKCk7XG5cbiAgICAvLyBSaWdodDogUHJpbWFyeSBIRUFWRSEgQ1RBIGJ1dHRvblxuICAgIHRoaXMuaGVhdmVCdG4gPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gICAgICB0aGlzLFxuICAgICAgMTEzMixcbiAgICAgIDYzNixcbiAgICAgIDE5OCxcbiAgICAgIDg2LFxuICAgICAgJ0hFQVZFIVxcbihTUEFDRSknLFxuICAgICAgKCkgPT4gdGhpcy50cmlnZ2VySGVhdmUoKSxcbiAgICAgIHtcbiAgICAgICAgZmlsbDogUEFMRVRURS5jcmltc29uLFxuICAgICAgICBob3ZlckZpbGw6IFBBTEVUVEUuY3JpbXNvbkJyaWdodCxcbiAgICAgICAgdGV4dENvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIHJhZGl1czogMTIsXG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLmhlYXZlQnRuLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTWFjaGluZUNvbnRyb2xzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGUgPSB0aGlzLmxldmVsLm1hY2hpbmVNb2RlO1xuXG4gICAgY29uc3QgYWRkR3JvdXBMYWJlbCA9ICh4OiBudW1iZXIsIHRleHQ6IHN0cmluZykgPT4ge1xuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgNTg4LCB0ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUuaW5rTWlkSGV4LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDIyKTtcbiAgICB9O1xuXG4gICAgaWYgKG1vZGUgPT09ICdsZXZlcicpIHtcbiAgICAgIGFkZEdyb3VwTGFiZWwoNzQwLCAnQURKVVNUIEZVTENSVU0gUE9TSVRJT04gKERSQUcgT1IgVEFQKScpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDYzNSwgNjQ2LCAxNzUsIDUyLCAnXHUyNUM0IFNsaWRlIExlZnQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0RnVsY3J1bSh0aGlzLmZ1bGNydW1JbmRleCAtIDEpO1xuICAgICAgfSkuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA4NDUsIDY0NiwgMTc1LCA1MiwgJ1NsaWRlIFJpZ2h0IFx1MjVCQScsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRGdWxjcnVtKHRoaXMuZnVsY3J1bUluZGV4ICsgMSk7XG4gICAgICB9KS5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3B1bGxleScpIHtcbiAgICAgIGFkZEdyb3VwTGFiZWwoNzQwLCAnUklHIE1PVkFCTEUgUFVMTEVZIExPT1BTIChIQUxWRVMgRUZGT1JUKScpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDYzNSwgNjQ2LCAxNzUsIDUyLCAnXHUyMjEyIFJlbW92ZSBMb29wJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNldFB1bGxleUxldmVsKHRoaXMucHVsbGV5TGV2ZWwgLSAxKTtcbiAgICAgIH0pLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG4gICAgICBjcmVhdGVQYXJjaG1lbnRCdXR0b24odGhpcywgODQ1LCA2NDYsIDE3NSwgNTIsICcrIEFkZCBMb29wJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNldFB1bGxleUxldmVsKHRoaXMucHVsbGV5TGV2ZWwgKyAxKTtcbiAgICAgIH0pLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAncmFtcF93ZWRnZScpIHtcbiAgICAgIGFkZEdyb3VwTGFiZWwoNjM1LCAnV09PREVOIFJBTVAgU0xPUEUnKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA1NjAsIDY0NiwgMTM0LCA1MiwgJ1N0ZWVwZXInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0UmFtcEluZGV4KHRoaXMucmFtcEluZGV4IC0gMSk7XG4gICAgICB9KS5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDcxMCwgNjQ2LCAxMzQsIDUyLCAnTG9uZ2VyIFx1MjVCQScsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRSYW1wSW5kZXgodGhpcy5yYW1wSW5kZXggKyAxKTtcbiAgICAgIH0pLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG5cbiAgICAgIGFkZEdyb3VwTGFiZWwoOTAwLCAnTElGVElORyBXRURHRScpO1xuICAgICAgdGhpcy53ZWRnZUJ0biA9IGNyZWF0ZVBhcmNobWVudEJ1dHRvbihcbiAgICAgICAgdGhpcyxcbiAgICAgICAgOTAwLFxuICAgICAgICA2NDYsXG4gICAgICAgIDE3NSxcbiAgICAgICAgNTIsXG4gICAgICAgICdEcml2ZSBXZWRnZScsXG4gICAgICAgICgpID0+IHRoaXMudG9nZ2xlV2VkZ2UoKSxcbiAgICAgICAgeyBmaWxsOiBQQUxFVFRFLnBhcmNobWVudE1pZCwgaG92ZXJGaWxsOiBQQUxFVFRFLmdvbGRCcmlnaHQsIGZvbnRTaXplOiAnMTdweCcgfVxuICAgICAgKTtcbiAgICAgIHRoaXMud2VkZ2VCdG4uY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdjb21wb3VuZF9sZXZlcl9wdWxsZXknKSB7XG4gICAgICBhZGRHcm91cExhYmVsKDYwNSwgJ0ZVTENSVU0gKExFVkVSKScpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDU0MCwgNjQ2LCAxMTQsIDUyLCAnXHUyNUM0IExlZnQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0RnVsY3J1bSh0aGlzLmZ1bGNydW1JbmRleCAtIDEpO1xuICAgICAgfSkuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA2NjgsIDY0NiwgMTE0LCA1MiwgJ1JpZ2h0IFx1MjVCQScsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRGdWxjcnVtKHRoaXMuZnVsY3J1bUluZGV4ICsgMSk7XG4gICAgICB9KS5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuXG4gICAgICBhZGRHcm91cExhYmVsKDg3MCwgJ1BVTExFWSBIT0lTVCcpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDgwNiwgNjQ2LCAxMTQsIDUyLCAnXHUyMjEyIExvb3AnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0UHVsbGV5TGV2ZWwodGhpcy5wdWxsZXlMZXZlbCAtIDEpO1xuICAgICAgfSkuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA5MzQsIDY0NiwgMTE0LCA1MiwgJysgTG9vcCcsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRQdWxsZXlMZXZlbCh0aGlzLnB1bGxleUxldmVsICsgMSk7XG4gICAgICB9KS5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2dyYW5kX2tlZXAnKSB7XG4gICAgICBhZGRHcm91cExhYmVsKDU2MCwgJ1JBTVAnKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA1MTQsIDY0NiwgNzgsIDUyLCAnXHUyMjEyJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNldFJhbXBJbmRleCh0aGlzLnJhbXBJbmRleCAtIDEpO1xuICAgICAgfSkuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA2MDYsIDY0NiwgNzgsIDUyLCAnKycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRSYW1wSW5kZXgodGhpcy5yYW1wSW5kZXggKyAxKTtcbiAgICAgIH0pLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG5cbiAgICAgIGFkZEdyb3VwTGFiZWwoNzQ1LCAnUFVMTEVZUycpO1xuICAgICAgY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDY5OSwgNjQ2LCA3OCwgNTIsICdcdTIyMTInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2V0UHVsbGV5TGV2ZWwodGhpcy5wdWxsZXlMZXZlbCAtIDEpO1xuICAgICAgfSkuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICAgIGNyZWF0ZVBhcmNobWVudEJ1dHRvbih0aGlzLCA3OTEsIDY0NiwgNzgsIDUyLCAnKycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZXRQdWxsZXlMZXZlbCh0aGlzLnB1bGxleUxldmVsICsgMSk7XG4gICAgICB9KS5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuXG4gICAgICBhZGRHcm91cExhYmVsKDkyNSwgJ0tFWVNUT05FIFdFREdFJyk7XG4gICAgICB0aGlzLndlZGdlQnRuID0gY3JlYXRlUGFyY2htZW50QnV0dG9uKFxuICAgICAgICB0aGlzLFxuICAgICAgICA5MjUsXG4gICAgICAgIDY0NixcbiAgICAgICAgMTQyLFxuICAgICAgICA1MixcbiAgICAgICAgJ0RyaXZlIFdlZGdlJyxcbiAgICAgICAgKCkgPT4gdGhpcy50b2dnbGVXZWRnZSgpLFxuICAgICAgICB7IGZpbGw6IFBBTEVUVEUucGFyY2htZW50TWlkLCBob3ZlckZpbGw6IFBBTEVUVEUuZ29sZEJyaWdodCwgZm9udFNpemU6ICcxNXB4JyB9XG4gICAgICApO1xuICAgICAgdGhpcy53ZWRnZUJ0bi5jb250YWluZXIuc2V0RGVwdGgoMjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb2FzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKFdPUkxEX1cgLyAyLCAxMDgpLnNldERlcHRoKDMwKS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnRvYXN0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudG9hc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfQk9EWSxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua0hleCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLmFkZChbdGhpcy50b2FzdEJnLCB0aGlzLnRvYXN0VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbiA9IDIuOCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUZXh0LnNldFRleHQobWVzc2FnZSk7XG4gICAgY29uc3QgcGFkWCA9IDI0O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMDAsIE1hdGgubWluKDgyMCwgdGhpcy50b2FzdFRleHQud2lkdGggKyBwYWRYICogMikpO1xuICAgIGNvbnN0IGggPSA0MjtcbiAgICB0aGlzLnRvYXN0QmcuY2xlYXIoKTtcbiAgICBkcmF3UGFyY2htZW50UGFuZWwodGhpcy50b2FzdEJnLCAtdyAvIDIsIC1oIC8gMiwgdywgaCwgOSwgUEFMRVRURS5wYXJjaG1lbnRMaWdodCk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgICAgaWYgKCFwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLmRyYWdnaW5nRnVsY3J1bSA9IGZhbHNlO1xuICAgICAgICB0aGlzLmRyYWdnaW5nUmFtcCA9IGZhbHNlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCB3eCA9IHBvaW50ZXIud29ybGRYO1xuXG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0Z1bGNydW0pIHtcbiAgICAgICAgbGV0IGJlc3RJZHggPSB0aGlzLmZ1bGNydW1JbmRleDtcbiAgICAgICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgICAgIExFVkVSX05PVENIRVMuZm9yRWFjaCgoXywgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKHd4IC0gdGhpcy5nZXRMZXZlck5vdGNoWChpZHgpKTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICBiZXN0SWR4ID0gaWR4O1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGlmIChiZXN0SWR4ICE9PSB0aGlzLmZ1bGNydW1JbmRleCkge1xuICAgICAgICAgIHRoaXMuc2V0RnVsY3J1bShiZXN0SWR4KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmRyYWdnaW5nUmFtcCkge1xuICAgICAgICBsZXQgYmVzdElkeCA9IHRoaXMucmFtcEluZGV4O1xuICAgICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgICAgUkFNUF9USUVSUy5mb3JFYWNoKCh0aWVyLCBpZHgpID0+IHtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5hYnMod3ggLSB0aWVyLmZvb3RYKTtcbiAgICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgICBiZXN0SWR4ID0gaWR4O1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGlmIChiZXN0SWR4ICE9PSB0aGlzLnJhbXBJbmRleCkge1xuICAgICAgICAgIHRoaXMuc2V0UmFtcEluZGV4KGJlc3RJZHgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nRnVsY3J1bSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnZ2luZ1JhbXAgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJIZWF2ZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnbGV2ZWxjb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlTmV4dExldmVsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZXN0YXJ0Q3VycmVudExldmVsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJIZWF2ZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnbGV2ZWxjb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlTmV4dExldmVsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZXN0YXJ0Q3VycmVudExldmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1MRUZUJywgKCkgPT4gdGhpcy5hZGp1c3RQcmltYXJ5KC0xKSk7XG4gICAga2Iub24oJ2tleWRvd24tQScsICgpID0+IHRoaXMuYWRqdXN0UHJpbWFyeSgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVJJR0hUJywgKCkgPT4gdGhpcy5hZGp1c3RQcmltYXJ5KDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1EJywgKCkgPT4gdGhpcy5hZGp1c3RQcmltYXJ5KDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1VUCcsICgpID0+IHRoaXMuYWRqdXN0U2Vjb25kYXJ5KDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1XJywgKCkgPT4gdGhpcy5hZGp1c3RTZWNvbmRhcnkoMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB0aGlzLmFkanVzdFNlY29uZGFyeSgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVMnLCAoKSA9PiB0aGlzLmFkanVzdFNlY29uZGFyeSgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5sZXZlbC5uZWVkc1dlZGdlKSB0aGlzLnRvZ2dsZVdlZGdlKCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tQicsICgpID0+IHRoaXMuYWN0aXZhdGVNYXN0ZXJCbHVlcHJpbnQoKSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5yZXNldENvbnRyYXB0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZXN0YXJ0Q3VycmVudExldmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmRNYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi5zZXRUZXh0KG11dGVkID8gJ0F1ZGlvIE9mZicgOiAnQXVkaW8gT24nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0UHJpbWFyeShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLmxldmVsLm1hY2hpbmVNb2RlID09PSAnbGV2ZXInIHx8IHRoaXMubGV2ZWwubWFjaGluZU1vZGUgPT09ICdjb21wb3VuZF9sZXZlcl9wdWxsZXknKSB7XG4gICAgICB0aGlzLnNldEZ1bGNydW0odGhpcy5mdWxjcnVtSW5kZXggKyBkZWx0YSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmxldmVsLm1hY2hpbmVNb2RlID09PSAncHVsbGV5Jykge1xuICAgICAgdGhpcy5zZXRQdWxsZXlMZXZlbCh0aGlzLnB1bGxleUxldmVsICsgZGVsdGEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldFJhbXBJbmRleCh0aGlzLnJhbXBJbmRleCArIGRlbHRhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkanVzdFNlY29uZGFyeShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmIChcbiAgICAgIHRoaXMubGV2ZWwubWFjaGluZU1vZGUgPT09ICdwdWxsZXknIHx8XG4gICAgICB0aGlzLmxldmVsLm1hY2hpbmVNb2RlID09PSAnY29tcG91bmRfbGV2ZXJfcHVsbGV5JyB8fFxuICAgICAgdGhpcy5sZXZlbC5tYWNoaW5lTW9kZSA9PT0gJ2dyYW5kX2tlZXAnXG4gICAgKSB7XG4gICAgICB0aGlzLnNldFB1bGxleUxldmVsKHRoaXMucHVsbGV5TGV2ZWwgKyBkZWx0YSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRGdWxjcnVtKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRVJfTk9UQ0hFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLmZ1bGNydW1JbmRleCkgcmV0dXJuO1xuICAgIHRoaXMuZnVsY3J1bUluZGV4ID0gbmV4dDtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgnc25hcCcsIDAuOTIgKyBuZXh0ICogMC4wNCk7XG4gICAgdmlicmF0ZUxpZ2h0KDEwKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLnJlZHJhd1NjZW5lKCk7XG4gIH1cblxuICBwcml2YXRlIHNldFB1bGxleUxldmVsKGxldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oUFVMTEVZX1RJRVJTLmxlbmd0aCAtIDEsIGxldmVsKSk7XG4gICAgaWYgKG5leHQgPT09IHRoaXMucHVsbGV5TGV2ZWwpIHJldHVybjtcbiAgICB0aGlzLnB1bGxleUxldmVsID0gbmV4dDtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgncm9wZScsIDAuOTUgKyBuZXh0ICogMC4wOCk7XG4gICAgdmlicmF0ZUxpZ2h0KDEwKTtcbiAgICB0aGlzLnJlY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLnJlZHJhd1NjZW5lKCk7XG4gIH1cblxuICBwcml2YXRlIHNldFJhbXBJbmRleChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFJBTVBfVElFUlMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBpZiAobmV4dCA9PT0gdGhpcy5yYW1wSW5kZXgpIHJldHVybjtcbiAgICB0aGlzLnJhbXBJbmRleCA9IG5leHQ7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ3NuYXAnLCAwLjg4ICsgbmV4dCAqIDAuMDYpO1xuICAgIHZpYnJhdGVMaWdodCgxMCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5yZWRyYXdTY2VuZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVXZWRnZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNTaW11bGF0aW5nIHx8ICF0aGlzLmxldmVsLm5lZWRzV2VkZ2UpIHJldHVybjtcbiAgICB0aGlzLndlZGdlUGxhY2VkID0gIXRoaXMud2VkZ2VQbGFjZWQ7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkodGhpcy53ZWRnZVBsYWNlZCA/ICdjbHVuaycgOiAnc25hcCcsIDEuMzUpO1xuICAgIHZpYnJhdGVMaWdodCgxNCk7XG4gICAgaWYgKHRoaXMud2VkZ2VQbGFjZWQgJiYgdGhpcy53ZWRnZVNwcml0ZSkge1xuICAgICAgdGhpcy5zcGF3bkR1c3QodGhpcy53ZWRnZVNwcml0ZS54LCB0aGlzLndlZGdlU3ByaXRlLnksIDEwLCAweGQ4YzA5Mik7XG4gICAgfVxuICAgIHRoaXMucmVjb21wdXRlTWV0cmljcygpO1xuICAgIHRoaXMucmVkcmF3U2NlbmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDb250cmFwdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNTaW11bGF0aW5nKSByZXR1cm47XG4gICAgdGhpcy5mdWxjcnVtSW5kZXggPSB0aGlzLmxldmVsLmluaXRpYWxGdWxjcnVtSW5kZXggPz8gMjtcbiAgICB0aGlzLnB1bGxleUxldmVsID0gdGhpcy5sZXZlbC5pbml0aWFsUHVsbGV5TGV2ZWwgPz8gMDtcbiAgICB0aGlzLnJhbXBJbmRleCA9IHRoaXMubGV2ZWwuaW5pdGlhbFJhbXBJbmRleCA/PyAwO1xuICAgIHRoaXMud2VkZ2VQbGFjZWQgPSBmYWxzZTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgncGFyY2htZW50Jyk7XG4gICAgdGhpcy5yZWNvbXB1dGVNZXRyaWNzKCk7XG4gICAgdGhpcy5yZWRyYXdTY2VuZSgpO1xuICAgIHRoaXMuc2hvd1RvYXN0KCdDb250cmFwdGlvbiByZXNldCB0byBzdGFydGluZyBibHVlcHJpbnQuJywgMS44KTtcbiAgfVxuXG4gIHByaXZhdGUgYWN0aXZhdGVNYXN0ZXJCbHVlcHJpbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2ltdWxhdGluZykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmJsdWVwcmludEFjdGl2ZSkge1xuICAgICAgdGhpcy5zaG93VG9hc3QodGhpcy5sZXZlbC5oaW50VGV4dCwgMy42KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmx1ZXByaW50c0xlZnQgPD0gMCkge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3N0cmFpbicsIDEuMik7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnTm8gTWFzdGVyIEJsdWVwcmludHMgcmVtYWluaW5nIScsIDIuMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYmx1ZXByaW50c0xlZnQgLT0gMTtcbiAgICB0aGlzLmJsdWVwcmludEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5ibHVlcHJpbnRCdG4uc2V0VGV4dChgQmx1ZXByaW50IFx1MDBENyR7dGhpcy5ibHVlcHJpbnRzTGVmdH1gKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgncGFyY2htZW50JywgMS4wNSk7XG4gICAgdmlicmF0ZUxpZ2h0KDE2KTtcbiAgICB0aGlzLnNob3dUb2FzdChgTWFzdGVyIEJsdWVwcmludDogJHt0aGlzLmxldmVsLmhpbnRUZXh0fWAsIDUuMCk7XG4gICAgdGhpcy5yZWRyYXdTY2VuZSgpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVNZXRyaWNzKCk6IHZvaWQge1xuICAgIHRoaXMubWV0cmljcyA9IGV2YWx1YXRlQ29udHJhcHRpb24oXG4gICAgICB0aGlzLmxldmVsLFxuICAgICAgdGhpcy5mdWxjcnVtSW5kZXgsXG4gICAgICB0aGlzLnB1bGxleUxldmVsLFxuICAgICAgdGhpcy5yYW1wSW5kZXgsXG4gICAgICB0aGlzLndlZGdlUGxhY2VkXG4gICAgKTtcblxuICAgIHRoaXMubG9hZENyZXdUZXh0LnNldFRleHQoXG4gICAgICBgU1RPTkUgTE9BRDogJHt0aGlzLmxldmVsLmJsb2NrV2VpZ2h0fSBGb3JjZSAgIFx1MjAyMiAgIENSRVc6ICR7dGhpcy5sZXZlbC5jcmV3Q291bnR9IEJ1aWxkZXJzYFxuICAgICk7XG4gICAgdGhpcy5tYVRleHQuc2V0VGV4dChgTUVDSEFOSUNBTCBBRFZBTlRBR0U6ICR7dGhpcy5tZXRyaWNzLm1hLnRvRml4ZWQoMSl9XHUwMEQ3YCk7XG4gICAgdGhpcy5mb3JtdWxhVGV4dC5zZXRUZXh0KHRoaXMubWV0cmljcy5mb3JtdWxhVGV4dCk7XG5cbiAgICBjb25zdCBlZmZOZWVkZWQgPSB0aGlzLm1ldHJpY3MucmVxdWlyZWRFZmZvcnQudG9GaXhlZCgxKTtcbiAgICBpZiAodGhpcy5tZXRyaWNzLndlZGdlTWlzc2luZykge1xuICAgICAgdGhpcy5lZmZvcnRUZXh0LnNldFRleHQoYEVGRk9SVDogJHtlZmZOZWVkZWR9IC8gJHt0aGlzLm1ldHJpY3MuYXZhaWxhYmxlQ3Jld30gIFx1MjAyMiAgRFJJVkUgV0VER0UgRklSU1QhYCk7XG4gICAgICB0aGlzLmVmZm9ydFRleHQuc2V0Q29sb3IoUEFMRVRURS5jcmltc29uSGV4KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubWV0cmljcy5jYW5MaWZ0KSB7XG4gICAgICB0aGlzLmVmZm9ydFRleHQuc2V0VGV4dChgRUZGT1JUIE5FRURFRDogJHtlZmZOZWVkZWR9IC8gJHt0aGlzLm1ldHJpY3MuYXZhaWxhYmxlQ3Jld30gQnVpbGRlcnMgIFx1MjAyMiAgUkVBRFkhYCk7XG4gICAgICB0aGlzLmVmZm9ydFRleHQuc2V0Q29sb3IoUEFMRVRURS5lbWVyYWxkSGV4KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lZmZvcnRUZXh0LnNldFRleHQoYEVGRk9SVCBORUVERUQ6ICR7ZWZmTmVlZGVkfSAvICR7dGhpcy5tZXRyaWNzLmF2YWlsYWJsZUNyZXd9IEJ1aWxkZXJzICBcdTIwMjIgIFRPTyBIRUFWWSFgKTtcbiAgICAgIHRoaXMuZWZmb3J0VGV4dC5zZXRDb2xvcihQQUxFVFRFLmNyaW1zb25IZXgpO1xuICAgIH1cblxuICAgIGNvbnN0IHRyYWRlb2ZmTGFiZWwgPVxuICAgICAgdGhpcy5sZXZlbC5tYWNoaW5lTW9kZSA9PT0gJ3B1bGxleSdcbiAgICAgICAgPyBgUm9wZSBQdWxsZWQ6ICR7dGhpcy5tZXRyaWNzLmRpc3RhbmNlTXVsdGlwbGllci50b0ZpeGVkKDEpfVx1MDBENyBsb25nZXJgXG4gICAgICAgIDogdGhpcy5sZXZlbC5tYWNoaW5lTW9kZSA9PT0gJ3JhbXBfd2VkZ2UnXG4gICAgICAgICAgPyBgUHVzaCBEaXN0YW5jZTogJHt0aGlzLm1ldHJpY3MuZGlzdGFuY2VNdWx0aXBsaWVyLnRvRml4ZWQoMSl9XHUwMEQ3IGxvbmdlcmBcbiAgICAgICAgICA6IGBEaXN0YW5jZSBUcmFkZW9mZjogJHt0aGlzLm1ldHJpY3MuZGlzdGFuY2VNdWx0aXBsaWVyLnRvRml4ZWQoMSl9XHUwMEQ3IGZhcnRoZXJgO1xuICAgIHRoaXMudHJhZGVvZmZUZXh0LnNldFRleHQodHJhZGVvZmZMYWJlbCk7XG5cbiAgICBpZiAodGhpcy53ZWRnZUJ0bikge1xuICAgICAgdGhpcy53ZWRnZUJ0bi5zZXRUZXh0KHRoaXMud2VkZ2VQbGFjZWQgPyAnV2VkZ2UgU2V0IFx1MjcxMycgOiAnRHJpdmUgV2VkZ2UnKTtcbiAgICAgIHRoaXMud2VkZ2VCdG4uc2V0RmlsbCh0aGlzLndlZGdlUGxhY2VkID8gUEFMRVRURS5lbWVyYWxkIDogUEFMRVRURS5wYXJjaG1lbnRNaWQpO1xuICAgICAgdGhpcy53ZWRnZUJ0bi5sYWJlbC5zZXRDb2xvcih0aGlzLndlZGdlUGxhY2VkID8gJyNmZmY2ZTAnIDogUEFMRVRURS5pbmtIZXgpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIZWF2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNTaW11bGF0aW5nKSByZXR1cm47XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5pc1NpbXVsYXRpbmcgPSB0cnVlO1xuICAgIHRoaXMuc2ltUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc3RyYWluRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zaW1TdWNjZWVkZWQgPSB0aGlzLm1ldHJpY3MuY2FuTGlmdDtcbiAgICB0aGlzLmhlYXZlQnRuLnNldEVuYWJsZWQoZmFsc2UpO1xuXG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiKSA9PiBiLnBsYXkoJ2J1aWxkZXJfaGVhdmVfYW5pbScsIHRydWUpKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgnY3JlYWsnKTtcblxuICAgIGlmICh0aGlzLnNpbVN1Y2NlZWRlZCkge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXkoJ3JvcGUnKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdIZWF2ZS1obyEgVGhlIGNvbnRyYXB0aW9uIGhvbGRzIHN0ZWFkeSEnLCAxLjgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB2aWJyYXRlTGlnaHQoMjUpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EdXN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvciA9IDB4ZThkN2I3KTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZWVkID0gMzUgKyBNYXRoLnJhbmRvbSgpICogMTEwO1xuICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjgsXG4gICAgICAgIHk6IHkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaExpZnRTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMuaXNTaW11bGF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiKSA9PiBiLnBsYXkoJ2J1aWxkZXJfaWRsZV9hbmltJywgdHJ1ZSkpO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5nZXRUYXJnZXRTbG90UG9zKCk7XG4gICAgdGhpcy5zcGF3bkR1c3QodGFyZ2V0LngsIHRhcmdldC55LCAyNiwgMHhmNGM0NGUpO1xuICAgIHRoaXMuc3Bhd25EdXN0KHRhcmdldC54LCB0YXJnZXQueSArIDE4LCAxNiwgMHhkOGMwOTIpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDUpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdjbHVuaycpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdmYW5mYXJlJyk7XG4gICAgdmlicmF0ZUxpZ2h0KDMwKTtcblxuICAgIC8vIENhbGN1bGF0ZSBzY29yZSAmIHN0YXJzXG4gICAgY29uc3QgdGltZVJhdGlvID0gdGhpcy50aW1lUmVtYWluaW5nIC8gdGhpcy5sZXZlbC50aW1lTGltaXQ7XG4gICAgY29uc3Qgc3RhcnMgPSB0aW1lUmF0aW8gPj0gMC41NSA/IDMgOiB0aW1lUmF0aW8gPj0gMC4yNSA/IDIgOiAxO1xuICAgIGNvbnN0IGxldmVsQm9udXMgPSA1MDAgKyBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDE1KTtcbiAgICB0aGlzLnNjb3JlICs9IGxldmVsQm9udXM7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkU6ICR7dGhpcy5zY29yZX1gKTtcblxuICAgIC8vIFJlcGxlbmlzaCArMSBibHVlcHJpbnQgb24gY2xlYXIgKHVwIHRvIDMpXG4gICAgdGhpcy5ibHVlcHJpbnRzTGVmdCA9IE1hdGgubWluKDMsIHRoaXMuYmx1ZXByaW50c0xlZnQgKyAxKTtcbiAgICB0aGlzLmJsdWVwcmludEJ0bi5zZXRUZXh0KGBCbHVlcHJpbnQgXHUwMEQ3JHt0aGlzLmJsdWVwcmludHNMZWZ0fWApO1xuXG4gICAgLy8gUGVyc2lzdCBwcm9ncmVzc1xuICAgIGNvbnN0IHNhdmUgPSAodGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEpID8/IHtcbiAgICAgIHVubG9ja2VkTGV2ZWw6IDEsXG4gICAgICBiZXN0U2NvcmU6IDAsXG4gICAgICBzdGFyc0J5TGV2ZWw6IHt9LFxuICAgICAgbXV0ZWQ6IHNvdW5kTWFuYWdlci5pc011dGVkKCksXG4gICAgfTtcbiAgICBzYXZlLnVubG9ja2VkTGV2ZWwgPSBNYXRoLm1heChzYXZlLnVubG9ja2VkTGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWwuaWQgKyAxKSk7XG4gICAgc2F2ZS5iZXN0U2NvcmUgPSBNYXRoLm1heChzYXZlLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgc2F2ZS5zdGFyc0J5TGV2ZWxbdGhpcy5sZXZlbC5pZF0gPSBNYXRoLm1heChzYXZlLnN0YXJzQnlMZXZlbFt0aGlzLmxldmVsLmlkXSA/PyAwLCBzdGFycyk7XG4gICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHNhdmUpLmNhdGNoKCgpID0+IHt9KTtcblxuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9IGlzRmluYWwgPyAndmljdG9yeScgOiAnbGV2ZWxjb21wbGV0ZSc7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG5cbiAgICB0aGlzLnNob3dSZXN1bHRNb2RhbChcbiAgICAgIGlzRmluYWwgPyAnQ0FTVExFIEtFRVAgUkVTVE9SRUQhJyA6ICdTVE9ORSBMT0NLRUQgSU4gUExBQ0UhJyxcbiAgICAgIGlzRmluYWxcbiAgICAgICAgPyBgWW91IG1hc3RlcmVkIGV2ZXJ5IHNpbXBsZSBtYWNoaW5lIGFuZCBjcm93bmVkIHRoZSBHcmFuZCBLZWVwIVxcbkZpbmFsIFNjb3JlOiAke3RoaXMuc2NvcmV9YFxuICAgICAgICA6IGBNZWNoYW5pY2FsIEFkdmFudGFnZTogJHt0aGlzLm1ldHJpY3MubWEudG9GaXhlZCgxKX1cdTAwRDcgIFx1MjAyMiAgVGltZSBCb251czogKyR7bGV2ZWxCb251c31cXG5SYXRpbmc6ICR7J1x1MjYwNScucmVwZWF0KHN0YXJzKX0keydcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpfWAsXG4gICAgICBpc0ZpbmFsID8gJ1BMQVkgQUdBSU4nIDogJ05FWFQgTEVWRUwnLFxuICAgICAgKCkgPT4gKGlzRmluYWwgPyB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJykgOiB0aGlzLmFkdmFuY2VOZXh0TGV2ZWwoKSksXG4gICAgICAnUkVQTEFZIExFVkVMJyxcbiAgICAgICgpID0+IHRoaXMucmVzdGFydEN1cnJlbnRMZXZlbCgpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoTGlmdEZhaWwoKTogdm9pZCB7XG4gICAgdGhpcy5pc1NpbXVsYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmhlYXZlQnRuLnNldEVuYWJsZWQodHJ1ZSk7XG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiKSA9PiBiLnBsYXkoJ2J1aWxkZXJfaWRsZV9hbmltJywgdHJ1ZSkpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5KCdzdHJhaW4nKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNTAsIDAuMDA0KTtcblxuICAgIGlmICh0aGlzLm1ldHJpY3Mud2VkZ2VNaXNzaW5nKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnVGhlIHN0b25lIGlzIHN0dWNrIGZsYXQhIERyaXZlIHRoZSBMaWZ0aW5nIFdlZGdlIHVuZGVyIGl0cyBiYXNlIGZpcnN0LicsIDMuNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5lZWRlZE1BID0gKHRoaXMubGV2ZWwuYmxvY2tXZWlnaHQgLyB0aGlzLmxldmVsLmNyZXdDb3VudCkudG9GaXhlZCgxKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgVG9vIGhlYXZ5IGZvciAke3RoaXMubGV2ZWwuY3Jld0NvdW50fSBidWlsZGVycyEgSW5jcmVhc2UgTUEgdG8gYXQgbGVhc3QgJHtuZWVkZWRNQX1cdTAwRDcgKG5vdyAke3RoaXMubWV0cmljcy5tYS50b0ZpeGVkKDEpfVx1MDBENykuYCxcbiAgICAgICAgMy42XG4gICAgICApO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd1NjZW5lKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJGb3VuZGF0aW9uR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuaXNTaW11bGF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5oZWF2ZUJ0bi5zZXRFbmFibGVkKGZhbHNlKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgnY3J1bWJsZScpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMyMCwgMC4wMDkpO1xuICAgIHRoaXMuc3Bhd25EdXN0KDEwMTAsIDMyMCwgMzAsIDB4YTg5NDc4KTtcbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcblxuICAgIHRoaXMuc2hvd1Jlc3VsdE1vZGFsKFxuICAgICAgJ0ZPVU5EQVRJT04gU0VUVExFRCBDUk9PS0VEIScsXG4gICAgICAnVGhlIHNoaWZ0aW5nIHN0b25lIHNldHRsZWQgYmVmb3JlIHRoZSBibG9jayB3YXMgaG9pc3RlZCBpbnRvIHBsYWNlLlxcbkFkanVzdCB5b3VyIHNpbXBsZSBtYWNoaW5lcyBmYXN0ZXIgYW5kIHRyeSBhZ2FpbiEnLFxuICAgICAgJ1JFVFJZIExFVkVMJyxcbiAgICAgICgpID0+IHRoaXMucmVzdGFydEN1cnJlbnRMZXZlbCgpLFxuICAgICAgJ1RJVExFIFNDUkVFTicsXG4gICAgICAoKSA9PiB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJylcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93UmVzdWx0TW9kYWwoXG4gICAgaGVhZGluZzogc3RyaW5nLFxuICAgIGJvZHk6IHN0cmluZyxcbiAgICBwcmltYXJ5TGFiZWw6IHN0cmluZyxcbiAgICBvblByaW1hcnk6ICgpID0+IHZvaWQsXG4gICAgc2Vjb25kYXJ5TGFiZWw6IHN0cmluZyxcbiAgICBvblNlY29uZGFyeTogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbENvbnRhaW5lcikge1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQwKTtcbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2NyaW0uZmlsbFN0eWxlKDB4MWEwZjA3LCAwLjYyKTtcbiAgICBzY3JpbS5maWxsUmVjdCgtNDAwLCAtNDAwLCBXT1JMRF9XICsgODAwLCBXT1JMRF9IICsgODAwKTtcbiAgICBjb250YWluZXIuYWRkKHNjcmltKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGRyYXdQYXJjaG1lbnRQYW5lbChjYXJkLCAzMTAsIDE1NSwgNjYwLCAzODUsIDE2LCBQQUxFVFRFLnBhcmNobWVudExpZ2h0KTtcbiAgICBjb250YWluZXIuYWRkKGNhcmQpO1xuXG4gICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDQwNSwgMzQ1LCAnbWFzdGVyX2J1aWxkZXInKVxuICAgICAgLnNldFNjYWxlKDAuNTQpO1xuICAgIGNvbnRhaW5lci5hZGQocG9ydHJhaXQpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNjk1LCAyMjQsIGhlYWRpbmcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgICBjb2xvcjogdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJyA/IFBBTEVUVEUuY3JpbXNvbkhleCA6IFBBTEVUVEUuZW1lcmFsZEhleCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb250YWluZXIuYWRkKHRpdGxlKTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNjk1LCAzMTUsIGJvZHksIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtIZXgsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0MzAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29udGFpbmVyLmFkZChkZXNjKTtcblxuICAgIGNvbnN0IGJ0bjEgPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24odGhpcywgNjAwLCA0NTUsIDE4NSwgNTYsIHByaW1hcnlMYWJlbCwgb25QcmltYXJ5LCB7XG4gICAgICBmaWxsOiBQQUxFVFRFLmNyaW1zb24sXG4gICAgICBob3ZlckZpbGw6IFBBTEVUVEUuY3JpbXNvbkJyaWdodCxcbiAgICAgIHRleHRDb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgfSk7XG4gICAgY29udGFpbmVyLmFkZChidG4xLmNvbnRhaW5lcik7XG5cbiAgICBjb25zdCBidG4yID0gY3JlYXRlUGFyY2htZW50QnV0dG9uKHRoaXMsIDgwNSwgNDU1LCAxNzUsIDU2LCBzZWNvbmRhcnlMYWJlbCwgb25TZWNvbmRhcnksIHtcbiAgICAgIGZpbGw6IFBBTEVUVEUucGFyY2htZW50TWlkLFxuICAgICAgaG92ZXJGaWxsOiBQQUxFVFRFLmdvbGRCcmlnaHQsXG4gICAgICB0ZXh0Q29sb3I6IFBBTEVUVEUuaW5rSGV4LFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIHJhZGl1czogMTAsXG4gICAgfSk7XG4gICAgY29udGFpbmVyLmFkZChidG4yLmNvbnRhaW5lcik7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gY29udGFpbmVyO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2l0Y2hMZXZlbChsZXZlbElkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgncGFyY2htZW50Jyk7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZCwgc2NvcmU6IHRoaXMuc2NvcmUsIGJsdWVwcmludHNMZWZ0OiB0aGlzLmJsdWVwcmludHNMZWZ0IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlTmV4dExldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZCA9IE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWwuaWQgKyAxKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheSgncGFyY2htZW50Jyk7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogbmV4dElkLCBzY29yZTogdGhpcy5zY29yZSwgYmx1ZXByaW50c0xlZnQ6IHRoaXMuYmx1ZXByaW50c0xlZnQgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RhcnRDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BhcmNobWVudCcpO1xuICAgIHRoaXMuc2NlbmUucmVzdGFydCh7XG4gICAgICBsZXZlbElkOiB0aGlzLmxldmVsLmlkLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBibHVlcHJpbnRzTGVmdDogTWF0aC5tYXgoMSwgdGhpcy5ibHVlcHJpbnRzTGVmdCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NjZW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGUgPSB0aGlzLmxldmVsLm1hY2hpbmVNb2RlO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0VGFyZ2V0U2xvdFBvcygpO1xuXG4gICAgLy8gU21vb3RoIGVhc2luZyBmb3Igc3VjY2Vzc2Z1bCBsaWZ0LCBvciBicmllZiBzdHJhaW4gYnVtcCBmb3IgZmFpbGVkIGhlYXZlXG4gICAgbGV0IGxpZnRUID0gMDtcbiAgICBpZiAodGhpcy5pc1NpbXVsYXRpbmcpIHtcbiAgICAgIGlmICh0aGlzLnNpbVN1Y2NlZWRlZCkge1xuICAgICAgICBsaWZ0VCA9IFBoYXNlci5NYXRoLkVhc2luZy5DdWJpYy5Jbk91dChNYXRoLm1pbigxLCB0aGlzLnNpbVByb2dyZXNzKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBCcmllZiBzdHJhaW4gYnVtcCB1cCBhbmQgdGh1ZCBiYWNrIGRvd25cbiAgICAgICAgbGlmdFQgPSBNYXRoLnNpbihNYXRoLm1pbigxLCB0aGlzLnN0cmFpbkVsYXBzZWQgLyAwLjk1KSAqIE1hdGguUEkpICogMC4xMjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdsZXZlbGNvbXBsZXRlJyB8fCB0aGlzLnNjcmVlblN0YXRlID09PSAndmljdG9yeScpIHtcbiAgICAgIGxpZnRUID0gMTtcbiAgICB9XG5cbiAgICAvLyAxLiBEcmF3IGdsb3dpbmcgdGFyZ2V0IHNsb3Qgb24gQ2FzdGxlIEtlZXAgd2FsbFxuICAgIGNvbnN0IHRnID0gdGhpcy50YXJnZXRHZng7XG4gICAgdGcuY2xlYXIoKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKTtcbiAgICBjb25zdCBzbG90VyA9IDEwNDtcbiAgICBjb25zdCBzbG90SCA9IDgyO1xuICAgIHRnLmZpbGxTdHlsZSgweDJiMWQxMiwgMC41NSk7XG4gICAgdGcuZmlsbFJvdW5kZWRSZWN0KHRhcmdldC54IC0gc2xvdFcgLyAyLCB0YXJnZXQueSAtIHNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCA2KTtcbiAgICB0Zy5saW5lU3R5bGUoMywgUEFMRVRURS5nb2xkQnJpZ2h0LCBsaWZ0VCA+PSAwLjk4ID8gMC4yNSA6IHB1bHNlKTtcbiAgICB0Zy5zdHJva2VSb3VuZGVkUmVjdCh0YXJnZXQueCAtIHNsb3RXIC8gMiwgdGFyZ2V0LnkgLSBzbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgNik7XG4gICAgdGcuZmlsbFN0eWxlKFBBTEVUVEUuZ29sZEJyaWdodCwgbGlmdFQgPj0gMC45OCA/IDAuMDUgOiAwLjE2ICogcHVsc2UpO1xuICAgIHRnLmZpbGxSb3VuZGVkUmVjdCh0YXJnZXQueCAtIHNsb3RXIC8gMiArIDQsIHRhcmdldC55IC0gc2xvdEggLyAyICsgNCwgc2xvdFcgLSA4LCBzbG90SCAtIDgsIDQpO1xuXG4gICAgLy8gMi4gRHJhdyBhY3RpdmUgc2ltcGxlIG1hY2hpbmUocylcbiAgICBjb25zdCBtZyA9IHRoaXMubWFjaGluZUdmeDtcbiAgICBtZy5jbGVhcigpO1xuXG4gICAgaWYgKG1vZGUgPT09ICdsZXZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyTGV2ZXJNb2RlKG1nLCBsaWZ0VCwgdGFyZ2V0KTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdwdWxsZXknKSB7XG4gICAgICB0aGlzLnJlbmRlclB1bGxleU1vZGUobWcsIGxpZnRULCB0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ3JhbXBfd2VkZ2UnKSB7XG4gICAgICB0aGlzLnJlbmRlclJhbXBXZWRnZU1vZGUobWcsIGxpZnRULCB0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2NvbXBvdW5kX2xldmVyX3B1bGxleScpIHtcbiAgICAgIHRoaXMucmVuZGVyQ29tcG91bmRMZXZlclB1bGxleU1vZGUobWcsIGxpZnRULCB0YXJnZXQpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2dyYW5kX2tlZXAnKSB7XG4gICAgICB0aGlzLnJlbmRlckdyYW5kS2VlcE1vZGUobWcsIGxpZnRULCB0YXJnZXQpO1xuICAgIH1cblxuICAgIC8vIDMuIERyYXcgTWFzdGVyIEJsdWVwcmludCBvcHRpbWFsIHBsYWNlbWVudCBoaWdobGlnaHQgb3ZlcmxheVxuICAgIHRoaXMucmVuZGVyQmx1ZXByaW50T3ZlcmxheSgpO1xuXG4gICAgLy8gNC4gS2VlcCBzdG9uZSB3ZWlnaHQgbGFiZWwgc3luY2VkIHRvIHN0b25lIGJsb2NrXG4gICAgdGhpcy5zdG9uZVdlaWdodFRleHQuc2V0UG9zaXRpb24odGhpcy5zdG9uZUJsb2NrLngsIHRoaXMuc3RvbmVCbG9jay55ICsgOCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVyTW9kZShcbiAgICBtZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGxpZnRUOiBudW1iZXIsXG4gICAgdGFyZ2V0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZnVsY3J1bVggPSB0aGlzLmdldExldmVyTm90Y2hYKHRoaXMuZnVsY3J1bUluZGV4KTtcbiAgICBjb25zdCBmdWxjcnVtVG9wWSA9IEdST1VORF9ZIC0gNTg7XG5cbiAgICAvLyBEcmF3IGNsaWNrYWJsZSBncmlkIG5vdGNoIG1lZGFsbGlvbnMgb24gdGhlIGZsb29yXG4gICAgTEVWRVJfTk9UQ0hFUy5mb3JFYWNoKChfLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG54ID0gdGhpcy5nZXRMZXZlck5vdGNoWChpZHgpO1xuICAgICAgY29uc3QgYWN0aXZlID0gaWR4ID09PSB0aGlzLmZ1bGNydW1JbmRleDtcbiAgICAgIG1nLmZpbGxTdHlsZShhY3RpdmUgPyBQQUxFVFRFLmdvbGRCcmlnaHQgOiBQQUxFVFRFLnBhcmNobWVudE1pZCwgMC45NSk7XG4gICAgICBtZy5saW5lU3R5bGUoMiwgUEFMRVRURS5pbmtEYXJrLCAxKTtcbiAgICAgIG1nLmZpbGxDaXJjbGUobngsIEdST1VORF9ZICsgMiwgYWN0aXZlID8gOSA6IDYpO1xuICAgICAgbWcuc3Ryb2tlQ2lyY2xlKG54LCBHUk9VTkRfWSArIDIsIGFjdGl2ZSA/IDkgOiA2KTtcbiAgICB9KTtcblxuICAgIC8vIEZ1bGNydW0gc3ByaXRlXG4gICAgdGhpcy5mdWxjcnVtU3ByaXRlPy5zZXRQb3NpdGlvbihmdWxjcnVtWCwgR1JPVU5EX1kgLSAzMCk7XG5cbiAgICAvLyBCZWFtIHBpdm90IGFuZ2xlOiBzdGFydHMgdGlsdGVkIGRvd24gb24gcmlnaHQgKCsxMiBkZWcpLCByb3RhdGVzIHRvIC0xNiBkZWcgYXMgYnVpbGRlcnMgaGVhdmUgbGVmdCBlbmQgZG93blxuICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSAwLjIxOyAvLyByYWRpYW5zXG4gICAgY29uc3QgZW5kQW5nbGUgPSAtMC4zNDtcbiAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydEFuZ2xlLCBlbmRBbmdsZSwgbGlmdFQpO1xuXG4gICAgLy8gQ2VudGVyIG9mIGJlYW0gcmVsYXRpdmUgdG8gZnVsY3J1bVxuICAgIGNvbnN0IGJlYW1NaWRPZmZzZXQgPSAoTEVWRVJfTEVGVF9YICsgTEVWRVJfUklHSFRfWCkgLyAyIC0gZnVsY3J1bVg7XG4gICAgY29uc3QgYmVhbUNlbnRlclggPSBmdWxjcnVtWCArIE1hdGguY29zKGFuZ2xlKSAqIGJlYW1NaWRPZmZzZXQ7XG4gICAgY29uc3QgYmVhbUNlbnRlclkgPSBmdWxjcnVtVG9wWSArIE1hdGguc2luKGFuZ2xlKSAqIGJlYW1NaWRPZmZzZXQ7XG5cbiAgICB0aGlzLmJlYW1TcHJpdGU/LnNldFBvc2l0aW9uKGJlYW1DZW50ZXJYLCBiZWFtQ2VudGVyWSkuc2V0Um90YXRpb24oYW5nbGUpO1xuXG4gICAgLy8gTGVmdCBlbmQgKGJ1aWxkZXJzKSBhbmQgcmlnaHQgZW5kIChzdG9uZSlcbiAgICBjb25zdCBsZWZ0RGlzdCA9IExFVkVSX0xFRlRfWCAtIGZ1bGNydW1YO1xuICAgIGNvbnN0IHJpZ2h0RGlzdCA9IExFVkVSX1JJR0hUX1ggLSBmdWxjcnVtWDtcbiAgICBjb25zdCBsZWZ0RW5kWCA9IGZ1bGNydW1YICsgTWF0aC5jb3MoYW5nbGUpICogbGVmdERpc3Q7XG4gICAgY29uc3QgbGVmdEVuZFkgPSBmdWxjcnVtVG9wWSArIE1hdGguc2luKGFuZ2xlKSAqIGxlZnREaXN0O1xuICAgIGNvbnN0IHJpZ2h0RW5kWCA9IGZ1bGNydW1YICsgTWF0aC5jb3MoYW5nbGUpICogcmlnaHREaXN0O1xuICAgIGNvbnN0IHJpZ2h0RW5kWSA9IGZ1bGNydW1Ub3BZICsgTWF0aC5zaW4oYW5nbGUpICogcmlnaHREaXN0O1xuXG4gICAgLy8gRGltZW5zaW9uIGFycm93cyB1bmRlcm5lYXRoIHNob3dpbmcgRWZmb3J0IEFybSB2cyBMb2FkIEFybVxuICAgIG1nLmxpbmVTdHlsZSgzLCBQQUxFVFRFLmNvYmFsdCwgMC44NSk7XG4gICAgbWcubGluZUJldHdlZW4oTEVWRVJfTEVGVF9YLCBHUk9VTkRfWSArIDE4LCBmdWxjcnVtWCAtIDYsIEdST1VORF9ZICsgMTgpO1xuICAgIG1nLmxpbmVTdHlsZSgzLCBQQUxFVFRFLmNyaW1zb24sIDAuODUpO1xuICAgIG1nLmxpbmVCZXR3ZWVuKGZ1bGNydW1YICsgNiwgR1JPVU5EX1kgKyAxOCwgTEVWRVJfUklHSFRfWCwgR1JPVU5EX1kgKyAxOCk7XG5cbiAgICAvLyBTdG9uZSBibG9jayByaWRlcyB0aGUgcmlnaHQgZW5kIG9mIHRoZSBiZWFtLCB0aGVuIHNsaWRlcyBjbGVhbmx5IGludG8gdGhlIGtlZXAgc2xvdCBhdCBsaWZ0VCA+IDAuNzJcbiAgICBpZiAobGlmdFQgPCAwLjcyKSB7XG4gICAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24ocmlnaHRFbmRYLCByaWdodEVuZFkgLSA0Nik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNsaWRlVCA9IChsaWZ0VCAtIDAuNzIpIC8gMC4yODtcbiAgICAgIGNvbnN0IHN4ID0gUGhhc2VyLk1hdGguTGluZWFyKHJpZ2h0RW5kWCwgdGFyZ2V0LngsIHNsaWRlVCk7XG4gICAgICBjb25zdCBzeSA9IFBoYXNlci5NYXRoLkxpbmVhcihyaWdodEVuZFkgLSA0NiwgdGFyZ2V0LnksIHNsaWRlVCk7XG4gICAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24oc3gsIHN5KTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZGVycyBzdGFuZCBmaXJtbHkgZ3JvdW5kZWQgb24gdGhlIGNvdXJ0eWFyZCBhdCB0aGUgbGVmdCBlbmQgb2YgdGhlIGxldmVyXG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gbGVmdEVuZFggLSAxOCArIGlkeCAqIDQ2O1xuICAgICAgYi5zZXRQb3NpdGlvbihieCwgR1JPVU5EX1kpLnNldEZsaXBYKGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUHVsbGV5TW9kZShcbiAgICBtZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGxpZnRUOiBudW1iZXIsXG4gICAgdGFyZ2V0OiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH1cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3JhbmVZID0gMTMyO1xuICAgIGNvbnN0IGhvaXN0WCA9IDgxNTtcbiAgICB0aGlzLmRyYXdDcmFuZUFybShtZywgaG9pc3RYIC0gNzUsIGNyYW5lWSk7XG5cbiAgICBjb25zdCB0aWVyID0gUFVMTEVZX1RJRVJTW3RoaXMucHVsbGV5TGV2ZWxdO1xuICAgIGNvbnN0IHN0YXJ0WSA9IEdST1VORF9ZIC0gNDY7XG4gICAgY29uc3QgcmFpc2VkWSA9IHRhcmdldC55O1xuXG4gICAgbGV0IHN0b25lWCA9IGhvaXN0WDtcbiAgICBsZXQgc3RvbmVZID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgcmFpc2VkWSwgTWF0aC5taW4oMSwgbGlmdFQgLyAwLjc4KSk7XG4gICAgaWYgKGxpZnRUID4gMC43OCkge1xuICAgICAgY29uc3Qgc2xpZGVUID0gKGxpZnRUIC0gMC43OCkgLyAwLjIyO1xuICAgICAgc3RvbmVYID0gUGhhc2VyLk1hdGguTGluZWFyKGhvaXN0WCwgdGFyZ2V0LngsIHNsaWRlVCk7XG4gICAgICBzdG9uZVkgPSByYWlzZWRZO1xuICAgIH1cbiAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24oc3RvbmVYLCBzdG9uZVkpO1xuXG4gICAgLy8gUG9zaXRpb24gdXBwZXIgJiBsb3dlciBwdWxsZXlzIGFuZCB0aHJlYWQgcm9wZXNcbiAgICBjb25zdCByb3BlUHVsbFZpc3VhbCA9IGxpZnRUICogKDU1ICsgdGllci5zdXBwb3J0aW5nU3RyYW5kcyAqIDIyKTtcbiAgICB0aGlzLnJlbmRlclB1bGxleVJpZyhcbiAgICAgIG1nLFxuICAgICAgaG9pc3RYLFxuICAgICAgY3JhbmVZICsgMzQsXG4gICAgICBzdG9uZVgsXG4gICAgICBzdG9uZVkgLSA0NCxcbiAgICAgIHRpZXIubW92YWJsZUNvdW50LFxuICAgICAgMzIwLFxuICAgICAgR1JPVU5EX1kgLSA1NixcbiAgICAgIHJvcGVQdWxsVmlzdWFsXG4gICAgKTtcblxuICAgIC8vIERyYXcgY29pbGVkIHJvcGUgcGlsZSBwcm9wb3J0aW9uYWwgdG8gc3VwcG9ydGluZyBzdHJhbmRzXG4gICAgdGhpcy5kcmF3Um9wZUNvaWwobWcsIDIwMCwgR1JPVU5EX1kgLSA2LCB0aWVyLnN1cHBvcnRpbmdTdHJhbmRzLCBsaWZ0VCk7XG5cbiAgICAvLyBCdWlsZGVycyBwdWxsIGxlZnQgb24gdGhlIGhhdWwgcm9wZVxuICAgIHRoaXMuYnVpbGRlcnMuZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBwdWxsU2hpZnQgPSBsaWZ0VCAqIDM4O1xuICAgICAgYi5zZXRQb3NpdGlvbigzNDUgLSBpZHggKiA1MiAtIHB1bGxTaGlmdCwgR1JPVU5EX1kpLnNldEZsaXBYKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSYW1wV2VkZ2VNb2RlKFxuICAgIG1nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgbGlmdFQ6IG51bWJlcixcbiAgICB0YXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0aWVyID0gUkFNUF9USUVSU1t0aGlzLnJhbXBJbmRleF07XG4gICAgY29uc3QgZm9vdFggPSB0aWVyLmZvb3RYO1xuICAgIGNvbnN0IHRvcFggPSA5MTg7XG4gICAgY29uc3QgdG9wWSA9IHRhcmdldC55ICsgMzg7XG5cbiAgICB0aGlzLmRyYXdXb29kZW5SYW1wKG1nLCBmb290WCwgR1JPVU5EX1ksIHRvcFgsIHRvcFkpO1xuXG4gICAgLy8gRHJhdyBzZWxlY3RhYmxlIGNvdXJ0eWFyZCBmb290IG1hcmtlcnNcbiAgICBSQU1QX1RJRVJTLmZvckVhY2goKHIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYWN0aXZlID0gaWR4ID09PSB0aGlzLnJhbXBJbmRleDtcbiAgICAgIG1nLmZpbGxTdHlsZShhY3RpdmUgPyBQQUxFVFRFLmdvbGRCcmlnaHQgOiBQQUxFVFRFLnBhcmNobWVudE1pZCwgMC45NSk7XG4gICAgICBtZy5saW5lU3R5bGUoMiwgUEFMRVRURS5pbmtEYXJrLCAxKTtcbiAgICAgIG1nLmZpbGxDaXJjbGUoci5mb290WCwgR1JPVU5EX1kgKyA0LCBhY3RpdmUgPyAxMCA6IDcpO1xuICAgICAgbWcuc3Ryb2tlQ2lyY2xlKHIuZm9vdFgsIEdST1VORF9ZICsgNCwgYWN0aXZlID8gMTAgOiA3KTtcbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIHN0b25lIGJsb2NrIGFsb25nIHRoZSByYW1wIHNsb3BlXG4gICAgY29uc3QgcmFtcFQgPSBNYXRoLm1pbigxLCBsaWZ0VCAvIDAuODIpO1xuICAgIGNvbnN0IG9uUmFtcFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoZm9vdFggKyAzNiwgdG9wWCAtIDE4LCByYW1wVCk7XG4gICAgY29uc3Qgb25SYW1wWSA9IFBoYXNlci5NYXRoLkxpbmVhcihHUk9VTkRfWSAtIDQ2LCB0b3BZIC0gNDYsIHJhbXBUKTtcbiAgICBpZiAobGlmdFQgPD0gMC44Mikge1xuICAgICAgdGhpcy5zdG9uZUJsb2NrLnNldFBvc2l0aW9uKG9uUmFtcFgsIG9uUmFtcFkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzbGlkZVQgPSAobGlmdFQgLSAwLjgyKSAvIDAuMTg7XG4gICAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24oXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0b3BYIC0gMTgsIHRhcmdldC54LCBzbGlkZVQpLFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodG9wWSAtIDQ2LCB0YXJnZXQueSwgc2xpZGVUKVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBMaWZ0aW5nIHdlZGdlIGF0IHRoZSBiYXNlIGxpcCBvZiB0aGUgc3RvbmVcbiAgICBpZiAodGhpcy53ZWRnZVNwcml0ZSkge1xuICAgICAgY29uc3Qgd3ggPSBmb290WCArICh0aGlzLndlZGdlUGxhY2VkID8gOCA6IC0yNCk7XG4gICAgICBjb25zdCB3eSA9IEdST1VORF9ZIC0gMTY7XG4gICAgICB0aGlzLndlZGdlU3ByaXRlLnNldFBvc2l0aW9uKHd4LCB3eSkuc2V0QWxwaGEodGhpcy53ZWRnZVBsYWNlZCA/IDEgOiAwLjM4KTtcbiAgICAgIGlmICghdGhpcy53ZWRnZVBsYWNlZCkge1xuICAgICAgICBtZy5saW5lU3R5bGUoMiwgUEFMRVRURS5nb2xkQnJpZ2h0LCAwLjg1KTtcbiAgICAgICAgbWcuc3Ryb2tlUm91bmRlZFJlY3QoZm9vdFggLSAzMCwgR1JPVU5EX1kgLSAzNCwgNjQsIDM0LCA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWlsZGVycyBwdXNoIGZyb20gYmVoaW5kIHRoZSBzdG9uZSBibG9jayB1cCB0aGUgcmFtcCFcbiAgICB0aGlzLmJ1aWxkZXJzLmZvckVhY2goKGIsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnggPSBvblJhbXBYIC0gNzQgLSBpZHggKiA0MjtcbiAgICAgIGNvbnN0IGNsYW1wZWRUID0gUGhhc2VyLk1hdGguQ2xhbXAoKGJ4IC0gZm9vdFgpIC8gKHRvcFggLSBmb290WCksIDAsIDEpO1xuICAgICAgY29uc3QgYnkgPSBjbGFtcGVkVCA+IDAgPyBQaGFzZXIuTWF0aC5MaW5lYXIoR1JPVU5EX1ksIHRvcFksIGNsYW1wZWRUKSA6IEdST1VORF9ZO1xuICAgICAgYi5zZXRQb3NpdGlvbihNYXRoLm1heCgxMjAsIGJ4KSwgYnkpLnNldEZsaXBYKGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29tcG91bmRMZXZlclB1bGxleU1vZGUoXG4gICAgbWc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBsaWZ0VDogbnVtYmVyLFxuICAgIHRhcmdldDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIC8vIFVwcGVyIGNyYW5lICsgcHVsbGV5IGhvaXN0IG9uIHRoZSByaWdodFxuICAgIGNvbnN0IGNyYW5lWSA9IDEyODtcbiAgICBjb25zdCBob2lzdFggPSA4MzU7XG4gICAgdGhpcy5kcmF3Q3JhbmVBcm0obWcsIGhvaXN0WCAtIDY1LCBjcmFuZVkpO1xuXG4gICAgY29uc3QgdGllciA9IFBVTExFWV9USUVSU1t0aGlzLnB1bGxleUxldmVsXTtcbiAgICBjb25zdCBzdGFydFkgPSBHUk9VTkRfWSAtIDQ2O1xuICAgIGNvbnN0IHJhaXNlZFkgPSB0YXJnZXQueTtcblxuICAgIGxldCBzdG9uZVggPSBob2lzdFg7XG4gICAgbGV0IHN0b25lWSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFksIHJhaXNlZFksIE1hdGgubWluKDEsIGxpZnRUIC8gMC44KSk7XG4gICAgaWYgKGxpZnRUID4gMC44KSB7XG4gICAgICBjb25zdCBzbGlkZVQgPSAobGlmdFQgLSAwLjgpIC8gMC4yO1xuICAgICAgc3RvbmVYID0gUGhhc2VyLk1hdGguTGluZWFyKGhvaXN0WCwgdGFyZ2V0LngsIHNsaWRlVCk7XG4gICAgICBzdG9uZVkgPSByYWlzZWRZO1xuICAgIH1cbiAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24oc3RvbmVYLCBzdG9uZVkpO1xuXG4gICAgLy8gTGV2ZXIgb24gdGhlIGxlZnQgY291cnR5YXJkIHB1bGxpbmcgdGhlIG1hc3RlciBob2lzdCByb3BlIVxuICAgIGNvbnN0IGxldmVyTGVmdCA9IDE4NTtcbiAgICBjb25zdCBsZXZlclJpZ2h0ID0gNjQwO1xuICAgIGNvbnN0IG5vdGNoTm9ybSA9IExFVkVSX05PVENIRVNbdGhpcy5mdWxjcnVtSW5kZXhdLm5vcm1YO1xuICAgIGNvbnN0IGZ1bGNydW1YID0gbGV2ZXJMZWZ0ICsgKGxldmVyUmlnaHQgLSBsZXZlckxlZnQpICogbm90Y2hOb3JtO1xuICAgIGNvbnN0IGZ1bGNydW1Ub3BZID0gR1JPVU5EX1kgLSA1ODtcblxuICAgIExFVkVSX05PVENIRVMuZm9yRWFjaCgoXywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBueCA9IGxldmVyTGVmdCArIChsZXZlclJpZ2h0IC0gbGV2ZXJMZWZ0KSAqIExFVkVSX05PVENIRVNbaWR4XS5ub3JtWDtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGlkeCA9PT0gdGhpcy5mdWxjcnVtSW5kZXg7XG4gICAgICBtZy5maWxsU3R5bGUoYWN0aXZlID8gUEFMRVRURS5nb2xkQnJpZ2h0IDogUEFMRVRURS5wYXJjaG1lbnRNaWQsIDAuOTUpO1xuICAgICAgbWcubGluZVN0eWxlKDIsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgICBtZy5maWxsQ2lyY2xlKG54LCBHUk9VTkRfWSArIDIsIGFjdGl2ZSA/IDkgOiA2KTtcbiAgICAgIG1nLnN0cm9rZUNpcmNsZShueCwgR1JPVU5EX1kgKyAyLCBhY3RpdmUgPyA5IDogNik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmZ1bGNydW1TcHJpdGU/LnNldFBvc2l0aW9uKGZ1bGNydW1YLCBHUk9VTkRfWSAtIDMwKTtcblxuICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKC0wLjIyLCAwLjI0LCBsaWZ0VCk7XG4gICAgY29uc3QgYmVhbU1pZE9mZnNldCA9IChsZXZlckxlZnQgKyBsZXZlclJpZ2h0KSAvIDIgLSBmdWxjcnVtWDtcbiAgICB0aGlzLmJlYW1TcHJpdGVcbiAgICAgID8uc2V0RGlzcGxheVNpemUobGV2ZXJSaWdodCAtIGxldmVyTGVmdCArIDM2LCAzMilcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgZnVsY3J1bVggKyBNYXRoLmNvcyhhbmdsZSkgKiBiZWFtTWlkT2Zmc2V0LFxuICAgICAgICBmdWxjcnVtVG9wWSArIE1hdGguc2luKGFuZ2xlKSAqIGJlYW1NaWRPZmZzZXRcbiAgICAgIClcbiAgICAgIC5zZXRSb3RhdGlvbihhbmdsZSk7XG5cbiAgICBjb25zdCBsZWZ0RW5kWCA9IGZ1bGNydW1YICsgTWF0aC5jb3MoYW5nbGUpICogKGxldmVyTGVmdCAtIGZ1bGNydW1YKTtcbiAgICBjb25zdCBsZWZ0RW5kWSA9IGZ1bGNydW1Ub3BZICsgTWF0aC5zaW4oYW5nbGUpICogKGxldmVyTGVmdCAtIGZ1bGNydW1YKTtcbiAgICBjb25zdCByaWdodEVuZFggPSBmdWxjcnVtWCArIE1hdGguY29zKGFuZ2xlKSAqIChsZXZlclJpZ2h0IC0gZnVsY3J1bVgpO1xuICAgIGNvbnN0IHJpZ2h0RW5kWSA9IGZ1bGNydW1Ub3BZICsgTWF0aC5zaW4oYW5nbGUpICogKGxldmVyUmlnaHQgLSBmdWxjcnVtWCk7XG5cbiAgICAvLyBDb25uZWN0IG1hc3RlciBwdWxsZXkgaGF1bCByb3BlIGRpcmVjdGx5IHRvIHRoZSByaWdodCBlbmQgb2YgdGhlIGxldmVyIVxuICAgIHRoaXMucmVuZGVyUHVsbGV5UmlnKFxuICAgICAgbWcsXG4gICAgICBob2lzdFgsXG4gICAgICBjcmFuZVkgKyAzNCxcbiAgICAgIHN0b25lWCxcbiAgICAgIHN0b25lWSAtIDQ0LFxuICAgICAgdGllci5tb3ZhYmxlQ291bnQsXG4gICAgICByaWdodEVuZFgsXG4gICAgICByaWdodEVuZFksXG4gICAgICBsaWZ0VCAqIDkwXG4gICAgKTtcblxuICAgIC8vIEJ1aWxkZXJzIHB1c2ggZG93biBvbiB0aGUgbGVmdCBlbmQgb2YgdGhlIGxldmVyIChmaXJtbHkgZ3JvdW5kZWQpXG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGIuc2V0UG9zaXRpb24obGVmdEVuZFggLSAxMCArIGlkeCAqIDQ2LCBHUk9VTkRfWSkuc2V0RmxpcFgoZmFsc2UpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHcmFuZEtlZXBNb2RlKFxuICAgIG1nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgbGlmdFQ6IG51bWJlcixcbiAgICB0YXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0aWVyID0gUkFNUF9USUVSU1t0aGlzLnJhbXBJbmRleF07XG4gICAgY29uc3QgcHVsbGV5VGllciA9IFBVTExFWV9USUVSU1t0aGlzLnB1bGxleUxldmVsXTtcbiAgICBjb25zdCBmb290WCA9IHRpZXIuZm9vdFg7XG4gICAgY29uc3QgdG9wWCA9IDkxODtcbiAgICBjb25zdCB0b3BZID0gdGFyZ2V0LnkgKyAzODtcblxuICAgIC8vIE92ZXJoZWFkIGNyYW5lICsgcmFtcCBjb21iaW5lZFxuICAgIHRoaXMuZHJhd0NyYW5lQXJtKG1nLCA4MTUsIDExOCk7XG4gICAgdGhpcy5kcmF3V29vZGVuUmFtcChtZywgZm9vdFgsIEdST1VORF9ZLCB0b3BYLCB0b3BZKTtcblxuICAgIFJBTVBfVElFUlMuZm9yRWFjaCgociwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhY3RpdmUgPSBpZHggPT09IHRoaXMucmFtcEluZGV4O1xuICAgICAgbWcuZmlsbFN0eWxlKGFjdGl2ZSA/IFBBTEVUVEUuZ29sZEJyaWdodCA6IFBBTEVUVEUucGFyY2htZW50TWlkLCAwLjk1KTtcbiAgICAgIG1nLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmlua0RhcmssIDEpO1xuICAgICAgbWcuZmlsbENpcmNsZShyLmZvb3RYLCBHUk9VTkRfWSArIDQsIGFjdGl2ZSA/IDEwIDogNyk7XG4gICAgICBtZy5zdHJva2VDaXJjbGUoci5mb290WCwgR1JPVU5EX1kgKyA0LCBhY3RpdmUgPyAxMCA6IDcpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcmFtcFQgPSBNYXRoLm1pbigxLCBsaWZ0VCAvIDAuODIpO1xuICAgIGNvbnN0IG9uUmFtcFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoZm9vdFggKyAzOCwgdG9wWCAtIDE2LCByYW1wVCk7XG4gICAgY29uc3Qgb25SYW1wWSA9IFBoYXNlci5NYXRoLkxpbmVhcihHUk9VTkRfWSAtIDQ2LCB0b3BZIC0gNDYsIHJhbXBUKTtcblxuICAgIGlmIChsaWZ0VCA8PSAwLjgyKSB7XG4gICAgICB0aGlzLnN0b25lQmxvY2suc2V0UG9zaXRpb24ob25SYW1wWCwgb25SYW1wWSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNsaWRlVCA9IChsaWZ0VCAtIDAuODIpIC8gMC4xODtcbiAgICAgIHRoaXMuc3RvbmVCbG9jay5zZXRQb3NpdGlvbihcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHRvcFggLSAxNiwgdGFyZ2V0LngsIHNsaWRlVCksXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih0b3BZIC0gNDYsIHRhcmdldC55LCBzbGlkZVQpXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFB1bGxleSByaWcgaGF1bGluZyB0aGUga2V5c3RvbmUgdXAgdGhlIHJhbXBcbiAgICB0aGlzLnJlbmRlclB1bGxleVJpZyhcbiAgICAgIG1nLFxuICAgICAgODkwLFxuICAgICAgMTUyLFxuICAgICAgdGhpcy5zdG9uZUJsb2NrLngsXG4gICAgICB0aGlzLnN0b25lQmxvY2sueSAtIDQyLFxuICAgICAgcHVsbGV5VGllci5tb3ZhYmxlQ291bnQsXG4gICAgICAyMzUsXG4gICAgICBHUk9VTkRfWSAtIDU2LFxuICAgICAgbGlmdFQgKiAxMTBcbiAgICApO1xuXG4gICAgaWYgKHRoaXMud2VkZ2VTcHJpdGUpIHtcbiAgICAgIGNvbnN0IHd4ID0gZm9vdFggKyAodGhpcy53ZWRnZVBsYWNlZCA/IDEwIDogLTI0KTtcbiAgICAgIHRoaXMud2VkZ2VTcHJpdGUuc2V0UG9zaXRpb24od3gsIEdST1VORF9ZIC0gMTYpLnNldEFscGhhKHRoaXMud2VkZ2VQbGFjZWQgPyAxIDogMC4zOCk7XG4gICAgICBpZiAoIXRoaXMud2VkZ2VQbGFjZWQpIHtcbiAgICAgICAgbWcubGluZVN0eWxlKDIsIFBBTEVUVEUuZ29sZEJyaWdodCwgMC44NSk7XG4gICAgICAgIG1nLnN0cm9rZVJvdW5kZWRSZWN0KGZvb3RYIC0gMzAsIEdST1VORF9ZIC0gMzQsIDY0LCAzNCwgNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQnVpbGRlcnMgaGF1bCB0aGUgcHVsbGV5IHJvcGUgb24gdGhlIGZhciBsZWZ0XG4gICAgdGhpcy5idWlsZGVycy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNoaWZ0ID0gbGlmdFQgKiAzMDtcbiAgICAgIGIuc2V0UG9zaXRpb24oMjUwIC0gaWR4ICogNDYgLSBzaGlmdCwgR1JPVU5EX1kpLnNldEZsaXBYKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3JhbmVBcm0obWc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgbGVmdFg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgbWcuZmlsbFN0eWxlKFBBTEVUVEUudGltYmVyLCAxKTtcbiAgICBtZy5saW5lU3R5bGUoMywgUEFMRVRURS5pbmtEYXJrLCAxKTtcbiAgICBtZy5maWxsUmVjdChsZWZ0WCwgeSwgOTkwIC0gbGVmdFgsIDIyKTtcbiAgICBtZy5zdHJva2VSZWN0KGxlZnRYLCB5LCA5OTAgLSBsZWZ0WCwgMjIpO1xuXG4gICAgLy8gRGlhZ29uYWwgYnJhY2UgaW50byB0aGUga2VlcCB3YWxsXG4gICAgbWcuYmVnaW5QYXRoKCk7XG4gICAgbWcubW92ZVRvKDk3NSwgeSArIDIyKTtcbiAgICBtZy5saW5lVG8oOTA1LCB5ICsgODgpO1xuICAgIG1nLmxpbmVUbyg5NzUsIHkgKyA4OCk7XG4gICAgbWcuY2xvc2VQYXRoKCk7XG4gICAgbWcuZmlsbFBhdGgoKTtcbiAgICBtZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXb29kZW5SYW1wKFxuICAgIG1nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgZm9vdFg6IG51bWJlcixcbiAgICBmb290WTogbnVtYmVyLFxuICAgIHRvcFg6IG51bWJlcixcbiAgICB0b3BZOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgLy8gVGltYmVyIHN1cHBvcnQgdHJlc3RsZXMgdW5kZXJuZWF0aCByYW1wXG4gICAgY29uc3QgcG9zdHMgPSAzO1xuICAgIG1nLmxpbmVTdHlsZSg3LCBQQUxFVFRFLnRpbWJlciwgMSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gcG9zdHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyAocG9zdHMgKyAwLjM1KTtcbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGZvb3RYLCB0b3BYLCB0KTtcbiAgICAgIGNvbnN0IHB5ID0gUGhhc2VyLk1hdGguTGluZWFyKGZvb3RZLCB0b3BZLCB0KTtcbiAgICAgIG1nLmxpbmVCZXR3ZWVuKHB4LCBweSArIDgsIHB4LCBmb290WSk7XG4gICAgfVxuICAgIG1nLmxpbmVTdHlsZSgyLCBQQUxFVFRFLmlua0RhcmssIDAuODUpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHBvc3RzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gKHBvc3RzICsgMC4zNSk7XG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihmb290WCwgdG9wWCwgdCk7XG4gICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcihmb290WSwgdG9wWSwgdCk7XG4gICAgICBtZy5saW5lQmV0d2VlbihweCAtIDMsIHB5ICsgOCwgcHggLSAzLCBmb290WSk7XG4gICAgICBtZy5saW5lQmV0d2VlbihweCArIDMsIHB5ICsgOCwgcHggKyAzLCBmb290WSk7XG4gICAgfVxuXG4gICAgLy8gVGhpY2sgb2FrIHJhbXAgZGVja1xuICAgIG1nLmxpbmVTdHlsZSgxOCwgUEFMRVRURS50aW1iZXIsIDEpO1xuICAgIG1nLmxpbmVCZXR3ZWVuKGZvb3RYLCBmb290WSAtIDQsIHRvcFgsIHRvcFkpO1xuICAgIG1nLmxpbmVTdHlsZSgyLjUsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgbWcubGluZUJldHdlZW4oZm9vdFgsIGZvb3RZIC0gMTIsIHRvcFgsIHRvcFkgLSA5KTtcbiAgICBtZy5saW5lQmV0d2Vlbihmb290WCwgZm9vdFkgKyA0LCB0b3BYLCB0b3BZICsgOSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclB1bGxleVJpZyhcbiAgICBtZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHRvcFg6IG51bWJlcixcbiAgICB0b3BZOiBudW1iZXIsXG4gICAgbG9hZFg6IG51bWJlcixcbiAgICBsb2FkWTogbnVtYmVyLFxuICAgIG1vdmFibGVDb3VudDogbnVtYmVyLFxuICAgIGhhdWxYOiBudW1iZXIsXG4gICAgaGF1bFk6IG51bWJlcixcbiAgICB3aGVlbFNwaW46IG51bWJlclxuICApOiB2b2lkIHtcbiAgICAvLyBIaWRlIGFsbCBmaXJzdFxuICAgIHRoaXMudXBwZXJQdWxsZXlzLmZvckVhY2goKHApID0+IHAuc2V0VmlzaWJsZShmYWxzZSkpO1xuICAgIHRoaXMubG93ZXJQdWxsZXlzLmZvckVhY2goKHApID0+IHAuc2V0VmlzaWJsZShmYWxzZSkpO1xuXG4gICAgY29uc3QgdXBwZXJDb3VudCA9IE1hdGgubWF4KDEsIG1vdmFibGVDb3VudCk7XG4gICAgY29uc3Qgc3BhY2luZyA9IDM2O1xuXG4gICAgY29uc3QgZHJhd1JvcGUgPSAoeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlcikgPT4ge1xuICAgICAgbWcubGluZVN0eWxlKDUsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgICBtZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICBtZy5saW5lU3R5bGUoMi41LCBQQUxFVFRFLnJvcGUsIDEpO1xuICAgICAgbWcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiB1cHBlciBwdWxsZXlzXG4gICAgY29uc3QgdXBYczogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHVwcGVyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdXggPSB0b3BYICsgKGkgLSAodXBwZXJDb3VudCAtIDEpIC8gMikgKiBzcGFjaW5nO1xuICAgICAgdXBYcy5wdXNoKHV4KTtcbiAgICAgIHRoaXMudXBwZXJQdWxsZXlzW2ldLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24odXgsIHRvcFkpLnNldFJvdGF0aW9uKHdoZWVsU3BpbiAqIDAuMDUpO1xuICAgIH1cblxuICAgIGlmIChtb3ZhYmxlQ291bnQgPT09IDApIHtcbiAgICAgIC8vIFNpbmdsZSBmaXhlZCBwdWxsZXk6IGhhdWwgcm9wZSAtPiB1cHBlciBwdWxsZXkgLT4gc3RvbmUgcmluZ1xuICAgICAgZHJhd1JvcGUoaGF1bFgsIGhhdWxZLCB1cFhzWzBdIC0gMTIsIHRvcFkpO1xuICAgICAgZHJhd1JvcGUodXBYc1swXSArIDgsIHRvcFkgKyAxMiwgbG9hZFgsIGxvYWRZKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNb3ZhYmxlIHB1bGxleXMgYXR0YWNoZWQgYWJvdmUgdGhlIHN0b25lIGJsb2NrXG4gICAgY29uc3QgbG93WHM6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtb3ZhYmxlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbHggPSBsb2FkWCArIChpIC0gKG1vdmFibGVDb3VudCAtIDEpIC8gMikgKiBzcGFjaW5nO1xuICAgICAgbG93WHMucHVzaChseCk7XG4gICAgICB0aGlzLmxvd2VyUHVsbGV5c1tpXVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24obHgsIGxvYWRZIC0gMTgpXG4gICAgICAgIC5zZXRSb3RhdGlvbigtd2hlZWxTcGluICogMC4wNSk7XG4gICAgICAvLyBTaG9ydCBpcm9uIGxpbmsgZnJvbSBsb3dlciBwdWxsZXkgdG8gc3RvbmVcbiAgICAgIG1nLmxpbmVTdHlsZSgzLCBQQUxFVFRFLmlua0RhcmssIDEpO1xuICAgICAgbWcubGluZUJldHdlZW4obHgsIGxvYWRZIC0gMiwgbG9hZFgsIGxvYWRZICsgNik7XG4gICAgfVxuXG4gICAgLy8gSGF1bCByb3BlIGZyb20gYnVpbGRlcnMgdG8gbGVmdG1vc3QgdXBwZXIgcHVsbGV5XG4gICAgZHJhd1JvcGUoaGF1bFgsIGhhdWxZLCB1cFhzWzBdIC0gMTIsIHRvcFkpO1xuXG4gICAgLy8gTXVsdGktc3RyYW5kIHJvcGUgbG9vcHMgYmV0d2VlbiB1cHBlciBhbmQgbG93ZXIgcHVsbGV5cyAoMiBzdHJhbmRzIHBlciBtb3ZhYmxlIHB1bGxleSlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG1vdmFibGVDb3VudDsgaSsrKSB7XG4gICAgICBkcmF3Um9wZSh1cFhzW2ldIC0gOCwgdG9wWSArIDEyLCBsb3dYc1tpXSAtIDgsIGxvYWRZIC0gMTgpO1xuICAgICAgZHJhd1JvcGUobG93WHNbaV0gKyA4LCBsb2FkWSAtIDE4LCB1cFhzW2ldICsgMTAsIHRvcFkgKyAxMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um9wZUNvaWwoXG4gICAgbWc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHN0cmFuZHM6IG51bWJlcixcbiAgICBsaWZ0VDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNvaWxzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzdHJhbmRzICogKDEgKyBsaWZ0VCAqIDAuOCkpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvaWxzOyBpKyspIHtcbiAgICAgIGNvbnN0IGN5ID0geSAtIGkgKiA2O1xuICAgICAgbWcuZmlsbFN0eWxlKFBBTEVUVEUucm9wZSwgMSk7XG4gICAgICBtZy5saW5lU3R5bGUoMiwgUEFMRVRURS5pbmtEYXJrLCAxKTtcbiAgICAgIG1nLmZpbGxSb3VuZGVkUmVjdCh4IC0gMjQsIGN5IC0gNCwgNDgsIDgsIDQpO1xuICAgICAgbWcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIDI0LCBjeSAtIDQsIDQ4LCA4LCA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJsdWVwcmludE92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmx1ZXByaW50R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuYmx1ZXByaW50QWN0aXZlIHx8IHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYpO1xuXG4gICAgaWYgKHR5cGVvZiB0aGlzLmxldmVsLm9wdGltYWxGdWxjcnVtSW5kZXggPT09ICdudW1iZXInKSB7XG4gICAgICBjb25zdCBpc0NvbXBvdW5kID0gdGhpcy5sZXZlbC5tYWNoaW5lTW9kZSA9PT0gJ2NvbXBvdW5kX2xldmVyX3B1bGxleSc7XG4gICAgICBjb25zdCBvcHRYID0gaXNDb21wb3VuZFxuICAgICAgICA/IDE4NSArICg2NDAgLSAxODUpICogTEVWRVJfTk9UQ0hFU1t0aGlzLmxldmVsLm9wdGltYWxGdWxjcnVtSW5kZXhdLm5vcm1YXG4gICAgICAgIDogdGhpcy5nZXRMZXZlck5vdGNoWCh0aGlzLmxldmVsLm9wdGltYWxGdWxjcnVtSW5kZXgpO1xuICAgICAgZy5saW5lU3R5bGUoNCwgUEFMRVRURS5nb2xkQnJpZ2h0LCBwdWxzZSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShvcHRYLCBHUk9VTkRfWSAtIDI0LCAzNCArIHB1bHNlICogNik7XG4gICAgICBnLmZpbGxTdHlsZShQQUxFVFRFLmdvbGRCcmlnaHQsIDAuMiAqIHB1bHNlKTtcbiAgICAgIGcuZmlsbENpcmNsZShvcHRYLCBHUk9VTkRfWSAtIDI0LCAzNCk7XG4gICAgfVxuXG4gICAgaWYgKHR5cGVvZiB0aGlzLmxldmVsLm9wdGltYWxQdWxsZXlMZXZlbCA9PT0gJ251bWJlcicpIHtcbiAgICAgIGNvbnN0IGNyYW5lWCA9IHRoaXMubGV2ZWwubWFjaGluZU1vZGUgPT09ICdncmFuZF9rZWVwJyA/IDg5MCA6IDgyNTtcbiAgICAgIGcubGluZVN0eWxlKDQsIFBBTEVUVEUuZ29sZEJyaWdodCwgcHVsc2UpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjcmFuZVggLSA2OCwgMTIyLCAxMzYsIDY4LCAxMik7XG4gICAgfVxuXG4gICAgaWYgKHR5cGVvZiB0aGlzLmxldmVsLm9wdGltYWxSYW1wSW5kZXggPT09ICdudW1iZXInKSB7XG4gICAgICBjb25zdCBvcHRGb290WCA9IFJBTVBfVElFUlNbdGhpcy5sZXZlbC5vcHRpbWFsUmFtcEluZGV4XS5mb290WDtcbiAgICAgIGcubGluZVN0eWxlKDQsIFBBTEVUVEUuZ29sZEJyaWdodCwgcHVsc2UpO1xuICAgICAgZy5zdHJva2VDaXJjbGUob3B0Rm9vdFgsIEdST1VORF9ZLCAyOCArIHB1bHNlICogNik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGV2ZWwub3B0aW1hbFdlZGdlICYmICF0aGlzLndlZGdlUGxhY2VkICYmIHRoaXMud2VkZ2VTcHJpdGUpIHtcbiAgICAgIGcubGluZVN0eWxlKDQsIFBBTEVUVEUuZ29sZEJyaWdodCwgcHVsc2UpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodGhpcy53ZWRnZVNwcml0ZS54LCB0aGlzLndlZGdlU3ByaXRlLnksIDMyICsgcHVsc2UgKiA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpbWVyQmFyKCk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy50aW1lUmVtYWluaW5nIC8gdGhpcy5sZXZlbC50aW1lTGltaXQsIDAsIDEpO1xuICAgIGNvbnN0IGJhclggPSA0Njg7XG4gICAgY29uc3QgYmFyWSA9IDM4O1xuICAgIGNvbnN0IGJhclcgPSAyMTY7XG4gICAgY29uc3QgYmFySCA9IDE4O1xuXG4gICAgY29uc3QgZyA9IHRoaXMudGltZXJCYXJHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKDB4NGEzMDFkLCAwLjg1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCA2KTtcblxuICAgIGNvbnN0IGZpbGxDb2xvciA9XG4gICAgICByYXRpbyA+IDAuNDUgPyBQQUxFVFRFLmVtZXJhbGQgOiByYXRpbyA+IDAuMjIgPyBQQUxFVFRFLmdvbGQgOiBQQUxFVFRFLmNyaW1zb25CcmlnaHQ7XG4gICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYICsgMiwgYmFyWSArIDIsIE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiByYXRpbyksIGJhckggLSA0LCA0KTtcblxuICAgIGcubGluZVN0eWxlKDIsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCA2KTtcblxuICAgIHRoaXMudGltZXJUZXh0LnNldFRleHQoYCR7TWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyl9c2ApO1xuICAgIHRoaXMudGltZXJUZXh0LnNldENvbG9yKHJhdGlvIDw9IDAuMjIgPyBQQUxFVFRFLmNyaW1zb25IZXggOiBQQUxFVFRFLmlua0hleCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duIC09IGR0O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgY29uc3QgYXhpc1kgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgIGNvbnN0IGRMZWZ0ID0gcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkIHx8IGF4aXNYIDwgLTAuNTtcbiAgICBjb25zdCBkUmlnaHQgPSBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQgfHwgYXhpc1ggPiAwLjU7XG4gICAgY29uc3QgZFVwID0gcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkIHx8IGF4aXNZIDwgLTAuNTtcbiAgICBjb25zdCBkRG93biA9IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCB8fCBheGlzWSA+IDAuNTtcbiAgICBjb25zdCBidG5BID0gcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQ7XG4gICAgY29uc3QgYnRuWCA9IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkO1xuICAgIGNvbnN0IGJ0blkgPSBwYWQuYnV0dG9uc1szXT8ucHJlc3NlZDtcblxuICAgIGlmIChkTGVmdCkge1xuICAgICAgdGhpcy5hZGp1c3RQcmltYXJ5KC0xKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICB9IGVsc2UgaWYgKGRSaWdodCkge1xuICAgICAgdGhpcy5hZGp1c3RQcmltYXJ5KDEpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgIH0gZWxzZSBpZiAoZFVwKSB7XG4gICAgICB0aGlzLmFkanVzdFNlY29uZGFyeSgxKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICB9IGVsc2UgaWYgKGREb3duKSB7XG4gICAgICB0aGlzLmFkanVzdFNlY29uZGFyeSgtMSk7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjI7XG4gICAgfSBlbHNlIGlmIChidG5BKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB0aGlzLnRyaWdnZXJIZWF2ZSgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2xldmVsY29tcGxldGUnKSB0aGlzLmFkdmFuY2VOZXh0TGV2ZWwoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicpIHRoaXMucmVzdGFydEN1cnJlbnRMZXZlbCgpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgIH0gZWxzZSBpZiAoYnRuWCAmJiB0aGlzLmxldmVsLm5lZWRzV2VkZ2UpIHtcbiAgICAgIHRoaXMudG9nZ2xlV2VkZ2UoKTtcbiAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zO1xuICAgIH0gZWxzZSBpZiAoYnRuWSkge1xuICAgICAgdGhpcy5hY3RpdmF0ZU1hc3RlckJsdWVwcmludCgpO1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjM1O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRBbHBoYSgwKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50b2FzdFRpbWVyIDwgMC4zNSkge1xuICAgICAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldEFscGhhKHRoaXMudG9hc3RUaW1lciAvIDAuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBjb25zdCBwZyA9IHRoaXMucGFydGljbGVHZng7XG4gICAgcGcuY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5kdXN0UGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5kdXN0UGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMjQwICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBwZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgcGcuZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNSArIDAuNSAqIGFscGhhKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gU2hpZnRpbmcgZm91bmRhdGlvbiBjb3VudGRvd25cbiAgICAgIGlmICghdGhpcy5pc1NpbXVsYXRpbmcgfHwgIXRoaXMuc2ltU3VjY2VlZGVkKSB7XG4gICAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlVGltZXJCYXIoKTtcblxuICAgICAgLy8gU3VidGxlIHNoaWZ0aW5nIGZvdW5kYXRpb24gcGViYmxlcyB3aGVuIHRpbWUgPCAxOHNcbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMTggJiYgdGhpcy50aW1lUmVtYWluaW5nID4gMCkge1xuICAgICAgICB0aGlzLnRyZW1vclRpbWVyICs9IGR0O1xuICAgICAgICBpZiAodGhpcy50cmVtb3JUaW1lciA+PSAwLjc1KSB7XG4gICAgICAgICAgdGhpcy50cmVtb3JUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5zcGF3bkR1c3QoOTkwICsgTWF0aC5yYW5kb20oKSAqIDE0MCwgMTQwICsgTWF0aC5yYW5kb20oKSAqIDI0MCwgNCwgMHhhODk0NzgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCAmJiAhdGhpcy5pc1NpbXVsYXRpbmcpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRm91bmRhdGlvbkdhbWVPdmVyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQWN0aXZlIGxpZnQgc2ltdWxhdGlvblxuICAgICAgaWYgKHRoaXMuaXNTaW11bGF0aW5nKSB7XG4gICAgICAgIGlmICh0aGlzLnNpbVN1Y2NlZWRlZCkge1xuICAgICAgICAgIHRoaXMuc2ltUHJvZ3Jlc3MgKz0gZHQgLyB0aGlzLnNpbUR1cmF0aW9uO1xuICAgICAgICAgIGlmICh0aGlzLnNpbVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgIHRoaXMuc2ltUHJvZ3Jlc3MgPSAxO1xuICAgICAgICAgICAgdGhpcy5yZWRyYXdTY2VuZSgpO1xuICAgICAgICAgICAgdGhpcy5maW5pc2hMaWZ0U3VjY2VzcygpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN0cmFpbkVsYXBzZWQgKz0gZHQ7XG4gICAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI1ICYmIHRoaXMuYnVpbGRlcnMubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgY29uc3QgYiA9IHRoaXMuYnVpbGRlcnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogdGhpcy5idWlsZGVycy5sZW5ndGgpXTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25EdXN0KGIueCwgYi55IC0gNzUsIDEsIDB4NzNiOWU4KTsgLy8gc3dlYXQgZHJvcHMhXG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0aGlzLnN0cmFpbkVsYXBzZWQgPj0gMC45NSkge1xuICAgICAgICAgICAgdGhpcy5maW5pc2hMaWZ0RmFpbCgpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnJlZHJhd1NjZW5lKCk7XG4gICAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoZHQpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHdpZHRoIC8gV09STERfVywgaGVpZ2h0IC8gV09STERfSCk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMik7XG5cbiAgICBjb25zdCB2aXNXID0gd2lkdGggLyB6b29tO1xuICAgIGNvbnN0IHZpc0ggPSBoZWlnaHQgLyB6b29tO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh2aXNXIC8gdGhpcy5iZ0ltYWdlLndpZHRoLCB2aXNIIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IGZpcnN0QnVpbGRlciA9IHRoaXMuYnVpbGRlcnNbMF07XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuU3RhdGUsXG4gICAgICAgIGxldmVsOiB0aGlzLmxldmVsLmlkLFxuICAgICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdnYW1lb3ZlcicgPyAwIDogMSxcbiAgICAgICAgdGltZVJlbWFpbmluZzogTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiAxMCkgLyAxMCxcbiAgICAgICAgbWE6IHRoaXMubWV0cmljcz8ubWEgPz8gMSxcbiAgICAgICAgY2FuTGlmdDogdGhpcy5tZXRyaWNzPy5jYW5MaWZ0ID8/IGZhbHNlLFxuICAgICAgICBpc1NpbXVsYXRpbmc6IHRoaXMuaXNTaW11bGF0aW5nLFxuICAgICAgICBibHVlcHJpbnRzTGVmdDogdGhpcy5ibHVlcHJpbnRzTGVmdCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChmaXJzdEJ1aWxkZXI/LnggPz8gMjAwKSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKGZpcnN0QnVpbGRlcj8ueSA/PyBHUk9VTkRfWSksXG4gICAgICAgICAgY3Jld0NvdW50OiB0aGlzLmxldmVsLmNyZXdDb3VudCxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDE2KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBzdGFydExldmVsOiAobGV2ZWxJZDogbnVtYmVyKSA9PiB0aGlzLnN3aXRjaExldmVsKGxldmVsSWQpLFxuICAgICAgdHJpZ2dlckhlYXZlOiAoKSA9PiB0aGlzLnRyaWdnZXJIZWF2ZSgpLFxuICAgICAgdXNlQmx1ZXByaW50OiAoKSA9PiB0aGlzLmFjdGl2YXRlTWFzdGVyQmx1ZXByaW50KCksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbnRyYXB0aW9uTWV0cmljcywgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuLy8gTGV2ZXIgZnVsY3J1bSBub3RjaGVzOiAwLi42IGFsb25nIGFuIDgtc2VnbWVudCBiZWFtIChsb2FkIGF0IHNlZ21lbnQgOCwgYnVpbGRlcnMgYXQgc2VnbWVudCAwKVxuLy8gTm90Y2ggaW5kZXggaSBwbGFjZXMgZnVsY3J1bSBhdCBzZWdtZW50IChpICsgMSk6XG4vLyBFZmZvcnQgQXJtID0gaSArIDEsIExvYWQgQXJtID0gNyAtIGlcbi8vIEluZGV4IDA6IDEvNyA9IDAuMTR4IHwgSW5kZXggMTogMi82ID0gMC4zM3ggfCBJbmRleCAyOiAzLzUgPSAwLjZ4XG4vLyBJbmRleCAzOiA0LzQgPSAxLjB4ICB8IEluZGV4IDQ6IDUvMyA9IDEuNjd4IHwgSW5kZXggNTogNi8yID0gMy4weCB8IEluZGV4IDY6IDcvMSA9IDcuMHhcbi8vIFdhaXQ6IGxldCdzIG1ha2Ugbm90Y2hlcyBjbGVhbiwgaW50dWl0aXZlIHdob2xlL2hhbGYgcmF0aW9zIVxuZXhwb3J0IGludGVyZmFjZSBMZXZlck5vdGNoU3BlYyB7XG4gIGVmZm9ydEFybTogbnVtYmVyO1xuICBsb2FkQXJtOiBudW1iZXI7XG4gIG1hOiBudW1iZXI7XG4gIG5vcm1YOiBudW1iZXI7IC8vIDAuLjEgYWxvbmcgYmVhbSAoMCA9IGxlZnQgYnVpbGRlciBlbmQsIDEgPSByaWdodCBsb2FkIGVuZClcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVSX05PVENIRVM6IExldmVyTm90Y2hTcGVjW10gPSBbXG4gIHsgZWZmb3J0QXJtOiAyLCBsb2FkQXJtOiA2LCBtYTogMC4zMywgbm9ybVg6IDAuMjUgfSxcbiAgeyBlZmZvcnRBcm06IDMsIGxvYWRBcm06IDUsIG1hOiAwLjYsIG5vcm1YOiAwLjM3NSB9LFxuICB7IGVmZm9ydEFybTogNCwgbG9hZEFybTogNCwgbWE6IDEuMCwgbm9ybVg6IDAuNSB9LFxuICB7IGVmZm9ydEFybTogNSwgbG9hZEFybTogMywgbWE6IDEuNjcsIG5vcm1YOiAwLjYyNSB9LFxuICB7IGVmZm9ydEFybTogNiwgbG9hZEFybTogMywgbWE6IDIuMCwgbm9ybVg6IDAuNjcgfSxcbiAgeyBlZmZvcnRBcm06IDYsIGxvYWRBcm06IDIsIG1hOiAzLjAsIG5vcm1YOiAwLjc1IH0sXG4gIHsgZWZmb3J0QXJtOiA4LCBsb2FkQXJtOiAyLCBtYTogNC4wLCBub3JtWDogMC44MiB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBQdWxsZXlUaWVyU3BlYyB7XG4gIGxldmVsOiBudW1iZXI7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIG1vdmFibGVDb3VudDogbnVtYmVyO1xuICBzdXBwb3J0aW5nU3RyYW5kczogbnVtYmVyO1xuICBtYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgUFVMTEVZX1RJRVJTOiBQdWxsZXlUaWVyU3BlY1tdID0gW1xuICB7IGxldmVsOiAwLCBsYWJlbDogJ0ZpeGVkIFB1bGxleSAoMVx1MDBENyknLCBtb3ZhYmxlQ291bnQ6IDAsIHN1cHBvcnRpbmdTdHJhbmRzOiAxLCBtYTogMS4wIH0sXG4gIHsgbGV2ZWw6IDEsIGxhYmVsOiAnMSBNb3ZhYmxlIExvb3AgKDJcdTAwRDcpJywgbW92YWJsZUNvdW50OiAxLCBzdXBwb3J0aW5nU3RyYW5kczogMiwgbWE6IDIuMCB9LFxuICB7IGxldmVsOiAyLCBsYWJlbDogJzIgTW92YWJsZSBMb29wcyAoNFx1MDBENyknLCBtb3ZhYmxlQ291bnQ6IDIsIHN1cHBvcnRpbmdTdHJhbmRzOiA0LCBtYTogNC4wIH0sXG4gIHsgbGV2ZWw6IDMsIGxhYmVsOiAnMyBNb3ZhYmxlIExvb3BzICg2XHUwMEQ3KScsIG1vdmFibGVDb3VudDogMywgc3VwcG9ydGluZ1N0cmFuZHM6IDYsIG1hOiA2LjAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgUmFtcFRpZXJTcGVjIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgbGFiZWw6IHN0cmluZztcbiAgbGVuZ3RoVW5pdHM6IG51bWJlcjtcbiAgaGVpZ2h0VW5pdHM6IG51bWJlcjtcbiAgbWE6IG51bWJlcjtcbiAgZm9vdFg6IG51bWJlcjsgLy8gV29ybGQgWCBvZiByYW1wIGJvdHRvbSBmb290ICh0b3AgbWVldHMga2VlcCBhdCB4PTg3MClcbn1cblxuZXhwb3J0IGNvbnN0IFJBTVBfVElFUlM6IFJhbXBUaWVyU3BlY1tdID0gW1xuICB7IGluZGV4OiAwLCBsYWJlbDogJ1N0ZWVwICgxLjVcdTAwRDcpJywgbGVuZ3RoVW5pdHM6IDEuNSwgaGVpZ2h0VW5pdHM6IDEsIG1hOiAxLjUsIGZvb3RYOiA2NzAgfSxcbiAgeyBpbmRleDogMSwgbGFiZWw6ICdNZWRpdW0gKDIuMFx1MDBENyknLCBsZW5ndGhVbml0czogMi4wLCBoZWlnaHRVbml0czogMSwgbWE6IDIuMCwgZm9vdFg6IDU3NSB9LFxuICB7IGluZGV4OiAyLCBsYWJlbDogJ0dlbnRsZSAoMy4wXHUwMEQ3KScsIGxlbmd0aFVuaXRzOiAzLjAsIGhlaWdodFVuaXRzOiAxLCBtYTogMy4wLCBmb290WDogNDU1IH0sXG4gIHsgaW5kZXg6IDMsIGxhYmVsOiAnTG9uZyAoNC4wXHUwMEQ3KScsIGxlbmd0aFVuaXRzOiA0LjAsIGhlaWdodFVuaXRzOiAxLCBtYTogNC4wLCBmb290WDogMzM1IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdJLiBUaGUgR3JlYXQgTGV2ZXInLFxuICAgIHNob3J0VGl0bGU6ICdMdiAxOiBMZXZlcicsXG4gICAgc3VidGl0bGU6ICdTbGlkZSB0aGUgZnVsY3J1bSBjbG9zZXIgdG8gdGhlIHN0b25lIHRvIG11bHRpcGx5IGJ1aWxkZXIgZm9yY2UuJyxcbiAgICBtYWNoaW5lTW9kZTogJ2xldmVyJyxcbiAgICBibG9ja1dlaWdodDogNixcbiAgICBjcmV3Q291bnQ6IDIsXG4gICAgdGltZUxpbWl0OiA3NSxcbiAgICB0YXJnZXRIZWlnaHRSYXRpbzogMC4zNixcbiAgICBpbml0aWFsRnVsY3J1bUluZGV4OiAyLCAvLyBNQSAxLjB4XG4gICAgb3B0aW1hbEZ1bGNydW1JbmRleDogNSwgLy8gTUEgMy4weCAoNi8yKVxuICAgIGhpbnRUZXh0OiAnTW92ZSB0aGUgZnVsY3J1bSByaWdodCB0byBOb3RjaCA2IChFZmZvcnQgNiAvIExvYWQgMiA9IDMuMFx1MDBENyBNQSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnSUkuIFB1bGxleSBSaWdnaW5nJyxcbiAgICBzaG9ydFRpdGxlOiAnTHYgMjogUHVsbGV5cycsXG4gICAgc3VidGl0bGU6ICdBZGQgbW92YWJsZSBwdWxsZXkgbG9vcHMgdG8gaGFsdmUgZWZmb3J0ICYgZG91YmxlIHJvcGUgcHVsbGVkLicsXG4gICAgbWFjaGluZU1vZGU6ICdwdWxsZXknLFxuICAgIGJsb2NrV2VpZ2h0OiA4LFxuICAgIGNyZXdDb3VudDogMixcbiAgICB0aW1lTGltaXQ6IDc1LFxuICAgIHRhcmdldEhlaWdodFJhdGlvOiAwLjU2LFxuICAgIGluaXRpYWxQdWxsZXlMZXZlbDogMCwgLy8gRml4ZWQgMXhcbiAgICBvcHRpbWFsUHVsbGV5TGV2ZWw6IDIsIC8vIDR4ICgyIG1vdmFibGUgbG9vcHMpXG4gICAgaGludFRleHQ6ICdSaWcgMiBNb3ZhYmxlIFB1bGxleSBMb29wcyAoNCBzdXBwb3J0aW5nIHN0cmFuZHMgPSA0LjBcdTAwRDcgTUEpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0lJSS4gUmFtcCAmIFdlZGdlJyxcbiAgICBzaG9ydFRpdGxlOiAnTHYgMzogUmFtcCcsXG4gICAgc3VidGl0bGU6ICdFeHRlbmQgdGhlIHdvb2RlbiByYW1wIGZvciBhIGdlbnRsZXIgc2xvcGUgYW5kIGRyaXZlIHRoZSB3ZWRnZS4nLFxuICAgIG1hY2hpbmVNb2RlOiAncmFtcF93ZWRnZScsXG4gICAgYmxvY2tXZWlnaHQ6IDksXG4gICAgY3Jld0NvdW50OiAzLFxuICAgIHRpbWVMaW1pdDogODAsXG4gICAgdGFyZ2V0SGVpZ2h0UmF0aW86IDAuNDQsXG4gICAgaW5pdGlhbFJhbXBJbmRleDogMCwgLy8gMS41eFxuICAgIG5lZWRzV2VkZ2U6IHRydWUsXG4gICAgb3B0aW1hbFJhbXBJbmRleDogMiwgLy8gMy4weFxuICAgIG9wdGltYWxXZWRnZTogdHJ1ZSxcbiAgICBoaW50VGV4dDogJ0V4dGVuZCB0aGUgcmFtcCB0byAzLjBcdTAwRDcgbGVuZ3RoIGFuZCBzZXQgdGhlIExpZnRpbmcgV2VkZ2UgdW5kZXIgdGhlIHN0b25lLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ0lWLiBDb21wb3VuZCBDb250cmFwdGlvbicsXG4gICAgc2hvcnRUaXRsZTogJ0x2IDQ6IENvbXBvdW5kJyxcbiAgICBzdWJ0aXRsZTogJ0NvbWJpbmUgTGV2ZXIgKyBQdWxsZXkhIE1lY2hhbmljYWwgQWR2YW50YWdlcyBtdWx0aXBseSB0b2dldGhlci4nLFxuICAgIG1hY2hpbmVNb2RlOiAnY29tcG91bmRfbGV2ZXJfcHVsbGV5JyxcbiAgICBibG9ja1dlaWdodDogMTYsXG4gICAgY3Jld0NvdW50OiAyLFxuICAgIHRpbWVMaW1pdDogOTAsXG4gICAgdGFyZ2V0SGVpZ2h0UmF0aW86IDAuNjIsXG4gICAgaW5pdGlhbEZ1bGNydW1JbmRleDogMiwgLy8gMS4weFxuICAgIGluaXRpYWxQdWxsZXlMZXZlbDogMCwgLy8gMS4weFxuICAgIG9wdGltYWxGdWxjcnVtSW5kZXg6IDQsIC8vIDIuMHhcbiAgICBvcHRpbWFsUHVsbGV5TGV2ZWw6IDIsIC8vIDQuMHggPT4gMiAqIDQgPSA4LjB4XG4gICAgaGludFRleHQ6ICdNdWx0aXBseSBNQTogc2V0IExldmVyIHRvIDIuMFx1MDBENyBhbmQgUHVsbGV5cyB0byA0LjBcdTAwRDcgKDIgXHUwMEQ3IDQgPSA4LjBcdTAwRDcgTUEpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ1YuIEdyYW5kIEtlZXAgS2V5c3RvbmUnLFxuICAgIHNob3J0VGl0bGU6ICdMdiA1OiBLZXlzdG9uZScsXG4gICAgc3VidGl0bGU6ICdIb2lzdCB0aGUgZ2lhbnQga2V5c3RvbmUgdXNpbmcgUmFtcCwgUHVsbGV5cywgYW5kIEtleXN0b25lIFdlZGdlIScsXG4gICAgbWFjaGluZU1vZGU6ICdncmFuZF9rZWVwJyxcbiAgICBibG9ja1dlaWdodDogMjQsXG4gICAgY3Jld0NvdW50OiAzLFxuICAgIHRpbWVMaW1pdDogMTAwLFxuICAgIHRhcmdldEhlaWdodFJhdGlvOiAwLjcyLFxuICAgIGluaXRpYWxSYW1wSW5kZXg6IDAsIC8vIDEuNXhcbiAgICBpbml0aWFsUHVsbGV5TGV2ZWw6IDAsIC8vIDEuMHhcbiAgICBuZWVkc1dlZGdlOiB0cnVlLFxuICAgIG9wdGltYWxSYW1wSW5kZXg6IDEsIC8vIDIuMHhcbiAgICBvcHRpbWFsUHVsbGV5TGV2ZWw6IDIsIC8vIDQuMHhcbiAgICBvcHRpbWFsV2VkZ2U6IHRydWUsIC8vIHgxLjI1ID0+IDEwLjB4XG4gICAgaGludFRleHQ6ICdTZXQgUmFtcCB0byAyLjBcdTAwRDcrLCBQdWxsZXlzIHRvIDQuMFx1MDBENywgYW5kIHBsYWNlIHRoZSBLZXlzdG9uZSBXZWRnZSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ29udHJhcHRpb24oXG4gIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgZnVsY3J1bUluZGV4OiBudW1iZXIsXG4gIHB1bGxleUxldmVsOiBudW1iZXIsXG4gIHJhbXBJbmRleDogbnVtYmVyLFxuICB3ZWRnZVBsYWNlZDogYm9vbGVhblxuKTogQ29udHJhcHRpb25NZXRyaWNzIHtcbiAgbGV0IGxldmVyTUEgPSAxLjA7XG4gIGxldCBwdWxsZXlNQSA9IDEuMDtcbiAgbGV0IHJhbXBNQSA9IDEuMDtcbiAgbGV0IHdlZGdlQm9udXMgPSAxLjA7XG4gIGxldCBmb3JtdWxhVGV4dCA9ICcnO1xuXG4gIGNvbnN0IG5vdGNoID0gTEVWRVJfTk9UQ0hFU1tNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFUl9OT1RDSEVTLmxlbmd0aCAtIDEsIGZ1bGNydW1JbmRleCkpXTtcbiAgY29uc3QgcHVsbGV5ID0gUFVMTEVZX1RJRVJTW01hdGgubWF4KDAsIE1hdGgubWluKFBVTExFWV9USUVSUy5sZW5ndGggLSAxLCBwdWxsZXlMZXZlbCkpXTtcbiAgY29uc3QgcmFtcCA9IFJBTVBfVElFUlNbTWF0aC5tYXgoMCwgTWF0aC5taW4oUkFNUF9USUVSUy5sZW5ndGggLSAxLCByYW1wSW5kZXgpKV07XG5cbiAgc3dpdGNoIChsZXZlbC5tYWNoaW5lTW9kZSkge1xuICAgIGNhc2UgJ2xldmVyJzpcbiAgICAgIGxldmVyTUEgPSBub3RjaC5tYTtcbiAgICAgIGZvcm11bGFUZXh0ID0gYEVmZm9ydCAke25vdGNoLmVmZm9ydEFybX0gXHUwMEY3IExvYWQgJHtub3RjaC5sb2FkQXJtfSA9ICR7bGV2ZXJNQS50b0ZpeGVkKDEpfVx1MDBEN2A7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdwdWxsZXknOlxuICAgICAgcHVsbGV5TUEgPSBwdWxsZXkubWE7XG4gICAgICBmb3JtdWxhVGV4dCA9IGAke3B1bGxleS5zdXBwb3J0aW5nU3RyYW5kc30gUm9wZSBTdHJhbmQke3B1bGxleS5zdXBwb3J0aW5nU3RyYW5kcyA+IDEgPyAncycgOiAnJ30gPSAke3B1bGxleU1BLnRvRml4ZWQoMSl9XHUwMEQ3YDtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3JhbXBfd2VkZ2UnOlxuICAgICAgcmFtcE1BID0gcmFtcC5tYTtcbiAgICAgIHdlZGdlQm9udXMgPSB3ZWRnZVBsYWNlZCA/IDEuMiA6IDEuMDtcbiAgICAgIGZvcm11bGFUZXh0ID0gd2VkZ2VQbGFjZWRcbiAgICAgICAgPyBgUmFtcCAke3JhbXAubGVuZ3RoVW5pdHMudG9GaXhlZCgxKX1cdTAwRDcgXHUwMEQ3IFdlZGdlIDEuMlx1MDBENyA9ICR7KHJhbXBNQSAqIHdlZGdlQm9udXMpLnRvRml4ZWQoMSl9XHUwMEQ3YFxuICAgICAgICA6IGBSYW1wICR7cmFtcC5sZW5ndGhVbml0cy50b0ZpeGVkKDEpfVx1MDBGNzEgPSAke3JhbXBNQS50b0ZpeGVkKDEpfVx1MDBENyAoTm8gV2VkZ2UpYDtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2NvbXBvdW5kX2xldmVyX3B1bGxleSc6XG4gICAgICBsZXZlck1BID0gbm90Y2gubWE7XG4gICAgICBwdWxsZXlNQSA9IHB1bGxleS5tYTtcbiAgICAgIGZvcm11bGFUZXh0ID0gYExldmVyICR7bGV2ZXJNQS50b0ZpeGVkKDEpfVx1MDBENyBcdTAwRDcgUHVsbGV5ICR7cHVsbGV5TUEudG9GaXhlZCgxKX1cdTAwRDcgPSAkeyhsZXZlck1BICogcHVsbGV5TUEpLnRvRml4ZWQoMSl9XHUwMEQ3YDtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2dyYW5kX2tlZXAnOlxuICAgICAgcmFtcE1BID0gcmFtcC5tYTtcbiAgICAgIHB1bGxleU1BID0gcHVsbGV5Lm1hO1xuICAgICAgd2VkZ2VCb251cyA9IHdlZGdlUGxhY2VkID8gMS4yNSA6IDEuMDtcbiAgICAgIGZvcm11bGFUZXh0ID0gYFJhbXAgJHtyYW1wTUEudG9GaXhlZCgxKX1cdTAwRDcgXHUwMEQ3IFB1bGxleSAke3B1bGxleU1BLnRvRml4ZWQoMSl9XHUwMEQ3JHt3ZWRnZVBsYWNlZCA/ICcgXHUwMEQ3IFdlZGdlJyA6ICcnfSA9ICR7KHJhbXBNQSAqIHB1bGxleU1BICogd2VkZ2VCb251cykudG9GaXhlZCgxKX1cdTAwRDdgO1xuICAgICAgYnJlYWs7XG4gIH1cblxuICBjb25zdCBtYSA9IE1hdGgucm91bmQobGV2ZXJNQSAqIHB1bGxleU1BICogcmFtcE1BICogd2VkZ2VCb251cyAqIDEwMCkgLyAxMDA7XG4gIGNvbnN0IHJlcXVpcmVkRWZmb3J0ID0gbGV2ZWwuYmxvY2tXZWlnaHQgLyBtYTtcbiAgY29uc3Qgd2VkZ2VNaXNzaW5nID0gQm9vbGVhbihsZXZlbC5uZWVkc1dlZGdlICYmICF3ZWRnZVBsYWNlZCk7XG4gIGNvbnN0IGNhbkxpZnQgPSAhd2VkZ2VNaXNzaW5nICYmIGxldmVsLmNyZXdDb3VudCAqIG1hID49IGxldmVsLmJsb2NrV2VpZ2h0IC0gMC4wMTtcbiAgY29uc3QgZGlzdGFuY2VNdWx0aXBsaWVyID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChtYSAqIDEwKSAvIDEwKTtcblxuICByZXR1cm4ge1xuICAgIG1hLFxuICAgIGxldmVyTUEsXG4gICAgcHVsbGV5TUEsXG4gICAgcmFtcE1BLFxuICAgIHdlZGdlQm9udXMsXG4gICAgcmVxdWlyZWRFZmZvcnQsXG4gICAgYXZhaWxhYmxlQ3JldzogbGV2ZWwuY3Jld0NvdW50LFxuICAgIGRpc3RhbmNlTXVsdGlwbGllcixcbiAgICBjYW5MaWZ0LFxuICAgIHdlZGdlTWlzc2luZyxcbiAgICBmb3JtdWxhVGV4dCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjb25zdCBQQUxFVFRFID0ge1xuICBwYXJjaG1lbnRMaWdodDogMHhmNmU4YzgsXG4gIHBhcmNobWVudE1pZDogMHhlOWQzYTMsXG4gIHBhcmNobWVudERhcms6IDB4ZDJiMzdjLFxuICBpbmtEYXJrOiAweDMyMWYxMixcbiAgaW5rTWlkOiAweDVjM2MyNCxcbiAgaW5rSGV4OiAnIzMyMWYxMicsXG4gIGlua01pZEhleDogJyM1YzNjMjQnLFxuICBnb2xkOiAweGQ0OWIyYSxcbiAgZ29sZEJyaWdodDogMHhmNGM0NGUsXG4gIGdvbGRIZXg6ICcjYjM3YjE2JyxcbiAgY3JpbXNvbjogMHhhOTJlMjgsXG4gIGNyaW1zb25CcmlnaHQ6IDB4YzkzYjMzLFxuICBjcmltc29uSGV4OiAnIzllMjQxZScsXG4gIGNvYmFsdDogMHgyYTUxODIsXG4gIGNvYmFsdEJyaWdodDogMHgzYjZlYTgsXG4gIGNvYmFsdEhleDogJyMyNTRhNzgnLFxuICBlbWVyYWxkOiAweDJiNmUzZixcbiAgZW1lcmFsZEhleDogJyMyMzY2MzYnLFxuICB0aW1iZXI6IDB4N2I0YzI4LFxuICByb3BlOiAweGI5OGQ1Mixcbn07XG5cbmV4cG9ydCBjb25zdCBGT05UX0RJU1BMQVkgPSAnTWVkaWV2YWxTaGFycCwgR2VvcmdpYSwgc2VyaWYnO1xuZXhwb3J0IGNvbnN0IEZPTlRfQk9EWSA9ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuXG5leHBvcnQgZnVuY3Rpb24gZHJhd1BhcmNobWVudFBhbmVsKFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcmFkaXVzID0gMTAsXG4gIGZpbGxDb2xvciA9IFBBTEVUVEUucGFyY2htZW50TGlnaHQsXG4gIGJvcmRlckNvbG9yID0gUEFMRVRURS5pbmtEYXJrXG4pOiB2b2lkIHtcbiAgLy8gRHJvcCBzaGFkb3dcbiAgZy5maWxsU3R5bGUoMHgxZTExMDgsIDAuMjgpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMywgeSArIDQsIHcsIGgsIHJhZGl1cyk7XG5cbiAgLy8gTWFpbiBhZ2VkIHBhcmNobWVudCBmaWxsXG4gIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45Nik7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIHJhZGl1cyk7XG5cbiAgLy8gU3VidGxlIHRvcCBoaWdobGlnaHRcbiAgZy5maWxsU3R5bGUoMHhmZmY5ZWEsIDAuNDUpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMywgeSArIDMsIHcgLSA2LCBNYXRoLm1pbigxOCwgaCAqIDAuMjUpLCBNYXRoLm1heCg0LCByYWRpdXMgLSAzKSk7XG5cbiAgLy8gT3V0ZXIgc2VwaWEgaW5rIGJvcmRlclxuICBnLmxpbmVTdHlsZSgyLjUsIGJvcmRlckNvbG9yLCAxKTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCByYWRpdXMpO1xuXG4gIC8vIElubmVyIG1hbnVzY3JpcHQgcnVsZSBsaW5lXG4gIGcubGluZVN0eWxlKDEsIFBBTEVUVEUuZ29sZCwgMC42NSk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCArIDQsIHkgKyA0LCB3IC0gOCwgaCAtIDgsIE1hdGgubWF4KDMsIHJhZGl1cyAtIDMpKTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQYXJjaG1lbnRCdXR0b24ge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2V0RW5hYmxlZDogKGVuYWJsZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIHNldFRleHQ6ICh0ZXh0OiBzdHJpbmcpID0+IHZvaWQ7XG4gIHNldEZpbGw6IChmaWxsOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgdGV4dDogc3RyaW5nLFxuICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICBvcHRpb25zPzoge1xuICAgIGZpbGw/OiBudW1iZXI7XG4gICAgaG92ZXJGaWxsPzogbnVtYmVyO1xuICAgIHRleHRDb2xvcj86IHN0cmluZztcbiAgICBmb250U2l6ZT86IHN0cmluZztcbiAgICBmb250RmFtaWx5Pzogc3RyaW5nO1xuICAgIHJhZGl1cz86IG51bWJlcjtcbiAgfVxuKTogUGFyY2htZW50QnV0dG9uIHtcbiAgY29uc3QgYmFzZUZpbGwgPSBvcHRpb25zPy5maWxsID8/IFBBTEVUVEUucGFyY2htZW50TWlkO1xuICBsZXQgY3VycmVudEZpbGwgPSBiYXNlRmlsbDtcbiAgY29uc3QgaG92ZXJGaWxsID0gb3B0aW9ucz8uaG92ZXJGaWxsID8/IFBBTEVUVEUuZ29sZEJyaWdodDtcbiAgY29uc3QgdGV4dENvbG9yID0gb3B0aW9ucz8udGV4dENvbG9yID8/IFBBTEVUVEUuaW5rSGV4O1xuICBjb25zdCBmb250U2l6ZSA9IG9wdGlvbnM/LmZvbnRTaXplID8/ICcxOHB4JztcbiAgY29uc3QgZm9udEZhbWlseSA9IG9wdGlvbnM/LmZvbnRGYW1pbHkgPz8gRk9OVF9ESVNQTEFZO1xuICBjb25zdCByYWRpdXMgPSBvcHRpb25zPy5yYWRpdXMgPz8gODtcblxuICBjb25zdCBjb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKHgsIHkpO1xuICBjb25zdCBiZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICBsZXQgaXNFbmFibGVkID0gdHJ1ZTtcblxuICBjb25zdCByZWRyYXcgPSAoZmlsbDogbnVtYmVyLCBwcmVzc2VkID0gZmFsc2UpID0+IHtcbiAgICBiZy5jbGVhcigpO1xuICAgIGNvbnN0IG94ID0gLXcgLyAyO1xuICAgIGNvbnN0IG95ID0gLWggLyAyICsgKHByZXNzZWQgPyAyIDogMCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MWUxMTA4LCBwcmVzc2VkID8gMC4xNSA6IDAuMyk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KG94ICsgMiwgb3kgKyAocHJlc3NlZCA/IDEgOiAzKSwgdywgaCwgcmFkaXVzKTtcbiAgICBiZy5maWxsU3R5bGUoZmlsbCwgaXNFbmFibGVkID8gMSA6IDAuNTUpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChveCwgb3ksIHcsIGgsIHJhZGl1cyk7XG4gICAgYmcubGluZVN0eWxlKDIsIFBBTEVUVEUuaW5rRGFyaywgaXNFbmFibGVkID8gMSA6IDAuNSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3Qob3gsIG95LCB3LCBoLCByYWRpdXMpO1xuICAgIGJnLmxpbmVTdHlsZSgxLCAweGZmZjRkNCwgMC40NSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3Qob3ggKyAzLCBveSArIDMsIHcgLSA2LCBoIC0gNiwgTWF0aC5tYXgoMiwgcmFkaXVzIC0gMikpO1xuICB9O1xuXG4gIHJlZHJhdyhjdXJyZW50RmlsbCk7XG5cbiAgY29uc3QgbGFiZWwgPSBzY2VuZS5hZGRcbiAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICBmb250RmFtaWx5LFxuICAgICAgZm9udFNpemUsXG4gICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfSlcbiAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgY29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG4gIGNvbnRhaW5lci5zZXRTaXplKHcsIGgpO1xuICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgaWYgKCFpc0VuYWJsZWQpIHJldHVybjtcbiAgICByZWRyYXcoaG92ZXJGaWxsLCBmYWxzZSk7XG4gIH0pO1xuXG4gIGNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICByZWRyYXcoY3VycmVudEZpbGwsIGZhbHNlKTtcbiAgfSk7XG5cbiAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICBpZiAoIWlzRW5hYmxlZCkgcmV0dXJuO1xuICAgIHJlZHJhdyhob3ZlckZpbGwsIHRydWUpO1xuICAgIGxhYmVsLnNldFkoMik7XG4gIH0pO1xuXG4gIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgIGlmICghaXNFbmFibGVkKSByZXR1cm47XG4gICAgcmVkcmF3KGN1cnJlbnRGaWxsLCBmYWxzZSk7XG4gICAgbGFiZWwuc2V0WSgwKTtcbiAgICBvbkNsaWNrKCk7XG4gIH0pO1xuXG4gIHJldHVybiB7XG4gICAgY29udGFpbmVyLFxuICAgIGJnLFxuICAgIGxhYmVsLFxuICAgIHNldEVuYWJsZWQoZW5hYmxlZDogYm9vbGVhbikge1xuICAgICAgaXNFbmFibGVkID0gZW5hYmxlZDtcbiAgICAgIGxhYmVsLnNldEFscGhhKGVuYWJsZWQgPyAxIDogMC41NSk7XG4gICAgICByZWRyYXcoY3VycmVudEZpbGwsIGZhbHNlKTtcbiAgICB9LFxuICAgIHNldFRleHQobmV4dFRleHQ6IHN0cmluZykge1xuICAgICAgbGFiZWwuc2V0VGV4dChuZXh0VGV4dCk7XG4gICAgfSxcbiAgICBzZXRGaWxsKGZpbGw6IG51bWJlcikge1xuICAgICAgY3VycmVudEZpbGwgPSBmaWxsO1xuICAgICAgcmVkcmF3KGN1cnJlbnRGaWxsLCBmYWxzZSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgY3JlYXRlUGFyY2htZW50QnV0dG9uLFxuICBkcmF3UGFyY2htZW50UGFuZWwsXG4gIEZPTlRfQk9EWSxcbiAgRk9OVF9ESVNQTEFZLFxuICBQQUxFVFRFLFxufSBmcm9tICcuLi91aS9QYXJjaG1lbnRUaGVtZSc7XG5cbmNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuY29uc3QgV09STERfSCA9IDcyMDtcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIF9zdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhbmltYXRlZFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGVbXSA9IFtdO1xuICBwcml2YXRlIGNyYW5lU3RvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY3JhbmVSb3BlITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHB1bGxleVdoZWVsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLl9zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYW5pbWF0ZWRTcHJpdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjZDhjMDkyJyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGZpbGxzIHdob2xlIHdvcmxkIHdpdGggYmxlZWRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsICdjYXN0bGVfa2VlcF9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQ2FzdGxlIEtlZXAgd2FsbCBvbiB0aGUgcmlnaHRcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDExMDUsIDM2MCwgJ2Nhc3RsZV9rZWVwX3dhbGwnKVxuICAgICAgLnNldERpc3BsYXlTaXplKDI5MCwgNTgwKVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSB0aW1iZXIgY3JhbmUgJiBzd2F5aW5nIHN0b25lIGJsb2NrIGNsZWFybHkgdmlzaWJsZSBiZXR3ZWVuIHNjcm9sbCBhbmQga2VlcFxuICAgIGNvbnN0IGNyYW5lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICBjcmFuZUdmeC5maWxsU3R5bGUoUEFMRVRURS50aW1iZXIsIDEpO1xuICAgIGNyYW5lR2Z4LmxpbmVTdHlsZSgzLCBQQUxFVFRFLmlua0RhcmssIDEpO1xuICAgIGNyYW5lR2Z4LmZpbGxSZWN0KDg4NSwgMTMwLCAxNTUsIDIyKTtcbiAgICBjcmFuZUdmeC5zdHJva2VSZWN0KDg4NSwgMTMwLCAxNTUsIDIyKTtcbiAgICBjcmFuZUdmeC5iZWdpblBhdGgoKTtcbiAgICBjcmFuZUdmeC5tb3ZlVG8oOTc1LCAxNTIpO1xuICAgIGNyYW5lR2Z4LmxpbmVUbyg5MjUsIDIxMik7XG4gICAgY3JhbmVHZngubGluZVRvKDk3NSwgMjEyKTtcbiAgICBjcmFuZUdmeC5jbG9zZVBhdGgoKTtcbiAgICBjcmFuZUdmeC5maWxsUGF0aCgpO1xuICAgIGNyYW5lR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMucHVsbGV5V2hlZWwgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDkxOCwgMTc4LCAncHVsbGV5X3doZWVsJylcbiAgICAgIC5zZXRTY2FsZSgwLjMpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLmNyYW5lUm9wZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5jcmFuZVN0b25lID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg5MTgsIDM2NSwgJ3N0b25lX2Jsb2NrJylcbiAgICAgIC5zZXRTY2FsZSgwLjQyKVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gQW5pbWF0ZWQgbWVkaWV2YWwgYnVpbGRlcnMgb24gdGhlIGNvdXJ0eWFyZFxuICAgIGNvbnN0IGIxID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMjQ1LCA2MzUsICdidWlsZGVyX2hlYXZlJywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuNTYpXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgYjEucGxheSgnYnVpbGRlcl9pZGxlX2FuaW0nKTtcbiAgICB0aGlzLmFuaW1hdGVkU3ByaXRlcy5wdXNoKGIxKTtcblxuICAgIGNvbnN0IGIyID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMzE4LCA2MzUsICdidWlsZGVyX2hlYXZlJywgMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuNTQpXG4gICAgICAuc2V0RGVwdGgoNik7XG4gICAgYjIucGxheSgnYnVpbGRlcl9oZWF2ZV9hbmltJyk7XG4gICAgdGhpcy5hbmltYXRlZFNwcml0ZXMucHVzaChiMik7XG5cbiAgICAvLyBNYXN0ZXIgYnVpbGRlciB3aXRoIHBhcmNobWVudCBibHVlcHJpbnQgb24gdGhlIGxlZnRcbiAgICB0aGlzLmFkZFxuICAgICAgLmltYWdlKDE0OCwgNTA1LCAnbWFzdGVyX2J1aWxkZXInKVxuICAgICAgLnNldFNjYWxlKDAuODYpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBDZW50cmFsIGlsbHVtaW5hdGVkLW1hbnVzY3JpcHQgdGl0bGUgc2Nyb2xsIChzaGlmdGVkIHNsaWdodGx5IGxlZnQgc28gY3JhbmUgJiBzdG9uZSBzaGluZSlcbiAgICBjb25zdCBwYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIGRyYXdQYXJjaG1lbnRQYW5lbChwYW5lbEdmeCwgMjUwLCA5MiwgNjAwLCAzMjYsIDE2KTtcblxuICAgIC8vIERlY29yYXRpdmUgY29ybmVyIG1lZGFsbGlvbnNcbiAgICBwYW5lbEdmeC5maWxsU3R5bGUoUEFMRVRURS5jcmltc29uLCAxKTtcbiAgICBwYW5lbEdmeC5maWxsQ2lyY2xlKDI3MiwgMTE0LCA3KTtcbiAgICBwYW5lbEdmeC5maWxsQ2lyY2xlKDgyOCwgMTE0LCA3KTtcbiAgICBwYW5lbEdmeC5maWxsQ2lyY2xlKDI3MiwgMzk2LCA3KTtcbiAgICBwYW5lbEdmeC5maWxsQ2lyY2xlKDgyOCwgMzk2LCA3KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCg1NTAsIDE0NiwgJ01FRElFVkFMIE1BQ0hJTkUgS0VFUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtIZXgsXG4gICAgICAgIHN0cm9rZTogJyNmNmU4YzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KDU1MCwgMTk2LCAnTGV2ZXJzIFx1MjAyMiBQdWxsZXlzIFx1MjAyMiBJbmNsaW5lZCBQbGFuZXMgXHUyMDIyIFdlZGdlcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9CT0RZLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IFBBTEVUVEUuY3JpbXNvbkhleCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDU1MCxcbiAgICAgICAgMjQ0LFxuICAgICAgICAnTXVsdGlwbHkgeW91ciBzbWFsbCBidWlsZGVyIGNyZXdcdTIwMTlzIGZvcmNlIHdpdGggc2ltcGxlIG1hY2hpbmVzXFxudG8gbGlmdCBnaWFudCBzdG9uZSBibG9ja3MgYmVmb3JlIHRoZSBjYXN0bGUgZm91bmRhdGlvbiBzZXR0bGVzIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtNaWRIZXgsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA1LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBQcmltYXJ5IFN0YXJ0IENUQSBidXR0b24gKHdheC1zZWFsIGNyaW1zb24gJiBnb2xkKVxuICAgIGNvbnN0IHBsYXlCdG4gPSBjcmVhdGVQYXJjaG1lbnRCdXR0b24oXG4gICAgICB0aGlzLFxuICAgICAgNTUwLFxuICAgICAgMzMyLFxuICAgICAgMjUwLFxuICAgICAgNjIsXG4gICAgICAnU1RBUlQgQlVJTERJTkcnLFxuICAgICAgKCkgPT4gdGhpcy5zdGFydEdhbWUoMSksXG4gICAgICB7XG4gICAgICAgIGZpbGw6IFBBTEVUVEUuY3JpbXNvbixcbiAgICAgICAgaG92ZXJGaWxsOiBQQUxFVFRFLmNyaW1zb25CcmlnaHQsXG4gICAgICAgIHRleHRDb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICByYWRpdXM6IDEyLFxuICAgICAgfVxuICAgICk7XG4gICAgcGxheUJ0bi5jb250YWluZXIuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gU3VidGxlIHB1bHNlIHR3ZWVuIG9uIENUQVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwbGF5QnRuLmNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMS4wMyxcbiAgICAgIHNjYWxlWTogMS4wMyxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBMZXZlbCBxdWljay1zZWxlY3QgcmliYm9uIGJlbG93IHNjcm9sbFxuICAgIGNvbnN0IHJpYmJvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIGRyYXdQYXJjaG1lbnRQYW5lbChyaWJib25HZngsIDI1MCwgNDM0LCA2MDAsIDc0LCAxMCwgUEFMRVRURS5wYXJjaG1lbnRNaWQpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KDU1MCwgNDUyLCAnU0VMRUNUIEJMVUVQUklOVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9ESVNQTEFZLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5pbmtNaWRIZXgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuXG4gICAgY29uc3Qgc3RhcnRYID0gMzE0O1xuICAgIGNvbnN0IHN0ZXBYID0gMTE4O1xuICAgIExFVkVMUy5mb3JFYWNoKChsdmwsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gY3JlYXRlUGFyY2htZW50QnV0dG9uKFxuICAgICAgICB0aGlzLFxuICAgICAgICBzdGFydFggKyBpZHggKiBzdGVwWCxcbiAgICAgICAgNDgyLFxuICAgICAgICAxMDgsXG4gICAgICAgIDM0LFxuICAgICAgICBgJHtsdmwuaWR9LiAke2x2bC5zaG9ydFRpdGxlLnNwbGl0KCc6ICcpWzFdfWAsXG4gICAgICAgICgpID0+IHRoaXMuc3RhcnRHYW1lKGx2bC5pZCksXG4gICAgICAgIHtcbiAgICAgICAgICBmaWxsOiBQQUxFVFRFLnBhcmNobWVudExpZ2h0LFxuICAgICAgICAgIGhvdmVyRmlsbDogUEFMRVRURS5nb2xkQnJpZ2h0LFxuICAgICAgICAgIHRleHRDb2xvcjogUEFMRVRURS5pbmtIZXgsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgICAgcmFkaXVzOiA2LFxuICAgICAgICB9XG4gICAgICApO1xuICAgICAgYnRuLmNvbnRhaW5lci5zZXREZXB0aCgxMik7XG4gICAgfSk7XG5cbiAgICAvLyBDb250cm9sIGhpbnQgYXQgYm90dG9tXG4gICAgY29uc3QgaGludFN0ciA9IGlzQ29hcnNlUG9pbnRlcigpXG4gICAgICA/ICdUYXAgJiBkcmFnIG1hY2hpbmVzIG9uIHRoZSBibHVlcHJpbnQgZ3JpZCBcdTIwMjIgVGFwIEhFQVZFIHRvIGxpZnQhJ1xuICAgICAgOiAnRHJhZyBvciBjbGljayBtYWNoaW5lcyBvbiB0aGUgZ3JpZCBcdTIwMjIgU1BBQ0UgdG8gSGVhdmUgXHUyMDIyIFIgdG8gUmVzZXQnO1xuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCg2MDAsIDY4NCwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0JPRFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBzdHJva2U6ICcjMmIxZDEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0IHRvIHN0YXJ0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgxKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgxKSk7XG5cbiAgICAvLyBFeHBvc2Ugd2luZG93LmdhbWUgc3RhdGUgZm9yIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHdpZHRoIC8gV09STERfVywgaGVpZ2h0IC8gV09STERfSCk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMik7XG5cbiAgICAvLyBTY2FsZSBiYWNrZ3JvdW5kIHRvIGFsd2F5cyBjb3ZlciB0aGUgZW50aXJlIHZpc2libGUgdmlld3BvcnQgd2l0aCB6ZXJvIGxldHRlcmJveGluZ1xuICAgIGNvbnN0IHZpc1cgPSB3aWR0aCAvIHpvb207XG4gICAgY29uc3QgdmlzSCA9IGhlaWdodCAvIHpvb207XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHZpc1cgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIHZpc0ggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZShsZXZlbElkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5fc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLl9zdGFydGluZyA9IHRydWU7XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXkoJ3BhcmNobWVudCcpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScsIHsgbGV2ZWxJZCwgc2NvcmU6IDAsIGJsdWVwcmludHNMZWZ0OiAyIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBsZXZlbDogMSxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICB0aW1lUmVtYWluaW5nOiA3NSxcbiAgICAgICAgbWE6IDEsXG4gICAgICAgIGNhbkxpZnQ6IGZhbHNlLFxuICAgICAgICBpc1NpbXVsYXRpbmc6IGZhbHNlLFxuICAgICAgICBibHVlcHJpbnRzTGVmdDogMixcbiAgICAgICAgcGxheWVyOiB7IHg6IDI0NSwgeTogNjM1LCBjcmV3Q291bnQ6IDIgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5lbGFwc2VkICs9IHNlY29uZHM7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIHN0YXJ0TGV2ZWw6IChsZXZlbElkOiBudW1iZXIpID0+IHRoaXMuc3RhcnRHYW1lKGxldmVsSWQpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZGVsdGEgLyAxMDAwO1xuICAgIGNvbnN0IHN3YXlZID0gMzY1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS42KSAqIDI2O1xuICAgIHRoaXMuY3JhbmVTdG9uZS5zZXRZKHN3YXlZKTtcbiAgICB0aGlzLnB1bGxleVdoZWVsLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNikgKiAwLjQ1KTtcblxuICAgIHRoaXMuY3JhbmVSb3BlLmNsZWFyKCk7XG4gICAgdGhpcy5jcmFuZVJvcGUubGluZVN0eWxlKDQsIFBBTEVUVEUuaW5rRGFyaywgMSk7XG4gICAgdGhpcy5jcmFuZVJvcGUubGluZUJldHdlZW4oOTE4LCAxOTgsIDkxOCwgc3dheVkgLSAzNik7XG4gICAgdGhpcy5jcmFuZVJvcGUubGluZVN0eWxlKDIsIFBBTEVUVEUucm9wZSwgMSk7XG4gICAgdGhpcy5jcmFuZVJvcGUubGluZUJldHdlZW4oOTE4LCAxOTgsIDkxOCwgc3dheVkgLSAzNik7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE1BQU07QUFHWCxpQkFBSyxhQUFhO0FBR2xCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGtCQUFNLFdBQVcsR0FBRztBQUdwQixnQkFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN0RCxtQkFBSyxVQUFVO0FBR2Ysa0JBQUksS0FBSyxRQUFRO0FBQ2YsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksS0FBSyxlQUFlO0FBQ3RCLHFCQUFLLFdBQVcsS0FBSyxlQUFlLEtBQUtBLFFBQU8sSUFBSSxXQUFXO0FBQUEsY0FDakU7QUFHQSx1QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLG9CQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXO0FBRTdCLHNCQUFJLE1BQU0sS0FBSyxPQUFPLENBQUMsRUFBRSxhQUFhO0FBR3RDLDJCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHdCQUFJLFFBQVEsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRTVDLHdCQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLDRCQUFNLE1BQU0sU0FBUyxNQUFNLFVBQVU7QUFBQSxvQkFDdkM7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUVBLHFCQUFPO0FBQUEsWUFDVDtBQUVBLG1CQUFPLEtBQUs7QUFBQSxVQUNkO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE1BQU0sU0FBUyxPQUFPO0FBQ3BCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGlCQUFLLFNBQVM7QUFHZCxnQkFBSSxLQUFLLGVBQWU7QUFDdEIsbUJBQUssV0FBVyxLQUFLLGVBQWUsUUFBUSxJQUFJLEtBQUssU0FBU0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxZQUN0RjtBQUdBLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsa0JBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFFN0Isb0JBQUksTUFBTSxLQUFLLE9BQU8sQ0FBQyxFQUFFLGFBQWE7QUFHdEMseUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFDL0Isc0JBQUksUUFBUSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFNUMsc0JBQUksU0FBUyxNQUFNLE9BQU87QUFDeEIsMEJBQU0sTUFBTSxRQUFTLFFBQVMsT0FBTyxNQUFNO0FBQUEsa0JBQzdDO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQTtBQUduQixxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLG1CQUFLLE9BQU8sQ0FBQyxFQUFFLEtBQUs7QUFBQSxZQUN0QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTyxRQUFRQTtBQUVuQixxQkFBUyxJQUFFLEtBQUssT0FBTyxTQUFPLEdBQUcsS0FBRyxHQUFHLEtBQUs7QUFDMUMsbUJBQUssT0FBTyxDQUFDLEVBQUUsT0FBTztBQUFBLFlBQ3hCO0FBR0EsZ0JBQUksS0FBSyxpQkFBaUIsS0FBSyxPQUFPLE9BQU8sS0FBSyxJQUFJLFVBQVUsYUFBYTtBQUMzRSxtQkFBSyxJQUFJLE1BQU07QUFDZixtQkFBSyxNQUFNO0FBQ1gsZ0NBQWtCO0FBQUEsWUFDcEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixvQkFBUSxRQUFRQSxTQUFRLFFBQVEsSUFBSSxRQUFRLE9BQU8sRUFBRSxDQUFDO0FBQUEsVUFDeEQ7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsaUJBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLFNBQVMsY0FBYztBQUd4RCxpQkFBSyxhQUFhO0FBR2xCLGdCQUFJLENBQUMsS0FBSyxlQUFlO0FBRXZCLGtCQUFJLE9BQU8sVUFBVSxhQUFhO0FBQ2hDLG9CQUFJO0FBQ0Ysc0JBQUksT0FBTyxJQUFJLE1BQU07QUFHckIsc0JBQUksT0FBTyxLQUFLLHFCQUFxQixhQUFhO0FBQ2hELHlCQUFLLGdCQUFnQjtBQUFBLGtCQUN2QjtBQUFBLGdCQUNGLFNBQVEsR0FBRztBQUNULHVCQUFLLFVBQVU7QUFBQSxnQkFDakI7QUFBQSxjQUNGLE9BQU87QUFDTCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFBQSxZQUNGO0FBR0EsZ0JBQUk7QUFDRixrQkFBSSxPQUFPLElBQUksTUFBTTtBQUNyQixrQkFBSSxLQUFLLE9BQU87QUFDZCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFBQSxZQUNGLFNBQVMsR0FBRztBQUFBLFlBQUM7QUFHYixnQkFBSSxDQUFDLEtBQUssU0FBUztBQUNqQixtQkFBSyxhQUFhO0FBQUEsWUFDcEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU8sUUFBUUE7QUFDbkIsZ0JBQUksWUFBWTtBQUdoQixnQkFBSTtBQUNGLDBCQUFhLE9BQU8sVUFBVSxjQUFlLElBQUksTUFBTSxJQUFJO0FBQUEsWUFDN0QsU0FBUyxLQUFLO0FBQ1oscUJBQU87QUFBQSxZQUNUO0FBRUEsZ0JBQUksQ0FBQyxhQUFhLE9BQU8sVUFBVSxnQkFBZ0IsWUFBWTtBQUM3RCxxQkFBTztBQUFBLFlBQ1Q7QUFFQSxnQkFBSSxXQUFXLFVBQVUsWUFBWSxhQUFhLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFHdEUsZ0JBQUksS0FBSyxLQUFLLGFBQWEsS0FBSyxXQUFXLFlBQVk7QUFDdkQsZ0JBQUksYUFBYSxHQUFHLE1BQU0sYUFBYTtBQUN2QyxnQkFBSSxhQUFjLGNBQWMsU0FBUyxXQUFXLENBQUMsRUFBRSxNQUFNLEdBQUcsRUFBRSxDQUFDLEdBQUcsRUFBRSxJQUFJO0FBQzVFLGdCQUFJLGNBQWMsR0FBRyxRQUFRLFFBQVEsTUFBTSxNQUFNLEdBQUcsUUFBUSxRQUFRLE1BQU07QUFDMUUsZ0JBQUksZ0JBQWdCLEdBQUcsTUFBTSxpQkFBaUI7QUFDOUMsZ0JBQUksY0FBZSxlQUFlLGlCQUFpQixTQUFTLGNBQWMsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUVwRixpQkFBSyxVQUFVO0FBQUEsY0FDYixLQUFLLENBQUMsRUFBRSxDQUFDLGVBQWUsWUFBWSxVQUFVLFlBQVksWUFBWSxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDMUYsTUFBTSxDQUFDLENBQUM7QUFBQSxjQUNSLE1BQU0sQ0FBQyxDQUFDLFVBQVUsWUFBWSwwQkFBMEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzVFLEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSw0QkFBNEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSw0QkFBNEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSx1QkFBdUIsS0FBSyxVQUFVLFlBQVksV0FBVyxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDaEgsS0FBSyxDQUFDLENBQUMsVUFBVSxZQUFZLFlBQVksRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdELEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSxjQUFjLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvRCxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksY0FBYyxLQUFLLFVBQVUsWUFBWSxZQUFZLEtBQUssVUFBVSxZQUFZLFlBQVksR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQy9JLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSxjQUFjLEtBQUssVUFBVSxZQUFZLFlBQVksS0FBSyxVQUFVLFlBQVksWUFBWSxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0ksS0FBSyxDQUFDLEVBQUUsVUFBVSxZQUFZLGNBQWMsS0FBSyxVQUFVLFlBQVksWUFBWSxLQUFLLFVBQVUsWUFBWSxZQUFZLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvSSxNQUFNLENBQUMsRUFBRSxDQUFDLGVBQWUsVUFBVSxZQUFZLDZCQUE2QixFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDaEcsTUFBTSxDQUFDLEVBQUUsQ0FBQyxlQUFlLFVBQVUsWUFBWSw2QkFBNkIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hHLE9BQU8sQ0FBQyxDQUFDLFVBQVUsWUFBWSwwQkFBMEIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzdFLE1BQU0sQ0FBQyxFQUFFLFVBQVUsWUFBWSxlQUFlLEtBQUssVUFBVSxZQUFZLGFBQWEsR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLFlBQzdHO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxjQUFjLFdBQVc7QUFDdkIsZ0JBQUksT0FBTyxRQUFRQTtBQUduQixnQkFBSSxLQUFLLGtCQUFrQixDQUFDLEtBQUssS0FBSztBQUNwQztBQUFBLFlBQ0Y7QUFFQSxpQkFBSyxpQkFBaUI7QUFDdEIsaUJBQUssYUFBYTtBQUtsQixnQkFBSSxDQUFDLEtBQUssbUJBQW1CLEtBQUssSUFBSSxlQUFlLE9BQU87QUFDMUQsbUJBQUssa0JBQWtCO0FBQ3ZCLG1CQUFLLE9BQU87QUFBQSxZQUNkO0FBSUEsaUJBQUssaUJBQWlCLEtBQUssSUFBSSxhQUFhLEdBQUcsR0FBRyxLQUFLO0FBS3ZELGdCQUFJLFNBQVMsU0FBUyxHQUFHO0FBT3ZCLHFCQUFPLEtBQUssZ0JBQWdCLFNBQVMsS0FBSyxlQUFlO0FBQ3ZELG9CQUFJO0FBQ0Ysc0JBQUksWUFBWSxJQUFJLE1BQU07QUFJMUIsNEJBQVUsWUFBWTtBQUd0Qix1QkFBSyxtQkFBbUIsU0FBUztBQUFBLGdCQUNuQyxTQUFTQyxJQUFHO0FBQ1YsdUJBQUssVUFBVTtBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBR0EsdUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxvQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUU3QixzQkFBSSxNQUFNLEtBQUssT0FBTyxDQUFDLEVBQUUsYUFBYTtBQUd0QywyQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQix3QkFBSSxRQUFRLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU1Qyx3QkFBSSxTQUFTLE1BQU0sU0FBUyxDQUFDLE1BQU0sTUFBTSxXQUFXO0FBQ2xELDRCQUFNLE1BQU0sWUFBWTtBQUN4Qiw0QkFBTSxNQUFNLEtBQUs7QUFBQSxvQkFDbkI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLG1CQUFLLFlBQVk7QUFHakIsa0JBQUksU0FBUyxLQUFLLElBQUksbUJBQW1CO0FBQ3pDLHFCQUFPLFNBQVMsS0FBSztBQUNyQixxQkFBTyxRQUFRLEtBQUssSUFBSSxXQUFXO0FBR25DLGtCQUFJLE9BQU8sT0FBTyxVQUFVLGFBQWE7QUFDdkMsdUJBQU8sT0FBTyxDQUFDO0FBQUEsY0FDakIsT0FBTztBQUNMLHVCQUFPLE1BQU0sQ0FBQztBQUFBLGNBQ2hCO0FBR0Esa0JBQUksT0FBTyxLQUFLLElBQUksV0FBVyxZQUFZO0FBQ3pDLHFCQUFLLElBQUksT0FBTztBQUFBLGNBQ2xCO0FBR0EscUJBQU8sVUFBVSxXQUFXO0FBQzFCLHVCQUFPLFdBQVcsQ0FBQztBQUduQixxQkFBSyxpQkFBaUI7QUFHdEIseUJBQVMsb0JBQW9CLGNBQWMsUUFBUSxJQUFJO0FBQ3ZELHlCQUFTLG9CQUFvQixZQUFZLFFBQVEsSUFBSTtBQUNyRCx5QkFBUyxvQkFBb0IsU0FBUyxRQUFRLElBQUk7QUFDbEQseUJBQVMsb0JBQW9CLFdBQVcsUUFBUSxJQUFJO0FBR3BELHlCQUFTQyxLQUFFLEdBQUdBLEtBQUUsS0FBSyxPQUFPLFFBQVFBLE1BQUs7QUFDdkMsdUJBQUssT0FBT0EsRUFBQyxFQUFFLE1BQU0sUUFBUTtBQUFBLGdCQUMvQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBR0EscUJBQVMsaUJBQWlCLGNBQWMsUUFBUSxJQUFJO0FBQ3BELHFCQUFTLGlCQUFpQixZQUFZLFFBQVEsSUFBSTtBQUNsRCxxQkFBUyxpQkFBaUIsU0FBUyxRQUFRLElBQUk7QUFDL0MscUJBQVMsaUJBQWlCLFdBQVcsUUFBUSxJQUFJO0FBRWpELG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLG1CQUFtQixXQUFXO0FBQzVCLGdCQUFJLE9BQU8sUUFBUUY7QUFHbkIsZ0JBQUksS0FBSyxnQkFBZ0IsUUFBUTtBQUMvQixxQkFBTyxLQUFLLGdCQUFnQixJQUFJO0FBQUEsWUFDbEM7QUFHQSxnQkFBSSxXQUFXLElBQUksTUFBTSxFQUFFLEtBQUs7QUFDaEMsZ0JBQUksWUFBWSxPQUFPLFlBQVksZ0JBQWdCLG9CQUFvQixXQUFXLE9BQU8sU0FBUyxTQUFTLGFBQWE7QUFDdEgsdUJBQVMsTUFBTSxXQUFXO0FBQ3hCLHdCQUFRLEtBQUssd0VBQXdFO0FBQUEsY0FDdkYsQ0FBQztBQUFBLFlBQ0g7QUFFQSxtQkFBTyxJQUFJLE1BQU07QUFBQSxVQUNuQjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxvQkFBb0IsU0FBUyxPQUFPO0FBQ2xDLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksTUFBTSxXQUFXO0FBQ25CLG1CQUFLLGdCQUFnQixLQUFLLEtBQUs7QUFBQSxZQUNqQztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPO0FBRVgsZ0JBQUksQ0FBQyxLQUFLLGVBQWUsQ0FBQyxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksWUFBWSxlQUFlLENBQUNBLFFBQU8sZUFBZTtBQUN0RztBQUFBLFlBQ0Y7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLGtCQUFJLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUM1Qix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFFBQVEsUUFBUSxLQUFLO0FBQ2xELHNCQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxRQUFRLENBQUMsRUFBRSxTQUFTO0FBQ3RDLDJCQUFPO0FBQUEsa0JBQ1Q7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksS0FBSyxlQUFlO0FBQ3RCLDJCQUFhLEtBQUssYUFBYTtBQUFBLFlBQ2pDO0FBR0EsaUJBQUssZ0JBQWdCLFdBQVcsV0FBVztBQUN6QyxrQkFBSSxDQUFDLEtBQUssYUFBYTtBQUNyQjtBQUFBLGNBQ0Y7QUFFQSxtQkFBSyxnQkFBZ0I7QUFDckIsbUJBQUssUUFBUTtBQUdiLGtCQUFJLG1CQUFtQixXQUFXO0FBQ2hDLHFCQUFLLFFBQVE7QUFFYixvQkFBSSxLQUFLLHFCQUFxQjtBQUM1Qix5QkFBTyxLQUFLO0FBQ1osdUJBQUssWUFBWTtBQUFBLGdCQUNuQjtBQUFBLGNBQ0Y7QUFJQSxtQkFBSyxJQUFJLFFBQVEsRUFBRSxLQUFLLGtCQUFrQixnQkFBZ0I7QUFBQSxZQUM1RCxHQUFHLEdBQUs7QUFFUixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsYUFBYSxXQUFXO0FBQ3RCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxDQUFDLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxXQUFXLGVBQWUsQ0FBQ0EsUUFBTyxlQUFlO0FBQ2hGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLEtBQUssVUFBVSxhQUFhLEtBQUssSUFBSSxVQUFVLGlCQUFpQixLQUFLLGVBQWU7QUFDdEYsMkJBQWEsS0FBSyxhQUFhO0FBQy9CLG1CQUFLLGdCQUFnQjtBQUFBLFlBQ3ZCLFdBQVcsS0FBSyxVQUFVLGVBQWUsS0FBSyxVQUFVLGFBQWEsS0FBSyxJQUFJLFVBQVUsZUFBZTtBQUNyRyxtQkFBSyxJQUFJLE9BQU8sRUFBRSxLQUFLLFdBQVc7QUFDaEMscUJBQUssUUFBUTtBQUdiLHlCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsdUJBQUssT0FBTyxDQUFDLEVBQUUsTUFBTSxRQUFRO0FBQUEsZ0JBQy9CO0FBQUEsY0FDRixDQUFDO0FBRUQsa0JBQUksS0FBSyxlQUFlO0FBQ3RCLDZCQUFhLEtBQUssYUFBYTtBQUMvQixxQkFBSyxnQkFBZ0I7QUFBQSxjQUN2QjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFVBQVUsY0FBYztBQUN0QyxtQkFBSyxzQkFBc0I7QUFBQSxZQUM3QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFHQSxZQUFJQSxVQUFTLElBQUlELGNBQWE7QUFTOUIsWUFBSUksUUFBTyxTQUFTLEdBQUc7QUFDckIsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEVBQUUsT0FBTyxFQUFFLElBQUksV0FBVyxHQUFHO0FBQ2hDLG9CQUFRLE1BQU0sNERBQTREO0FBQzFFO0FBQUEsVUFDRjtBQUVBLGVBQUssS0FBSyxDQUFDO0FBQUEsUUFDYjtBQUNBLFFBQUFBLE1BQUssWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1mLE1BQU0sU0FBUyxHQUFHO0FBQ2hCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxDQUFDSCxRQUFPLEtBQUs7QUFDZixnQ0FBa0I7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLFlBQVksRUFBRSxZQUFZO0FBQy9CLGlCQUFLLFVBQVcsT0FBTyxFQUFFLFdBQVcsV0FBWSxFQUFFLFNBQVMsQ0FBQyxFQUFFLE1BQU07QUFDcEUsaUJBQUssU0FBUyxFQUFFLFNBQVM7QUFDekIsaUJBQUssU0FBUyxFQUFFLFFBQVE7QUFDeEIsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssV0FBWSxPQUFPLEVBQUUsWUFBWSxhQUFhLEVBQUUsWUFBWSxhQUFjLEVBQUUsVUFBVTtBQUMzRixpQkFBSyxRQUFRLEVBQUUsUUFBUTtBQUN2QixpQkFBSyxVQUFVLEVBQUUsVUFBVSxDQUFDO0FBQzVCLGlCQUFLLE9BQVEsT0FBTyxFQUFFLFFBQVEsV0FBWSxFQUFFLE1BQU0sQ0FBQyxFQUFFLEdBQUc7QUFDeEQsaUJBQUssVUFBVSxFQUFFLFdBQVcsU0FBWSxFQUFFLFNBQVM7QUFDbkQsaUJBQUssT0FBTztBQUFBLGNBQ1YsUUFBUSxFQUFFLE9BQU8sRUFBRSxJQUFJLFNBQVMsRUFBRSxJQUFJLFNBQVM7QUFBQSxjQUMvQyxTQUFTLEVBQUUsT0FBTyxFQUFFLElBQUksVUFBVSxFQUFFLElBQUksVUFBVTtBQUFBLGNBQ2xELGlCQUFpQixFQUFFLE9BQU8sRUFBRSxJQUFJLGtCQUFrQixFQUFFLElBQUksa0JBQWtCO0FBQUEsWUFDNUU7QUFHQSxpQkFBSyxZQUFZO0FBQ2pCLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssYUFBYSxDQUFDO0FBQ25CLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFlBQVk7QUFHakIsaUJBQUssU0FBUyxFQUFFLFFBQVEsQ0FBQyxFQUFDLElBQUksRUFBRSxNQUFLLENBQUMsSUFBSSxDQUFDO0FBQzNDLGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssZUFBZSxFQUFFLGNBQWMsQ0FBQyxFQUFDLElBQUksRUFBRSxZQUFXLENBQUMsSUFBSSxDQUFDO0FBQzdELGlCQUFLLGVBQWUsRUFBRSxjQUFjLENBQUMsRUFBQyxJQUFJLEVBQUUsWUFBVyxDQUFDLElBQUksQ0FBQztBQUM3RCxpQkFBSyxXQUFXLEVBQUUsVUFBVSxDQUFDLEVBQUMsSUFBSSxFQUFFLFFBQU8sQ0FBQyxJQUFJLENBQUM7QUFDakQsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFlBQVksQ0FBQztBQUdsQixpQkFBSyxZQUFZQSxRQUFPLGlCQUFpQixDQUFDLEtBQUs7QUFHL0MsZ0JBQUksT0FBT0EsUUFBTyxRQUFRLGVBQWVBLFFBQU8sT0FBT0EsUUFBTyxZQUFZO0FBQ3hFLGNBQUFBLFFBQU8sYUFBYTtBQUFBLFlBQ3RCO0FBR0EsWUFBQUEsUUFBTyxPQUFPLEtBQUssSUFBSTtBQUd2QixnQkFBSSxLQUFLLFdBQVc7QUFDbEIsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLO0FBQUEsZ0JBQ1o7QUFBQSxjQUNGLENBQUM7QUFBQSxZQUNIO0FBR0EsZ0JBQUksS0FBSyxZQUFZLEtBQUssYUFBYSxRQUFRO0FBQzdDLG1CQUFLLEtBQUs7QUFBQSxZQUNaO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBR1YsZ0JBQUlBLFFBQU8sU0FBUztBQUNsQixtQkFBSyxNQUFNLGFBQWEsTUFBTSxtQkFBbUI7QUFDakQ7QUFBQSxZQUNGO0FBR0EsZ0JBQUksT0FBTyxLQUFLLFNBQVMsVUFBVTtBQUNqQyxtQkFBSyxPQUFPLENBQUMsS0FBSyxJQUFJO0FBQUEsWUFDeEI7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLEtBQUssUUFBUSxLQUFLO0FBQ3JDLGtCQUFJLEtBQUs7QUFFVCxrQkFBSSxLQUFLLFdBQVcsS0FBSyxRQUFRLENBQUMsR0FBRztBQUVuQyxzQkFBTSxLQUFLLFFBQVEsQ0FBQztBQUFBLGNBQ3RCLE9BQU87QUFFTCxzQkFBTSxLQUFLLEtBQUssQ0FBQztBQUNqQixvQkFBSSxPQUFPLFFBQVEsVUFBVTtBQUMzQix1QkFBSyxNQUFNLGFBQWEsTUFBTSx3REFBd0Q7QUFDdEY7QUFBQSxnQkFDRjtBQUdBLHNCQUFNLDBCQUEwQixLQUFLLEdBQUc7QUFDeEMsb0JBQUksQ0FBQyxLQUFLO0FBQ1Isd0JBQU0sYUFBYSxLQUFLLElBQUksTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUM7QUFBQSxnQkFDOUM7QUFFQSxvQkFBSSxLQUFLO0FBQ1Asd0JBQU0sSUFBSSxDQUFDLEVBQUUsWUFBWTtBQUFBLGdCQUMzQjtBQUFBLGNBQ0Y7QUFHQSxrQkFBSSxDQUFDLEtBQUs7QUFDUix3QkFBUSxLQUFLLDRGQUE0RjtBQUFBLGNBQzNHO0FBR0Esa0JBQUksT0FBT0EsUUFBTyxPQUFPLEdBQUcsR0FBRztBQUM3QixzQkFBTSxLQUFLLEtBQUssQ0FBQztBQUNqQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksQ0FBQyxLQUFLO0FBQ1IsbUJBQUssTUFBTSxhQUFhLE1BQU0sOENBQThDO0FBQzVFO0FBQUEsWUFDRjtBQUVBLGlCQUFLLE9BQU87QUFDWixpQkFBSyxTQUFTO0FBSWQsZ0JBQUksT0FBTyxTQUFTLGFBQWEsWUFBWSxJQUFJLE1BQU0sR0FBRyxDQUFDLE1BQU0sU0FBUztBQUN4RSxtQkFBSyxTQUFTO0FBQ2QsbUJBQUssWUFBWTtBQUFBLFlBQ25CO0FBR0EsZ0JBQUlJLE9BQU0sSUFBSTtBQUdkLGdCQUFJLEtBQUssV0FBVztBQUNsQix5QkFBVyxJQUFJO0FBQUEsWUFDakI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVFBLE1BQU0sU0FBUyxRQUFRLFVBQVU7QUFDL0IsZ0JBQUksT0FBTztBQUNYLGdCQUFJLEtBQUs7QUFHVCxnQkFBSSxPQUFPLFdBQVcsVUFBVTtBQUM5QixtQkFBSztBQUNMLHVCQUFTO0FBQUEsWUFDWCxXQUFXLE9BQU8sV0FBVyxZQUFZLEtBQUssV0FBVyxZQUFZLENBQUMsS0FBSyxRQUFRLE1BQU0sR0FBRztBQUUxRixxQkFBTztBQUFBLFlBQ1QsV0FBVyxPQUFPLFdBQVcsYUFBYTtBQUV4Qyx1QkFBUztBQUlULGtCQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG9CQUFJLE1BQU07QUFDVix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLHNCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsV0FBVyxDQUFDLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUN0RDtBQUNBLHlCQUFLLEtBQUssUUFBUSxDQUFDLEVBQUU7QUFBQSxrQkFDdkI7QUFBQSxnQkFDRjtBQUVBLG9CQUFJLFFBQVEsR0FBRztBQUNiLDJCQUFTO0FBQUEsZ0JBQ1gsT0FBTztBQUNMLHVCQUFLO0FBQUEsZ0JBQ1A7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLGdCQUFJLFFBQVEsS0FBSyxLQUFLLFdBQVcsRUFBRSxJQUFJLEtBQUssZUFBZTtBQUczRCxnQkFBSSxDQUFDLE9BQU87QUFDVixxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLENBQUMsUUFBUTtBQUNqQix1QkFBUyxNQUFNLFdBQVc7QUFBQSxZQUM1QjtBQUtBLGdCQUFJLEtBQUssV0FBVyxVQUFVO0FBRTVCLG9CQUFNLFVBQVU7QUFHaEIsb0JBQU0sU0FBUztBQUdmLGtCQUFJLFVBQVUsTUFBTTtBQUNwQixtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLEtBQUssT0FBTztBQUFBLGdCQUNuQjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE1BQU0sQ0FBQyxNQUFNLFNBQVM7QUFFeEIsa0JBQUksQ0FBQyxVQUFVO0FBQ2IscUJBQUssV0FBVyxNQUFNO0FBQUEsY0FDeEI7QUFFQSxxQkFBTyxNQUFNO0FBQUEsWUFDZjtBQUdBLGdCQUFJLEtBQUssV0FBVztBQUNsQixjQUFBSixRQUFPLFlBQVk7QUFBQSxZQUNyQjtBQUdBLGdCQUFJLE9BQU8sS0FBSyxJQUFJLEdBQUcsTUFBTSxRQUFRLElBQUksTUFBTSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJLEdBQUk7QUFDckYsZ0JBQUksV0FBVyxLQUFLLElBQUksSUFBSyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsS0FBSyxNQUFRLElBQUk7QUFDOUYsZ0JBQUksVUFBVyxXQUFXLE1BQVEsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUN0RCxnQkFBSSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJO0FBQ3RDLGdCQUFJLFFBQVEsS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLEtBQUs7QUFDakUsa0JBQU0sVUFBVTtBQUloQixrQkFBTSxTQUFTO0FBR2YsZ0JBQUksWUFBWSxXQUFXO0FBQ3pCLG9CQUFNLFVBQVU7QUFDaEIsb0JBQU0sUUFBUTtBQUNkLG9CQUFNLFNBQVM7QUFDZixvQkFBTSxRQUFRO0FBQ2Qsb0JBQU0sUUFBUSxDQUFDLEVBQUUsTUFBTSxTQUFTLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQztBQUFBLFlBQ3hEO0FBR0EsZ0JBQUksUUFBUSxNQUFNO0FBQ2hCLG1CQUFLLE9BQU8sS0FBSztBQUNqQjtBQUFBLFlBQ0Y7QUFHQSxnQkFBSSxPQUFPLE1BQU07QUFDakIsZ0JBQUksS0FBSyxXQUFXO0FBRWxCLGtCQUFJLGVBQWUsV0FBVztBQUM1QixxQkFBSyxZQUFZO0FBQ2pCLDBCQUFVO0FBQ1YscUJBQUssZUFBZSxLQUFLO0FBR3pCLG9CQUFJLE1BQU8sTUFBTSxVQUFVLEtBQUssU0FBVSxJQUFJLE1BQU07QUFDcEQscUJBQUssS0FBSyxlQUFlLEtBQUtBLFFBQU8sSUFBSSxXQUFXO0FBQ3BELHNCQUFNLGFBQWFBLFFBQU8sSUFBSTtBQUc5QixvQkFBSSxPQUFPLEtBQUssYUFBYSxVQUFVLGFBQWE7QUFDbEQsd0JBQU0sUUFBUSxLQUFLLGFBQWEsWUFBWSxHQUFHLE1BQU0sS0FBSyxJQUFJLEtBQUssYUFBYSxZQUFZLEdBQUcsTUFBTSxRQUFRO0FBQUEsZ0JBQy9HLE9BQU87QUFDTCx3QkFBTSxRQUFRLEtBQUssYUFBYSxNQUFNLEdBQUcsTUFBTSxLQUFLLElBQUksS0FBSyxhQUFhLE1BQU0sR0FBRyxNQUFNLFFBQVE7QUFBQSxnQkFDbkc7QUFHQSxvQkFBSSxZQUFZLFVBQVU7QUFDeEIsdUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxnQkFDaEY7QUFFQSxvQkFBSSxDQUFDLFVBQVU7QUFDYiw2QkFBVyxXQUFXO0FBQ3BCLHlCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFDNUIseUJBQUssV0FBVztBQUFBLGtCQUNsQixHQUFHLENBQUM7QUFBQSxnQkFDTjtBQUFBLGNBQ0Y7QUFFQSxrQkFBSUEsUUFBTyxVQUFVLGFBQWFBLFFBQU8sSUFBSSxVQUFVLGVBQWU7QUFDcEUsNkJBQWE7QUFBQSxjQUNmLE9BQU87QUFDTCxxQkFBSyxZQUFZO0FBR2pCLHFCQUFLLEtBQUssVUFBVSxZQUFZO0FBR2hDLHFCQUFLLFlBQVksTUFBTSxHQUFHO0FBQUEsY0FDNUI7QUFBQSxZQUNGLE9BQU87QUFFTCxrQkFBSSxZQUFZLFdBQVc7QUFDekIscUJBQUssY0FBYztBQUNuQixxQkFBSyxRQUFRLE1BQU0sVUFBVSxLQUFLLFVBQVVBLFFBQU8sVUFBVSxLQUFLO0FBQ2xFLHFCQUFLLFNBQVMsTUFBTSxVQUFVQSxRQUFPLE9BQU87QUFDNUMscUJBQUssZUFBZSxNQUFNO0FBRzFCLG9CQUFJO0FBQ0Ysc0JBQUksT0FBTyxLQUFLLEtBQUs7QUFHckIsc0JBQUksUUFBUSxPQUFPLFlBQVksZ0JBQWdCLGdCQUFnQixXQUFXLE9BQU8sS0FBSyxTQUFTLGFBQWE7QUFFMUcseUJBQUssWUFBWTtBQUdqQiw4QkFBVTtBQUdWLHlCQUNHLEtBQUssV0FBVztBQUNmLDJCQUFLLFlBQVk7QUFDakIsMkJBQUssWUFBWTtBQUNqQiwwQkFBSSxDQUFDLFVBQVU7QUFDYiw2QkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQUEsc0JBQzlCLE9BQU87QUFDTCw2QkFBSyxXQUFXO0FBQUEsc0JBQ2xCO0FBQUEsb0JBQ0YsQ0FBQyxFQUNBLE1BQU0sV0FBVztBQUNoQiwyQkFBSyxZQUFZO0FBQ2pCLDJCQUFLLE1BQU0sYUFBYSxNQUFNLEtBQUssNklBQytDO0FBR2xGLDRCQUFNLFNBQVM7QUFDZiw0QkFBTSxVQUFVO0FBQUEsb0JBQ2xCLENBQUM7QUFBQSxrQkFDTCxXQUFXLENBQUMsVUFBVTtBQUNwQix5QkFBSyxZQUFZO0FBQ2pCLDhCQUFVO0FBQ1YseUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGtCQUM5QjtBQUdBLHVCQUFLLGVBQWUsTUFBTTtBQUcxQixzQkFBSSxLQUFLLFFBQVE7QUFDZix5QkFBSyxNQUFNLGFBQWEsTUFBTSxLQUFLLDZJQUMrQztBQUNsRjtBQUFBLGtCQUNGO0FBR0Esc0JBQUksV0FBVyxlQUFlLE1BQU0sT0FBTztBQUN6Qyx5QkFBSyxXQUFXLE1BQU0sR0FBRyxJQUFJLFdBQVcsS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLEdBQUcsT0FBTztBQUFBLGtCQUNoRixPQUFPO0FBQ0wseUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXO0FBRXRDLDJCQUFLLE9BQU8sS0FBSztBQUdqQiwyQkFBSyxvQkFBb0IsU0FBUyxLQUFLLFdBQVcsTUFBTSxHQUFHLEdBQUcsS0FBSztBQUFBLG9CQUNyRTtBQUNBLHlCQUFLLGlCQUFpQixTQUFTLEtBQUssV0FBVyxNQUFNLEdBQUcsR0FBRyxLQUFLO0FBQUEsa0JBQ2xFO0FBQUEsZ0JBQ0YsU0FBUyxLQUFLO0FBQ1osdUJBQUssTUFBTSxhQUFhLE1BQU0sS0FBSyxHQUFHO0FBQUEsZ0JBQ3hDO0FBQUEsY0FDRjtBQUdBLGtCQUFJLEtBQUssUUFBUSwwRkFBMEY7QUFDekcscUJBQUssTUFBTSxLQUFLO0FBQ2hCLHFCQUFLLEtBQUs7QUFBQSxjQUNaO0FBR0Esa0JBQUkscUJBQXNCLFVBQVUsT0FBTyxVQUFZLENBQUMsS0FBSyxjQUFjQSxRQUFPLFdBQVc7QUFDN0Ysa0JBQUksS0FBSyxjQUFjLEtBQUssb0JBQW9CO0FBQzlDLDBCQUFVO0FBQUEsY0FDWixPQUFPO0FBQ0wscUJBQUssWUFBWTtBQUNqQixxQkFBSyxTQUFTO0FBRWQsb0JBQUksV0FBVyxXQUFXO0FBQ3hCLHVCQUFLLFNBQVM7QUFHZCw0QkFBVTtBQUdWLHVCQUFLLG9CQUFvQkEsUUFBTyxlQUFlLFVBQVUsS0FBSztBQUFBLGdCQUNoRTtBQUNBLHFCQUFLLGlCQUFpQkEsUUFBTyxlQUFlLFVBQVUsS0FBSztBQUczRCxxQkFBSyxZQUFZLE1BQU0sR0FBRztBQUFBLGNBQzVCO0FBQUEsWUFDRjtBQUVBLG1CQUFPLE1BQU07QUFBQSxVQUNmO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsT0FBTyxTQUFTLElBQUk7QUFDbEIsZ0JBQUksT0FBTztBQUdYLGdCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLE1BQU0sRUFBRTtBQUFBLGdCQUNmO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixtQkFBSyxZQUFZLElBQUksQ0FBQyxDQUFDO0FBR3ZCLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGtCQUFJLFNBQVMsQ0FBQyxNQUFNLFNBQVM7QUFFM0Isc0JBQU0sUUFBUSxLQUFLLEtBQUssSUFBSSxDQUFDLENBQUM7QUFDOUIsc0JBQU0sWUFBWTtBQUNsQixzQkFBTSxVQUFVO0FBR2hCLHFCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFFckIsb0JBQUksTUFBTSxPQUFPO0FBQ2Ysc0JBQUksS0FBSyxXQUFXO0FBRWxCLHdCQUFJLENBQUMsTUFBTSxNQUFNLGNBQWM7QUFDN0I7QUFBQSxvQkFDRjtBQUVBLHdCQUFJLE9BQU8sTUFBTSxNQUFNLGFBQWEsU0FBUyxhQUFhO0FBQ3hELDRCQUFNLE1BQU0sYUFBYSxRQUFRLENBQUM7QUFBQSxvQkFDcEMsT0FBTztBQUNMLDRCQUFNLE1BQU0sYUFBYSxLQUFLLENBQUM7QUFBQSxvQkFDakM7QUFHQSx5QkFBSyxhQUFhLE1BQU0sS0FBSztBQUFBLGtCQUMvQixXQUFXLENBQUMsTUFBTSxNQUFNLE1BQU0sUUFBUSxLQUFLLE1BQU0sTUFBTSxhQUFhLFVBQVU7QUFDNUUsMEJBQU0sTUFBTSxNQUFNO0FBQUEsa0JBQ3BCO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBR0Esa0JBQUksQ0FBQyxVQUFVLENBQUMsR0FBRztBQUNqQixxQkFBSyxNQUFNLFNBQVMsUUFBUSxNQUFNLE1BQU0sSUFBSTtBQUFBLGNBQzlDO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsTUFBTSxTQUFTLElBQUksVUFBVTtBQUMzQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVksS0FBSyxXQUFXO0FBQzlDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxFQUFFO0FBQUEsZ0JBQ2Q7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBRTlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLG1CQUFLLFlBQVksSUFBSSxDQUFDLENBQUM7QUFHdkIsa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsa0JBQUksT0FBTztBQUVULHNCQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUNoQixzQkFBTSxTQUFTO0FBR2YscUJBQUssVUFBVSxJQUFJLENBQUMsQ0FBQztBQUVyQixvQkFBSSxNQUFNLE9BQU87QUFDZixzQkFBSSxLQUFLLFdBQVc7QUFFbEIsd0JBQUksTUFBTSxNQUFNLGNBQWM7QUFDNUIsMEJBQUksT0FBTyxNQUFNLE1BQU0sYUFBYSxTQUFTLGFBQWE7QUFDeEQsOEJBQU0sTUFBTSxhQUFhLFFBQVEsQ0FBQztBQUFBLHNCQUNwQyxPQUFPO0FBQ0wsOEJBQU0sTUFBTSxhQUFhLEtBQUssQ0FBQztBQUFBLHNCQUNqQztBQUdBLDJCQUFLLGFBQWEsTUFBTSxLQUFLO0FBQUEsb0JBQy9CO0FBQUEsa0JBQ0YsV0FBVyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQzVFLDBCQUFNLE1BQU0sY0FBYyxNQUFNLFVBQVU7QUFDMUMsMEJBQU0sTUFBTSxNQUFNO0FBR2xCLHdCQUFJLE1BQU0sTUFBTSxhQUFhLFVBQVU7QUFDckMsMkJBQUssWUFBWSxNQUFNLEtBQUs7QUFBQSxvQkFDOUI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBRUEsb0JBQUksQ0FBQyxVQUFVO0FBQ2IsdUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGdCQUM5QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxNQUFNLFNBQVMsT0FBTyxJQUFJO0FBQ3hCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBVyxLQUFLLFdBQVc7QUFDN0MsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE9BQU8sRUFBRTtBQUFBLGdCQUNyQjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLGtCQUFJLE9BQU8sVUFBVSxXQUFXO0FBQzlCLHFCQUFLLFNBQVM7QUFBQSxjQUNoQixPQUFPO0FBQ0wsdUJBQU8sS0FBSztBQUFBLGNBQ2Q7QUFBQSxZQUNGO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixrQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxrQkFBSSxPQUFPO0FBQ1Qsc0JBQU0sU0FBUztBQUdmLG9CQUFJLE1BQU0sV0FBVztBQUNuQix1QkFBSyxVQUFVLE1BQU0sR0FBRztBQUFBLGdCQUMxQjtBQUVBLG9CQUFJLEtBQUssYUFBYSxNQUFNLE9BQU87QUFDakMsd0JBQU0sTUFBTSxLQUFLLGVBQWUsUUFBUSxJQUFJLE1BQU0sU0FBU0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxnQkFDbkYsV0FBVyxNQUFNLE9BQU87QUFDdEIsd0JBQU0sTUFBTSxRQUFRQSxRQUFPLFNBQVMsT0FBTztBQUFBLGdCQUM3QztBQUVBLHFCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxjQUM5QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxLQUFLO0FBR1QsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIscUJBQU8sS0FBSztBQUFBLFlBQ2QsV0FBVyxLQUFLLFdBQVcsS0FBSyxLQUFLLFdBQVcsS0FBSyxPQUFPLEtBQUssQ0FBQyxNQUFNLGFBQWE7QUFFbkYsa0JBQUksTUFBTSxLQUFLLGFBQWE7QUFDNUIsa0JBQUksUUFBUSxJQUFJLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDL0Isa0JBQUksU0FBUyxHQUFHO0FBQ2QscUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsY0FDM0IsT0FBTztBQUNMLHNCQUFNLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFBQSxjQUMxQjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFVBQVUsR0FBRztBQUMzQixvQkFBTSxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQ3hCLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUk7QUFDSixnQkFBSSxPQUFPLFFBQVEsZUFBZSxPQUFPLEtBQUssT0FBTyxHQUFHO0FBRXRELGtCQUFJLEtBQUssV0FBVyxZQUFXLEtBQUssV0FBVztBQUM3QyxxQkFBSyxPQUFPLEtBQUs7QUFBQSxrQkFDZixPQUFPO0FBQUEsa0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHlCQUFLLE9BQU8sTUFBTSxNQUFNLElBQUk7QUFBQSxrQkFDOUI7QUFBQSxnQkFDRixDQUFDO0FBRUQsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBR0EsbUJBQUssS0FBSyxhQUFhLEVBQUU7QUFDekIsdUJBQVMsSUFBRSxHQUFHLElBQUUsR0FBRyxRQUFRLEtBQUs7QUFFOUIsd0JBQVEsS0FBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDO0FBRTdCLG9CQUFJLE9BQU87QUFDVCx3QkFBTSxVQUFVO0FBR2hCLHNCQUFJLENBQUMsS0FBSyxDQUFDLEdBQUc7QUFDWix5QkFBSyxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsa0JBQ3RCO0FBRUEsc0JBQUksS0FBSyxhQUFhLE1BQU0sU0FBUyxDQUFDLE1BQU0sUUFBUTtBQUNsRCwwQkFBTSxNQUFNLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUFBLGtCQUM3RCxXQUFXLE1BQU0sU0FBUyxDQUFDLE1BQU0sUUFBUTtBQUN2QywwQkFBTSxNQUFNLFNBQVMsTUFBTUEsUUFBTyxPQUFPO0FBQUEsa0JBQzNDO0FBRUEsdUJBQUssTUFBTSxVQUFVLE1BQU0sR0FBRztBQUFBLGdCQUNoQztBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFDTCxzQkFBUSxLQUFLLEtBQUssV0FBVyxFQUFFLElBQUksS0FBSyxRQUFRLENBQUM7QUFDakQscUJBQU8sUUFBUSxNQUFNLFVBQVU7QUFBQSxZQUNqQztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sU0FBUyxNQUFNLElBQUksS0FBSyxJQUFJO0FBQ2hDLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBWSxLQUFLLFdBQVc7QUFDOUMsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE1BQU0sSUFBSSxLQUFLLEVBQUU7QUFBQSxnQkFDN0I7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxtQkFBTyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsV0FBVyxJQUFJLENBQUMsR0FBRyxDQUFDO0FBQ2hELGlCQUFLLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxXQUFXLEVBQUUsQ0FBQyxHQUFHLENBQUM7QUFDNUMsa0JBQU0sV0FBVyxHQUFHO0FBR3BCLGlCQUFLLE9BQU8sTUFBTSxFQUFFO0FBR3BCLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0Isa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFHbEMsa0JBQUksT0FBTztBQUVULG9CQUFJLENBQUMsSUFBSTtBQUNQLHVCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFBQSxnQkFDdkI7QUFHQSxvQkFBSSxLQUFLLGFBQWEsQ0FBQyxNQUFNLFFBQVE7QUFDbkMsc0JBQUksY0FBY0EsUUFBTyxJQUFJO0FBQzdCLHNCQUFJLE1BQU0sY0FBZSxNQUFNO0FBQy9CLHdCQUFNLFVBQVU7QUFDaEIsd0JBQU0sTUFBTSxLQUFLLGVBQWUsTUFBTSxXQUFXO0FBQ2pELHdCQUFNLE1BQU0sS0FBSyx3QkFBd0IsSUFBSSxHQUFHO0FBQUEsZ0JBQ2xEO0FBRUEscUJBQUssbUJBQW1CLE9BQU8sTUFBTSxJQUFJLEtBQUssSUFBSSxDQUFDLEdBQUcsT0FBTyxPQUFPLFdBQVc7QUFBQSxjQUNqRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVdBLG9CQUFvQixTQUFTLE9BQU8sTUFBTSxJQUFJLEtBQUssSUFBSSxTQUFTO0FBQzlELGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBQ1YsZ0JBQUksT0FBTyxLQUFLO0FBQ2hCLGdCQUFJLFFBQVEsS0FBSyxJQUFJLE9BQU8sSUFBSTtBQUNoQyxnQkFBSSxVQUFVLEtBQUssSUFBSSxHQUFJLFFBQVEsSUFBSyxNQUFNLFFBQVEsR0FBRztBQUN6RCxnQkFBSSxXQUFXLEtBQUssSUFBSTtBQUd4QixrQkFBTSxVQUFVO0FBR2hCLGtCQUFNLFlBQVksWUFBWSxXQUFXO0FBRXZDLGtCQUFJLFFBQVEsS0FBSyxJQUFJLElBQUksWUFBWTtBQUNyQyx5QkFBVyxLQUFLLElBQUk7QUFDcEIscUJBQU8sT0FBTztBQUdkLG9CQUFNLEtBQUssTUFBTSxNQUFNLEdBQUcsSUFBSTtBQUc5QixrQkFBSSxPQUFPLEdBQUc7QUFDWixzQkFBTSxLQUFLLElBQUksSUFBSSxHQUFHO0FBQUEsY0FDeEIsT0FBTztBQUNMLHNCQUFNLEtBQUssSUFBSSxJQUFJLEdBQUc7QUFBQSxjQUN4QjtBQUdBLGtCQUFJLEtBQUssV0FBVztBQUNsQixzQkFBTSxVQUFVO0FBQUEsY0FDbEIsT0FBTztBQUNMLHFCQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLGNBQ2xDO0FBR0Esa0JBQUksU0FBUztBQUNYLHFCQUFLLFVBQVU7QUFBQSxjQUNqQjtBQUdBLGtCQUFLLEtBQUssUUFBUSxPQUFPLE1BQVEsS0FBSyxRQUFRLE9BQU8sSUFBSztBQUN4RCw4QkFBYyxNQUFNLFNBQVM7QUFDN0Isc0JBQU0sWUFBWTtBQUNsQixzQkFBTSxVQUFVO0FBQ2hCLHFCQUFLLE9BQU8sSUFBSSxNQUFNLEdBQUc7QUFDekIscUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGNBQzlCO0FBQUEsWUFDRixHQUFHLE9BQU87QUFBQSxVQUNaO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxXQUFXLFNBQVMsSUFBSTtBQUN0QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUU5QixnQkFBSSxTQUFTLE1BQU0sV0FBVztBQUM1QixrQkFBSSxLQUFLLFdBQVc7QUFDbEIsc0JBQU0sTUFBTSxLQUFLLHNCQUFzQkEsUUFBTyxJQUFJLFdBQVc7QUFBQSxjQUMvRDtBQUVBLDRCQUFjLE1BQU0sU0FBUztBQUM3QixvQkFBTSxZQUFZO0FBQ2xCLG1CQUFLLE9BQU8sTUFBTSxTQUFTLEVBQUU7QUFDN0Isb0JBQU0sVUFBVTtBQUNoQixtQkFBSyxNQUFNLFFBQVEsRUFBRTtBQUFBLFlBQ3ZCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNLElBQUk7QUFHZCxnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixxQkFBTyxLQUFLO0FBQUEsWUFDZCxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGtCQUFJLE9BQU8sS0FBSyxDQUFDLE1BQU0sV0FBVztBQUNoQyx1QkFBTyxLQUFLLENBQUM7QUFDYixxQkFBSyxRQUFRO0FBQUEsY0FDZixPQUFPO0FBRUwsd0JBQVEsS0FBSyxXQUFXLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO0FBQzdDLHVCQUFPLFFBQVEsTUFBTSxRQUFRO0FBQUEsY0FDL0I7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIscUJBQU8sS0FBSyxDQUFDO0FBQ2IsbUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHNCQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU5QixrQkFBSSxPQUFPO0FBQ1Qsc0JBQU0sUUFBUTtBQUNkLG9CQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWM7QUFDN0Qsd0JBQU0sTUFBTSxhQUFhLE9BQU87QUFDaEMsc0JBQUksTUFBTTtBQUNSLDBCQUFNLE1BQU0sYUFBYSxZQUFZLE1BQU0sVUFBVTtBQUNyRCwwQkFBTSxNQUFNLGFBQWEsVUFBVSxNQUFNO0FBR3pDLHdCQUFJLEtBQUssUUFBUSxJQUFJLENBQUMsQ0FBQyxHQUFHO0FBQ3hCLDJCQUFLLE1BQU0sSUFBSSxDQUFDLEdBQUcsSUFBSTtBQUN2QiwyQkFBSyxLQUFLLElBQUksQ0FBQyxHQUFHLElBQUk7QUFBQSxvQkFDeEI7QUFBQSxrQkFDRjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE1BQU07QUFHVixnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixtQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsWUFDdkIsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUU1QixrQkFBSSxNQUFNLEtBQUssYUFBYTtBQUM1QixrQkFBSSxRQUFRLElBQUksUUFBUSxLQUFLLENBQUMsQ0FBQztBQUMvQixrQkFBSSxTQUFTLEdBQUc7QUFDZCxxQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxjQUMzQixPQUFPO0FBQ0wsdUJBQU8sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUFBLGNBQzNCO0FBQUEsWUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLHFCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFDekIsbUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDM0I7QUFHQSxnQkFBSTtBQUNKLGdCQUFJLE9BQU8sU0FBUyxVQUFVO0FBRTVCLGtCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxxQkFBSyxPQUFPLEtBQUs7QUFBQSxrQkFDZixPQUFPO0FBQUEsa0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHlCQUFLLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxrQkFDNUI7QUFBQSxnQkFDRixDQUFDO0FBRUQsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQUssUUFBUTtBQUFBLGNBQ2Y7QUFHQSxtQkFBSyxLQUFLLGFBQWEsRUFBRTtBQUN6Qix1QkFBUyxJQUFFLEdBQUcsSUFBRSxHQUFHLFFBQVEsS0FBSztBQUU5Qix3QkFBUSxLQUFLLFdBQVcsR0FBRyxDQUFDLENBQUM7QUFFN0Isb0JBQUksT0FBTztBQUdULHNCQUFJLEtBQUssUUFBUSxHQUFHLENBQUMsQ0FBQyxHQUFHO0FBQ3ZCLDBCQUFNLFlBQVksS0FBSyxLQUFLLEdBQUcsQ0FBQyxDQUFDO0FBQ2pDLDBCQUFNLGFBQWEsS0FBSyxZQUFZQSxRQUFPLElBQUksY0FBYyxNQUFNO0FBQUEsa0JBQ3JFO0FBQ0Esd0JBQU0sUUFBUTtBQUdkLHNCQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsTUFBTSxNQUFNLGNBQWM7QUFDN0QsMEJBQU0sTUFBTSxhQUFhLGFBQWEsZUFBZSxNQUFNQSxRQUFPLElBQUksV0FBVztBQUFBLGtCQUNuRixXQUFXLE1BQU0sT0FBTztBQUN0QiwwQkFBTSxNQUFNLGVBQWU7QUFBQSxrQkFDN0I7QUFHQSxzQkFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLENBQUMsQ0FBQztBQUMxQixzQkFBSSxZQUFhLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sT0FBTyxFQUFFLENBQUMsS0FBSyxNQUFRO0FBQzVGLHNCQUFJLFVBQVcsV0FBVyxNQUFRLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFHdEQsc0JBQUksS0FBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDLEtBQUssQ0FBQyxNQUFNLFNBQVM7QUFDNUMseUJBQUssWUFBWSxHQUFHLENBQUMsQ0FBQztBQUN0Qix5QkFBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsa0JBQzVFO0FBRUEsdUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLGdCQUM5QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFDTCxzQkFBUSxLQUFLLFdBQVcsRUFBRTtBQUMxQixxQkFBTyxRQUFRLE1BQU0sUUFBUSxLQUFLO0FBQUEsWUFDcEM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE1BQU07QUFHVixnQkFBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixrQkFBSSxLQUFLLFFBQVEsUUFBUTtBQUN2QixxQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsY0FDdkI7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFFNUIsa0JBQUksTUFBTSxLQUFLLGFBQWE7QUFDNUIsa0JBQUksUUFBUSxJQUFJLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDL0Isa0JBQUksU0FBUyxHQUFHO0FBQ2QscUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsY0FDM0IsV0FBVyxLQUFLLFFBQVEsUUFBUTtBQUM5QixxQkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQ3JCLHVCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFBQSxjQUMzQjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixxQkFBTyxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQ3pCLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0IscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksT0FBTyxTQUFTLGFBQWEsS0FBSyxXQUFXLFlBQVksS0FBSyxZQUFZO0FBQzVFLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxNQUFNLE1BQU0sSUFBSTtBQUFBLGdCQUM1QjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFFOUIsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sU0FBUyxZQUFZLFFBQVEsR0FBRztBQUV6QyxvQkFBSSxVQUFVLEtBQUssUUFBUSxFQUFFO0FBQzdCLG9CQUFJLFNBQVM7QUFDWCx1QkFBSyxNQUFNLElBQUksSUFBSTtBQUFBLGdCQUNyQjtBQUdBLHNCQUFNLFFBQVE7QUFDZCxzQkFBTSxTQUFTO0FBQ2YscUJBQUssWUFBWSxFQUFFO0FBR25CLG9CQUFJLENBQUMsS0FBSyxhQUFhLE1BQU0sU0FBUyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsR0FBRztBQUNsRSx3QkFBTSxNQUFNLGNBQWM7QUFBQSxnQkFDNUI7QUFHQSxvQkFBSSxjQUFjLFdBQVc7QUFFM0Isc0JBQUksU0FBUztBQUNYLHlCQUFLLEtBQUssSUFBSSxJQUFJO0FBQUEsa0JBQ3BCO0FBRUEsdUJBQUssTUFBTSxRQUFRLEVBQUU7QUFBQSxnQkFDdkI7QUFHQSxvQkFBSSxXQUFXLENBQUMsS0FBSyxXQUFXO0FBQzlCLHNCQUFJLFdBQVcsV0FBVztBQUN4Qix3QkFBSSxDQUFDLEtBQUssV0FBVztBQUNuQixrQ0FBWTtBQUFBLG9CQUNkLE9BQU87QUFDTCxpQ0FBVyxVQUFVLENBQUM7QUFBQSxvQkFDeEI7QUFBQSxrQkFDRjtBQUNBLDZCQUFXLFVBQVUsQ0FBQztBQUFBLGdCQUN4QixPQUFPO0FBQ0wsOEJBQVk7QUFBQSxnQkFDZDtBQUFBLGNBQ0YsT0FBTztBQUNMLG9CQUFJLEtBQUssV0FBVztBQUNsQixzQkFBSSxXQUFXLEtBQUssUUFBUSxFQUFFLElBQUlBLFFBQU8sSUFBSSxjQUFjLE1BQU0sYUFBYTtBQUM5RSxzQkFBSSxXQUFXLE1BQU0sWUFBWSxNQUFNLFlBQVksTUFBTSxRQUFRO0FBQ2pFLHlCQUFPLE1BQU0sU0FBUyxXQUFXLFdBQVcsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUFBLGdCQUNsRSxPQUFPO0FBQ0wseUJBQU8sTUFBTSxNQUFNO0FBQUEsZ0JBQ3JCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxTQUFTLFNBQVMsSUFBSTtBQUNwQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksT0FBTyxPQUFPLFVBQVU7QUFDMUIsa0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUM5QixxQkFBTyxRQUFRLENBQUMsTUFBTSxVQUFVO0FBQUEsWUFDbEM7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLGtCQUFJLENBQUMsS0FBSyxRQUFRLENBQUMsRUFBRSxTQUFTO0FBQzVCLHVCQUFPO0FBQUEsY0FDVDtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxVQUFVLFNBQVMsSUFBSTtBQUNyQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksV0FBVyxLQUFLO0FBR3BCLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFDOUIsZ0JBQUksT0FBTztBQUNULHlCQUFXLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxDQUFDLElBQUk7QUFBQSxZQUM5QztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxPQUFPLFdBQVc7QUFDaEIsbUJBQU8sS0FBSztBQUFBLFVBQ2Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxTQUFTLEtBQUs7QUFDbEIscUJBQVMsSUFBRSxHQUFHLElBQUUsT0FBTyxRQUFRLEtBQUs7QUFFbEMsa0JBQUksQ0FBQyxPQUFPLENBQUMsRUFBRSxTQUFTO0FBQ3RCLHFCQUFLLEtBQUssT0FBTyxDQUFDLEVBQUUsR0FBRztBQUFBLGNBQ3pCO0FBR0Esa0JBQUksQ0FBQyxLQUFLLFdBQVc7QUFFbkIscUJBQUssWUFBWSxPQUFPLENBQUMsRUFBRSxLQUFLO0FBR2hDLHVCQUFPLENBQUMsRUFBRSxNQUFNLG9CQUFvQixTQUFTLE9BQU8sQ0FBQyxFQUFFLFVBQVUsS0FBSztBQUN0RSx1QkFBTyxDQUFDLEVBQUUsTUFBTSxvQkFBb0JBLFFBQU8sZUFBZSxPQUFPLENBQUMsRUFBRSxTQUFTLEtBQUs7QUFDbEYsdUJBQU8sQ0FBQyxFQUFFLE1BQU0sb0JBQW9CLFNBQVMsT0FBTyxDQUFDLEVBQUUsUUFBUSxLQUFLO0FBR3BFLGdCQUFBQSxRQUFPLG1CQUFtQixPQUFPLENBQUMsRUFBRSxLQUFLO0FBQUEsY0FDM0M7QUFHQSxxQkFBTyxPQUFPLENBQUMsRUFBRTtBQUdqQixtQkFBSyxZQUFZLE9BQU8sQ0FBQyxFQUFFLEdBQUc7QUFBQSxZQUNoQztBQUdBLGdCQUFJLFFBQVFBLFFBQU8sT0FBTyxRQUFRLElBQUk7QUFDdEMsZ0JBQUksU0FBUyxHQUFHO0FBQ2QsY0FBQUEsUUFBTyxPQUFPLE9BQU8sT0FBTyxDQUFDO0FBQUEsWUFDL0I7QUFHQSxnQkFBSSxXQUFXO0FBQ2YsaUJBQUssSUFBRSxHQUFHLElBQUVBLFFBQU8sT0FBTyxRQUFRLEtBQUs7QUFDckMsa0JBQUlBLFFBQU8sT0FBTyxDQUFDLEVBQUUsU0FBUyxLQUFLLFFBQVEsS0FBSyxLQUFLLFFBQVFBLFFBQU8sT0FBTyxDQUFDLEVBQUUsSUFBSSxLQUFLLEdBQUc7QUFDeEYsMkJBQVc7QUFDWDtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsZ0JBQUksU0FBUyxVQUFVO0FBQ3JCLHFCQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsWUFDeEI7QUFHQSxZQUFBQSxRQUFPLFVBQVU7QUFHakIsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVUsQ0FBQztBQUNoQixtQkFBTztBQUVQLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLElBQUksU0FBUyxPQUFPLElBQUksSUFBSSxNQUFNO0FBQ2hDLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUssUUFBUSxLQUFLO0FBRS9CLGdCQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLHFCQUFPLEtBQUssT0FBTyxFQUFDLElBQVEsSUFBUSxLQUFVLElBQUksRUFBQyxJQUFRLEdBQU0sQ0FBQztBQUFBLFlBQ3BFO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNBLEtBQUssU0FBUyxPQUFPLElBQUksSUFBSTtBQUMzQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLLFFBQVEsS0FBSztBQUMvQixnQkFBSSxJQUFJO0FBR1IsZ0JBQUksT0FBTyxPQUFPLFVBQVU7QUFDMUIsbUJBQUs7QUFDTCxtQkFBSztBQUFBLFlBQ1A7QUFFQSxnQkFBSSxNQUFNLElBQUk7QUFFWixtQkFBSyxJQUFFLEdBQUcsSUFBRSxPQUFPLFFBQVEsS0FBSztBQUM5QixvQkFBSSxPQUFRLE9BQU8sT0FBTyxDQUFDLEVBQUU7QUFDN0Isb0JBQUksT0FBTyxPQUFPLENBQUMsRUFBRSxNQUFNLFFBQVEsQ0FBQyxNQUFNLE1BQU07QUFDOUMseUJBQU8sT0FBTyxHQUFHLENBQUM7QUFDbEI7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGLFdBQVcsT0FBTztBQUVoQixtQkFBSyxRQUFRLEtBQUssSUFBSSxDQUFDO0FBQUEsWUFDekIsT0FBTztBQUVMLGtCQUFJLE9BQU8sT0FBTyxLQUFLLElBQUk7QUFDM0IsbUJBQUssSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLEtBQUs7QUFDNUIsb0JBQUssS0FBSyxDQUFDLEVBQUUsUUFBUSxLQUFLLE1BQU0sS0FBTSxNQUFNLFFBQVEsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDLEdBQUc7QUFDbEUsdUJBQUssS0FBSyxDQUFDLENBQUMsSUFBSSxDQUFDO0FBQUEsZ0JBQ25CO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBU0EsTUFBTSxTQUFTLE9BQU8sSUFBSSxJQUFJO0FBQzVCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxHQUFHLE9BQU8sSUFBSSxJQUFJLENBQUM7QUFFeEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNBLE9BQU8sU0FBUyxPQUFPLElBQUksS0FBSztBQUM5QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLLFFBQVEsS0FBSztBQUcvQixxQkFBUyxJQUFFLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBRXJDLGtCQUFJLENBQUMsT0FBTyxDQUFDLEVBQUUsTUFBTSxPQUFPLENBQUMsRUFBRSxPQUFPLE1BQU0sVUFBVSxRQUFRO0FBQzVELDJCQUFXLFNBQVMsSUFBSTtBQUN0QixxQkFBRyxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQUEsZ0JBQ3ZCLEVBQUUsS0FBSyxNQUFNLE9BQU8sQ0FBQyxFQUFFLEVBQUUsR0FBRyxDQUFDO0FBRzdCLG9CQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU07QUFDbEIsdUJBQUssSUFBSSxPQUFPLE9BQU8sQ0FBQyxFQUFFLElBQUksT0FBTyxDQUFDLEVBQUUsRUFBRTtBQUFBLGdCQUM1QztBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBR0EsaUJBQUssV0FBVyxLQUFLO0FBRXJCLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsWUFBWSxTQUFTLE9BQU87QUFDMUIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLEtBQUssT0FBTyxTQUFTLEdBQUc7QUFDMUIsa0JBQUksT0FBTyxLQUFLLE9BQU8sQ0FBQztBQUd4QixrQkFBSSxLQUFLLFVBQVUsT0FBTztBQUN4QixxQkFBSyxPQUFPLE1BQU07QUFDbEIscUJBQUssV0FBVztBQUFBLGNBQ2xCO0FBR0Esa0JBQUksQ0FBQyxPQUFPO0FBQ1YscUJBQUssT0FBTztBQUFBLGNBQ2Q7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLE9BQU87QUFDdEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsTUFBTTtBQUtuQixnQkFBSSxDQUFDLEtBQUssYUFBYSxNQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sVUFBVSxDQUFDLE1BQU0sTUFBTSxTQUFTLE1BQU0sTUFBTSxjQUFjLE1BQU0sT0FBTztBQUN4SCx5QkFBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxHQUFHO0FBQzdDLHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE9BQU8sQ0FBQyxFQUFFLE1BQU0sU0FBUyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUM7QUFHbkQsaUJBQUssTUFBTSxPQUFPLE1BQU0sR0FBRztBQUczQixnQkFBSSxDQUFDLEtBQUssYUFBYSxNQUFNO0FBQzNCLG1CQUFLLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLLE1BQU0sR0FBRztBQUFBLFlBQzNDO0FBR0EsZ0JBQUksS0FBSyxhQUFhLE1BQU07QUFDMUIsbUJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUM1QixvQkFBTSxRQUFRLE1BQU0sVUFBVTtBQUM5QixvQkFBTSxZQUFZO0FBQ2xCLG9CQUFNLGFBQWFBLFFBQU8sSUFBSTtBQUU5QixrQkFBSSxXQUFZLE1BQU0sUUFBUSxNQUFNLFVBQVUsTUFBUSxLQUFLLElBQUksTUFBTSxLQUFLO0FBQzFFLG1CQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsWUFDaEY7QUFHQSxnQkFBSSxLQUFLLGFBQWEsQ0FBQyxNQUFNO0FBQzNCLG9CQUFNLFVBQVU7QUFDaEIsb0JBQU0sU0FBUztBQUNmLG9CQUFNLFFBQVEsTUFBTSxVQUFVO0FBQzlCLG9CQUFNLFlBQVk7QUFDbEIsbUJBQUssWUFBWSxNQUFNLEdBQUc7QUFHMUIsbUJBQUssYUFBYSxNQUFNLEtBQUs7QUFHN0IsY0FBQUEsUUFBTyxhQUFhO0FBQUEsWUFDdEI7QUFHQSxnQkFBSSxDQUFDLEtBQUssYUFBYSxDQUFDLE1BQU07QUFDNUIsbUJBQUssS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLFlBQzNCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsYUFBYSxTQUFTLElBQUk7QUFDeEIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLEtBQUssV0FBVyxFQUFFLEdBQUc7QUFFdkIsa0JBQUksT0FBTyxLQUFLLFdBQVcsRUFBRSxNQUFNLFlBQVk7QUFDN0MsNkJBQWEsS0FBSyxXQUFXLEVBQUUsQ0FBQztBQUFBLGNBQ2xDLE9BQU87QUFDTCxvQkFBSSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBQzlCLG9CQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLHdCQUFNLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxXQUFXLEVBQUUsR0FBRyxLQUFLO0FBQUEsZ0JBQ3JFO0FBQUEsY0FDRjtBQUVBLHFCQUFPLEtBQUssV0FBVyxFQUFFO0FBQUEsWUFDM0I7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxZQUFZLFNBQVMsSUFBSTtBQUN2QixnQkFBSSxPQUFPO0FBR1gscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUN4QyxrQkFBSSxPQUFPLEtBQUssUUFBUSxDQUFDLEVBQUUsS0FBSztBQUM5Qix1QkFBTyxLQUFLLFFBQVEsQ0FBQztBQUFBLGNBQ3ZCO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxnQkFBZ0IsV0FBVztBQUN6QixnQkFBSSxPQUFPO0FBRVgsaUJBQUssT0FBTztBQUdaLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBQzFCLHVCQUFPLEtBQUssUUFBUSxDQUFDLEVBQUUsTUFBTTtBQUFBLGNBQy9CO0FBQUEsWUFDRjtBQUdBLG1CQUFPLElBQUlJLE9BQU0sSUFBSTtBQUFBLFVBQ3ZCO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFFBQVEsS0FBSztBQUNqQixnQkFBSSxNQUFNO0FBQ1YsZ0JBQUksSUFBSTtBQUdSLGdCQUFJLEtBQUssUUFBUSxTQUFTLE9BQU87QUFDL0I7QUFBQSxZQUNGO0FBR0EsaUJBQUssSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUNwQyxrQkFBSSxLQUFLLFFBQVEsQ0FBQyxFQUFFLFFBQVE7QUFDMUI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLGlCQUFLLElBQUUsS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFHLEdBQUcsS0FBSztBQUN6QyxrQkFBSSxPQUFPLE9BQU87QUFDaEI7QUFBQSxjQUNGO0FBRUEsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBRTFCLG9CQUFJLEtBQUssYUFBYSxLQUFLLFFBQVEsQ0FBQyxFQUFFLE9BQU87QUFDM0MsdUJBQUssUUFBUSxDQUFDLEVBQUUsTUFBTSxXQUFXLENBQUM7QUFBQSxnQkFDcEM7QUFHQSxxQkFBSyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ3hCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsY0FBYyxTQUFTLElBQUk7QUFDekIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLGtCQUFJLE1BQU0sQ0FBQztBQUNYLHVCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsb0JBQUksS0FBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFLEdBQUc7QUFBQSxjQUM5QjtBQUVBLHFCQUFPO0FBQUEsWUFDVCxPQUFPO0FBQ0wscUJBQU8sQ0FBQyxFQUFFO0FBQUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxnQkFBZ0IsU0FBUyxPQUFPO0FBQzlCLGdCQUFJLE9BQU87QUFHWCxrQkFBTSxNQUFNLGVBQWVKLFFBQU8sSUFBSSxtQkFBbUI7QUFDekQsa0JBQU0sTUFBTSxhQUFhLFNBQVMsTUFBTSxLQUFLLElBQUk7QUFHakQsZ0JBQUksTUFBTSxTQUFTO0FBQ2pCLG9CQUFNLE1BQU0sYUFBYSxRQUFRLE1BQU0sT0FBTztBQUFBLFlBQ2hELE9BQU87QUFDTCxvQkFBTSxNQUFNLGFBQWEsUUFBUSxNQUFNLEtBQUs7QUFBQSxZQUM5QztBQUdBLGtCQUFNLE1BQU0sYUFBYSxPQUFPLE1BQU07QUFDdEMsZ0JBQUksTUFBTSxPQUFPO0FBQ2Ysb0JBQU0sTUFBTSxhQUFhLFlBQVksTUFBTSxVQUFVO0FBQ3JELG9CQUFNLE1BQU0sYUFBYSxVQUFVLE1BQU0sU0FBUztBQUFBLFlBQ3BEO0FBQ0Esa0JBQU0sTUFBTSxhQUFhLGFBQWEsZUFBZSxNQUFNLE9BQU9BLFFBQU8sSUFBSSxXQUFXO0FBRXhGLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsU0FBUyxNQUFNO0FBQzNCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxRQUFRQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxPQUFPLFFBQVEsT0FBTyxLQUFLO0FBRTlFLGdCQUFJLENBQUMsS0FBSyxjQUFjO0FBQ3RCLHFCQUFPO0FBQUEsWUFDVDtBQUVBLGdCQUFJQSxRQUFPLGtCQUFrQixLQUFLLGNBQWM7QUFDOUMsbUJBQUssYUFBYSxVQUFVO0FBQzVCLG1CQUFLLGFBQWEsV0FBVyxDQUFDO0FBQzlCLGtCQUFJLE9BQU87QUFDVCxvQkFBSTtBQUFFLHVCQUFLLGFBQWEsU0FBU0EsUUFBTztBQUFBLGdCQUFnQixTQUFRLEdBQUc7QUFBQSxnQkFBQztBQUFBLGNBQ3RFO0FBQUEsWUFDRjtBQUNBLGlCQUFLLGVBQWU7QUFFcEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGFBQWEsU0FBUyxNQUFNO0FBQzFCLGdCQUFJLFVBQVUsa0JBQWtCLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFNBQVM7QUFDckYsZ0JBQUksQ0FBQyxTQUFTO0FBQ1osbUJBQUssTUFBTTtBQUFBLFlBQ2I7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQVNBLFlBQUlJLFNBQVEsU0FBUyxNQUFNO0FBQ3pCLGVBQUssVUFBVTtBQUNmLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxPQUFNLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS2hCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssU0FBUyxPQUFPO0FBQ3JCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFHZixpQkFBSyxNQUFNLEVBQUVKLFFBQU87QUFHcEIsbUJBQU8sUUFBUSxLQUFLLElBQUk7QUFHeEIsaUJBQUssT0FBTztBQUVaLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxRQUFRLFdBQVc7QUFDakIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSztBQUNsQixnQkFBSSxTQUFVQSxRQUFPLFVBQVUsS0FBSyxVQUFVLEtBQUssUUFBUSxTQUFVLElBQUksS0FBSztBQUU5RSxnQkFBSSxPQUFPLFdBQVc7QUFFcEIsbUJBQUssUUFBUyxPQUFPQSxRQUFPLElBQUksZUFBZSxjQUFlQSxRQUFPLElBQUksZUFBZSxJQUFJQSxRQUFPLElBQUksV0FBVztBQUNsSCxtQkFBSyxNQUFNLEtBQUssZUFBZSxRQUFRQSxRQUFPLElBQUksV0FBVztBQUM3RCxtQkFBSyxNQUFNLFNBQVM7QUFDcEIsbUJBQUssTUFBTSxRQUFRQSxRQUFPLFVBQVU7QUFBQSxZQUN0QyxXQUFXLENBQUNBLFFBQU8sU0FBUztBQUUxQixtQkFBSyxRQUFRQSxRQUFPLGtCQUFrQjtBQUd0QyxtQkFBSyxXQUFXLEtBQUssZUFBZSxLQUFLLElBQUk7QUFDN0MsbUJBQUssTUFBTSxpQkFBaUIsU0FBUyxLQUFLLFVBQVUsS0FBSztBQUd6RCxtQkFBSyxVQUFVLEtBQUssY0FBYyxLQUFLLElBQUk7QUFDM0MsbUJBQUssTUFBTSxpQkFBaUJBLFFBQU8sZUFBZSxLQUFLLFNBQVMsS0FBSztBQUlyRSxtQkFBSyxTQUFTLEtBQUssYUFBYSxLQUFLLElBQUk7QUFDekMsbUJBQUssTUFBTSxpQkFBaUIsU0FBUyxLQUFLLFFBQVEsS0FBSztBQUd2RCxtQkFBSyxNQUFNLE1BQU0sT0FBTztBQUN4QixtQkFBSyxNQUFNLFVBQVUsT0FBTyxhQUFhLE9BQU8sU0FBUyxPQUFPO0FBQ2hFLG1CQUFLLE1BQU0sU0FBUyxTQUFTQSxRQUFPLE9BQU87QUFHM0MsbUJBQUssTUFBTSxLQUFLO0FBQUEsWUFDbEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsT0FBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssU0FBUyxPQUFPO0FBQ3JCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxZQUFZO0FBQ2pCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVTtBQUdmLGlCQUFLLE1BQU0sRUFBRUEsUUFBTztBQUVwQixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGdCQUFnQixXQUFXO0FBQ3pCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxRQUFRLE1BQU0sYUFBYSxLQUFLLEtBQUssS0FBSyxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sT0FBTyxDQUFDO0FBR3RGLGlCQUFLLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFBQSxVQUM5RDtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsZUFBZSxXQUFXO0FBQ3hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsbUJBQU8sWUFBWSxLQUFLLEtBQUssS0FBSyxNQUFNLFdBQVcsRUFBRSxJQUFJO0FBR3pELGdCQUFJLE9BQU8sS0FBSyxPQUFPLE9BQU8sRUFBRSxXQUFXLEdBQUc7QUFDNUMscUJBQU8sVUFBVSxFQUFDLFdBQVcsQ0FBQyxHQUFHLE9BQU8sWUFBWSxHQUFJLEVBQUM7QUFBQSxZQUMzRDtBQUVBLGdCQUFJLE9BQU8sV0FBVyxVQUFVO0FBQzlCLHFCQUFPLFNBQVM7QUFDaEIscUJBQU8sTUFBTSxNQUFNO0FBQ25CLHFCQUFPLFdBQVc7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLE1BQU0sb0JBQW9CQSxRQUFPLGVBQWUsS0FBSyxTQUFTLEtBQUs7QUFBQSxVQUMxRTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsZ0JBQUksT0FBTyxjQUFjLFVBQVU7QUFHakMscUJBQU8sWUFBWSxLQUFLLEtBQUssS0FBSyxNQUFNLFdBQVcsRUFBRSxJQUFJO0FBR3pELGtCQUFJLE9BQU8sUUFBUSxVQUFVLENBQUMsTUFBTSxVQUFVO0FBQzVDLHVCQUFPLFFBQVEsVUFBVSxDQUFDLElBQUksT0FBTyxZQUFZO0FBQUEsY0FDbkQ7QUFHQSxxQkFBTyxPQUFPLElBQUk7QUFBQSxZQUNwQjtBQUdBLGlCQUFLLE1BQU0sb0JBQW9CLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFBQSxVQUM1RDtBQUFBLFFBQ0Y7QUFLQSxZQUFJLFFBQVEsQ0FBQztBQU1iLFlBQUksYUFBYSxTQUFTLE1BQU07QUFDOUIsY0FBSSxNQUFNLEtBQUs7QUFHZixjQUFJLE1BQU0sR0FBRyxHQUFHO0FBRWQsaUJBQUssWUFBWSxNQUFNLEdBQUcsRUFBRTtBQUc1QixzQkFBVSxJQUFJO0FBRWQ7QUFBQSxVQUNGO0FBRUEsY0FBSSxzQkFBc0IsS0FBSyxHQUFHLEdBQUc7QUFFbkMsZ0JBQUksT0FBTyxLQUFLLElBQUksTUFBTSxHQUFHLEVBQUUsQ0FBQyxDQUFDO0FBQ2pDLGdCQUFJLFdBQVcsSUFBSSxXQUFXLEtBQUssTUFBTTtBQUN6QyxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsRUFBRSxHQUFHO0FBQ2hDLHVCQUFTLENBQUMsSUFBSSxLQUFLLFdBQVcsQ0FBQztBQUFBLFlBQ2pDO0FBRUEsNEJBQWdCLFNBQVMsUUFBUSxJQUFJO0FBQUEsVUFDdkMsT0FBTztBQUVMLGdCQUFJLE1BQU0sSUFBSSxlQUFlO0FBQzdCLGdCQUFJLEtBQUssS0FBSyxLQUFLLFFBQVEsS0FBSyxJQUFJO0FBQ3BDLGdCQUFJLGtCQUFrQixLQUFLLEtBQUs7QUFDaEMsZ0JBQUksZUFBZTtBQUduQixnQkFBSSxLQUFLLEtBQUssU0FBUztBQUNyQixxQkFBTyxLQUFLLEtBQUssS0FBSyxPQUFPLEVBQUUsUUFBUSxTQUFTLEtBQUs7QUFDbkQsb0JBQUksaUJBQWlCLEtBQUssS0FBSyxLQUFLLFFBQVEsR0FBRyxDQUFDO0FBQUEsY0FDbEQsQ0FBQztBQUFBLFlBQ0g7QUFFQSxnQkFBSSxTQUFTLFdBQVc7QUFFdEIsa0JBQUksUUFBUSxJQUFJLFNBQVMsSUFBSSxDQUFDO0FBQzlCLGtCQUFJLFNBQVMsT0FBTyxTQUFTLE9BQU8sU0FBUyxLQUFLO0FBQ2hELHFCQUFLLE1BQU0sYUFBYSxNQUFNLDRDQUE0QyxJQUFJLFNBQVMsR0FBRztBQUMxRjtBQUFBLGNBQ0Y7QUFFQSw4QkFBZ0IsSUFBSSxVQUFVLElBQUk7QUFBQSxZQUNwQztBQUNBLGdCQUFJLFVBQVUsV0FBVztBQUV2QixrQkFBSSxLQUFLLFdBQVc7QUFDbEIscUJBQUssU0FBUztBQUNkLHFCQUFLLFlBQVk7QUFDakIscUJBQUssVUFBVSxDQUFDO0FBQ2hCLHVCQUFPLE1BQU0sR0FBRztBQUNoQixxQkFBSyxLQUFLO0FBQUEsY0FDWjtBQUFBLFlBQ0Y7QUFDQSx3QkFBWSxHQUFHO0FBQUEsVUFDakI7QUFBQSxRQUNGO0FBTUEsWUFBSSxjQUFjLFNBQVMsS0FBSztBQUM5QixjQUFJO0FBQ0YsZ0JBQUksS0FBSztBQUFBLFVBQ1gsU0FBUyxHQUFHO0FBQ1YsZ0JBQUksUUFBUTtBQUFBLFVBQ2Q7QUFBQSxRQUNGO0FBT0EsWUFBSSxrQkFBa0IsU0FBUyxhQUFhLE1BQU07QUFFaEQsY0FBSSxRQUFRLFdBQVc7QUFDckIsaUJBQUssTUFBTSxhQUFhLE1BQU0sNkJBQTZCO0FBQUEsVUFDN0Q7QUFHQSxjQUFJLFVBQVUsU0FBUyxRQUFRO0FBQzdCLGdCQUFJLFVBQVUsS0FBSyxRQUFRLFNBQVMsR0FBRztBQUNyQyxvQkFBTSxLQUFLLElBQUksSUFBSTtBQUNuQix3QkFBVSxNQUFNLE1BQU07QUFBQSxZQUN4QixPQUFPO0FBQ0wsb0JBQU07QUFBQSxZQUNSO0FBQUEsVUFDRjtBQUdBLGNBQUksT0FBTyxZQUFZLGVBQWVBLFFBQU8sSUFBSSxnQkFBZ0IsV0FBVyxHQUFHO0FBQzdFLFlBQUFBLFFBQU8sSUFBSSxnQkFBZ0IsV0FBVyxFQUFFLEtBQUssT0FBTyxFQUFFLE1BQU0sS0FBSztBQUFBLFVBQ25FLE9BQU87QUFDTCxZQUFBQSxRQUFPLElBQUksZ0JBQWdCLGFBQWEsU0FBUyxLQUFLO0FBQUEsVUFDeEQ7QUFBQSxRQUNGO0FBT0EsWUFBSSxZQUFZLFNBQVMsTUFBTSxRQUFRO0FBRXJDLGNBQUksVUFBVSxDQUFDLEtBQUssV0FBVztBQUM3QixpQkFBSyxZQUFZLE9BQU87QUFBQSxVQUMxQjtBQUdBLGNBQUksT0FBTyxLQUFLLEtBQUssT0FBTyxFQUFFLFdBQVcsR0FBRztBQUMxQyxpQkFBSyxVQUFVLEVBQUMsV0FBVyxDQUFDLEdBQUcsS0FBSyxZQUFZLEdBQUksRUFBQztBQUFBLFVBQ3ZEO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssTUFBTSxNQUFNO0FBQ2pCLGlCQUFLLFdBQVc7QUFBQSxVQUNsQjtBQUFBLFFBQ0Y7QUFLQSxZQUFJLG9CQUFvQixXQUFXO0FBRWpDLGNBQUksQ0FBQ0EsUUFBTyxlQUFlO0FBQ3pCO0FBQUEsVUFDRjtBQUdBLGNBQUk7QUFDRixnQkFBSSxPQUFPLGlCQUFpQixhQUFhO0FBQ3ZDLGNBQUFBLFFBQU8sTUFBTSxJQUFJLGFBQWE7QUFBQSxZQUNoQyxXQUFXLE9BQU8sdUJBQXVCLGFBQWE7QUFDcEQsY0FBQUEsUUFBTyxNQUFNLElBQUksbUJBQW1CO0FBQUEsWUFDdEMsT0FBTztBQUNMLGNBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsWUFDekI7QUFBQSxVQUNGLFNBQVEsR0FBRztBQUNULFlBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsVUFDekI7QUFHQSxjQUFJLENBQUNBLFFBQU8sS0FBSztBQUNmLFlBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsVUFDekI7QUFJQSxjQUFJLE1BQU8saUJBQWlCLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFFBQVE7QUFDaEYsY0FBSSxhQUFhQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxXQUFXLE1BQU0sd0JBQXdCO0FBQ2pHLGNBQUksVUFBVSxhQUFhLFNBQVMsV0FBVyxDQUFDLEdBQUcsRUFBRSxJQUFJO0FBQ3pELGNBQUksT0FBTyxXQUFXLFVBQVUsR0FBRztBQUNqQyxnQkFBSSxTQUFTLFNBQVMsS0FBS0EsUUFBTyxjQUFjQSxRQUFPLFdBQVcsVUFBVSxZQUFZLENBQUM7QUFDekYsZ0JBQUlBLFFBQU8sY0FBYyxDQUFDLFFBQVE7QUFDaEMsY0FBQUEsUUFBTyxnQkFBZ0I7QUFBQSxZQUN6QjtBQUFBLFVBQ0Y7QUFHQSxjQUFJQSxRQUFPLGVBQWU7QUFDeEIsWUFBQUEsUUFBTyxhQUFjLE9BQU9BLFFBQU8sSUFBSSxlQUFlLGNBQWVBLFFBQU8sSUFBSSxlQUFlLElBQUlBLFFBQU8sSUFBSSxXQUFXO0FBQ3pILFlBQUFBLFFBQU8sV0FBVyxLQUFLLGVBQWVBLFFBQU8sU0FBUyxJQUFJQSxRQUFPLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQ2hHLFlBQUFBLFFBQU8sV0FBVyxRQUFRQSxRQUFPLElBQUksV0FBVztBQUFBLFVBQ2xEO0FBR0EsVUFBQUEsUUFBTyxPQUFPO0FBQUEsUUFDaEI7QUFHQSxZQUFJLE9BQU8sV0FBVyxjQUFjLE9BQU8sS0FBSztBQUM5QyxpQkFBTyxDQUFDLEdBQUcsV0FBVztBQUNwQixtQkFBTztBQUFBLGNBQ0wsUUFBUUE7QUFBQSxjQUNSLE1BQU1HO0FBQUEsWUFDUjtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFHQSxZQUFJLE9BQU8sWUFBWSxhQUFhO0FBQ2xDLGtCQUFRLFNBQVNIO0FBQ2pCLGtCQUFRLE9BQU9HO0FBQUEsUUFDakI7QUFHQSxZQUFJLE9BQU8sV0FBVyxhQUFhO0FBQ2pDLGlCQUFPLGVBQWVKO0FBQ3RCLGlCQUFPLFNBQVNDO0FBQ2hCLGlCQUFPLE9BQU9HO0FBQ2QsaUJBQU8sUUFBUUM7QUFBQSxRQUNqQixXQUFXLE9BQU8sV0FBVyxhQUFhO0FBQ3hDLGlCQUFPLGVBQWVMO0FBQ3RCLGlCQUFPLFNBQVNDO0FBQ2hCLGlCQUFPLE9BQU9HO0FBQ2QsaUJBQU8sUUFBUUM7QUFBQSxRQUNqQjtBQUFBLE1BQ0YsR0FBRztBQWVILE9BQUMsV0FBVztBQUVWO0FBR0EscUJBQWEsVUFBVSxPQUFPLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDdEMscUJBQWEsVUFBVSxlQUFlLENBQUMsR0FBRyxHQUFHLElBQUksR0FBRyxHQUFHLENBQUM7QUFXeEQscUJBQWEsVUFBVSxTQUFTLFNBQVMsS0FBSztBQUM1QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFVBQVU7QUFDbkMsbUJBQU87QUFBQSxVQUNUO0FBR0EsbUJBQVMsSUFBRSxLQUFLLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBQzFDLGlCQUFLLE9BQU8sQ0FBQyxFQUFFLE9BQU8sR0FBRztBQUFBLFVBQzNCO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEscUJBQWEsVUFBVSxNQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUc7QUFDN0MsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEtBQUssSUFBSSxVQUFVO0FBQ25DLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxLQUFLLENBQUMsSUFBSTtBQUM3QyxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssS0FBSyxDQUFDLElBQUk7QUFFN0MsY0FBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixpQkFBSyxPQUFPLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFcEIsZ0JBQUksT0FBTyxLQUFLLElBQUksU0FBUyxjQUFjLGFBQWE7QUFDdEQsbUJBQUssSUFBSSxTQUFTLFVBQVUsZ0JBQWdCLEtBQUssS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUNyRixtQkFBSyxJQUFJLFNBQVMsVUFBVSxnQkFBZ0IsS0FBSyxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3JGLG1CQUFLLElBQUksU0FBUyxVQUFVLGdCQUFnQixLQUFLLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFBQSxZQUN2RixPQUFPO0FBQ0wsbUJBQUssSUFBSSxTQUFTLFlBQVksS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLENBQUM7QUFBQSxZQUN4RTtBQUFBLFVBQ0YsT0FBTztBQUNMLG1CQUFPLEtBQUs7QUFBQSxVQUNkO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBZ0JBLHFCQUFhLFVBQVUsY0FBYyxTQUFTLEdBQUcsR0FBRyxHQUFHLEtBQUssS0FBSyxLQUFLO0FBQ3BFLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksVUFBVTtBQUNuQyxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssS0FBSztBQUNkLGNBQUssT0FBTyxNQUFNLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDdEMsY0FBSyxPQUFPLE1BQU0sV0FBWSxHQUFHLENBQUMsSUFBSTtBQUN0QyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUMxQyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUMxQyxnQkFBTyxPQUFPLFFBQVEsV0FBWSxHQUFHLENBQUMsSUFBSTtBQUUxQyxjQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLGlCQUFLLGVBQWUsQ0FBQyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRztBQUUzQyxnQkFBSSxPQUFPLEtBQUssSUFBSSxTQUFTLGFBQWEsYUFBYTtBQUNyRCxtQkFBSyxJQUFJLFNBQVMsU0FBUyxnQkFBZ0IsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3pFLG1CQUFLLElBQUksU0FBUyxTQUFTLGdCQUFnQixHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDekUsbUJBQUssSUFBSSxTQUFTLFNBQVMsZ0JBQWdCLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN6RSxtQkFBSyxJQUFJLFNBQVMsSUFBSSxnQkFBZ0IsS0FBSyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3RFLG1CQUFLLElBQUksU0FBUyxJQUFJLGdCQUFnQixLQUFLLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDdEUsbUJBQUssSUFBSSxTQUFTLElBQUksZ0JBQWdCLEtBQUssT0FBTyxJQUFJLGFBQWEsR0FBRztBQUFBLFlBQ3hFLE9BQU87QUFDTCxtQkFBSyxJQUFJLFNBQVMsZUFBZSxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssR0FBRztBQUFBLFlBQ3pEO0FBQUEsVUFDRixPQUFPO0FBQ0wsbUJBQU87QUFBQSxVQUNUO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEsYUFBSyxVQUFVLE9BQVEsMEJBQVMsUUFBUTtBQUN0QyxpQkFBTyxTQUFTLEdBQUc7QUFDakIsZ0JBQUksT0FBTztBQUdYLGlCQUFLLGVBQWUsRUFBRSxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDN0MsaUJBQUssVUFBVSxFQUFFLFVBQVU7QUFDM0IsaUJBQUssT0FBTyxFQUFFLE9BQU87QUFDckIsaUJBQUssY0FBYztBQUFBLGNBQ2pCLGdCQUFnQixPQUFPLEVBQUUsbUJBQW1CLGNBQWMsRUFBRSxpQkFBaUI7QUFBQSxjQUM3RSxnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCO0FBQUEsY0FDN0UsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0I7QUFBQSxjQUMxRSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQjtBQUFBLGNBQzFFLGFBQWEsT0FBTyxFQUFFLGdCQUFnQixjQUFjLEVBQUUsY0FBYztBQUFBLGNBQ3BFLGNBQWMsT0FBTyxFQUFFLGlCQUFpQixjQUFjLEVBQUUsZUFBZTtBQUFBLGNBQ3ZFLGFBQWEsT0FBTyxFQUFFLGdCQUFnQixjQUFjLEVBQUUsY0FBYztBQUFBLGNBQ3BFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCO0FBQUEsWUFDNUU7QUFHQSxpQkFBSyxZQUFZLEVBQUUsV0FBVyxDQUFDLEVBQUMsSUFBSSxFQUFFLFNBQVEsQ0FBQyxJQUFJLENBQUM7QUFDcEQsaUJBQUssU0FBUyxFQUFFLFFBQVEsQ0FBQyxFQUFDLElBQUksRUFBRSxNQUFLLENBQUMsSUFBSSxDQUFDO0FBQzNDLGlCQUFLLGlCQUFpQixFQUFFLGdCQUFnQixDQUFDLEVBQUMsSUFBSSxFQUFFLGNBQWEsQ0FBQyxJQUFJLENBQUM7QUFHbkUsbUJBQU8sT0FBTyxLQUFLLE1BQU0sQ0FBQztBQUFBLFVBQzVCO0FBQUEsUUFDRixHQUFHLEtBQUssVUFBVSxJQUFJO0FBUXRCLGFBQUssVUFBVSxTQUFTLFNBQVMsS0FBSyxJQUFJO0FBQ3hDLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxPQUFPLEtBQUs7QUFBQSxjQUNmLE9BQU87QUFBQSxjQUNQLFFBQVEsV0FBVztBQUNqQixxQkFBSyxPQUFPLEtBQUssRUFBRTtBQUFBLGNBQ3JCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxhQUFjLE9BQU8sT0FBTyxJQUFJLHVCQUF1QixjQUFlLFlBQVk7QUFHdEYsY0FBSSxPQUFPLE9BQU8sYUFBYTtBQUU3QixnQkFBSSxPQUFPLFFBQVEsVUFBVTtBQUMzQixtQkFBSyxVQUFVO0FBQ2YsbUJBQUssT0FBTyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBQUEsWUFDeEIsT0FBTztBQUNMLHFCQUFPLEtBQUs7QUFBQSxZQUNkO0FBQUEsVUFDRjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixnQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxnQkFBSSxPQUFPO0FBQ1Qsa0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0Isc0JBQU0sVUFBVTtBQUNoQixzQkFBTSxPQUFPLENBQUMsS0FBSyxHQUFHLENBQUM7QUFFdkIsb0JBQUksTUFBTSxPQUFPO0FBRWYsd0JBQU0sWUFBWSxlQUFlO0FBR2pDLHNCQUFJLENBQUMsTUFBTSxXQUFXLENBQUMsTUFBTSxRQUFRLEtBQUs7QUFDeEMsZ0NBQVksT0FBTyxVQUFVO0FBQUEsa0JBQy9CO0FBRUEsc0JBQUksZUFBZSxXQUFXO0FBQzVCLHdCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCw0QkFBTSxRQUFRLFVBQVUsZUFBZSxLQUFLLE9BQU8sSUFBSSxXQUFXO0FBQ2xFLDRCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDaEUsNEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLG9CQUNsRSxPQUFPO0FBQ0wsNEJBQU0sUUFBUSxZQUFZLEtBQUssR0FBRyxDQUFDO0FBQUEsb0JBQ3JDO0FBQUEsa0JBQ0YsT0FBTztBQUNMLDBCQUFNLFFBQVEsSUFBSSxlQUFlLEtBQUssT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDOUQ7QUFBQSxnQkFDRjtBQUVBLHFCQUFLLE1BQU0sVUFBVSxNQUFNLEdBQUc7QUFBQSxjQUNoQyxPQUFPO0FBQ0wsdUJBQU8sTUFBTTtBQUFBLGNBQ2Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGFBQUssVUFBVSxNQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUcsSUFBSTtBQUN6QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixPQUFPO0FBQUEsY0FDUCxRQUFRLFdBQVc7QUFDakIscUJBQUssSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsY0FDdEI7QUFBQSxZQUNGLENBQUM7QUFFRCxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFLLE9BQU8sTUFBTSxXQUFZLElBQUk7QUFDbEMsY0FBSyxPQUFPLE1BQU0sV0FBWSxPQUFPO0FBR3JDLGNBQUksT0FBTyxPQUFPLGFBQWE7QUFFN0IsZ0JBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsbUJBQUssT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsWUFDdEIsT0FBTztBQUNMLHFCQUFPLEtBQUs7QUFBQSxZQUNkO0FBQUEsVUFDRjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixnQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxnQkFBSSxPQUFPO0FBQ1Qsa0JBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsc0JBQU0sT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBRXJCLG9CQUFJLE1BQU0sT0FBTztBQUVmLHNCQUFJLENBQUMsTUFBTSxXQUFXLE1BQU0sUUFBUSxLQUFLO0FBQ3ZDLGdDQUFZLE9BQU8sU0FBUztBQUFBLGtCQUM5QjtBQUVBLHNCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCwwQkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDBCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDaEUsMEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLGtCQUNsRSxPQUFPO0FBQ0wsMEJBQU0sUUFBUSxZQUFZLEdBQUcsR0FBRyxDQUFDO0FBQUEsa0JBQ25DO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLE9BQU8sTUFBTSxHQUFHO0FBQUEsY0FDN0IsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFZQSxhQUFLLFVBQVUsY0FBYyxTQUFTLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDakQsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssV0FBVztBQUNuQixtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsT0FBTztBQUFBLGNBQ1AsUUFBUSxXQUFXO0FBQ2pCLHFCQUFLLFlBQVksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLGNBQzlCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSyxPQUFPLE1BQU0sV0FBWSxLQUFLLGFBQWEsQ0FBQyxJQUFJO0FBQ3JELGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxhQUFhLENBQUMsSUFBSTtBQUdyRCxjQUFJLE9BQU8sT0FBTyxhQUFhO0FBRTdCLGdCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLG1CQUFLLGVBQWUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFlBQzlCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLHNCQUFNLGVBQWUsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUU3QixvQkFBSSxNQUFNLE9BQU87QUFFZixzQkFBSSxDQUFDLE1BQU0sU0FBUztBQUVsQix3QkFBSSxDQUFDLE1BQU0sTUFBTTtBQUNmLDRCQUFNLE9BQU8sS0FBSyxRQUFRLENBQUMsR0FBRyxHQUFHLElBQUk7QUFBQSxvQkFDdkM7QUFFQSxnQ0FBWSxPQUFPLFNBQVM7QUFBQSxrQkFDOUI7QUFFQSxzQkFBSSxPQUFPLE1BQU0sUUFBUSxpQkFBaUIsYUFBYTtBQUNyRCwwQkFBTSxRQUFRLGFBQWEsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ25FLDBCQUFNLFFBQVEsYUFBYSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDbkUsMEJBQU0sUUFBUSxhQUFhLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLGtCQUNyRSxPQUFPO0FBQ0wsMEJBQU0sUUFBUSxlQUFlLEdBQUcsR0FBRyxDQUFDO0FBQUEsa0JBQ3RDO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLGVBQWUsTUFBTSxHQUFHO0FBQUEsY0FDckMsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFnQ0EsYUFBSyxVQUFVLGFBQWEsV0FBVztBQUNyQyxjQUFJLE9BQU87QUFDWCxjQUFJLE9BQU87QUFDWCxjQUFJLEdBQUcsSUFBSTtBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsR0FBRztBQUVyQixtQkFBTyxLQUFLO0FBQUEsVUFDZCxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGdCQUFJLE9BQU8sS0FBSyxDQUFDLE1BQU0sVUFBVTtBQUMvQixrQkFBSSxLQUFLLENBQUM7QUFHVixrQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixvQkFBSSxDQUFDLEVBQUUsWUFBWTtBQUNqQixvQkFBRSxhQUFhO0FBQUEsb0JBQ2IsZ0JBQWdCLEVBQUU7QUFBQSxvQkFDbEIsZ0JBQWdCLEVBQUU7QUFBQSxvQkFDbEIsZUFBZSxFQUFFO0FBQUEsb0JBQ2pCLGVBQWUsRUFBRTtBQUFBLG9CQUNqQixhQUFhLEVBQUU7QUFBQSxvQkFDZixhQUFhLEVBQUU7QUFBQSxvQkFDZixlQUFlLEVBQUU7QUFBQSxvQkFDakIsY0FBYyxFQUFFO0FBQUEsa0JBQ2xCO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxjQUFjO0FBQUEsa0JBQ2pCLGdCQUFnQixPQUFPLEVBQUUsV0FBVyxtQkFBbUIsY0FBYyxFQUFFLFdBQVcsaUJBQWlCLEtBQUs7QUFBQSxrQkFDeEcsZ0JBQWdCLE9BQU8sRUFBRSxXQUFXLG1CQUFtQixjQUFjLEVBQUUsV0FBVyxpQkFBaUIsS0FBSztBQUFBLGtCQUN4RyxlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxhQUFhLE9BQU8sRUFBRSxXQUFXLGdCQUFnQixjQUFjLEVBQUUsV0FBVyxjQUFjLEtBQUs7QUFBQSxrQkFDL0YsYUFBYSxPQUFPLEVBQUUsV0FBVyxnQkFBZ0IsY0FBYyxFQUFFLFdBQVcsY0FBYyxLQUFLO0FBQUEsa0JBQy9GLGVBQWUsT0FBTyxFQUFFLFdBQVcsa0JBQWtCLGNBQWMsRUFBRSxXQUFXLGdCQUFnQixLQUFLO0FBQUEsa0JBQ3JHLGNBQWMsT0FBTyxFQUFFLFdBQVcsaUJBQWlCLGNBQWMsRUFBRSxXQUFXLGVBQWUsS0FBSztBQUFBLGdCQUNwRztBQUFBLGNBQ0Y7QUFBQSxZQUNGLE9BQU87QUFFTCxzQkFBUSxLQUFLLFdBQVcsU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFLENBQUM7QUFDN0MscUJBQU8sUUFBUSxNQUFNLGNBQWMsS0FBSztBQUFBLFlBQzFDO0FBQUEsVUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLGdCQUFJLEtBQUssQ0FBQztBQUNWLGlCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFVBQzNCO0FBR0EsY0FBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLG1CQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLG9CQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU5QixnQkFBSSxPQUFPO0FBRVQsa0JBQUksS0FBSyxNQUFNO0FBQ2YsbUJBQUs7QUFBQSxnQkFDSCxnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCLEdBQUc7QUFBQSxnQkFDaEYsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQixHQUFHO0FBQUEsZ0JBQ2hGLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCLEdBQUc7QUFBQSxnQkFDN0UsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0IsR0FBRztBQUFBLGdCQUM3RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWMsR0FBRztBQUFBLGdCQUN2RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWMsR0FBRztBQUFBLGdCQUN2RSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQixHQUFHO0FBQUEsZ0JBQzdFLGNBQWMsT0FBTyxFQUFFLGlCQUFpQixjQUFjLEVBQUUsZUFBZSxHQUFHO0FBQUEsY0FDNUU7QUFHQSxrQkFBSSxTQUFTLE1BQU07QUFDbkIsa0JBQUksQ0FBQyxRQUFRO0FBRVgsb0JBQUksQ0FBQyxNQUFNLE1BQU07QUFDZix3QkFBTSxPQUFPLEtBQUssUUFBUSxDQUFDLEdBQUcsR0FBRyxJQUFJO0FBQUEsZ0JBQ3ZDO0FBR0EsNEJBQVksT0FBTyxTQUFTO0FBQzVCLHlCQUFTLE1BQU07QUFBQSxjQUNqQjtBQUdBLHFCQUFPLGlCQUFpQixHQUFHO0FBQzNCLHFCQUFPLGlCQUFpQixHQUFHO0FBQzNCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGNBQWMsR0FBRztBQUN4QixxQkFBTyxjQUFjLEdBQUc7QUFDeEIscUJBQU8sZ0JBQWdCLEdBQUc7QUFDMUIscUJBQU8sZUFBZSxHQUFHO0FBQUEsWUFDM0I7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBVUEsY0FBTSxVQUFVLE9BQVEsMEJBQVMsUUFBUTtBQUN2QyxpQkFBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssZUFBZSxPQUFPO0FBQzNCLGlCQUFLLFVBQVUsT0FBTztBQUN0QixpQkFBSyxPQUFPLE9BQU87QUFDbkIsaUJBQUssY0FBYyxPQUFPO0FBRzFCLG1CQUFPLEtBQUssSUFBSTtBQUdoQixnQkFBSSxLQUFLLFNBQVM7QUFDaEIscUJBQU8sT0FBTyxLQUFLLE9BQU87QUFBQSxZQUM1QixXQUFXLEtBQUssTUFBTTtBQUNwQixxQkFBTyxJQUFJLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssR0FBRztBQUFBLFlBQy9EO0FBQUEsVUFDRjtBQUFBLFFBQ0YsR0FBRyxNQUFNLFVBQVUsSUFBSTtBQU92QixjQUFNLFVBQVUsUUFBUywwQkFBUyxRQUFRO0FBQ3hDLGlCQUFPLFdBQVc7QUFDaEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSztBQUdsQixpQkFBSyxlQUFlLE9BQU87QUFDM0IsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLE9BQU8sT0FBTztBQUNuQixpQkFBSyxjQUFjLE9BQU87QUFHMUIsZ0JBQUksS0FBSyxTQUFTO0FBQ2hCLHFCQUFPLE9BQU8sS0FBSyxPQUFPO0FBQUEsWUFDNUIsV0FBVyxLQUFLLE1BQU07QUFDcEIscUJBQU8sSUFBSSxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEdBQUc7QUFBQSxZQUMvRCxXQUFXLEtBQUssU0FBUztBQUV2QixtQkFBSyxRQUFRLFdBQVcsQ0FBQztBQUN6QixtQkFBSyxVQUFVO0FBQ2YscUJBQU8sZUFBZSxJQUFJO0FBQUEsWUFDNUI7QUFHQSxtQkFBTyxPQUFPLEtBQUssSUFBSTtBQUFBLFVBQ3pCO0FBQUEsUUFDRixHQUFHLE1BQU0sVUFBVSxLQUFLO0FBVXhCLFlBQUksY0FBYyxTQUFTLE9BQU8sTUFBTTtBQUN0QyxpQkFBTyxRQUFRO0FBR2YsY0FBSSxTQUFTLFdBQVc7QUFDdEIsa0JBQU0sVUFBVSxPQUFPLElBQUksYUFBYTtBQUN4QyxrQkFBTSxRQUFRLGlCQUFpQixNQUFNLFlBQVk7QUFDakQsa0JBQU0sUUFBUSxpQkFBaUIsTUFBTSxZQUFZO0FBQ2pELGtCQUFNLFFBQVEsZ0JBQWdCLE1BQU0sWUFBWTtBQUNoRCxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxjQUFjLE1BQU0sWUFBWTtBQUM5QyxrQkFBTSxRQUFRLGNBQWMsTUFBTSxZQUFZO0FBQzlDLGtCQUFNLFFBQVEsZ0JBQWdCLE1BQU0sWUFBWTtBQUNoRCxrQkFBTSxRQUFRLGVBQWUsTUFBTSxZQUFZO0FBRS9DLGdCQUFJLE9BQU8sTUFBTSxRQUFRLGNBQWMsYUFBYTtBQUNsRCxvQkFBTSxRQUFRLFVBQVUsZUFBZSxNQUFNLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQzVFLG9CQUFNLFFBQVEsVUFBVSxlQUFlLE1BQU0sS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDNUUsb0JBQU0sUUFBUSxVQUFVLGVBQWUsTUFBTSxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLFlBQzlFLE9BQU87QUFDTCxvQkFBTSxRQUFRLFlBQVksTUFBTSxLQUFLLENBQUMsR0FBRyxNQUFNLEtBQUssQ0FBQyxHQUFHLE1BQU0sS0FBSyxDQUFDLENBQUM7QUFBQSxZQUN2RTtBQUVBLGdCQUFJLE9BQU8sTUFBTSxRQUFRLGlCQUFpQixhQUFhO0FBQ3JELG9CQUFNLFFBQVEsYUFBYSxlQUFlLE1BQU0sYUFBYSxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDdkYsb0JBQU0sUUFBUSxhQUFhLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUN2RixvQkFBTSxRQUFRLGFBQWEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQUEsWUFDekYsT0FBTztBQUNMLG9CQUFNLFFBQVEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE1BQU0sYUFBYSxDQUFDLEdBQUcsTUFBTSxhQUFhLENBQUMsQ0FBQztBQUFBLFlBQ2xHO0FBQUEsVUFDRixPQUFPO0FBQ0wsa0JBQU0sVUFBVSxPQUFPLElBQUksbUJBQW1CO0FBQzlDLGtCQUFNLFFBQVEsSUFBSSxlQUFlLE1BQU0sU0FBUyxPQUFPLElBQUksV0FBVztBQUFBLFVBQ3hFO0FBRUEsZ0JBQU0sUUFBUSxRQUFRLE1BQU0sS0FBSztBQUdqQyxjQUFJLENBQUMsTUFBTSxTQUFTO0FBQ2xCLGtCQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxVQUMzRDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLEdBQUc7QUFBQTtBQUFBOzs7QUMvcUdILE1BQUFDLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDQW5CLHNCQUE2QjtBQVk3QixNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNULE1BQW1CO0FBQUEsSUFDbkIsTUFBc0MsQ0FBQztBQUFBLElBQ3ZDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUVULEtBQUssZUFBZSxPQUFhO0FBQ3RDLFdBQUssUUFBUTtBQUNiLDJCQUFPLEtBQUssS0FBSyxLQUFLO0FBRXRCLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixhQUFLLE1BQU0sSUFBSSxtQkFBSztBQUFBLFVBQ2xCLEtBQUssQ0FBQyxpQ0FBaUM7QUFBQSxVQUN2QyxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixTQUFTO0FBQUEsUUFDWCxDQUFDO0FBQUEsTUFDSDtBQUVBLFlBQU0sVUFBMEQ7QUFBQSxRQUM5RCxPQUFPLEVBQUUsTUFBTSw4QkFBOEIsS0FBSyxLQUFLO0FBQUEsUUFDdkQsT0FBTyxFQUFFLE1BQU0sOEJBQThCLEtBQUssS0FBSztBQUFBLFFBQ3ZELE1BQU0sRUFBRSxNQUFNLDZCQUE2QixLQUFLLEtBQUs7QUFBQSxRQUNyRCxXQUFXLEVBQUUsTUFBTSxrQ0FBa0MsS0FBSyxJQUFJO0FBQUEsUUFDOUQsTUFBTSxFQUFFLE1BQU0sNkJBQTZCLEtBQUssS0FBSztBQUFBLFFBQ3JELFFBQVEsRUFBRSxNQUFNLCtCQUErQixLQUFLLEtBQUs7QUFBQSxRQUN6RCxTQUFTLEVBQUUsTUFBTSxnQ0FBZ0MsS0FBSyxLQUFLO0FBQUEsUUFDM0QsU0FBUyxFQUFFLE1BQU0sZ0NBQWdDLEtBQUssS0FBSztBQUFBLE1BQzdEO0FBRUEsaUJBQVcsQ0FBQyxNQUFNLEdBQUcsS0FBSyxPQUFPLFFBQVEsT0FBTyxHQUFpRDtBQUMvRixZQUFJLENBQUMsS0FBSyxJQUFJLElBQUksR0FBRztBQUNuQixlQUFLLElBQUksSUFBSSxJQUFJLElBQUksbUJBQUs7QUFBQSxZQUN4QixLQUFLLENBQUMsSUFBSSxJQUFJO0FBQUEsWUFDZCxRQUFRLElBQUk7QUFBQSxZQUNaLFNBQVM7QUFBQSxVQUNYLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixVQUFJLENBQUMsS0FBSyxVQUFVO0FBQ2xCLGFBQUssV0FBVztBQUNoQixZQUFJLHFCQUFPLE9BQU8scUJBQU8sSUFBSSxVQUFVLGFBQWE7QUFDbEQsK0JBQU8sSUFBSSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDcEM7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxLQUFLLENBQUMsS0FBSyxPQUFPO0FBQ2xELGFBQUssSUFBSSxLQUFLO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsSUFFTyxLQUFLLE1BQWUsT0FBTyxHQUFXO0FBQzNDLFVBQUksS0FBSyxNQUFPO0FBQ2hCLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsYUFBSyxXQUFXO0FBQ2hCLFlBQUkscUJBQU8sT0FBTyxxQkFBTyxJQUFJLFVBQVUsYUFBYTtBQUNsRCwrQkFBTyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUNwQztBQUFBLE1BQ0Y7QUFDQSxZQUFNLFFBQVEsS0FBSyxJQUFJLElBQUk7QUFDM0IsVUFBSSxPQUFPO0FBQ1QsY0FBTSxLQUFLLE1BQU0sS0FBSztBQUN0QixZQUFJLFNBQVMsR0FBSztBQUNoQixnQkFBTSxLQUFLLE1BQU0sRUFBRTtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssUUFBUSxDQUFDLEtBQUs7QUFDbkIsMkJBQU8sS0FBSyxLQUFLLEtBQUs7QUFDdEIsVUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLFlBQVksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFFBQVEsR0FBRztBQUNuRSxhQUFLLElBQUksS0FBSztBQUFBLE1BQ2hCO0FBQ0EsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGVBQWUsSUFBSSxhQUFhOzs7QUM5RjdDLE1BQU0sY0FBYztBQUNwQixNQUFNLGNBQWMsb0JBQUksSUFBb0I7QUFFNUMsTUFBTSxlQUF5QjtBQUFBLElBQzdCLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLGNBQWMsQ0FBQztBQUFBLElBQ2YsT0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLGNBQWMsUUFBd0Q7QUFDN0UsUUFBSSxDQUFDLFVBQVUsT0FBTyxXQUFXLFVBQVU7QUFDekMsYUFBTyxFQUFFLEdBQUcsY0FBYyxjQUFjLENBQUMsRUFBRTtBQUFBLElBQzdDO0FBQ0EsV0FBTztBQUFBLE1BQ0wsZUFBZSxPQUFPLE9BQU8sa0JBQWtCLFdBQVcsS0FBSyxJQUFJLEdBQUcsT0FBTyxhQUFhLElBQUk7QUFBQSxNQUM5RixXQUFXLE9BQU8sT0FBTyxjQUFjLFdBQVcsT0FBTyxZQUFZO0FBQUEsTUFDckUsY0FDRSxPQUFPLGdCQUFnQixPQUFPLE9BQU8saUJBQWlCLFdBQ2xELEVBQUUsR0FBRyxPQUFPLGFBQWEsSUFDekIsQ0FBQztBQUFBLE1BQ1AsT0FBTyxRQUFRLE9BQU8sS0FBSztBQUFBLElBQzdCO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixlQUFrQztBQUN0RCxRQUFJLE9BQU8sWUFBWSxTQUFTLEtBQUs7QUFDbkMsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2hDLE9BQU8sV0FBVyxRQUFRLElBQXVCLGFBQWEsWUFBWTtBQUFBLFVBQzFFLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxZQUFJLE9BQVEsUUFBTyxjQUFjLE1BQU07QUFBQSxNQUN6QyxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxRQUFJLE1BQXFCO0FBQ3pCLFFBQUk7QUFDRixZQUFNLE9BQU8sYUFBYSxRQUFRLFdBQVc7QUFBQSxJQUMvQyxRQUFRO0FBQ04sWUFBTSxZQUFZLElBQUksV0FBVyxLQUFLO0FBQUEsSUFDeEM7QUFDQSxRQUFJLENBQUMsSUFBSyxRQUFPLEVBQUUsR0FBRyxjQUFjLGNBQWMsQ0FBQyxFQUFFO0FBQ3JELFFBQUk7QUFDRixhQUFPLGNBQWMsS0FBSyxNQUFNLEdBQUcsQ0FBc0I7QUFBQSxJQUMzRCxRQUFRO0FBQ04sYUFBTyxFQUFFLEdBQUcsY0FBYyxjQUFjLENBQUMsRUFBRTtBQUFBLElBQzdDO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixnQkFBZ0IsTUFBK0I7QUFDbkUsUUFBSSxPQUFPLFlBQVksU0FBUyxLQUFLO0FBQ25DLFVBQUk7QUFDRixjQUFNLE9BQU8sV0FBVyxRQUFRLElBQUksYUFBYSxJQUFJO0FBQ3JEO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxVQUFNLGFBQWEsS0FBSyxVQUFVLElBQUk7QUFDdEMsUUFBSTtBQUNGLGFBQU8sYUFBYSxRQUFRLGFBQWEsVUFBVTtBQUFBLElBQ3JELFFBQVE7QUFDTixrQkFBWSxJQUFJLGFBQWEsVUFBVTtBQUFBLElBQ3pDO0FBQUEsRUFDRjtBQUVPLFdBQVMsa0JBQTJCO0FBQ3pDLFFBQUk7QUFDRixhQUFPLE9BQU8sV0FBVyxtQkFBbUIsRUFBRTtBQUFBLElBQ2hELFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFTyxXQUFTLGFBQWEsS0FBSyxJQUFVO0FBQzFDLFFBQUk7QUFDRixnQkFBVSxVQUFVLEVBQUU7QUFBQSxJQUN4QixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7OztBRmhGTyxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFFckIsWUFBTSxRQUFRLEtBQUssSUFBSSxTQUFTO0FBQ2hDLFlBQU0sVUFBVSxTQUFVLENBQUM7QUFDM0IsWUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFekIsWUFBTSxjQUFjLEtBQUssSUFBSSxTQUFTO0FBQ3RDLGtCQUFZLFVBQVUsU0FBVSxHQUFHO0FBQ25DLGtCQUFZLGdCQUFnQixJQUFJLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksQ0FBQztBQUMvRCxrQkFBWSxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQ3BDLGtCQUFZLGtCQUFrQixJQUFJLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksQ0FBQztBQUVqRSxZQUFNLGNBQWMsS0FBSyxJQUFJLFNBQVM7QUFDdEMsWUFBTSxjQUFjLEtBQUssSUFDdEIsS0FBSyxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUkscUNBQXFDO0FBQUEsUUFDNUQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLEtBQUssR0FBRyxZQUFZLENBQUMsVUFBa0I7QUFDMUMsb0JBQVksTUFBTTtBQUNsQixvQkFBWSxVQUFVLFVBQVUsQ0FBQztBQUNqQyxvQkFBWSxnQkFBZ0IsSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLEdBQUcsTUFBTSxPQUFPLElBQUksQ0FBQztBQUFBLE1BQ3hFLENBQUM7QUFFRCxXQUFLLEtBQUssR0FBRyxZQUFZLE1BQU07QUFDN0Isb0JBQVksUUFBUTtBQUNwQixvQkFBWSxRQUFRO0FBQ3BCLG9CQUFZLFFBQVE7QUFBQSxNQUN0QixDQUFDO0FBR0QsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLHVDQUF1QztBQUN6RSxXQUFLLEtBQUssTUFBTSxvQkFBb0IscUNBQXFDO0FBQ3pFLFdBQUssS0FBSyxNQUFNLFdBQVcsNEJBQTRCO0FBQ3ZELFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLGVBQWUsZ0NBQWdDO0FBQy9ELFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFFbkUsV0FBSyxLQUFLLFlBQVksaUJBQWlCLHdDQUF3QztBQUFBLFFBQzdFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxTQUFlO0FBRXBCLFVBQUksQ0FBQyxLQUFLLE1BQU0sT0FBTyxtQkFBbUIsR0FBRztBQUMzQyxhQUFLLE1BQU0sT0FBTztBQUFBLFVBQ2hCLEtBQUs7QUFBQSxVQUNMLFFBQVEsS0FBSyxNQUFNLHFCQUFxQixpQkFBaUIsRUFBRSxRQUFRLENBQUMsR0FBRyxHQUFHLEdBQUcsQ0FBQyxFQUFFLENBQUM7QUFBQSxVQUNqRixXQUFXO0FBQUEsVUFDWCxRQUFRO0FBQUEsUUFDVixDQUFDO0FBQUEsTUFDSDtBQUVBLFVBQUksQ0FBQyxLQUFLLE1BQU0sT0FBTyxvQkFBb0IsR0FBRztBQUM1QyxhQUFLLE1BQU0sT0FBTztBQUFBLFVBQ2hCLEtBQUs7QUFBQSxVQUNMLFFBQVEsS0FBSyxNQUFNLHFCQUFxQixpQkFBaUIsRUFBRSxPQUFPLEdBQUcsS0FBSyxHQUFHLENBQUM7QUFBQSxVQUM5RSxXQUFXO0FBQUEsVUFDWCxRQUFRO0FBQUEsUUFDVixDQUFDO0FBQUEsTUFDSDtBQUdBLFlBQU0sY0FBd0I7QUFBQSxRQUM1QixlQUFlO0FBQUEsUUFDZixXQUFXO0FBQUEsUUFDWCxjQUFjLENBQUM7QUFBQSxRQUNmLE9BQU87QUFBQSxNQUNUO0FBQ0EsV0FBSyxTQUFTLElBQUksWUFBWSxXQUFXO0FBQ3pDLG1CQUFhLEtBQUssS0FBSztBQUV2QixtQkFBYSxFQUNWLEtBQUssQ0FBQyxXQUFXO0FBQ2hCLGFBQUssU0FBUyxJQUFJLFlBQVksTUFBTTtBQUNwQyxZQUFJLE9BQU8sU0FBUyxDQUFDLGFBQWEsUUFBUSxHQUFHO0FBQzNDLHVCQUFhLFdBQVc7QUFBQSxRQUMxQjtBQUFBLE1BQ0YsQ0FBQyxFQUNBLE1BQU0sTUFBTTtBQUFBLE1BQUMsQ0FBQztBQUVqQixXQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsSUFDL0I7QUFBQSxFQUNGOzs7QUd2R0EsTUFBQUMsaUJBQW1COzs7QUNlWixNQUFNLGdCQUFrQztBQUFBLElBQzdDLEVBQUUsV0FBVyxHQUFHLFNBQVMsR0FBRyxJQUFJLE1BQU0sT0FBTyxLQUFLO0FBQUEsSUFDbEQsRUFBRSxXQUFXLEdBQUcsU0FBUyxHQUFHLElBQUksS0FBSyxPQUFPLE1BQU07QUFBQSxJQUNsRCxFQUFFLFdBQVcsR0FBRyxTQUFTLEdBQUcsSUFBSSxHQUFLLE9BQU8sSUFBSTtBQUFBLElBQ2hELEVBQUUsV0FBVyxHQUFHLFNBQVMsR0FBRyxJQUFJLE1BQU0sT0FBTyxNQUFNO0FBQUEsSUFDbkQsRUFBRSxXQUFXLEdBQUcsU0FBUyxHQUFHLElBQUksR0FBSyxPQUFPLEtBQUs7QUFBQSxJQUNqRCxFQUFFLFdBQVcsR0FBRyxTQUFTLEdBQUcsSUFBSSxHQUFLLE9BQU8sS0FBSztBQUFBLElBQ2pELEVBQUUsV0FBVyxHQUFHLFNBQVMsR0FBRyxJQUFJLEdBQUssT0FBTyxLQUFLO0FBQUEsRUFDbkQ7QUFVTyxNQUFNLGVBQWlDO0FBQUEsSUFDNUMsRUFBRSxPQUFPLEdBQUcsT0FBTyx3QkFBcUIsY0FBYyxHQUFHLG1CQUFtQixHQUFHLElBQUksRUFBSTtBQUFBLElBQ3ZGLEVBQUUsT0FBTyxHQUFHLE9BQU8sMEJBQXVCLGNBQWMsR0FBRyxtQkFBbUIsR0FBRyxJQUFJLEVBQUk7QUFBQSxJQUN6RixFQUFFLE9BQU8sR0FBRyxPQUFPLDJCQUF3QixjQUFjLEdBQUcsbUJBQW1CLEdBQUcsSUFBSSxFQUFJO0FBQUEsSUFDMUYsRUFBRSxPQUFPLEdBQUcsT0FBTywyQkFBd0IsY0FBYyxHQUFHLG1CQUFtQixHQUFHLElBQUksRUFBSTtBQUFBLEVBQzVGO0FBV08sTUFBTSxhQUE2QjtBQUFBLElBQ3hDLEVBQUUsT0FBTyxHQUFHLE9BQU8sbUJBQWdCLGFBQWEsS0FBSyxhQUFhLEdBQUcsSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLElBQ3pGLEVBQUUsT0FBTyxHQUFHLE9BQU8sb0JBQWlCLGFBQWEsR0FBSyxhQUFhLEdBQUcsSUFBSSxHQUFLLE9BQU8sSUFBSTtBQUFBLElBQzFGLEVBQUUsT0FBTyxHQUFHLE9BQU8sb0JBQWlCLGFBQWEsR0FBSyxhQUFhLEdBQUcsSUFBSSxHQUFLLE9BQU8sSUFBSTtBQUFBLElBQzFGLEVBQUUsT0FBTyxHQUFHLE9BQU8sa0JBQWUsYUFBYSxHQUFLLGFBQWEsR0FBRyxJQUFJLEdBQUssT0FBTyxJQUFJO0FBQUEsRUFDMUY7QUFFTyxNQUFNLFNBQXdCO0FBQUEsSUFDbkM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLG1CQUFtQjtBQUFBLE1BQ25CLHFCQUFxQjtBQUFBO0FBQUEsTUFDckIscUJBQXFCO0FBQUE7QUFBQSxNQUNyQixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLG1CQUFtQjtBQUFBLE1BQ25CLG9CQUFvQjtBQUFBO0FBQUEsTUFDcEIsb0JBQW9CO0FBQUE7QUFBQSxNQUNwQixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLG1CQUFtQjtBQUFBLE1BQ25CLGtCQUFrQjtBQUFBO0FBQUEsTUFDbEIsWUFBWTtBQUFBLE1BQ1osa0JBQWtCO0FBQUE7QUFBQSxNQUNsQixjQUFjO0FBQUEsTUFDZCxVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLG1CQUFtQjtBQUFBLE1BQ25CLHFCQUFxQjtBQUFBO0FBQUEsTUFDckIsb0JBQW9CO0FBQUE7QUFBQSxNQUNwQixxQkFBcUI7QUFBQTtBQUFBLE1BQ3JCLG9CQUFvQjtBQUFBO0FBQUEsTUFDcEIsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxtQkFBbUI7QUFBQSxNQUNuQixrQkFBa0I7QUFBQTtBQUFBLE1BQ2xCLG9CQUFvQjtBQUFBO0FBQUEsTUFDcEIsWUFBWTtBQUFBLE1BQ1osa0JBQWtCO0FBQUE7QUFBQSxNQUNsQixvQkFBb0I7QUFBQTtBQUFBLE1BQ3BCLGNBQWM7QUFBQTtBQUFBLE1BQ2QsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGO0FBRU8sV0FBUyxvQkFDZCxPQUNBLGNBQ0EsYUFDQSxXQUNBLGFBQ29CO0FBQ3BCLFFBQUksVUFBVTtBQUNkLFFBQUksV0FBVztBQUNmLFFBQUksU0FBUztBQUNiLFFBQUksYUFBYTtBQUNqQixRQUFJLGNBQWM7QUFFbEIsVUFBTSxRQUFRLGNBQWMsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLGNBQWMsU0FBUyxHQUFHLFlBQVksQ0FBQyxDQUFDO0FBQ3pGLFVBQU0sU0FBUyxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxhQUFhLFNBQVMsR0FBRyxXQUFXLENBQUMsQ0FBQztBQUN2RixVQUFNLE9BQU8sV0FBVyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksV0FBVyxTQUFTLEdBQUcsU0FBUyxDQUFDLENBQUM7QUFFL0UsWUFBUSxNQUFNLGFBQWE7QUFBQSxNQUN6QixLQUFLO0FBQ0gsa0JBQVUsTUFBTTtBQUNoQixzQkFBYyxVQUFVLE1BQU0sU0FBUyxjQUFXLE1BQU0sT0FBTyxNQUFNLFFBQVEsUUFBUSxDQUFDLENBQUM7QUFDdkY7QUFBQSxNQUNGLEtBQUs7QUFDSCxtQkFBVyxPQUFPO0FBQ2xCLHNCQUFjLEdBQUcsT0FBTyxpQkFBaUIsZUFBZSxPQUFPLG9CQUFvQixJQUFJLE1BQU0sRUFBRSxNQUFNLFNBQVMsUUFBUSxDQUFDLENBQUM7QUFDeEg7QUFBQSxNQUNGLEtBQUs7QUFDSCxpQkFBUyxLQUFLO0FBQ2QscUJBQWEsY0FBYyxNQUFNO0FBQ2pDLHNCQUFjLGNBQ1YsUUFBUSxLQUFLLFlBQVksUUFBUSxDQUFDLENBQUMsOEJBQXFCLFNBQVMsWUFBWSxRQUFRLENBQUMsQ0FBQyxTQUN2RixRQUFRLEtBQUssWUFBWSxRQUFRLENBQUMsQ0FBQyxXQUFRLE9BQU8sUUFBUSxDQUFDLENBQUM7QUFDaEU7QUFBQSxNQUNGLEtBQUs7QUFDSCxrQkFBVSxNQUFNO0FBQ2hCLG1CQUFXLE9BQU87QUFDbEIsc0JBQWMsU0FBUyxRQUFRLFFBQVEsQ0FBQyxDQUFDLG9CQUFjLFNBQVMsUUFBUSxDQUFDLENBQUMsV0FBUSxVQUFVLFVBQVUsUUFBUSxDQUFDLENBQUM7QUFDaEg7QUFBQSxNQUNGLEtBQUs7QUFDSCxpQkFBUyxLQUFLO0FBQ2QsbUJBQVcsT0FBTztBQUNsQixxQkFBYSxjQUFjLE9BQU87QUFDbEMsc0JBQWMsUUFBUSxPQUFPLFFBQVEsQ0FBQyxDQUFDLG9CQUFjLFNBQVMsUUFBUSxDQUFDLENBQUMsT0FBSSxjQUFjLGdCQUFhLEVBQUUsT0FBTyxTQUFTLFdBQVcsWUFBWSxRQUFRLENBQUMsQ0FBQztBQUMxSjtBQUFBLElBQ0o7QUFFQSxVQUFNLEtBQUssS0FBSyxNQUFNLFVBQVUsV0FBVyxTQUFTLGFBQWEsR0FBRyxJQUFJO0FBQ3hFLFVBQU0saUJBQWlCLE1BQU0sY0FBYztBQUMzQyxVQUFNLGVBQWUsUUFBUSxNQUFNLGNBQWMsQ0FBQyxXQUFXO0FBQzdELFVBQU0sVUFBVSxDQUFDLGdCQUFnQixNQUFNLFlBQVksTUFBTSxNQUFNLGNBQWM7QUFDN0UsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssRUFBRSxJQUFJLEVBQUU7QUFFL0QsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsZUFBZSxNQUFNO0FBQUEsTUFDckI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDeE1PLE1BQU0sVUFBVTtBQUFBLElBQ3JCLGdCQUFnQjtBQUFBLElBQ2hCLGNBQWM7QUFBQSxJQUNkLGVBQWU7QUFBQSxJQUNmLFNBQVM7QUFBQSxJQUNULFFBQVE7QUFBQSxJQUNSLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLE1BQU07QUFBQSxJQUNOLFlBQVk7QUFBQSxJQUNaLFNBQVM7QUFBQSxJQUNULFNBQVM7QUFBQSxJQUNULGVBQWU7QUFBQSxJQUNmLFlBQVk7QUFBQSxJQUNaLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxJQUNYLFNBQVM7QUFBQSxJQUNULFlBQVk7QUFBQSxJQUNaLFFBQVE7QUFBQSxJQUNSLE1BQU07QUFBQSxFQUNSO0FBRU8sTUFBTSxlQUFlO0FBQ3JCLE1BQU0sWUFBWTtBQUVsQixXQUFTLG1CQUNkLEdBQ0EsR0FDQSxHQUNBLEdBQ0EsR0FDQSxTQUFTLElBQ1QsWUFBWSxRQUFRLGdCQUNwQixjQUFjLFFBQVEsU0FDaEI7QUFFTixNQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLE1BQUUsZ0JBQWdCLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLE1BQU07QUFHNUMsTUFBRSxVQUFVLFdBQVcsSUFBSTtBQUMzQixNQUFFLGdCQUFnQixHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU07QUFHcEMsTUFBRSxVQUFVLFVBQVUsSUFBSTtBQUMxQixNQUFFLGdCQUFnQixJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxTQUFTLENBQUMsQ0FBQztBQUd0RixNQUFFLFVBQVUsS0FBSyxhQUFhLENBQUM7QUFDL0IsTUFBRSxrQkFBa0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNO0FBR3RDLE1BQUUsVUFBVSxHQUFHLFFBQVEsTUFBTSxJQUFJO0FBQ2pDLE1BQUUsa0JBQWtCLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxTQUFTLENBQUMsQ0FBQztBQUFBLEVBQ3pFO0FBV08sV0FBUyxzQkFDZCxPQUNBLEdBQ0EsR0FDQSxHQUNBLEdBQ0EsTUFDQSxTQUNBLFNBUWlCO0FBQ2pCLFVBQU0sV0FBVyxTQUFTLFFBQVEsUUFBUTtBQUMxQyxRQUFJLGNBQWM7QUFDbEIsVUFBTSxZQUFZLFNBQVMsYUFBYSxRQUFRO0FBQ2hELFVBQU0sWUFBWSxTQUFTLGFBQWEsUUFBUTtBQUNoRCxVQUFNLFdBQVcsU0FBUyxZQUFZO0FBQ3RDLFVBQU0sYUFBYSxTQUFTLGNBQWM7QUFDMUMsVUFBTSxTQUFTLFNBQVMsVUFBVTtBQUVsQyxVQUFNLFlBQVksTUFBTSxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzFDLFVBQU0sS0FBSyxNQUFNLElBQUksU0FBUztBQUM5QixRQUFJLFlBQVk7QUFFaEIsVUFBTSxTQUFTLENBQUMsTUFBYyxVQUFVLFVBQVU7QUFDaEQsU0FBRyxNQUFNO0FBQ1QsWUFBTSxLQUFLLENBQUMsSUFBSTtBQUNoQixZQUFNLEtBQUssQ0FBQyxJQUFJLEtBQUssVUFBVSxJQUFJO0FBQ25DLFNBQUcsVUFBVSxTQUFVLFVBQVUsT0FBTyxHQUFHO0FBQzNDLFNBQUcsZ0JBQWdCLEtBQUssR0FBRyxNQUFNLFVBQVUsSUFBSSxJQUFJLEdBQUcsR0FBRyxNQUFNO0FBQy9ELFNBQUcsVUFBVSxNQUFNLFlBQVksSUFBSSxJQUFJO0FBQ3ZDLFNBQUcsZ0JBQWdCLElBQUksSUFBSSxHQUFHLEdBQUcsTUFBTTtBQUN2QyxTQUFHLFVBQVUsR0FBRyxRQUFRLFNBQVMsWUFBWSxJQUFJLEdBQUc7QUFDcEQsU0FBRyxrQkFBa0IsSUFBSSxJQUFJLEdBQUcsR0FBRyxNQUFNO0FBQ3pDLFNBQUcsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUM5QixTQUFHLGtCQUFrQixLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsU0FBUyxDQUFDLENBQUM7QUFBQSxJQUM1RTtBQUVBLFdBQU8sV0FBVztBQUVsQixVQUFNLFFBQVEsTUFBTSxJQUNqQixLQUFLLEdBQUcsR0FBRyxNQUFNO0FBQUEsTUFDaEI7QUFBQSxNQUNBO0FBQUEsTUFDQSxPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxPQUFPO0FBQUEsSUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGNBQVUsSUFBSSxDQUFDLElBQUksS0FBSyxDQUFDO0FBQ3pCLGNBQVUsUUFBUSxHQUFHLENBQUM7QUFDdEIsY0FBVSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFaEQsY0FBVSxHQUFHLGVBQWUsTUFBTTtBQUNoQyxVQUFJLENBQUMsVUFBVztBQUNoQixhQUFPLFdBQVcsS0FBSztBQUFBLElBQ3pCLENBQUM7QUFFRCxjQUFVLEdBQUcsY0FBYyxNQUFNO0FBQy9CLGFBQU8sYUFBYSxLQUFLO0FBQUEsSUFDM0IsQ0FBQztBQUVELGNBQVUsR0FBRyxlQUFlLE1BQU07QUFDaEMsVUFBSSxDQUFDLFVBQVc7QUFDaEIsYUFBTyxXQUFXLElBQUk7QUFDdEIsWUFBTSxLQUFLLENBQUM7QUFBQSxJQUNkLENBQUM7QUFFRCxjQUFVLEdBQUcsYUFBYSxNQUFNO0FBQzlCLFVBQUksQ0FBQyxVQUFXO0FBQ2hCLGFBQU8sYUFBYSxLQUFLO0FBQ3pCLFlBQU0sS0FBSyxDQUFDO0FBQ1osY0FBUTtBQUFBLElBQ1YsQ0FBQztBQUVELFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFdBQVcsU0FBa0I7QUFDM0Isb0JBQVk7QUFDWixjQUFNLFNBQVMsVUFBVSxJQUFJLElBQUk7QUFDakMsZUFBTyxhQUFhLEtBQUs7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUSxVQUFrQjtBQUN4QixjQUFNLFFBQVEsUUFBUTtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxRQUFRLE1BQWM7QUFDcEIsc0JBQWM7QUFDZCxlQUFPLGFBQWEsS0FBSztBQUFBLE1BQzNCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRmxKQSxNQUFNLFVBQVU7QUFDaEIsTUFBTSxVQUFVO0FBQ2hCLE1BQU0sV0FBVztBQUNqQixNQUFNLGVBQWU7QUFDckIsTUFBTSxnQkFBZ0I7QUFRZixNQUFNLFlBQU4sY0FBd0IsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEMsYUFBYTtBQUFBLElBQ2I7QUFBQSxJQUNBLFFBQVE7QUFBQSxJQUNSLGlCQUFpQjtBQUFBLElBQ2pCLGdCQUFnQjtBQUFBLElBQ2hCLGNBQW9FO0FBQUE7QUFBQSxJQUdwRSxlQUFlO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFDZCxZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxrQkFBa0I7QUFBQSxJQUNsQjtBQUFBO0FBQUEsSUFHQSxlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFDZCxjQUFjO0FBQUEsSUFDZCxnQkFBZ0I7QUFBQSxJQUNoQixVQUFVO0FBQUEsSUFDVixjQUFjO0FBQUEsSUFDZCxrQkFBa0I7QUFBQTtBQUFBLElBR2xCLGtCQUFrQjtBQUFBLElBQ2xCLGVBQWU7QUFBQTtBQUFBLElBR2Y7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsZUFBMkMsQ0FBQztBQUFBLElBQzVDLGVBQTJDLENBQUM7QUFBQSxJQUM1QyxXQUF3QyxDQUFDO0FBQUE7QUFBQSxJQUd6QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsYUFBYTtBQUFBO0FBQUEsSUFHYjtBQUFBO0FBQUEsSUFHQSxnQkFTRixDQUFDO0FBQUEsSUFFQztBQUFBLElBRVIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFTyxLQUFLLE1BQTRCO0FBQ3RDLFlBQU0sY0FBYyxNQUFNLFdBQVc7QUFDckMsV0FBSyxhQUFhLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxPQUFPLFNBQVMsR0FBRyxjQUFjLENBQUMsQ0FBQztBQUMxRSxXQUFLLFFBQVEsT0FBTyxLQUFLLFVBQVU7QUFDbkMsV0FBSyxRQUFRLE1BQU0sU0FBUztBQUM1QixXQUFLLGlCQUFpQixNQUFNLGtCQUFrQjtBQUM5QyxXQUFLLGdCQUFnQixLQUFLLE1BQU07QUFDaEMsV0FBSyxjQUFjO0FBRW5CLFdBQUssZUFBZSxLQUFLLE1BQU0sdUJBQXVCO0FBQ3RELFdBQUssY0FBYyxLQUFLLE1BQU0sc0JBQXNCO0FBQ3BELFdBQUssWUFBWSxLQUFLLE1BQU0sb0JBQW9CO0FBQ2hELFdBQUssY0FBYztBQUNuQixXQUFLLGtCQUFrQjtBQUV2QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssY0FBYztBQUNuQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFVBQVU7QUFDZixXQUFLLGNBQWM7QUFDbkIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssYUFBYTtBQUVsQixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssYUFBYTtBQUNsQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFHOUMsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLFVBQVUsR0FBRyxVQUFVLEdBQUcsZ0JBQWdCLEVBQUUsU0FBUyxDQUFDO0FBQ3BGLFdBQUssV0FBVyxLQUFLLElBQ2xCLE1BQU0sTUFBTSxLQUFLLGtCQUFrQixFQUNuQyxlQUFlLEtBQUssR0FBRyxFQUN2QixTQUFTLENBQUM7QUFHYixXQUFLLFVBQVUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDN0MsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBQy9DLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUNoRCxXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDbkQsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBRWxELFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssWUFBWTtBQUNqQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxXQUFXO0FBRWhCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssWUFBWTtBQUNqQixXQUFLLFdBQVc7QUFHaEIsV0FBSyxVQUFVLEtBQUssTUFBTSxVQUFVLENBQUc7QUFHdkMsV0FBSyxZQUFZLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQ3BELFdBQUssZ0JBQWdCLENBQUMsYUFBa0M7QUFDdEQsYUFBSyxZQUFZLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxNQUNsRDtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBQzFDLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxZQUFJLEtBQUssZUFBZTtBQUN0QixlQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUFBLFFBQzdDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsbUJBQTZDO0FBRW5ELFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sSUFBSSxRQUFRLE9BQU8sUUFBUSxLQUFLLE1BQU07QUFDNUMsYUFBTyxFQUFFLEdBQUcsS0FBSyxFQUFFO0FBQUEsSUFDckI7QUFBQSxJQUVRLGVBQWUsT0FBdUI7QUFDNUMsWUFBTSxVQUFVLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxjQUFjLFNBQVMsR0FBRyxLQUFLLENBQUM7QUFDckUsYUFBTyxnQkFBZ0IsZ0JBQWdCLGdCQUFnQixjQUFjLE9BQU8sRUFBRTtBQUFBLElBQ2hGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFHUixRQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLFFBQUUsU0FBUyxHQUFHLFVBQVUsU0FBUyxFQUFFO0FBQ25DLFFBQUUsVUFBVSxLQUFLLFFBQVEsU0FBUyxJQUFJO0FBQ3RDLFFBQUUsWUFBWSxHQUFHLFVBQVUsU0FBUyxRQUFRO0FBRzVDLFFBQUUsVUFBVSxHQUFHLFFBQVEsUUFBUSxJQUFJO0FBQ25DLGVBQVMsSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUk7QUFDbkMsVUFBRSxZQUFZLEdBQUcsSUFBSSxHQUFHLFFBQVE7QUFBQSxNQUNsQztBQUNBLGVBQVMsSUFBSSxLQUFLLEtBQUssVUFBVSxLQUFLLElBQUk7QUFDeEMsVUFBRSxZQUFZLEtBQUssR0FBRyxLQUFLLENBQUM7QUFBQSxNQUM5QjtBQUdBLFFBQUUsVUFBVSxHQUFHLFFBQVEsUUFBUSxJQUFJO0FBQ25DLGVBQVMsSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUk7QUFDbkMsVUFBRSxZQUFZLEdBQUcsV0FBVyxHQUFHLEdBQUcsV0FBVyxDQUFDO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxPQUFPLEtBQUssTUFBTTtBQUN4QixZQUFNLFdBQVcsU0FBUyxXQUFXLFNBQVM7QUFDOUMsWUFBTSxZQUNKLFNBQVMsWUFBWSxTQUFTLDJCQUEyQixTQUFTO0FBQ3BFLFlBQU0sV0FBVyxRQUFRLEtBQUssTUFBTSxVQUFVO0FBRzlDLFlBQU0sU0FBUyxLQUFLLGlCQUFpQjtBQUNyQyxXQUFLLElBQ0YsS0FBSyxPQUFPLEdBQUcsT0FBTyxHQUFHLGdCQUFnQjtBQUFBLFFBQ3hDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLFFBQ2pCLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLENBQUM7QUFHYixXQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sS0FBSyxXQUFXLElBQUksYUFBYSxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsQ0FBQztBQUM3RixXQUFLLGtCQUFrQixLQUFLLElBQ3pCLEtBQUssS0FBSyxXQUFXLElBQUksR0FBRyxLQUFLLE1BQU0sV0FBVyxNQUFNO0FBQUEsUUFDdkQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLFVBQUksVUFBVTtBQUNaLGFBQUssYUFBYSxLQUFLLElBQ3BCLE1BQU0sS0FBSyxXQUFXLElBQUksYUFBYSxFQUN2QyxlQUFlLGdCQUFnQixlQUFlLElBQUksRUFBRSxFQUNwRCxTQUFTLENBQUM7QUFFYixhQUFLLGdCQUFnQixLQUFLLElBQ3ZCLE1BQU0sS0FBSyxlQUFlLEtBQUssWUFBWSxHQUFHLFdBQVcsSUFBSSxlQUFlLEVBQzVFLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQyxFQUNWLGVBQWUsRUFBRSxlQUFlLE1BQU0sV0FBVyxNQUFNLENBQUM7QUFFM0QsYUFBSyxjQUFjLEdBQUcsZUFBZSxNQUFNO0FBQ3pDLGNBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGFBQWM7QUFDekQsZUFBSyxrQkFBa0I7QUFDdkIsdUJBQWEsa0JBQWtCO0FBQUEsUUFDakMsQ0FBQztBQUdELHNCQUFjLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsZ0JBQU0sS0FBSyxLQUFLLGVBQWUsR0FBRztBQUNsQyxnQkFBTSxPQUFPLEtBQUssSUFDZixLQUFLLElBQUksV0FBVyxJQUFJLElBQUksRUFBRSxFQUM5QixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFDdEMsU0FBUyxFQUFFO0FBQ2QsZUFBSyxHQUFHLGVBQWUsTUFBTTtBQUMzQixnQkFBSSxLQUFLLGdCQUFnQixhQUFhLEtBQUssYUFBYztBQUN6RCx5QkFBYSxrQkFBa0I7QUFDL0IsaUJBQUssV0FBVyxHQUFHO0FBQ25CLGlCQUFLLGtCQUFrQjtBQUFBLFVBQ3pCLENBQUM7QUFBQSxRQUNILENBQUM7QUFBQSxNQUNIO0FBR0EsVUFBSSxXQUFXO0FBQ2IsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLEtBQUssS0FBSyxJQUNiLE1BQU0sS0FBSyxLQUFLLGNBQWMsRUFDOUIsU0FBUyxJQUFJLEVBQ2IsU0FBUyxFQUFFLEVBQ1gsV0FBVyxLQUFLO0FBQ25CLGVBQUssYUFBYSxLQUFLLEVBQUU7QUFFekIsZ0JBQU0sTUFBTSxLQUFLLElBQ2QsTUFBTSxLQUFLLEtBQUssY0FBYyxFQUM5QixTQUFTLEdBQUcsRUFDWixTQUFTLEVBQUUsRUFDWCxXQUFXLEtBQUs7QUFDbkIsZUFBSyxhQUFhLEtBQUssR0FBRztBQUFBLFFBQzVCO0FBR0EsY0FBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxLQUFLLEtBQUssS0FBSyxFQUFFLEVBQ3RCLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQyxFQUN0QyxTQUFTLEVBQUU7QUFDZCxrQkFBVSxHQUFHLGVBQWUsTUFBTTtBQUNoQyxjQUFJLEtBQUssZ0JBQWdCLGFBQWEsS0FBSyxhQUFjO0FBQ3pELHVCQUFhLGtCQUFrQjtBQUMvQixlQUFLLGdCQUFnQixLQUFLLGNBQWMsS0FBSyxhQUFhLE1BQU07QUFBQSxRQUNsRSxDQUFDO0FBQUEsTUFDSDtBQUdBLFVBQUksU0FBUyxnQkFBZ0IsU0FBUyxjQUFjO0FBQ2xELG1CQUFXLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDaEMsZ0JBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxLQUFLLE9BQU8sV0FBVyxJQUFJLElBQUksRUFBRSxFQUN0QyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFDdEMsU0FBUyxFQUFFO0FBQ2QsZUFBSyxHQUFHLGVBQWUsTUFBTTtBQUMzQixnQkFBSSxLQUFLLGdCQUFnQixhQUFhLEtBQUssYUFBYztBQUN6RCx5QkFBYSxrQkFBa0I7QUFDL0IsaUJBQUssYUFBYSxHQUFHO0FBQ3JCLGlCQUFLLGVBQWU7QUFBQSxVQUN0QixDQUFDO0FBQUEsUUFDSCxDQUFDO0FBQUEsTUFDSDtBQUdBLFVBQUksVUFBVTtBQUNaLGFBQUssY0FBYyxLQUFLLElBQ3JCLE1BQU0sS0FBSyxXQUFXLElBQUksZUFBZSxFQUN6QyxTQUFTLElBQUksRUFDYixTQUFTLEVBQUUsRUFDWCxTQUFTLElBQUksRUFDYixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFekMsYUFBSyxZQUFZLEdBQUcsZUFBZSxNQUFNO0FBQ3ZDLGNBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGFBQWM7QUFDekQsdUJBQWEsa0JBQWtCO0FBQy9CLGVBQUssWUFBWTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBR0EsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sV0FBVyxLQUFLO0FBQzdDLGNBQU0sSUFBSSxLQUFLLElBQ1osT0FBTyxNQUFNLElBQUksSUFBSSxVQUFVLGlCQUFpQixDQUFDLEVBQ2pELFVBQVUsS0FBSyxDQUFDLEVBQ2hCLFNBQVMsSUFBSSxFQUNiLFNBQVMsRUFBRTtBQUNkLFVBQUUsS0FBSyxtQkFBbUI7QUFDMUIsYUFBSyxTQUFTLEtBQUssQ0FBQztBQUFBLE1BQ3RCO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBRTlDLHlCQUFtQixRQUFRLElBQUksR0FBRyxNQUFNLElBQUksSUFBSSxRQUFRLGNBQWM7QUFHdEUsWUFBTSxVQUFVO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNO0FBQ0osZ0JBQU0sT0FBTyxLQUFLLGFBQWEsSUFBSSxLQUFLLGFBQWEsT0FBTztBQUM1RCxlQUFLLFlBQVksSUFBSTtBQUFBLFFBQ3ZCO0FBQUEsUUFDQSxFQUFFLFVBQVUsUUFBUSxRQUFRLEVBQUU7QUFBQSxNQUNoQztBQUNBLGNBQVEsVUFBVSxTQUFTLEVBQUU7QUFFN0IsV0FBSyxJQUNGLEtBQUssS0FBSyxJQUFJLEtBQUssTUFBTSxPQUFPO0FBQUEsUUFDL0IsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUVkLFlBQU0sVUFBVTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTTtBQUNKLGdCQUFNLFFBQVMsS0FBSyxhQUFhLEtBQUssT0FBTyxTQUFVO0FBQ3ZELGVBQUssWUFBWSxJQUFJO0FBQUEsUUFDdkI7QUFBQSxRQUNBLEVBQUUsVUFBVSxRQUFRLFFBQVEsRUFBRTtBQUFBLE1BQ2hDO0FBQ0EsY0FBUSxVQUFVLFNBQVMsRUFBRTtBQUc3QixXQUFLLElBQ0YsS0FBSyxLQUFLLElBQUksb0JBQW9CO0FBQUEsUUFDakMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHLEVBQ2hCLFNBQVMsRUFBRTtBQUVkLFdBQUssY0FBYyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNsRCxXQUFLLFlBQVksS0FBSyxJQUNuQixLQUFLLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLGFBQWEsQ0FBQyxLQUFLO0FBQUEsUUFDbEQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssS0FBSyxJQUFJLFVBQVUsS0FBSyxLQUFLLElBQUk7QUFBQSxRQUNyQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPLFFBQVE7QUFBQSxNQUNqQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxlQUFlO0FBQUEsUUFDbEI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxpQkFBYyxLQUFLLGNBQWM7QUFBQSxRQUNqQyxNQUFNLEtBQUssd0JBQXdCO0FBQUEsUUFDbkM7QUFBQSxVQUNFLE1BQU0sUUFBUTtBQUFBLFVBQ2QsV0FBVyxRQUFRO0FBQUEsVUFDbkIsV0FBVztBQUFBLFVBQ1gsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxNQUNGO0FBQ0EsV0FBSyxhQUFhLFVBQVUsU0FBUyxFQUFFO0FBRXZDLFlBQU0sV0FBVztBQUFBLFFBQ2Y7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTSxLQUFLLGlCQUFpQjtBQUFBLFFBQzVCO0FBQUEsVUFDRSxNQUFNLFFBQVE7QUFBQSxVQUNkLFdBQVcsUUFBUTtBQUFBLFVBQ25CLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUNBLGVBQVMsVUFBVSxTQUFTLEVBQUU7QUFFOUIsV0FBSyxVQUFVO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLGFBQWEsUUFBUSxJQUFJLGNBQWM7QUFBQSxRQUN2QyxNQUFNO0FBQ0osdUJBQWEsa0JBQWtCO0FBQy9CLGdCQUFNLFFBQVEsYUFBYSxXQUFXO0FBQ3RDLGVBQUssUUFBUSxRQUFRLFFBQVEsY0FBYyxVQUFVO0FBQ3JELGdCQUFNLE9BQU8sS0FBSyxTQUFTLElBQUksVUFBVTtBQUN6QyxjQUFJLE1BQU07QUFDUixpQkFBSyxRQUFRO0FBQ2IsNEJBQWdCLElBQUksRUFBRSxNQUFNLE1BQU07QUFBQSxZQUFDLENBQUM7QUFBQSxVQUN0QztBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxNQUFNLFFBQVE7QUFBQSxVQUNkLFdBQVcsUUFBUTtBQUFBLFVBQ25CLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUNBLFdBQUssUUFBUSxVQUFVLFNBQVMsRUFBRTtBQUFBLElBQ3BDO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxVQUFVLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBRS9DLGNBQVEsVUFBVSxRQUFRLFFBQVEsQ0FBQztBQUNuQyxjQUFRLFVBQVUsS0FBSyxRQUFRLFNBQVMsQ0FBQztBQUN6QyxjQUFRLGdCQUFnQixJQUFJLEtBQUssSUFBSSxLQUFLLENBQUM7QUFDM0MsY0FBUSxrQkFBa0IsSUFBSSxLQUFLLElBQUksS0FBSyxDQUFDO0FBQzdDLGNBQVEsZ0JBQWdCLE1BQU0sS0FBSyxJQUFJLEtBQUssQ0FBQztBQUM3QyxjQUFRLGtCQUFrQixNQUFNLEtBQUssSUFBSSxLQUFLLENBQUM7QUFFL0MseUJBQW1CLFNBQVMsSUFBSSxLQUFLLE1BQU0sS0FBSyxJQUFJLFFBQVEsY0FBYztBQUcxRSxjQUFRLFVBQVUsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUMzQyxjQUFRLFlBQVksS0FBSyxLQUFLLEtBQUssR0FBRztBQUN0QyxjQUFRLFlBQVksTUFBTSxLQUFLLE1BQU0sR0FBRztBQUd4QyxXQUFLLGVBQWUsS0FBSyxJQUN0QixLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssU0FBUyxLQUFLLElBQ2hCLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxRQUNqQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPLFFBQVE7QUFBQSxNQUNqQixDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBRWQsV0FBSyxjQUFjLEtBQUssSUFDckIsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU8sUUFBUTtBQUFBLE1BQ2pCLENBQUMsRUFDQSxTQUFTLEVBQUU7QUFFZCxXQUFLLGFBQWEsS0FBSyxJQUNwQixLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFNBQVMsRUFBRTtBQUVkLFdBQUssZUFBZSxLQUFLLElBQ3RCLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxRQUNqQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPLFFBQVE7QUFBQSxNQUNqQixDQUFDLEVBQ0EsU0FBUyxFQUFFO0FBR2QsV0FBSyxxQkFBcUI7QUFHMUIsV0FBSyxXQUFXO0FBQUEsUUFDZDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNLEtBQUssYUFBYTtBQUFBLFFBQ3hCO0FBQUEsVUFDRSxNQUFNLFFBQVE7QUFBQSxVQUNkLFdBQVcsUUFBUTtBQUFBLFVBQ25CLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUNBLFdBQUssU0FBUyxVQUFVLFNBQVMsRUFBRTtBQUFBLElBQ3JDO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsWUFBTSxPQUFPLEtBQUssTUFBTTtBQUV4QixZQUFNLGdCQUFnQixDQUFDLEdBQVcsU0FBaUI7QUFDakQsYUFBSyxJQUNGLEtBQUssR0FBRyxLQUFLLE1BQU07QUFBQSxVQUNsQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPLFFBQVE7QUFBQSxRQUNqQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQUEsTUFDaEI7QUFFQSxVQUFJLFNBQVMsU0FBUztBQUNwQixzQkFBYyxLQUFLLHVDQUF1QztBQUMxRCw4QkFBc0IsTUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLHFCQUFnQixNQUFNO0FBQ25FLGVBQUssV0FBVyxLQUFLLGVBQWUsQ0FBQztBQUFBLFFBQ3ZDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUN4Qiw4QkFBc0IsTUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLHNCQUFpQixNQUFNO0FBQ3BFLGVBQUssV0FBVyxLQUFLLGVBQWUsQ0FBQztBQUFBLFFBQ3ZDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUFBLE1BQzFCLFdBQVcsU0FBUyxVQUFVO0FBQzVCLHNCQUFjLEtBQUssMENBQTBDO0FBQzdELDhCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksc0JBQWlCLE1BQU07QUFDcEUsZUFBSyxlQUFlLEtBQUssY0FBYyxDQUFDO0FBQUEsUUFDMUMsQ0FBQyxFQUFFLFVBQVUsU0FBUyxFQUFFO0FBQ3hCLDhCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksY0FBYyxNQUFNO0FBQ2pFLGVBQUssZUFBZSxLQUFLLGNBQWMsQ0FBQztBQUFBLFFBQzFDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUFBLE1BQzFCLFdBQVcsU0FBUyxjQUFjO0FBQ2hDLHNCQUFjLEtBQUssbUJBQW1CO0FBQ3RDLDhCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksV0FBVyxNQUFNO0FBQzlELGVBQUssYUFBYSxLQUFLLFlBQVksQ0FBQztBQUFBLFFBQ3RDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUN4Qiw4QkFBc0IsTUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLGlCQUFZLE1BQU07QUFDL0QsZUFBSyxhQUFhLEtBQUssWUFBWSxDQUFDO0FBQUEsUUFDdEMsQ0FBQyxFQUFFLFVBQVUsU0FBUyxFQUFFO0FBRXhCLHNCQUFjLEtBQUssZUFBZTtBQUNsQyxhQUFLLFdBQVc7QUFBQSxVQUNkO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBLE1BQU0sS0FBSyxZQUFZO0FBQUEsVUFDdkIsRUFBRSxNQUFNLFFBQVEsY0FBYyxXQUFXLFFBQVEsWUFBWSxVQUFVLE9BQU87QUFBQSxRQUNoRjtBQUNBLGFBQUssU0FBUyxVQUFVLFNBQVMsRUFBRTtBQUFBLE1BQ3JDLFdBQVcsU0FBUyx5QkFBeUI7QUFDM0Msc0JBQWMsS0FBSyxpQkFBaUI7QUFDcEMsOEJBQXNCLE1BQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxlQUFVLE1BQU07QUFDN0QsZUFBSyxXQUFXLEtBQUssZUFBZSxDQUFDO0FBQUEsUUFDdkMsQ0FBQyxFQUFFLFVBQVUsU0FBUyxFQUFFO0FBQ3hCLDhCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksZ0JBQVcsTUFBTTtBQUM5RCxlQUFLLFdBQVcsS0FBSyxlQUFlLENBQUM7QUFBQSxRQUN2QyxDQUFDLEVBQUUsVUFBVSxTQUFTLEVBQUU7QUFFeEIsc0JBQWMsS0FBSyxjQUFjO0FBQ2pDLDhCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksZUFBVSxNQUFNO0FBQzdELGVBQUssZUFBZSxLQUFLLGNBQWMsQ0FBQztBQUFBLFFBQzFDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUN4Qiw4QkFBc0IsTUFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLFVBQVUsTUFBTTtBQUM3RCxlQUFLLGVBQWUsS0FBSyxjQUFjLENBQUM7QUFBQSxRQUMxQyxDQUFDLEVBQUUsVUFBVSxTQUFTLEVBQUU7QUFBQSxNQUMxQixXQUFXLFNBQVMsY0FBYztBQUNoQyxzQkFBYyxLQUFLLE1BQU07QUFDekIsOEJBQXNCLE1BQU0sS0FBSyxLQUFLLElBQUksSUFBSSxVQUFLLE1BQU07QUFDdkQsZUFBSyxhQUFhLEtBQUssWUFBWSxDQUFDO0FBQUEsUUFDdEMsQ0FBQyxFQUFFLFVBQVUsU0FBUyxFQUFFO0FBQ3hCLDhCQUFzQixNQUFNLEtBQUssS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNO0FBQ3ZELGVBQUssYUFBYSxLQUFLLFlBQVksQ0FBQztBQUFBLFFBQ3RDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUV4QixzQkFBYyxLQUFLLFNBQVM7QUFDNUIsOEJBQXNCLE1BQU0sS0FBSyxLQUFLLElBQUksSUFBSSxVQUFLLE1BQU07QUFDdkQsZUFBSyxlQUFlLEtBQUssY0FBYyxDQUFDO0FBQUEsUUFDMUMsQ0FBQyxFQUFFLFVBQVUsU0FBUyxFQUFFO0FBQ3hCLDhCQUFzQixNQUFNLEtBQUssS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNO0FBQ3ZELGVBQUssZUFBZSxLQUFLLGNBQWMsQ0FBQztBQUFBLFFBQzFDLENBQUMsRUFBRSxVQUFVLFNBQVMsRUFBRTtBQUV4QixzQkFBYyxLQUFLLGdCQUFnQjtBQUNuQyxhQUFLLFdBQVc7QUFBQSxVQUNkO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBLE1BQU0sS0FBSyxZQUFZO0FBQUEsVUFDdkIsRUFBRSxNQUFNLFFBQVEsY0FBYyxXQUFXLFFBQVEsWUFBWSxVQUFVLE9BQU87QUFBQSxRQUNoRjtBQUNBLGFBQUssU0FBUyxVQUFVLFNBQVMsRUFBRTtBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFVBQVUsVUFBVSxHQUFHLEdBQUcsRUFBRSxTQUFTLEVBQUUsRUFBRSxTQUFTLENBQUM7QUFDbEYsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTO0FBQ2pDLFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU8sUUFBUTtBQUFBLFFBQ2YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLGVBQWUsSUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLFNBQVMsQ0FBQztBQUFBLElBQ3hEO0FBQUEsSUFFUSxVQUFVLFNBQWlCLFdBQVcsS0FBVztBQUN2RCxXQUFLLFVBQVUsUUFBUSxPQUFPO0FBQzlCLFlBQU0sT0FBTztBQUNiLFlBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLFVBQVUsUUFBUSxPQUFPLENBQUMsQ0FBQztBQUN0RSxZQUFNLElBQUk7QUFDVixXQUFLLFFBQVEsTUFBTTtBQUNuQix5QkFBbUIsS0FBSyxTQUFTLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxHQUFHLFFBQVEsY0FBYztBQUNoRixXQUFLLGVBQWUsU0FBUyxDQUFDO0FBQzlCLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLGdCQUFnQixhQUFhLEtBQUssYUFBYztBQUN6RCxZQUFJLENBQUMsUUFBUSxRQUFRO0FBQ25CLGVBQUssa0JBQWtCO0FBQ3ZCLGVBQUssZUFBZTtBQUNwQjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLEtBQUssUUFBUTtBQUVuQixZQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGNBQUksVUFBVSxLQUFLO0FBQ25CLGNBQUksV0FBVztBQUNmLHdCQUFjLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsa0JBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLGVBQWUsR0FBRyxDQUFDO0FBQ2hELGdCQUFJLElBQUksVUFBVTtBQUNoQix5QkFBVztBQUNYLHdCQUFVO0FBQUEsWUFDWjtBQUFBLFVBQ0YsQ0FBQztBQUNELGNBQUksWUFBWSxLQUFLLGNBQWM7QUFDakMsaUJBQUssV0FBVyxPQUFPO0FBQUEsVUFDekI7QUFBQSxRQUNGLFdBQVcsS0FBSyxjQUFjO0FBQzVCLGNBQUksVUFBVSxLQUFLO0FBQ25CLGNBQUksV0FBVztBQUNmLHFCQUFXLFFBQVEsQ0FBQyxNQUFNLFFBQVE7QUFDaEMsa0JBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxLQUFLLEtBQUs7QUFDbEMsZ0JBQUksSUFBSSxVQUFVO0FBQ2hCLHlCQUFXO0FBQ1gsd0JBQVU7QUFBQSxZQUNaO0FBQUEsVUFDRixDQUFDO0FBQ0QsY0FBSSxZQUFZLEtBQUssV0FBVztBQUM5QixpQkFBSyxhQUFhLE9BQU87QUFBQSxVQUMzQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxhQUFhLE1BQU07QUFDL0IsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxlQUFlO0FBQUEsTUFDdEIsQ0FBQztBQUVELFlBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsVUFBSSxDQUFDLEdBQUk7QUFFVCxTQUFHLEdBQUcsaUJBQWlCLE1BQU07QUFDM0IscUJBQWEsa0JBQWtCO0FBQy9CLFlBQUksS0FBSyxnQkFBZ0IsV0FBVztBQUNsQyxlQUFLLGFBQWE7QUFBQSxRQUNwQixXQUFXLEtBQUssZ0JBQWdCLGlCQUFpQjtBQUMvQyxlQUFLLGlCQUFpQjtBQUFBLFFBQ3hCLFdBQVcsS0FBSyxnQkFBZ0IsWUFBWTtBQUMxQyxlQUFLLG9CQUFvQjtBQUFBLFFBQzNCLFdBQVcsS0FBSyxnQkFBZ0IsV0FBVztBQUN6QyxlQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsUUFDL0I7QUFBQSxNQUNGLENBQUM7QUFFRCxTQUFHLEdBQUcsaUJBQWlCLE1BQU07QUFDM0IscUJBQWEsa0JBQWtCO0FBQy9CLFlBQUksS0FBSyxnQkFBZ0IsV0FBVztBQUNsQyxlQUFLLGFBQWE7QUFBQSxRQUNwQixXQUFXLEtBQUssZ0JBQWdCLGlCQUFpQjtBQUMvQyxlQUFLLGlCQUFpQjtBQUFBLFFBQ3hCLFdBQVcsS0FBSyxnQkFBZ0IsWUFBWTtBQUMxQyxlQUFLLG9CQUFvQjtBQUFBLFFBQzNCO0FBQUEsTUFDRixDQUFDO0FBRUQsU0FBRyxHQUFHLGdCQUFnQixNQUFNLEtBQUssY0FBYyxFQUFFLENBQUM7QUFDbEQsU0FBRyxHQUFHLGFBQWEsTUFBTSxLQUFLLGNBQWMsRUFBRSxDQUFDO0FBQy9DLFNBQUcsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLGNBQWMsQ0FBQyxDQUFDO0FBQ2xELFNBQUcsR0FBRyxhQUFhLE1BQU0sS0FBSyxjQUFjLENBQUMsQ0FBQztBQUM5QyxTQUFHLEdBQUcsY0FBYyxNQUFNLEtBQUssZ0JBQWdCLENBQUMsQ0FBQztBQUNqRCxTQUFHLEdBQUcsYUFBYSxNQUFNLEtBQUssZ0JBQWdCLENBQUMsQ0FBQztBQUNoRCxTQUFHLEdBQUcsZ0JBQWdCLE1BQU0sS0FBSyxnQkFBZ0IsRUFBRSxDQUFDO0FBQ3BELFNBQUcsR0FBRyxhQUFhLE1BQU0sS0FBSyxnQkFBZ0IsRUFBRSxDQUFDO0FBQ2pELFNBQUcsR0FBRyxhQUFhLE1BQU07QUFDdkIsWUFBSSxLQUFLLE1BQU0sV0FBWSxNQUFLLFlBQVk7QUFBQSxNQUM5QyxDQUFDO0FBQ0QsU0FBRyxHQUFHLGFBQWEsTUFBTSxLQUFLLHdCQUF3QixDQUFDO0FBQ3ZELFNBQUcsR0FBRyxhQUFhLE1BQU07QUFDdkIsWUFBSSxLQUFLLGdCQUFnQixXQUFXO0FBQ2xDLGVBQUssaUJBQWlCO0FBQUEsUUFDeEIsV0FBVyxLQUFLLGdCQUFnQixZQUFZO0FBQzFDLGVBQUssb0JBQW9CO0FBQUEsUUFDM0I7QUFBQSxNQUNGLENBQUM7QUFDRCxTQUFHLEdBQUcsYUFBYSxNQUFNO0FBQ3ZCLGNBQU0sUUFBUSxhQUFhLFdBQVc7QUFDdEMsYUFBSyxRQUFRLFFBQVEsUUFBUSxjQUFjLFVBQVU7QUFBQSxNQUN2RCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsY0FBYyxPQUFxQjtBQUN6QyxVQUFJLEtBQUssZ0JBQWdCLGFBQWEsS0FBSyxhQUFjO0FBQ3pELG1CQUFhLGtCQUFrQjtBQUMvQixVQUFJLEtBQUssTUFBTSxnQkFBZ0IsV0FBVyxLQUFLLE1BQU0sZ0JBQWdCLHlCQUF5QjtBQUM1RixhQUFLLFdBQVcsS0FBSyxlQUFlLEtBQUs7QUFBQSxNQUMzQyxXQUFXLEtBQUssTUFBTSxnQkFBZ0IsVUFBVTtBQUM5QyxhQUFLLGVBQWUsS0FBSyxjQUFjLEtBQUs7QUFBQSxNQUM5QyxPQUFPO0FBQ0wsYUFBSyxhQUFhLEtBQUssWUFBWSxLQUFLO0FBQUEsTUFDMUM7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBZ0IsT0FBcUI7QUFDM0MsVUFBSSxLQUFLLGdCQUFnQixhQUFhLEtBQUssYUFBYztBQUN6RCxtQkFBYSxrQkFBa0I7QUFDL0IsVUFDRSxLQUFLLE1BQU0sZ0JBQWdCLFlBQzNCLEtBQUssTUFBTSxnQkFBZ0IsMkJBQzNCLEtBQUssTUFBTSxnQkFBZ0IsY0FDM0I7QUFDQSxhQUFLLGVBQWUsS0FBSyxjQUFjLEtBQUs7QUFBQSxNQUM5QztBQUFBLElBQ0Y7QUFBQSxJQUVRLFdBQVcsT0FBcUI7QUFDdEMsWUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxjQUFjLFNBQVMsR0FBRyxLQUFLLENBQUM7QUFDbEUsVUFBSSxTQUFTLEtBQUssYUFBYztBQUNoQyxXQUFLLGVBQWU7QUFDcEIsbUJBQWEsS0FBSyxRQUFRLE9BQU8sT0FBTyxJQUFJO0FBQzVDLG1CQUFhLEVBQUU7QUFDZixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRVEsZUFBZSxPQUFxQjtBQUMxQyxZQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLGFBQWEsU0FBUyxHQUFHLEtBQUssQ0FBQztBQUNqRSxVQUFJLFNBQVMsS0FBSyxZQUFhO0FBQy9CLFdBQUssY0FBYztBQUNuQixtQkFBYSxLQUFLLFFBQVEsT0FBTyxPQUFPLElBQUk7QUFDNUMsbUJBQWEsRUFBRTtBQUNmLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFUSxhQUFhLE9BQXFCO0FBQ3hDLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksV0FBVyxTQUFTLEdBQUcsS0FBSyxDQUFDO0FBQy9ELFVBQUksU0FBUyxLQUFLLFVBQVc7QUFDN0IsV0FBSyxZQUFZO0FBQ2pCLG1CQUFhLEtBQUssUUFBUSxPQUFPLE9BQU8sSUFBSTtBQUM1QyxtQkFBYSxFQUFFO0FBQ2YsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFVBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGdCQUFnQixDQUFDLEtBQUssTUFBTSxXQUFZO0FBQ25GLFdBQUssY0FBYyxDQUFDLEtBQUs7QUFDekIsbUJBQWEsS0FBSyxLQUFLLGNBQWMsVUFBVSxRQUFRLElBQUk7QUFDM0QsbUJBQWEsRUFBRTtBQUNmLFVBQUksS0FBSyxlQUFlLEtBQUssYUFBYTtBQUN4QyxhQUFLLFVBQVUsS0FBSyxZQUFZLEdBQUcsS0FBSyxZQUFZLEdBQUcsSUFBSSxRQUFRO0FBQUEsTUFDckU7QUFDQSxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFVBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGFBQWM7QUFDekQsV0FBSyxlQUFlLEtBQUssTUFBTSx1QkFBdUI7QUFDdEQsV0FBSyxjQUFjLEtBQUssTUFBTSxzQkFBc0I7QUFDcEQsV0FBSyxZQUFZLEtBQUssTUFBTSxvQkFBb0I7QUFDaEQsV0FBSyxjQUFjO0FBQ25CLG1CQUFhLEtBQUssV0FBVztBQUM3QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVk7QUFDakIsV0FBSyxVQUFVLDRDQUE0QyxHQUFHO0FBQUEsSUFDaEU7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxVQUFJLEtBQUssZ0JBQWdCLGFBQWEsS0FBSyxhQUFjO0FBQ3pELFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxVQUFVLEtBQUssTUFBTSxVQUFVLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLHFCQUFhLEtBQUssVUFBVSxHQUFHO0FBQy9CLGFBQUssVUFBVSxtQ0FBbUMsQ0FBRztBQUNyRDtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGFBQWEsUUFBUSxpQkFBYyxLQUFLLGNBQWMsRUFBRTtBQUM3RCxtQkFBYSxLQUFLLGFBQWEsSUFBSTtBQUNuQyxtQkFBYSxFQUFFO0FBQ2YsV0FBSyxVQUFVLHFCQUFxQixLQUFLLE1BQU0sUUFBUSxJQUFJLENBQUc7QUFDOUQsV0FBSyxZQUFZO0FBQ2pCLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxVQUFVO0FBQUEsUUFDYixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUDtBQUVBLFdBQUssYUFBYTtBQUFBLFFBQ2hCLGVBQWUsS0FBSyxNQUFNLFdBQVcsMkJBQXNCLEtBQUssTUFBTSxTQUFTO0FBQUEsTUFDakY7QUFDQSxXQUFLLE9BQU8sUUFBUSx5QkFBeUIsS0FBSyxRQUFRLEdBQUcsUUFBUSxDQUFDLENBQUMsTUFBRztBQUMxRSxXQUFLLFlBQVksUUFBUSxLQUFLLFFBQVEsV0FBVztBQUVqRCxZQUFNLFlBQVksS0FBSyxRQUFRLGVBQWUsUUFBUSxDQUFDO0FBQ3ZELFVBQUksS0FBSyxRQUFRLGNBQWM7QUFDN0IsYUFBSyxXQUFXLFFBQVEsV0FBVyxTQUFTLE1BQU0sS0FBSyxRQUFRLGFBQWEsOEJBQXlCO0FBQ3JHLGFBQUssV0FBVyxTQUFTLFFBQVEsVUFBVTtBQUFBLE1BQzdDLFdBQVcsS0FBSyxRQUFRLFNBQVM7QUFDL0IsYUFBSyxXQUFXLFFBQVEsa0JBQWtCLFNBQVMsTUFBTSxLQUFLLFFBQVEsYUFBYSwyQkFBc0I7QUFDekcsYUFBSyxXQUFXLFNBQVMsUUFBUSxVQUFVO0FBQUEsTUFDN0MsT0FBTztBQUNMLGFBQUssV0FBVyxRQUFRLGtCQUFrQixTQUFTLE1BQU0sS0FBSyxRQUFRLGFBQWEsK0JBQTBCO0FBQzdHLGFBQUssV0FBVyxTQUFTLFFBQVEsVUFBVTtBQUFBLE1BQzdDO0FBRUEsWUFBTSxnQkFDSixLQUFLLE1BQU0sZ0JBQWdCLFdBQ3ZCLGdCQUFnQixLQUFLLFFBQVEsbUJBQW1CLFFBQVEsQ0FBQyxDQUFDLGdCQUMxRCxLQUFLLE1BQU0sZ0JBQWdCLGVBQ3pCLGtCQUFrQixLQUFLLFFBQVEsbUJBQW1CLFFBQVEsQ0FBQyxDQUFDLGdCQUM1RCxzQkFBc0IsS0FBSyxRQUFRLG1CQUFtQixRQUFRLENBQUMsQ0FBQztBQUN4RSxXQUFLLGFBQWEsUUFBUSxhQUFhO0FBRXZDLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGFBQUssU0FBUyxRQUFRLEtBQUssY0FBYyxxQkFBZ0IsYUFBYTtBQUN0RSxhQUFLLFNBQVMsUUFBUSxLQUFLLGNBQWMsUUFBUSxVQUFVLFFBQVEsWUFBWTtBQUMvRSxhQUFLLFNBQVMsTUFBTSxTQUFTLEtBQUssY0FBYyxZQUFZLFFBQVEsTUFBTTtBQUFBLE1BQzVFO0FBRUEsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFVBQUksS0FBSyxnQkFBZ0IsYUFBYSxLQUFLLGFBQWM7QUFDekQsbUJBQWEsa0JBQWtCO0FBQy9CLFdBQUssZUFBZTtBQUNwQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxlQUFlLEtBQUssUUFBUTtBQUNqQyxXQUFLLFNBQVMsV0FBVyxLQUFLO0FBRTlCLFdBQUssU0FBUyxRQUFRLENBQUMsTUFBTSxFQUFFLEtBQUssc0JBQXNCLElBQUksQ0FBQztBQUMvRCxtQkFBYSxLQUFLLE9BQU87QUFFekIsVUFBSSxLQUFLLGNBQWM7QUFDckIscUJBQWEsS0FBSyxNQUFNO0FBQ3hCLGFBQUssVUFBVSwyQ0FBMkMsR0FBRztBQUFBLE1BQy9ELE9BQU87QUFDTCxxQkFBYSxFQUFFO0FBQUEsTUFDakI7QUFDQSxXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsVUFBVSxHQUFXLEdBQVcsT0FBZSxRQUFRLFVBQWdCO0FBQzdFLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sUUFBUSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFDeEMsY0FBTSxRQUFRLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDbkMsYUFBSyxjQUFjLEtBQUs7QUFBQSxVQUN0QixHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQy9CLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDL0IsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDdEIsSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLFFBQVE7QUFBQSxVQUM5QixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsV0FBSyxlQUFlO0FBQ3BCLFdBQUssU0FBUyxRQUFRLENBQUMsTUFBTSxFQUFFLEtBQUsscUJBQXFCLElBQUksQ0FBQztBQUU5RCxZQUFNLFNBQVMsS0FBSyxpQkFBaUI7QUFDckMsV0FBSyxVQUFVLE9BQU8sR0FBRyxPQUFPLEdBQUcsSUFBSSxRQUFRO0FBQy9DLFdBQUssVUFBVSxPQUFPLEdBQUcsT0FBTyxJQUFJLElBQUksSUFBSSxRQUFRO0FBQ3BELFdBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBQ2xDLG1CQUFhLEtBQUssT0FBTztBQUN6QixtQkFBYSxLQUFLLFNBQVM7QUFDM0IsbUJBQWEsRUFBRTtBQUdmLFlBQU0sWUFBWSxLQUFLLGdCQUFnQixLQUFLLE1BQU07QUFDbEQsWUFBTSxRQUFRLGFBQWEsT0FBTyxJQUFJLGFBQWEsT0FBTyxJQUFJO0FBQzlELFlBQU0sYUFBYSxNQUFNLEtBQUssTUFBTSxLQUFLLGdCQUFnQixFQUFFO0FBQzNELFdBQUssU0FBUztBQUNkLFdBQUssVUFBVSxRQUFRLFVBQVUsS0FBSyxLQUFLLEVBQUU7QUFHN0MsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxpQkFBaUIsQ0FBQztBQUN6RCxXQUFLLGFBQWEsUUFBUSxpQkFBYyxLQUFLLGNBQWMsRUFBRTtBQUc3RCxZQUFNLE9BQVEsS0FBSyxTQUFTLElBQUksVUFBVSxLQUFrQjtBQUFBLFFBQzFELGVBQWU7QUFBQSxRQUNmLFdBQVc7QUFBQSxRQUNYLGNBQWMsQ0FBQztBQUFBLFFBQ2YsT0FBTyxhQUFhLFFBQVE7QUFBQSxNQUM5QjtBQUNBLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxLQUFLLGVBQWUsS0FBSyxJQUFJLE9BQU8sUUFBUSxLQUFLLE1BQU0sS0FBSyxDQUFDLENBQUM7QUFDNUYsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSyxLQUFLO0FBQ3BELFdBQUssYUFBYSxLQUFLLE1BQU0sRUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLGFBQWEsS0FBSyxNQUFNLEVBQUUsS0FBSyxHQUFHLEtBQUs7QUFDeEYsV0FBSyxTQUFTLElBQUksWUFBWSxJQUFJO0FBQ2xDLHNCQUFnQixJQUFJLEVBQUUsTUFBTSxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBRXBDLFlBQU0sVUFBVSxLQUFLLGNBQWMsT0FBTyxTQUFTO0FBQ25ELFdBQUssY0FBYyxVQUFVLFlBQVk7QUFDekMsV0FBSyxXQUFXO0FBRWhCLFdBQUs7QUFBQSxRQUNILFVBQVUsMEJBQTBCO0FBQUEsUUFDcEMsVUFDSTtBQUFBLGVBQStFLEtBQUssS0FBSyxLQUN6Rix5QkFBeUIsS0FBSyxRQUFRLEdBQUcsUUFBUSxDQUFDLENBQUMsOEJBQXNCLFVBQVU7QUFBQSxVQUFhLFNBQUksT0FBTyxLQUFLLENBQUMsR0FBRyxTQUFJLE9BQU8sSUFBSSxLQUFLLENBQUM7QUFBQSxRQUM3SSxVQUFVLGVBQWU7QUFBQSxRQUN6QixNQUFPLFVBQVUsS0FBSyxNQUFNLE1BQU0sWUFBWSxJQUFJLEtBQUssaUJBQWlCO0FBQUEsUUFDeEU7QUFBQSxRQUNBLE1BQU0sS0FBSyxvQkFBb0I7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssU0FBUyxXQUFXLElBQUk7QUFDN0IsV0FBSyxTQUFTLFFBQVEsQ0FBQyxNQUFNLEVBQUUsS0FBSyxxQkFBcUIsSUFBSSxDQUFDO0FBQzlELG1CQUFhLEtBQUssUUFBUTtBQUMxQixXQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUVsQyxVQUFJLEtBQUssUUFBUSxjQUFjO0FBQzdCLGFBQUssVUFBVSwwRUFBMEUsR0FBRztBQUFBLE1BQzlGLE9BQU87QUFDTCxjQUFNLFlBQVksS0FBSyxNQUFNLGNBQWMsS0FBSyxNQUFNLFdBQVcsUUFBUSxDQUFDO0FBQzFFLGFBQUs7QUFBQSxVQUNILGlCQUFpQixLQUFLLE1BQU0sU0FBUyxzQ0FBc0MsUUFBUSxhQUFVLEtBQUssUUFBUSxHQUFHLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDdkg7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFdBQUssWUFBWTtBQUNqQixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRVEsNEJBQWtDO0FBQ3hDLFVBQUksS0FBSyxnQkFBZ0IsVUFBVztBQUNwQyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssU0FBUyxXQUFXLEtBQUs7QUFDOUIsbUJBQWEsS0FBSyxTQUFTO0FBQzNCLFdBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBQ2xDLFdBQUssVUFBVSxNQUFNLEtBQUssSUFBSSxRQUFRO0FBQ3RDLFdBQUssV0FBVztBQUVoQixXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNLEtBQUssb0JBQW9CO0FBQUEsUUFDL0I7QUFBQSxRQUNBLE1BQU0sS0FBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQ04sU0FDQSxNQUNBLGNBQ0EsV0FDQSxnQkFDQSxhQUNNO0FBQ04sVUFBSSxLQUFLLGdCQUFnQjtBQUN2QixhQUFLLGVBQWUsUUFBUTtBQUFBLE1BQzlCO0FBRUEsWUFBTSxZQUFZLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUN0RCxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLFNBQVUsSUFBSTtBQUM5QixZQUFNLFNBQVMsTUFBTSxNQUFNLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDdkQsZ0JBQVUsSUFBSSxLQUFLO0FBRW5CLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUztBQUMvQix5QkFBbUIsTUFBTSxLQUFLLEtBQUssS0FBSyxLQUFLLElBQUksUUFBUSxjQUFjO0FBQ3ZFLGdCQUFVLElBQUksSUFBSTtBQUVsQixZQUFNLFdBQVcsS0FBSyxJQUNuQixNQUFNLEtBQUssS0FBSyxnQkFBZ0IsRUFDaEMsU0FBUyxJQUFJO0FBQ2hCLGdCQUFVLElBQUksUUFBUTtBQUV0QixZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEtBQUssS0FBSyxTQUFTO0FBQUEsUUFDdkIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxLQUFLLGdCQUFnQixhQUFhLFFBQVEsYUFBYSxRQUFRO0FBQUEsUUFDdEUsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixnQkFBVSxJQUFJLEtBQUs7QUFFbkIsWUFBTSxPQUFPLEtBQUssSUFDZixLQUFLLEtBQUssS0FBSyxNQUFNO0FBQUEsUUFDcEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsUUFDZixPQUFPO0FBQUEsUUFDUCxhQUFhO0FBQUEsUUFDYixVQUFVLEVBQUUsT0FBTyxJQUFJO0FBQUEsTUFDekIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixnQkFBVSxJQUFJLElBQUk7QUFFbEIsWUFBTSxPQUFPLHNCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksY0FBYyxXQUFXO0FBQUEsUUFDbkYsTUFBTSxRQUFRO0FBQUEsUUFDZCxXQUFXLFFBQVE7QUFBQSxRQUNuQixXQUFXO0FBQUEsUUFDWCxVQUFVO0FBQUEsUUFDVixRQUFRO0FBQUEsTUFDVixDQUFDO0FBQ0QsZ0JBQVUsSUFBSSxLQUFLLFNBQVM7QUFFNUIsWUFBTSxPQUFPLHNCQUFzQixNQUFNLEtBQUssS0FBSyxLQUFLLElBQUksZ0JBQWdCLGFBQWE7QUFBQSxRQUN2RixNQUFNLFFBQVE7QUFBQSxRQUNkLFdBQVcsUUFBUTtBQUFBLFFBQ25CLFdBQVcsUUFBUTtBQUFBLFFBQ25CLFVBQVU7QUFBQSxRQUNWLFFBQVE7QUFBQSxNQUNWLENBQUM7QUFDRCxnQkFBVSxJQUFJLEtBQUssU0FBUztBQUU1QixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxZQUFZLFNBQXVCO0FBQ3pDLG1CQUFhLGtCQUFrQjtBQUMvQixtQkFBYSxLQUFLLFdBQVc7QUFDN0IsV0FBSyxNQUFNLFFBQVEsRUFBRSxTQUFTLE9BQU8sS0FBSyxPQUFPLGdCQUFnQixLQUFLLGVBQWUsQ0FBQztBQUFBLElBQ3hGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxTQUFTLEtBQUssSUFBSSxPQUFPLFFBQVEsS0FBSyxNQUFNLEtBQUssQ0FBQztBQUN4RCxtQkFBYSxLQUFLLFdBQVc7QUFDN0IsV0FBSyxNQUFNLFFBQVEsRUFBRSxTQUFTLFFBQVEsT0FBTyxLQUFLLE9BQU8sZ0JBQWdCLEtBQUssZUFBZSxDQUFDO0FBQUEsSUFDaEc7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxtQkFBYSxLQUFLLFdBQVc7QUFDN0IsV0FBSyxNQUFNLFFBQVE7QUFBQSxRQUNqQixTQUFTLEtBQUssTUFBTTtBQUFBLFFBQ3BCLE9BQU8sS0FBSztBQUFBLFFBQ1osZ0JBQWdCLEtBQUssSUFBSSxHQUFHLEtBQUssY0FBYztBQUFBLE1BQ2pELENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLE9BQU8sS0FBSyxNQUFNO0FBQ3hCLFlBQU0sU0FBUyxLQUFLLGlCQUFpQjtBQUdyQyxVQUFJLFFBQVE7QUFDWixVQUFJLEtBQUssY0FBYztBQUNyQixZQUFJLEtBQUssY0FBYztBQUNyQixrQkFBUSxlQUFBQSxRQUFPLEtBQUssT0FBTyxNQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLENBQUM7QUFBQSxRQUN0RSxPQUFPO0FBRUwsa0JBQVEsS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLElBQUksSUFBSSxLQUFLLEVBQUUsSUFBSTtBQUFBLFFBQ3ZFO0FBQUEsTUFDRixXQUFXLEtBQUssZ0JBQWdCLG1CQUFtQixLQUFLLGdCQUFnQixXQUFXO0FBQ2pGLGdCQUFRO0FBQUEsTUFDVjtBQUdBLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUNULFlBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHO0FBQ3ZELFlBQU0sUUFBUTtBQUNkLFlBQU0sUUFBUTtBQUNkLFNBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsU0FBRyxnQkFBZ0IsT0FBTyxJQUFJLFFBQVEsR0FBRyxPQUFPLElBQUksUUFBUSxHQUFHLE9BQU8sT0FBTyxDQUFDO0FBQzlFLFNBQUcsVUFBVSxHQUFHLFFBQVEsWUFBWSxTQUFTLE9BQU8sT0FBTyxLQUFLO0FBQ2hFLFNBQUcsa0JBQWtCLE9BQU8sSUFBSSxRQUFRLEdBQUcsT0FBTyxJQUFJLFFBQVEsR0FBRyxPQUFPLE9BQU8sQ0FBQztBQUNoRixTQUFHLFVBQVUsUUFBUSxZQUFZLFNBQVMsT0FBTyxPQUFPLE9BQU8sS0FBSztBQUNwRSxTQUFHLGdCQUFnQixPQUFPLElBQUksUUFBUSxJQUFJLEdBQUcsT0FBTyxJQUFJLFFBQVEsSUFBSSxHQUFHLFFBQVEsR0FBRyxRQUFRLEdBQUcsQ0FBQztBQUc5RixZQUFNLEtBQUssS0FBSztBQUNoQixTQUFHLE1BQU07QUFFVCxVQUFJLFNBQVMsU0FBUztBQUNwQixhQUFLLGdCQUFnQixJQUFJLE9BQU8sTUFBTTtBQUFBLE1BQ3hDLFdBQVcsU0FBUyxVQUFVO0FBQzVCLGFBQUssaUJBQWlCLElBQUksT0FBTyxNQUFNO0FBQUEsTUFDekMsV0FBVyxTQUFTLGNBQWM7QUFDaEMsYUFBSyxvQkFBb0IsSUFBSSxPQUFPLE1BQU07QUFBQSxNQUM1QyxXQUFXLFNBQVMseUJBQXlCO0FBQzNDLGFBQUssOEJBQThCLElBQUksT0FBTyxNQUFNO0FBQUEsTUFDdEQsV0FBVyxTQUFTLGNBQWM7QUFDaEMsYUFBSyxvQkFBb0IsSUFBSSxPQUFPLE1BQU07QUFBQSxNQUM1QztBQUdBLFdBQUssdUJBQXVCO0FBRzVCLFdBQUssZ0JBQWdCLFlBQVksS0FBSyxXQUFXLEdBQUcsS0FBSyxXQUFXLElBQUksQ0FBQztBQUFBLElBQzNFO0FBQUEsSUFFUSxnQkFDTixJQUNBLE9BQ0EsUUFDTTtBQUNOLFlBQU0sV0FBVyxLQUFLLGVBQWUsS0FBSyxZQUFZO0FBQ3RELFlBQU0sY0FBYyxXQUFXO0FBRy9CLG9CQUFjLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsY0FBTSxLQUFLLEtBQUssZUFBZSxHQUFHO0FBQ2xDLGNBQU0sU0FBUyxRQUFRLEtBQUs7QUFDNUIsV0FBRyxVQUFVLFNBQVMsUUFBUSxhQUFhLFFBQVEsY0FBYyxJQUFJO0FBQ3JFLFdBQUcsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ2xDLFdBQUcsV0FBVyxJQUFJLFdBQVcsR0FBRyxTQUFTLElBQUksQ0FBQztBQUM5QyxXQUFHLGFBQWEsSUFBSSxXQUFXLEdBQUcsU0FBUyxJQUFJLENBQUM7QUFBQSxNQUNsRCxDQUFDO0FBR0QsV0FBSyxlQUFlLFlBQVksVUFBVSxXQUFXLEVBQUU7QUFHdkQsWUFBTSxhQUFhO0FBQ25CLFlBQU0sV0FBVztBQUNqQixZQUFNLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE9BQU8sWUFBWSxVQUFVLEtBQUs7QUFHNUQsWUFBTSxpQkFBaUIsZUFBZSxpQkFBaUIsSUFBSTtBQUMzRCxZQUFNLGNBQWMsV0FBVyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQ2pELFlBQU0sY0FBYyxjQUFjLEtBQUssSUFBSSxLQUFLLElBQUk7QUFFcEQsV0FBSyxZQUFZLFlBQVksYUFBYSxXQUFXLEVBQUUsWUFBWSxLQUFLO0FBR3hFLFlBQU0sV0FBVyxlQUFlO0FBQ2hDLFlBQU0sWUFBWSxnQkFBZ0I7QUFDbEMsWUFBTSxXQUFXLFdBQVcsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUM5QyxZQUFNLFdBQVcsY0FBYyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQ2pELFlBQU0sWUFBWSxXQUFXLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDL0MsWUFBTSxZQUFZLGNBQWMsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUdsRCxTQUFHLFVBQVUsR0FBRyxRQUFRLFFBQVEsSUFBSTtBQUNwQyxTQUFHLFlBQVksY0FBYyxXQUFXLElBQUksV0FBVyxHQUFHLFdBQVcsRUFBRTtBQUN2RSxTQUFHLFVBQVUsR0FBRyxRQUFRLFNBQVMsSUFBSTtBQUNyQyxTQUFHLFlBQVksV0FBVyxHQUFHLFdBQVcsSUFBSSxlQUFlLFdBQVcsRUFBRTtBQUd4RSxVQUFJLFFBQVEsTUFBTTtBQUNoQixhQUFLLFdBQVcsWUFBWSxXQUFXLFlBQVksRUFBRTtBQUFBLE1BQ3ZELE9BQU87QUFDTCxjQUFNLFVBQVUsUUFBUSxRQUFRO0FBQ2hDLGNBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxXQUFXLE9BQU8sR0FBRyxNQUFNO0FBQ3pELGNBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxZQUFZLElBQUksT0FBTyxHQUFHLE1BQU07QUFDOUQsYUFBSyxXQUFXLFlBQVksSUFBSSxFQUFFO0FBQUEsTUFDcEM7QUFHQSxXQUFLLFNBQVMsUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUNoQyxjQUFNLEtBQUssV0FBVyxLQUFLLE1BQU07QUFDakMsVUFBRSxZQUFZLElBQUksUUFBUSxFQUFFLFNBQVMsS0FBSztBQUFBLE1BQzVDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxpQkFDTixJQUNBLE9BQ0EsUUFDTTtBQUNOLFlBQU0sU0FBUztBQUNmLFlBQU0sU0FBUztBQUNmLFdBQUssYUFBYSxJQUFJLFNBQVMsSUFBSSxNQUFNO0FBRXpDLFlBQU0sT0FBTyxhQUFhLEtBQUssV0FBVztBQUMxQyxZQUFNLFNBQVMsV0FBVztBQUMxQixZQUFNLFVBQVUsT0FBTztBQUV2QixVQUFJLFNBQVM7QUFDYixVQUFJLFNBQVMsZUFBQUEsUUFBTyxLQUFLLE9BQU8sUUFBUSxTQUFTLEtBQUssSUFBSSxHQUFHLFFBQVEsSUFBSSxDQUFDO0FBQzFFLFVBQUksUUFBUSxNQUFNO0FBQ2hCLGNBQU0sVUFBVSxRQUFRLFFBQVE7QUFDaEMsaUJBQVMsZUFBQUEsUUFBTyxLQUFLLE9BQU8sUUFBUSxPQUFPLEdBQUcsTUFBTTtBQUNwRCxpQkFBUztBQUFBLE1BQ1g7QUFDQSxXQUFLLFdBQVcsWUFBWSxRQUFRLE1BQU07QUFHMUMsWUFBTSxpQkFBaUIsU0FBUyxLQUFLLEtBQUssb0JBQW9CO0FBQzlELFdBQUs7QUFBQSxRQUNIO0FBQUEsUUFDQTtBQUFBLFFBQ0EsU0FBUztBQUFBLFFBQ1Q7QUFBQSxRQUNBLFNBQVM7QUFBQSxRQUNULEtBQUs7QUFBQSxRQUNMO0FBQUEsUUFDQSxXQUFXO0FBQUEsUUFDWDtBQUFBLE1BQ0Y7QUFHQSxXQUFLLGFBQWEsSUFBSSxLQUFLLFdBQVcsR0FBRyxLQUFLLG1CQUFtQixLQUFLO0FBR3RFLFdBQUssU0FBUyxRQUFRLENBQUMsR0FBRyxRQUFRO0FBQ2hDLGNBQU0sWUFBWSxRQUFRO0FBQzFCLFVBQUUsWUFBWSxNQUFNLE1BQU0sS0FBSyxXQUFXLFFBQVEsRUFBRSxTQUFTLElBQUk7QUFBQSxNQUNuRSxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsb0JBQ04sSUFDQSxPQUNBLFFBQ007QUFDTixZQUFNLE9BQU8sV0FBVyxLQUFLLFNBQVM7QUFDdEMsWUFBTSxRQUFRLEtBQUs7QUFDbkIsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPLE9BQU8sSUFBSTtBQUV4QixXQUFLLGVBQWUsSUFBSSxPQUFPLFVBQVUsTUFBTSxJQUFJO0FBR25ELGlCQUFXLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDN0IsY0FBTSxTQUFTLFFBQVEsS0FBSztBQUM1QixXQUFHLFVBQVUsU0FBUyxRQUFRLGFBQWEsUUFBUSxjQUFjLElBQUk7QUFDckUsV0FBRyxVQUFVLEdBQUcsUUFBUSxTQUFTLENBQUM7QUFDbEMsV0FBRyxXQUFXLEVBQUUsT0FBTyxXQUFXLEdBQUcsU0FBUyxLQUFLLENBQUM7QUFDcEQsV0FBRyxhQUFhLEVBQUUsT0FBTyxXQUFXLEdBQUcsU0FBUyxLQUFLLENBQUM7QUFBQSxNQUN4RCxDQUFDO0FBR0QsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLFFBQVEsSUFBSTtBQUN0QyxZQUFNLFVBQVUsZUFBQUEsUUFBTyxLQUFLLE9BQU8sUUFBUSxJQUFJLE9BQU8sSUFBSSxLQUFLO0FBQy9ELFlBQU0sVUFBVSxlQUFBQSxRQUFPLEtBQUssT0FBTyxXQUFXLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDbEUsVUFBSSxTQUFTLE1BQU07QUFDakIsYUFBSyxXQUFXLFlBQVksU0FBUyxPQUFPO0FBQUEsTUFDOUMsT0FBTztBQUNMLGNBQU0sVUFBVSxRQUFRLFFBQVE7QUFDaEMsYUFBSyxXQUFXO0FBQUEsVUFDZCxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLElBQUksT0FBTyxHQUFHLE1BQU07QUFBQSxVQUM5QyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLElBQUksT0FBTyxHQUFHLE1BQU07QUFBQSxRQUNoRDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssYUFBYTtBQUNwQixjQUFNLEtBQUssU0FBUyxLQUFLLGNBQWMsSUFBSTtBQUMzQyxjQUFNLEtBQUssV0FBVztBQUN0QixhQUFLLFlBQVksWUFBWSxJQUFJLEVBQUUsRUFBRSxTQUFTLEtBQUssY0FBYyxJQUFJLElBQUk7QUFDekUsWUFBSSxDQUFDLEtBQUssYUFBYTtBQUNyQixhQUFHLFVBQVUsR0FBRyxRQUFRLFlBQVksSUFBSTtBQUN4QyxhQUFHLGtCQUFrQixRQUFRLElBQUksV0FBVyxJQUFJLElBQUksSUFBSSxDQUFDO0FBQUEsUUFDM0Q7QUFBQSxNQUNGO0FBR0EsV0FBSyxTQUFTLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsY0FBTSxLQUFLLFVBQVUsS0FBSyxNQUFNO0FBQ2hDLGNBQU0sV0FBVyxlQUFBQSxRQUFPLEtBQUssT0FBTyxLQUFLLFVBQVUsT0FBTyxRQUFRLEdBQUcsQ0FBQztBQUN0RSxjQUFNLEtBQUssV0FBVyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxPQUFPLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFDekUsVUFBRSxZQUFZLEtBQUssSUFBSSxLQUFLLEVBQUUsR0FBRyxFQUFFLEVBQUUsU0FBUyxLQUFLO0FBQUEsTUFDckQsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLDhCQUNOLElBQ0EsT0FDQSxRQUNNO0FBRU4sWUFBTSxTQUFTO0FBQ2YsWUFBTSxTQUFTO0FBQ2YsV0FBSyxhQUFhLElBQUksU0FBUyxJQUFJLE1BQU07QUFFekMsWUFBTSxPQUFPLGFBQWEsS0FBSyxXQUFXO0FBQzFDLFlBQU0sU0FBUyxXQUFXO0FBQzFCLFlBQU0sVUFBVSxPQUFPO0FBRXZCLFVBQUksU0FBUztBQUNiLFVBQUksU0FBUyxlQUFBQSxRQUFPLEtBQUssT0FBTyxRQUFRLFNBQVMsS0FBSyxJQUFJLEdBQUcsUUFBUSxHQUFHLENBQUM7QUFDekUsVUFBSSxRQUFRLEtBQUs7QUFDZixjQUFNLFVBQVUsUUFBUSxPQUFPO0FBQy9CLGlCQUFTLGVBQUFBLFFBQU8sS0FBSyxPQUFPLFFBQVEsT0FBTyxHQUFHLE1BQU07QUFDcEQsaUJBQVM7QUFBQSxNQUNYO0FBQ0EsV0FBSyxXQUFXLFlBQVksUUFBUSxNQUFNO0FBRzFDLFlBQU0sWUFBWTtBQUNsQixZQUFNLGFBQWE7QUFDbkIsWUFBTSxZQUFZLGNBQWMsS0FBSyxZQUFZLEVBQUU7QUFDbkQsWUFBTSxXQUFXLGFBQWEsYUFBYSxhQUFhO0FBQ3hELFlBQU0sY0FBYyxXQUFXO0FBRS9CLG9CQUFjLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsY0FBTSxLQUFLLGFBQWEsYUFBYSxhQUFhLGNBQWMsR0FBRyxFQUFFO0FBQ3JFLGNBQU0sU0FBUyxRQUFRLEtBQUs7QUFDNUIsV0FBRyxVQUFVLFNBQVMsUUFBUSxhQUFhLFFBQVEsY0FBYyxJQUFJO0FBQ3JFLFdBQUcsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ2xDLFdBQUcsV0FBVyxJQUFJLFdBQVcsR0FBRyxTQUFTLElBQUksQ0FBQztBQUM5QyxXQUFHLGFBQWEsSUFBSSxXQUFXLEdBQUcsU0FBUyxJQUFJLENBQUM7QUFBQSxNQUNsRCxDQUFDO0FBRUQsV0FBSyxlQUFlLFlBQVksVUFBVSxXQUFXLEVBQUU7QUFFdkQsWUFBTSxRQUFRLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTSxLQUFLO0FBQ25ELFlBQU0saUJBQWlCLFlBQVksY0FBYyxJQUFJO0FBQ3JELFdBQUssWUFDRCxlQUFlLGFBQWEsWUFBWSxJQUFJLEVBQUUsRUFDL0M7QUFBQSxRQUNDLFdBQVcsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLFFBQzdCLGNBQWMsS0FBSyxJQUFJLEtBQUssSUFBSTtBQUFBLE1BQ2xDLEVBQ0MsWUFBWSxLQUFLO0FBRXBCLFlBQU0sV0FBVyxXQUFXLEtBQUssSUFBSSxLQUFLLEtBQUssWUFBWTtBQUMzRCxZQUFNLFdBQVcsY0FBYyxLQUFLLElBQUksS0FBSyxLQUFLLFlBQVk7QUFDOUQsWUFBTSxZQUFZLFdBQVcsS0FBSyxJQUFJLEtBQUssS0FBSyxhQUFhO0FBQzdELFlBQU0sWUFBWSxjQUFjLEtBQUssSUFBSSxLQUFLLEtBQUssYUFBYTtBQUdoRSxXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBLFNBQVM7QUFBQSxRQUNUO0FBQUEsUUFDQSxTQUFTO0FBQUEsUUFDVCxLQUFLO0FBQUEsUUFDTDtBQUFBLFFBQ0E7QUFBQSxRQUNBLFFBQVE7QUFBQSxNQUNWO0FBR0EsV0FBSyxTQUFTLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDaEMsVUFBRSxZQUFZLFdBQVcsS0FBSyxNQUFNLElBQUksUUFBUSxFQUFFLFNBQVMsS0FBSztBQUFBLE1BQ2xFLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxvQkFDTixJQUNBLE9BQ0EsUUFDTTtBQUNOLFlBQU0sT0FBTyxXQUFXLEtBQUssU0FBUztBQUN0QyxZQUFNLGFBQWEsYUFBYSxLQUFLLFdBQVc7QUFDaEQsWUFBTSxRQUFRLEtBQUs7QUFDbkIsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPLE9BQU8sSUFBSTtBQUd4QixXQUFLLGFBQWEsSUFBSSxLQUFLLEdBQUc7QUFDOUIsV0FBSyxlQUFlLElBQUksT0FBTyxVQUFVLE1BQU0sSUFBSTtBQUVuRCxpQkFBVyxRQUFRLENBQUMsR0FBRyxRQUFRO0FBQzdCLGNBQU0sU0FBUyxRQUFRLEtBQUs7QUFDNUIsV0FBRyxVQUFVLFNBQVMsUUFBUSxhQUFhLFFBQVEsY0FBYyxJQUFJO0FBQ3JFLFdBQUcsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ2xDLFdBQUcsV0FBVyxFQUFFLE9BQU8sV0FBVyxHQUFHLFNBQVMsS0FBSyxDQUFDO0FBQ3BELFdBQUcsYUFBYSxFQUFFLE9BQU8sV0FBVyxHQUFHLFNBQVMsS0FBSyxDQUFDO0FBQUEsTUFDeEQsQ0FBQztBQUVELFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxRQUFRLElBQUk7QUFDdEMsWUFBTSxVQUFVLGVBQUFBLFFBQU8sS0FBSyxPQUFPLFFBQVEsSUFBSSxPQUFPLElBQUksS0FBSztBQUMvRCxZQUFNLFVBQVUsZUFBQUEsUUFBTyxLQUFLLE9BQU8sV0FBVyxJQUFJLE9BQU8sSUFBSSxLQUFLO0FBRWxFLFVBQUksU0FBUyxNQUFNO0FBQ2pCLGFBQUssV0FBVyxZQUFZLFNBQVMsT0FBTztBQUFBLE1BQzlDLE9BQU87QUFDTCxjQUFNLFVBQVUsUUFBUSxRQUFRO0FBQ2hDLGFBQUssV0FBVztBQUFBLFVBQ2QsZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxJQUFJLE9BQU8sR0FBRyxNQUFNO0FBQUEsVUFDOUMsZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxJQUFJLE9BQU8sR0FBRyxNQUFNO0FBQUEsUUFDaEQ7QUFBQSxNQUNGO0FBR0EsV0FBSztBQUFBLFFBQ0g7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsS0FBSyxXQUFXO0FBQUEsUUFDaEIsS0FBSyxXQUFXLElBQUk7QUFBQSxRQUNwQixXQUFXO0FBQUEsUUFDWDtBQUFBLFFBQ0EsV0FBVztBQUFBLFFBQ1gsUUFBUTtBQUFBLE1BQ1Y7QUFFQSxVQUFJLEtBQUssYUFBYTtBQUNwQixjQUFNLEtBQUssU0FBUyxLQUFLLGNBQWMsS0FBSztBQUM1QyxhQUFLLFlBQVksWUFBWSxJQUFJLFdBQVcsRUFBRSxFQUFFLFNBQVMsS0FBSyxjQUFjLElBQUksSUFBSTtBQUNwRixZQUFJLENBQUMsS0FBSyxhQUFhO0FBQ3JCLGFBQUcsVUFBVSxHQUFHLFFBQVEsWUFBWSxJQUFJO0FBQ3hDLGFBQUcsa0JBQWtCLFFBQVEsSUFBSSxXQUFXLElBQUksSUFBSSxJQUFJLENBQUM7QUFBQSxRQUMzRDtBQUFBLE1BQ0Y7QUFHQSxXQUFLLFNBQVMsUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUNoQyxjQUFNLFFBQVEsUUFBUTtBQUN0QixVQUFFLFlBQVksTUFBTSxNQUFNLEtBQUssT0FBTyxRQUFRLEVBQUUsU0FBUyxJQUFJO0FBQUEsTUFDL0QsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGFBQWEsSUFBaUMsT0FBZSxHQUFpQjtBQUNwRixTQUFHLFVBQVUsUUFBUSxRQUFRLENBQUM7QUFDOUIsU0FBRyxVQUFVLEdBQUcsUUFBUSxTQUFTLENBQUM7QUFDbEMsU0FBRyxTQUFTLE9BQU8sR0FBRyxNQUFNLE9BQU8sRUFBRTtBQUNyQyxTQUFHLFdBQVcsT0FBTyxHQUFHLE1BQU0sT0FBTyxFQUFFO0FBR3ZDLFNBQUcsVUFBVTtBQUNiLFNBQUcsT0FBTyxLQUFLLElBQUksRUFBRTtBQUNyQixTQUFHLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFDckIsU0FBRyxPQUFPLEtBQUssSUFBSSxFQUFFO0FBQ3JCLFNBQUcsVUFBVTtBQUNiLFNBQUcsU0FBUztBQUNaLFNBQUcsV0FBVztBQUFBLElBQ2hCO0FBQUEsSUFFUSxlQUNOLElBQ0EsT0FDQSxPQUNBLE1BQ0EsTUFDTTtBQUVOLFlBQU0sUUFBUTtBQUNkLFNBQUcsVUFBVSxHQUFHLFFBQVEsUUFBUSxDQUFDO0FBQ2pDLGVBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLGNBQU0sSUFBSSxLQUFLLFFBQVE7QUFDdkIsY0FBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTSxDQUFDO0FBQzVDLGNBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU0sQ0FBQztBQUM1QyxXQUFHLFlBQVksSUFBSSxLQUFLLEdBQUcsSUFBSSxLQUFLO0FBQUEsTUFDdEM7QUFDQSxTQUFHLFVBQVUsR0FBRyxRQUFRLFNBQVMsSUFBSTtBQUNyQyxlQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixjQUFNLElBQUksS0FBSyxRQUFRO0FBQ3ZCLGNBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU0sQ0FBQztBQUM1QyxjQUFNLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNLENBQUM7QUFDNUMsV0FBRyxZQUFZLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDNUMsV0FBRyxZQUFZLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFBQSxNQUM5QztBQUdBLFNBQUcsVUFBVSxJQUFJLFFBQVEsUUFBUSxDQUFDO0FBQ2xDLFNBQUcsWUFBWSxPQUFPLFFBQVEsR0FBRyxNQUFNLElBQUk7QUFDM0MsU0FBRyxVQUFVLEtBQUssUUFBUSxTQUFTLENBQUM7QUFDcEMsU0FBRyxZQUFZLE9BQU8sUUFBUSxJQUFJLE1BQU0sT0FBTyxDQUFDO0FBQ2hELFNBQUcsWUFBWSxPQUFPLFFBQVEsR0FBRyxNQUFNLE9BQU8sQ0FBQztBQUFBLElBQ2pEO0FBQUEsSUFFUSxnQkFDTixJQUNBLE1BQ0EsTUFDQSxPQUNBLE9BQ0EsY0FDQSxPQUNBLE9BQ0EsV0FDTTtBQUVOLFdBQUssYUFBYSxRQUFRLENBQUMsTUFBTSxFQUFFLFdBQVcsS0FBSyxDQUFDO0FBQ3BELFdBQUssYUFBYSxRQUFRLENBQUMsTUFBTSxFQUFFLFdBQVcsS0FBSyxDQUFDO0FBRXBELFlBQU0sYUFBYSxLQUFLLElBQUksR0FBRyxZQUFZO0FBQzNDLFlBQU0sVUFBVTtBQUVoQixZQUFNLFdBQVcsQ0FBQyxJQUFZLElBQVksSUFBWSxPQUFlO0FBQ25FLFdBQUcsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ2xDLFdBQUcsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQzdCLFdBQUcsVUFBVSxLQUFLLFFBQVEsTUFBTSxDQUFDO0FBQ2pDLFdBQUcsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQUEsTUFDL0I7QUFHQSxZQUFNLE9BQWlCLENBQUM7QUFDeEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxZQUFZLEtBQUs7QUFDbkMsY0FBTSxLQUFLLFFBQVEsS0FBSyxhQUFhLEtBQUssS0FBSztBQUMvQyxhQUFLLEtBQUssRUFBRTtBQUNaLGFBQUssYUFBYSxDQUFDLEVBQUUsV0FBVyxJQUFJLEVBQUUsWUFBWSxJQUFJLElBQUksRUFBRSxZQUFZLFlBQVksSUFBSTtBQUFBLE1BQzFGO0FBRUEsVUFBSSxpQkFBaUIsR0FBRztBQUV0QixpQkFBUyxPQUFPLE9BQU8sS0FBSyxDQUFDLElBQUksSUFBSSxJQUFJO0FBQ3pDLGlCQUFTLEtBQUssQ0FBQyxJQUFJLEdBQUcsT0FBTyxJQUFJLE9BQU8sS0FBSztBQUM3QztBQUFBLE1BQ0Y7QUFHQSxZQUFNLFFBQWtCLENBQUM7QUFDekIsZUFBUyxJQUFJLEdBQUcsSUFBSSxjQUFjLEtBQUs7QUFDckMsY0FBTSxLQUFLLFNBQVMsS0FBSyxlQUFlLEtBQUssS0FBSztBQUNsRCxjQUFNLEtBQUssRUFBRTtBQUNiLGFBQUssYUFBYSxDQUFDLEVBQ2hCLFdBQVcsSUFBSSxFQUNmLFlBQVksSUFBSSxRQUFRLEVBQUUsRUFDMUIsWUFBWSxDQUFDLFlBQVksSUFBSTtBQUVoQyxXQUFHLFVBQVUsR0FBRyxRQUFRLFNBQVMsQ0FBQztBQUNsQyxXQUFHLFlBQVksSUFBSSxRQUFRLEdBQUcsT0FBTyxRQUFRLENBQUM7QUFBQSxNQUNoRDtBQUdBLGVBQVMsT0FBTyxPQUFPLEtBQUssQ0FBQyxJQUFJLElBQUksSUFBSTtBQUd6QyxlQUFTLElBQUksR0FBRyxJQUFJLGNBQWMsS0FBSztBQUNyQyxpQkFBUyxLQUFLLENBQUMsSUFBSSxHQUFHLE9BQU8sSUFBSSxNQUFNLENBQUMsSUFBSSxHQUFHLFFBQVEsRUFBRTtBQUN6RCxpQkFBUyxNQUFNLENBQUMsSUFBSSxHQUFHLFFBQVEsSUFBSSxLQUFLLENBQUMsSUFBSSxJQUFJLE9BQU8sRUFBRTtBQUFBLE1BQzVEO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFDTixJQUNBLEdBQ0EsR0FDQSxTQUNBLE9BQ007QUFDTixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFdBQVcsSUFBSSxRQUFRLElBQUksQ0FBQztBQUNqRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLEtBQUssSUFBSSxJQUFJO0FBQ25CLFdBQUcsVUFBVSxRQUFRLE1BQU0sQ0FBQztBQUM1QixXQUFHLFVBQVUsR0FBRyxRQUFRLFNBQVMsQ0FBQztBQUNsQyxXQUFHLGdCQUFnQixJQUFJLElBQUksS0FBSyxHQUFHLElBQUksR0FBRyxDQUFDO0FBQzNDLFdBQUcsa0JBQWtCLElBQUksSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFBQSxNQUMvQztBQUFBLElBQ0Y7QUFBQSxJQUVRLHlCQUErQjtBQUNyQyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUNSLFVBQUksQ0FBQyxLQUFLLG1CQUFtQixLQUFLLGdCQUFnQixVQUFXO0FBRTdELFlBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxDQUFDO0FBRXJELFVBQUksT0FBTyxLQUFLLE1BQU0sd0JBQXdCLFVBQVU7QUFDdEQsY0FBTSxhQUFhLEtBQUssTUFBTSxnQkFBZ0I7QUFDOUMsY0FBTSxPQUFPLGFBQ1QsT0FBTyxNQUFNLE9BQU8sY0FBYyxLQUFLLE1BQU0sbUJBQW1CLEVBQUUsUUFDbEUsS0FBSyxlQUFlLEtBQUssTUFBTSxtQkFBbUI7QUFDdEQsVUFBRSxVQUFVLEdBQUcsUUFBUSxZQUFZLEtBQUs7QUFDeEMsVUFBRSxhQUFhLE1BQU0sV0FBVyxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQ2xELFVBQUUsVUFBVSxRQUFRLFlBQVksTUFBTSxLQUFLO0FBQzNDLFVBQUUsV0FBVyxNQUFNLFdBQVcsSUFBSSxFQUFFO0FBQUEsTUFDdEM7QUFFQSxVQUFJLE9BQU8sS0FBSyxNQUFNLHVCQUF1QixVQUFVO0FBQ3JELGNBQU0sU0FBUyxLQUFLLE1BQU0sZ0JBQWdCLGVBQWUsTUFBTTtBQUMvRCxVQUFFLFVBQVUsR0FBRyxRQUFRLFlBQVksS0FBSztBQUN4QyxVQUFFLGtCQUFrQixTQUFTLElBQUksS0FBSyxLQUFLLElBQUksRUFBRTtBQUFBLE1BQ25EO0FBRUEsVUFBSSxPQUFPLEtBQUssTUFBTSxxQkFBcUIsVUFBVTtBQUNuRCxjQUFNLFdBQVcsV0FBVyxLQUFLLE1BQU0sZ0JBQWdCLEVBQUU7QUFDekQsVUFBRSxVQUFVLEdBQUcsUUFBUSxZQUFZLEtBQUs7QUFDeEMsVUFBRSxhQUFhLFVBQVUsVUFBVSxLQUFLLFFBQVEsQ0FBQztBQUFBLE1BQ25EO0FBRUEsVUFBSSxLQUFLLE1BQU0sZ0JBQWdCLENBQUMsS0FBSyxlQUFlLEtBQUssYUFBYTtBQUNwRSxVQUFFLFVBQVUsR0FBRyxRQUFRLFlBQVksS0FBSztBQUN4QyxVQUFFLGFBQWEsS0FBSyxZQUFZLEdBQUcsS0FBSyxZQUFZLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFBQSxNQUN2RTtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixZQUFNLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxnQkFBZ0IsS0FBSyxNQUFNLFdBQVcsR0FBRyxDQUFDO0FBQy9FLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUNiLFlBQU0sT0FBTztBQUViLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLGdCQUFnQixNQUFNLE1BQU0sTUFBTSxNQUFNLENBQUM7QUFFM0MsWUFBTSxZQUNKLFFBQVEsT0FBTyxRQUFRLFVBQVUsUUFBUSxPQUFPLFFBQVEsT0FBTyxRQUFRO0FBQ3pFLFFBQUUsVUFBVSxXQUFXLENBQUM7QUFDeEIsUUFBRSxnQkFBZ0IsT0FBTyxHQUFHLE9BQU8sR0FBRyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxHQUFHLE9BQU8sR0FBRyxDQUFDO0FBRWxGLFFBQUUsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ2pDLFFBQUUsa0JBQWtCLE1BQU0sTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUU3QyxXQUFLLFVBQVUsUUFBUSxHQUFHLEtBQUssS0FBSyxLQUFLLGFBQWEsQ0FBQyxHQUFHO0FBQzFELFdBQUssVUFBVSxTQUFTLFNBQVMsT0FBTyxRQUFRLGFBQWEsUUFBUSxNQUFNO0FBQUEsSUFDN0U7QUFBQSxJQUVRLG9CQUFvQixJQUFrQjtBQUM1QyxVQUFJLEtBQUssa0JBQWtCLEdBQUc7QUFDNUIsYUFBSyxtQkFBbUI7QUFDeEI7QUFBQSxNQUNGO0FBQ0EsWUFBTSxPQUFPLFVBQVUsY0FBYyxVQUFVLFlBQVksSUFBSSxDQUFDO0FBQ2hFLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsVUFBSSxDQUFDLElBQUs7QUFFVixZQUFNLFFBQVEsSUFBSSxLQUFLLENBQUMsS0FBSztBQUM3QixZQUFNLFFBQVEsSUFBSSxLQUFLLENBQUMsS0FBSztBQUM3QixZQUFNLFFBQVEsSUFBSSxRQUFRLEVBQUUsR0FBRyxXQUFXLFFBQVE7QUFDbEQsWUFBTSxTQUFTLElBQUksUUFBUSxFQUFFLEdBQUcsV0FBVyxRQUFRO0FBQ25ELFlBQU0sTUFBTSxJQUFJLFFBQVEsRUFBRSxHQUFHLFdBQVcsUUFBUTtBQUNoRCxZQUFNLFFBQVEsSUFBSSxRQUFRLEVBQUUsR0FBRyxXQUFXLFFBQVE7QUFDbEQsWUFBTSxPQUFPLElBQUksUUFBUSxDQUFDLEdBQUc7QUFDN0IsWUFBTSxPQUFPLElBQUksUUFBUSxDQUFDLEdBQUc7QUFDN0IsWUFBTSxPQUFPLElBQUksUUFBUSxDQUFDLEdBQUc7QUFFN0IsVUFBSSxPQUFPO0FBQ1QsYUFBSyxjQUFjLEVBQUU7QUFDckIsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixXQUFXLFFBQVE7QUFDakIsYUFBSyxjQUFjLENBQUM7QUFDcEIsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixXQUFXLEtBQUs7QUFDZCxhQUFLLGdCQUFnQixDQUFDO0FBQ3RCLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsV0FBVyxPQUFPO0FBQ2hCLGFBQUssZ0JBQWdCLEVBQUU7QUFDdkIsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixXQUFXLE1BQU07QUFDZixZQUFJLEtBQUssZ0JBQWdCLFVBQVcsTUFBSyxhQUFhO0FBQUEsaUJBQzdDLEtBQUssZ0JBQWdCLGdCQUFpQixNQUFLLGlCQUFpQjtBQUFBLGlCQUM1RCxLQUFLLGdCQUFnQixXQUFZLE1BQUssb0JBQW9CO0FBQ25FLGFBQUssa0JBQWtCO0FBQUEsTUFDekIsV0FBVyxRQUFRLEtBQUssTUFBTSxZQUFZO0FBQ3hDLGFBQUssWUFBWTtBQUNqQixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCLFdBQVcsTUFBTTtBQUNmLGFBQUssd0JBQXdCO0FBQzdCLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLElBQWtCO0FBQ3ZDLFdBQUssV0FBVztBQUVoQixVQUFJLEtBQUssYUFBYSxHQUFHO0FBQ3ZCLGFBQUssY0FBYztBQUNuQixZQUFJLEtBQUssY0FBYyxHQUFHO0FBQ3hCLGVBQUssZUFBZSxTQUFTLENBQUM7QUFBQSxRQUNoQyxXQUFXLEtBQUssYUFBYSxNQUFNO0FBQ2pDLGVBQUssZUFBZSxTQUFTLEtBQUssYUFBYSxJQUFJO0FBQUEsUUFDckQ7QUFBQSxNQUNGO0FBR0EsWUFBTSxLQUFLLEtBQUs7QUFDaEIsU0FBRyxNQUFNO0FBQ1QsZUFBUyxJQUFJLEtBQUssY0FBYyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDdkQsY0FBTSxJQUFJLEtBQUssY0FBYyxDQUFDO0FBQzlCLFVBQUUsUUFBUTtBQUNWLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixlQUFLLGNBQWMsT0FBTyxHQUFHLENBQUM7QUFDOUI7QUFBQSxRQUNGO0FBQ0EsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLE1BQU0sTUFBTTtBQUNkLGNBQU0sUUFBUSxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQzdCLFdBQUcsVUFBVSxFQUFFLE9BQU8sS0FBSztBQUMzQixXQUFHLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFFBQVEsTUFBTSxNQUFNLE1BQU07QUFBQSxNQUN0RDtBQUVBLFVBQUksS0FBSyxnQkFBZ0IsV0FBVztBQUVsQyxZQUFJLENBQUMsS0FBSyxnQkFBZ0IsQ0FBQyxLQUFLLGNBQWM7QUFDNUMsZUFBSyxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxnQkFBZ0IsRUFBRTtBQUFBLFFBQzFEO0FBQ0EsYUFBSyxlQUFlO0FBR3BCLFlBQUksS0FBSyxpQkFBaUIsTUFBTSxLQUFLLGdCQUFnQixHQUFHO0FBQ3RELGVBQUssZUFBZTtBQUNwQixjQUFJLEtBQUssZUFBZSxNQUFNO0FBQzVCLGlCQUFLLGNBQWM7QUFDbkIsaUJBQUssVUFBVSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEdBQUcsUUFBUTtBQUFBLFVBQ2xGO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxpQkFBaUIsS0FBSyxDQUFDLEtBQUssY0FBYztBQUNqRCxlQUFLLDBCQUEwQjtBQUMvQjtBQUFBLFFBQ0Y7QUFHQSxZQUFJLEtBQUssY0FBYztBQUNyQixjQUFJLEtBQUssY0FBYztBQUNyQixpQkFBSyxlQUFlLEtBQUssS0FBSztBQUM5QixnQkFBSSxLQUFLLGVBQWUsR0FBRztBQUN6QixtQkFBSyxjQUFjO0FBQ25CLG1CQUFLLFlBQVk7QUFDakIsbUJBQUssa0JBQWtCO0FBQ3ZCO0FBQUEsWUFDRjtBQUFBLFVBQ0YsT0FBTztBQUNMLGlCQUFLLGlCQUFpQjtBQUN0QixnQkFBSSxLQUFLLE9BQU8sSUFBSSxRQUFRLEtBQUssU0FBUyxTQUFTLEdBQUc7QUFDcEQsb0JBQU0sSUFBSSxLQUFLLFNBQVMsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssU0FBUyxNQUFNLENBQUM7QUFDeEUsbUJBQUssVUFBVSxFQUFFLEdBQUcsRUFBRSxJQUFJLElBQUksR0FBRyxPQUFRO0FBQUEsWUFDM0M7QUFDQSxnQkFBSSxLQUFLLGlCQUFpQixNQUFNO0FBQzlCLG1CQUFLLGVBQWU7QUFDcEI7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFFQSxhQUFLLFlBQVk7QUFDakIsYUFBSyxvQkFBb0IsRUFBRTtBQUFBLE1BQzdCO0FBRUEsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sUUFBUSxHQUFJO0FBQ3RDLFdBQUssZUFBZSxFQUFFO0FBQUEsSUFDeEI7QUFBQSxJQUVRLFlBQVksT0FBZSxRQUFzQjtBQUN2RCxZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRLFNBQVMsU0FBUyxPQUFPO0FBQ3ZELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFVBQUksU0FBUyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBRXJDLFlBQU0sT0FBTyxRQUFRO0FBQ3JCLFlBQU0sT0FBTyxTQUFTO0FBQ3RCLFlBQU0sVUFBVSxLQUFLLElBQUksT0FBTyxLQUFLLFFBQVEsT0FBTyxPQUFPLEtBQUssUUFBUSxNQUFNO0FBQzlFLFdBQUssUUFBUSxTQUFTLE9BQU87QUFBQSxJQUMvQjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxlQUFlLEtBQUssU0FBUyxDQUFDO0FBQ3BDLGFBQU8sT0FBTztBQUFBLFFBQ1osT0FBTztBQUFBLFVBQ0wsUUFBUSxLQUFLO0FBQUEsVUFDYixPQUFPLEtBQUssTUFBTTtBQUFBLFVBQ2xCLE9BQU8sS0FBSztBQUFBLFVBQ1osT0FBTyxLQUFLLGdCQUFnQixhQUFhLElBQUk7QUFBQSxVQUM3QyxlQUFlLEtBQUssTUFBTSxLQUFLLGdCQUFnQixFQUFFLElBQUk7QUFBQSxVQUNyRCxJQUFJLEtBQUssU0FBUyxNQUFNO0FBQUEsVUFDeEIsU0FBUyxLQUFLLFNBQVMsV0FBVztBQUFBLFVBQ2xDLGNBQWMsS0FBSztBQUFBLFVBQ25CLGdCQUFnQixLQUFLO0FBQUEsVUFDckIsUUFBUTtBQUFBLFlBQ04sR0FBRyxLQUFLLE1BQU0sY0FBYyxLQUFLLEdBQUc7QUFBQSxZQUNwQyxHQUFHLEtBQUssTUFBTSxjQUFjLEtBQUssUUFBUTtBQUFBLFlBQ3pDLFdBQVcsS0FBSyxNQUFNO0FBQUEsVUFDeEI7QUFBQSxRQUNGO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxLQUFLLENBQUM7QUFDcEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxlQUFlLEVBQUU7QUFBQSxVQUN4QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLE9BQU8sTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUFBLFFBQzlCLFFBQVEsTUFBTSxLQUFLLE1BQU0sT0FBTztBQUFBLFFBQ2hDLFlBQVksQ0FBQyxZQUFvQixLQUFLLFlBQVksT0FBTztBQUFBLFFBQ3pELGNBQWMsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUN0QyxjQUFjLE1BQU0sS0FBSyx3QkFBd0I7QUFBQSxNQUNuRDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUc5M0RBLE1BQUFDLGlCQUFtQjtBQVluQixNQUFNQyxXQUFVO0FBQ2hCLE1BQU1DLFdBQVU7QUFFVCxNQUFNLGFBQU4sY0FBeUIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbkMsWUFBWTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsSUFDQSxrQkFBK0MsQ0FBQztBQUFBLElBQ2hEO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFVBQVU7QUFBQSxJQUVsQixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssYUFBYSxDQUFDO0FBQUEsSUFDN0I7QUFBQSxJQUVPLE9BQWE7QUFDbEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssa0JBQWtCLENBQUM7QUFDeEIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFHOUMsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNRixXQUFVLEdBQUdDLFdBQVUsR0FBRyxnQkFBZ0IsRUFBRSxTQUFTLENBQUM7QUFHcEYsV0FBSyxJQUNGLE1BQU0sTUFBTSxLQUFLLGtCQUFrQixFQUNuQyxlQUFlLEtBQUssR0FBRyxFQUN2QixTQUFTLENBQUM7QUFHYixZQUFNLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDL0MsZUFBUyxVQUFVLFFBQVEsUUFBUSxDQUFDO0FBQ3BDLGVBQVMsVUFBVSxHQUFHLFFBQVEsU0FBUyxDQUFDO0FBQ3hDLGVBQVMsU0FBUyxLQUFLLEtBQUssS0FBSyxFQUFFO0FBQ25DLGVBQVMsV0FBVyxLQUFLLEtBQUssS0FBSyxFQUFFO0FBQ3JDLGVBQVMsVUFBVTtBQUNuQixlQUFTLE9BQU8sS0FBSyxHQUFHO0FBQ3hCLGVBQVMsT0FBTyxLQUFLLEdBQUc7QUFDeEIsZUFBUyxPQUFPLEtBQUssR0FBRztBQUN4QixlQUFTLFVBQVU7QUFDbkIsZUFBUyxTQUFTO0FBQ2xCLGVBQVMsV0FBVztBQUVwQixXQUFLLGNBQWMsS0FBSyxJQUNyQixNQUFNLEtBQUssS0FBSyxjQUFjLEVBQzlCLFNBQVMsR0FBRyxFQUNaLFNBQVMsQ0FBQztBQUViLFdBQUssWUFBWSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUMvQyxXQUFLLGFBQWEsS0FBSyxJQUNwQixNQUFNLEtBQUssS0FBSyxhQUFhLEVBQzdCLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUdiLFlBQU0sS0FBSyxLQUFLLElBQ2IsT0FBTyxLQUFLLEtBQUssaUJBQWlCLENBQUMsRUFDbkMsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxJQUFJLEVBQ2IsU0FBUyxDQUFDO0FBQ2IsU0FBRyxLQUFLLG1CQUFtQjtBQUMzQixXQUFLLGdCQUFnQixLQUFLLEVBQUU7QUFFNUIsWUFBTSxLQUFLLEtBQUssSUFDYixPQUFPLEtBQUssS0FBSyxpQkFBaUIsQ0FBQyxFQUNuQyxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFDYixTQUFHLEtBQUssb0JBQW9CO0FBQzVCLFdBQUssZ0JBQWdCLEtBQUssRUFBRTtBQUc1QixXQUFLLElBQ0YsTUFBTSxLQUFLLEtBQUssZ0JBQWdCLEVBQ2hDLFNBQVMsSUFBSSxFQUNiLFNBQVMsQ0FBQztBQUdiLFlBQU0sV0FBVyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNoRCx5QkFBbUIsVUFBVSxLQUFLLElBQUksS0FBSyxLQUFLLEVBQUU7QUFHbEQsZUFBUyxVQUFVLFFBQVEsU0FBUyxDQUFDO0FBQ3JDLGVBQVMsV0FBVyxLQUFLLEtBQUssQ0FBQztBQUMvQixlQUFTLFdBQVcsS0FBSyxLQUFLLENBQUM7QUFDL0IsZUFBUyxXQUFXLEtBQUssS0FBSyxDQUFDO0FBQy9CLGVBQVMsV0FBVyxLQUFLLEtBQUssQ0FBQztBQUUvQixXQUFLLElBQ0YsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQUEsUUFDdkMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsUUFDZixRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxJQUNGLEtBQUssS0FBSyxLQUFLLDhEQUErQztBQUFBLFFBQzdELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU8sUUFBUTtBQUFBLE1BQ2pCLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxXQUFLLElBQ0Y7QUFBQSxRQUNDO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPLFFBQVE7QUFBQSxVQUNmLE9BQU87QUFBQSxVQUNQLGFBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLFlBQU0sVUFBVTtBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTSxLQUFLLFVBQVUsQ0FBQztBQUFBLFFBQ3RCO0FBQUEsVUFDRSxNQUFNLFFBQVE7QUFBQSxVQUNkLFdBQVcsUUFBUTtBQUFBLFVBQ25CLFdBQVc7QUFBQSxVQUNYLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUNBLGNBQVEsVUFBVSxTQUFTLEVBQUU7QUFHN0IsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsUUFBUTtBQUFBLFFBQ2pCLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFFBQVE7QUFBQSxRQUNSLE1BQU07QUFBQSxNQUNSLENBQUM7QUFHRCxZQUFNLFlBQVksS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDakQseUJBQW1CLFdBQVcsS0FBSyxLQUFLLEtBQUssSUFBSSxJQUFJLFFBQVEsWUFBWTtBQUV6RSxXQUFLLElBQ0YsS0FBSyxLQUFLLEtBQUssb0JBQW9CO0FBQUEsUUFDbEMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxRQUFRO0FBQUEsTUFDakIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUVkLFlBQU0sU0FBUztBQUNmLFlBQU0sUUFBUTtBQUNkLGFBQU8sUUFBUSxDQUFDLEtBQUssUUFBUTtBQUMzQixjQUFNLE1BQU07QUFBQSxVQUNWO0FBQUEsVUFDQSxTQUFTLE1BQU07QUFBQSxVQUNmO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBLEdBQUcsSUFBSSxFQUFFLEtBQUssSUFBSSxXQUFXLE1BQU0sSUFBSSxFQUFFLENBQUMsQ0FBQztBQUFBLFVBQzNDLE1BQU0sS0FBSyxVQUFVLElBQUksRUFBRTtBQUFBLFVBQzNCO0FBQUEsWUFDRSxNQUFNLFFBQVE7QUFBQSxZQUNkLFdBQVcsUUFBUTtBQUFBLFlBQ25CLFdBQVcsUUFBUTtBQUFBLFlBQ25CLFVBQVU7QUFBQSxZQUNWLFlBQVk7QUFBQSxZQUNaLFFBQVE7QUFBQSxVQUNWO0FBQUEsUUFDRjtBQUNBLFlBQUksVUFBVSxTQUFTLEVBQUU7QUFBQSxNQUMzQixDQUFDO0FBR0QsWUFBTSxVQUFVLGdCQUFnQixJQUM1Qix3RUFDQTtBQUNKLFdBQUssSUFDRixLQUFLLEtBQUssS0FBSyxTQUFTO0FBQUEsUUFDdkIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUdkLFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxVQUFVLENBQUMsQ0FBQztBQUNoRSxXQUFLLE1BQU0sVUFBVSxHQUFHLGlCQUFpQixNQUFNLEtBQUssVUFBVSxDQUFDLENBQUM7QUFHaEUsV0FBSyxXQUFXO0FBR2hCLFdBQUssWUFBWSxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUNwRCxXQUFLLGdCQUFnQixDQUFDLGFBQWtDO0FBQ3RELGFBQUssWUFBWSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDbEQ7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUMxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFBQSxRQUM3QztBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQVksT0FBZSxRQUFzQjtBQUN2RCxZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRRCxVQUFTLFNBQVNDLFFBQU87QUFDdkQsVUFBSSxRQUFRLElBQUk7QUFDaEIsVUFBSSxTQUFTRCxXQUFVLEdBQUdDLFdBQVUsQ0FBQztBQUdyQyxZQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFNLE9BQU8sU0FBUztBQUN0QixZQUFNLFVBQVUsS0FBSyxJQUFJLE9BQU8sS0FBSyxRQUFRLE9BQU8sT0FBTyxLQUFLLFFBQVEsTUFBTTtBQUM5RSxXQUFLLFFBQVEsU0FBUyxPQUFPO0FBQUEsSUFDL0I7QUFBQSxJQUVRLFVBQVUsU0FBdUI7QUFDdkMsVUFBSSxLQUFLLFVBQVc7QUFDcEIsV0FBSyxZQUFZO0FBQ2pCLG1CQUFhLGtCQUFrQjtBQUMvQixtQkFBYSxLQUFLLFdBQVc7QUFDN0IsV0FBSyxNQUFNLE1BQU0sYUFBYSxFQUFFLFNBQVMsT0FBTyxHQUFHLGdCQUFnQixFQUFFLENBQUM7QUFBQSxJQUN4RTtBQUFBLElBRVEsYUFBbUI7QUFDekIsYUFBTyxPQUFPO0FBQUEsUUFDWixPQUFPO0FBQUEsVUFDTCxRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxlQUFlO0FBQUEsVUFDZixJQUFJO0FBQUEsVUFDSixTQUFTO0FBQUEsVUFDVCxjQUFjO0FBQUEsVUFDZCxnQkFBZ0I7QUFBQSxVQUNoQixRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxXQUFXLEVBQUU7QUFBQSxRQUN6QztBQUFBLFFBQ0EsS0FBSyxDQUFDLFlBQW9CO0FBQ3hCLGVBQUssV0FBVztBQUFBLFFBQ2xCO0FBQUEsUUFDQSxPQUFPLE1BQU0sS0FBSyxNQUFNLE1BQU07QUFBQSxRQUM5QixRQUFRLE1BQU0sS0FBSyxNQUFNLE9BQU87QUFBQSxRQUNoQyxZQUFZLENBQUMsWUFBb0IsS0FBSyxVQUFVLE9BQU87QUFBQSxNQUN6RDtBQUFBLElBQ0Y7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxXQUFLLFdBQVcsUUFBUTtBQUN4QixZQUFNLFFBQVEsTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUNuRCxXQUFLLFdBQVcsS0FBSyxLQUFLO0FBQzFCLFdBQUssWUFBWSxZQUFZLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJLElBQUk7QUFFaEUsV0FBSyxVQUFVLE1BQU07QUFDckIsV0FBSyxVQUFVLFVBQVUsR0FBRyxRQUFRLFNBQVMsQ0FBQztBQUM5QyxXQUFLLFVBQVUsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLEVBQUU7QUFDcEQsV0FBSyxVQUFVLFVBQVUsR0FBRyxRQUFRLE1BQU0sQ0FBQztBQUMzQyxXQUFLLFVBQVUsWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLEVBQUU7QUFBQSxJQUN0RDtBQUFBLEVBQ0Y7OztBUHpTQSxXQUFTLFdBQWlCO0FBQ3hCLFVBQU0sWUFBWSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzFELFVBQU0sUUFBUSxZQUFZLFVBQVUsZUFBZSxPQUFPLGFBQWEsT0FBTztBQUM5RSxVQUFNLFNBQVMsWUFBWSxVQUFVLGdCQUFnQixPQUFPLGNBQWMsT0FBTztBQUVqRixVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBRSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUjtBQUFBLE1BQ0E7QUFBQSxNQUNBLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLFFBQ2QsYUFBYTtBQUFBLE1BQ2Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksU0FBUztBQUFBLElBQzFDO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBR0EsTUFBSSxTQUFTLFNBQVMsU0FBUyxNQUFNLE9BQU87QUFDMUMsWUFBUSxLQUFLO0FBQUEsTUFDWCxTQUFTLE1BQU07QUFBQSxNQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLElBQ25ELENBQUMsRUFBRSxLQUFLLFFBQVE7QUFBQSxFQUNsQixPQUFPO0FBQ0wsYUFBUztBQUFBLEVBQ1g7IiwKICAibmFtZXMiOiBbIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJXT1JMRF9XIiwgIldPUkxEX0giLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
