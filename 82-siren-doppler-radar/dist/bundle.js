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

  // ../tmp/pf-build-phaser-shim-pttYuo/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pttYuo/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_PATHS = {
    lock: "assets/audio/sfx_lock.wav",
    citation: "assets/audio/sfx_citation.wav",
    clear: "assets/audio/sfx_clear.wav",
    wrong: "assets/audio/sfx_wrong.wav",
    pulse: "assets/audio/sfx_pulse_burst.wav",
    mach: "assets/audio/sfx_mach_boom.wav",
    miss: "assets/audio/sfx_gate_miss.wav",
    storm: "assets/audio/sfx_storm_surge.wav",
    shift: "assets/audio/sfx_shift_clear.wav"
  };
  var SFX_VOLUMES = {
    lock: 0.42,
    citation: 0.55,
    clear: 0.45,
    wrong: 0.52,
    pulse: 0.65,
    mach: 0.62,
    miss: 0.58,
    storm: 0.48,
    shift: 0.58
  };
  var RadarAudio = class {
    bgm = null;
    sfx = /* @__PURE__ */ new Map();
    unlocked = false;
    muted = false;
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        try {
          if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
            void import_howler.Howler.ctx.resume();
          }
        } catch {
        }
        if (!this.bgm) {
          this.bgm = new import_howler.Howl({
            src: ["assets/audio/radar_ambient.mp3"],
            loop: true,
            volume: 0.32,
            html5: false
          });
        }
        for (const [name, src] of Object.entries(SFX_PATHS)) {
          if (!this.sfx.has(name)) {
            this.sfx.set(
              name,
              new import_howler.Howl({
                src: [src],
                volume: SFX_VOLUMES[name]
              })
            );
          }
        }
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    }
    play(name) {
      if (this.muted || !this.unlocked) return;
      const sound = this.sfx.get(name);
      if (sound) {
        sound.play();
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      if (!this.muted && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // src/doppler.ts
  function computeDopplerReadout(trueSpeed, f0, c, smogLevel, timeSec, noiseSeed) {
    const mach = trueSpeed / c;
    const isSupersonic = trueSpeed >= c;
    const jitterFront = smogLevel > 0.05 ? Math.sin(timeSec * 11.3 + noiseSeed) * smogLevel * 48 + Math.cos(timeSec * 19.7 + noiseSeed * 2.1) * smogLevel * 22 : 0;
    const jitterBack = smogLevel > 0.05 ? Math.cos(timeSec * 9.8 + noiseSeed * 1.4) * smogLevel * 34 + Math.sin(timeSec * 17.2 + noiseSeed * 0.7) * smogLevel * 16 : 0;
    const exactFBack = f0 * (c / (c + trueSpeed));
    const fBack = Math.max(40, Math.round(exactFBack + jitterBack));
    let fFront = null;
    let machAngleDeg = null;
    let compressionRatio = Infinity;
    let displayFFront = "MACH CONE";
    if (!isSupersonic) {
      const exactFFront = f0 * (c / (c - trueSpeed));
      fFront = Math.max(f0 + 5, Math.round(exactFFront + jitterFront));
      compressionRatio = fFront / Math.max(1, fBack);
      displayFFront = smogLevel > 0.65 ? `~${fFront} Hz` : `${fFront} Hz`;
    } else {
      const sinTheta = Math.min(1, c / Math.max(c + 1, trueSpeed));
      machAngleDeg = Math.round(Math.asin(sinTheta) * 180 / Math.PI);
      displayFFront = `SHOCK ${machAngleDeg}\xB0`;
    }
    const displayFBack = smogLevel > 0.65 ? `~${fBack} Hz` : `${fBack} Hz`;
    return {
      f0,
      c,
      fFront,
      fBack,
      mach,
      isSupersonic,
      machAngleDeg,
      compressionRatio,
      smogLevel,
      displayFFront,
      displayFBack
    };
  }
  function predictFrequenciesForSpeed(estSpeed, f0, c) {
    const mach = estSpeed / c;
    const fBack = Math.round(f0 * (c / (c + estSpeed)));
    if (estSpeed >= c) {
      const deg = Math.round(Math.asin(Math.min(1, c / Math.max(c + 1, estSpeed))) * 180 / Math.PI);
      return {
        fFrontLabel: `SHOCK ${deg}\xB0`,
        fBackLabel: `${fBack} Hz`,
        machLabel: `M ${mach.toFixed(2)}`
      };
    }
    const fFront = Math.round(f0 * (c / (c - estSpeed)));
    return {
      fFrontLabel: `${fFront} Hz`,
      fBackLabel: `${fBack} Hz`,
      machLabel: `M ${mach.toFixed(2)}`
    };
  }
  function evaluateTargetAction(action, estSpeed, trueSpeed, speedLimit, c, streak) {
    const isActuallySpeeder = trueSpeed > speedLimit;
    const errAbs = Math.abs(estSpeed - trueSpeed);
    const errorPct = Math.round(errAbs / Math.max(1, trueSpeed) * 100);
    const withinTolerance = errorPct <= 14 || errAbs <= 24;
    if (action === "clear") {
      if (!isActuallySpeeder) {
        const bonus = 110 + Math.min(streak, 8) * 15;
        return {
          accurate: true,
          verdict: "cleared",
          errorPct,
          fine: bonus,
          feedback: `COMPLIANT VERIFIED (${trueSpeed} m/s \u2264 ${speedLimit}) \xB7 +$${bonus}`
        };
      }
      return {
        accurate: false,
        verdict: "wrong",
        errorPct,
        fine: 0,
        feedback: `FALSE CLEAR! True speed was ${trueSpeed} m/s (Limit ${speedLimit})`
      };
    }
    if (!isActuallySpeeder) {
      return {
        accurate: false,
        verdict: "wrong",
        errorPct,
        fine: 0,
        feedback: `FALSE CITATION! Legal at ${trueSpeed} m/s (Limit ${speedLimit})`
      };
    }
    if (!withinTolerance) {
      return {
        accurate: false,
        verdict: "wrong",
        errorPct,
        fine: 0,
        feedback: `CALC OFF BY ${errorPct}% \xB7 Est ${estSpeed} vs True ${trueSpeed} m/s`
      };
    }
    const overSpeed = trueSpeed - speedLimit;
    const machBonus = trueSpeed >= c ? 140 : 0;
    const precisionBonus = errorPct <= 5 ? 80 : errorPct <= 10 ? 40 : 0;
    const streakBonus = Math.min(streak, 10) * 20;
    const fine = Math.round(160 + overSpeed * 1.1 + machBonus + precisionBonus + streakBonus);
    const accTag = errorPct <= 5 ? "EXACT LOCK" : `\xB1${errorPct}% ERR`;
    const machTag = trueSpeed >= c ? " \xB7 MACH BREAKER" : "";
    return {
      accurate: true,
      verdict: "cited",
      errorPct,
      fine,
      feedback: `TICKET ROUTED (${trueSpeed} m/s \xB7 ${accTag}${machTag}) \xB7 +$${fine}`
    };
  }

  // src/hud.ts
  var HudController = class {
    callbacks;
    estSpeed = 200;
    lastTargetId = null;
    lastFeedbackSeq = 0;
    // DOM Elements
    titleOverlay;
    gameoverOverlay;
    hudRoot;
    // Top bar
    elShift;
    elProgress;
    elScore;
    elStreak;
    elWaveSpeed;
    elIntegrity;
    btnMute;
    // Banner & feedback
    elBanner;
    elBannerTitle;
    elBannerSub;
    elFeedback;
    // Console
    elTargetCallsign;
    elTargetKind;
    elTargetLimit;
    elSmogBadge;
    elF0;
    elCVal;
    elFFront;
    elFBack;
    elFormulaHint;
    elGateFill;
    // Estimator
    sliderSpeed;
    elEstSpeed;
    elPredReadout;
    elLimitMarker;
    elMachMarker;
    btnMinus;
    btnPlus;
    btnCite;
    btnClear;
    btnPulse;
    elPulseFill;
    elPulseLabel;
    elCitationLog;
    // Gameover summary
    elGoScore;
    elGoBest;
    elGoAcc;
    elGoStreak;
    elGoMach;
    lastSnapshot = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindElements();
      this.bindEvents();
    }
    q(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing HUD element #${id}`);
      return el;
    }
    bindElements() {
      this.titleOverlay = this.q("title-overlay");
      this.gameoverOverlay = this.q("gameover-overlay");
      this.hudRoot = this.q("hud-root");
      this.elShift = this.q("hud-shift");
      this.elProgress = this.q("hud-progress");
      this.elScore = this.q("hud-score");
      this.elStreak = this.q("hud-streak");
      this.elWaveSpeed = this.q("hud-c-speed");
      this.elIntegrity = this.q("hud-integrity");
      this.btnMute = this.q("btn-mute");
      this.elBanner = this.q("shift-banner");
      this.elBannerTitle = this.q("banner-title");
      this.elBannerSub = this.q("banner-sub");
      this.elFeedback = this.q("feedback-toast");
      this.elTargetCallsign = this.q("target-callsign");
      this.elTargetKind = this.q("target-kind");
      this.elTargetLimit = this.q("target-limit");
      this.elSmogBadge = this.q("smog-badge");
      this.elF0 = this.q("val-f0");
      this.elCVal = this.q("val-c");
      this.elFFront = this.q("val-ffront");
      this.elFBack = this.q("val-fback");
      this.elFormulaHint = this.q("formula-hint");
      this.elGateFill = this.q("gate-progress-fill");
      this.sliderSpeed = this.q("speed-slider");
      this.elEstSpeed = this.q("est-speed-val");
      this.elPredReadout = this.q("pred-readout");
      this.elLimitMarker = this.q("slider-limit-marker");
      this.elMachMarker = this.q("slider-mach-marker");
      this.btnMinus = this.q("btn-speed-minus");
      this.btnPlus = this.q("btn-speed-plus");
      this.btnCite = this.q("btn-cite");
      this.btnClear = this.q("btn-clear");
      this.btnPulse = this.q("btn-pulse");
      this.elPulseFill = this.q("pulse-cd-fill");
      this.elPulseLabel = this.q("pulse-label");
      this.elCitationLog = this.q("citation-log");
      this.elGoScore = this.q("go-score");
      this.elGoBest = this.q("go-best");
      this.elGoAcc = this.q("go-acc");
      this.elGoStreak = this.q("go-streak");
      this.elGoMach = this.q("go-mach");
    }
    bindEvents() {
      const btnStart = this.q("btn-start");
      const btnRestart = this.q("btn-restart");
      const btnNextTarget = this.q("btn-next-target");
      btnStart.addEventListener("click", () => this.callbacks.onStart());
      btnRestart.addEventListener("click", () => this.callbacks.onStart());
      btnNextTarget.addEventListener("click", () => this.callbacks.onCycleTarget());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
        this.btnMute.classList.toggle("is-muted", muted);
      });
      this.sliderSpeed.addEventListener("input", () => {
        this.setEstimatedSpeed(Number(this.sliderSpeed.value));
      });
      this.btnMinus.addEventListener("click", () => this.nudgeSpeed(-10));
      this.btnPlus.addEventListener("click", () => this.nudgeSpeed(10));
      this.btnCite.addEventListener("click", () => {
        this.callbacks.onSubmit("cite", this.estSpeed);
      });
      this.btnClear.addEventListener("click", () => {
        this.callbacks.onSubmit("clear", this.estSpeed);
      });
      this.btnPulse.addEventListener("click", () => {
        this.callbacks.onPulse();
      });
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
        const hints = document.getElementById("desktop-key-hints");
        if (hints) {
          hints.textContent = "TAP TARGET \xB7 SLIDE VELOCITY \xB7 CITE OR CLEAR";
        }
      }
    }
    nudgeSpeed(delta) {
      this.setEstimatedSpeed(this.estSpeed + delta);
    }
    setEstimatedSpeed(val) {
      this.estSpeed = Math.max(40, Math.min(500, Math.round(val / 5) * 5));
      this.sliderSpeed.value = String(this.estSpeed);
      this.elEstSpeed.textContent = `${this.estSpeed} m/s`;
      this.updatePredictedReadout();
    }
    getEstimatedSpeed() {
      return this.estSpeed;
    }
    updatePredictedReadout() {
      const sel = this.lastSnapshot?.selectedTarget;
      if (!sel) {
        this.elPredReadout.textContent = "LOCK A TARGET TO COMPARE";
        return;
      }
      const pred = predictFrequenciesForSpeed(
        this.estSpeed,
        sel.readout.f0,
        sel.readout.c
      );
      this.elPredReadout.textContent = `AT ${this.estSpeed}: f\u208A ${pred.fFrontLabel} \xB7 f\u208B ${pred.fBackLabel} (${pred.machLabel})`;
    }
    render(snap) {
      this.lastSnapshot = snap;
      this.titleOverlay.classList.toggle("is-hidden", snap.phase !== "title");
      this.gameoverOverlay.classList.toggle("is-hidden", snap.phase !== "gameover");
      this.hudRoot.classList.toggle("is-hidden", snap.phase === "title");
      const st = snap.stats;
      this.elShift.textContent = `SHIFT ${st.shift} \xB7 ${st.shiftName}`;
      this.elProgress.textContent = `${st.shiftProgress}/${st.shiftQuota}`;
      this.elScore.textContent = `$${st.score.toLocaleString()}`;
      this.elStreak.textContent = `\xD7${st.streak}`;
      this.elWaveSpeed.textContent = `c = ${st.waveSpeed} m/s`;
      this.elWaveSpeed.classList.toggle("is-surge", st.stormSurgeActive);
      let pips = "";
      for (let i = 0; i < st.maxIntegrity; i++) {
        pips += `<span class="pip ${i < st.integrity ? "is-on" : ""}"></span>`;
      }
      this.elIntegrity.innerHTML = pips;
      if (snap.banner && snap.phase === "playing") {
        this.elBanner.classList.remove("is-hidden");
        this.elBanner.dataset.tone = snap.banner.tone;
        this.elBannerTitle.textContent = snap.banner.title;
        this.elBannerSub.textContent = snap.banner.subtitle;
      } else {
        this.elBanner.classList.add("is-hidden");
      }
      if (snap.lastFeedback && snap.lastFeedback.seq !== this.lastFeedbackSeq) {
        this.lastFeedbackSeq = snap.lastFeedback.seq;
        this.elFeedback.textContent = snap.lastFeedback.text;
        this.elFeedback.dataset.tone = snap.lastFeedback.tone;
        this.elFeedback.classList.remove("is-hidden");
      } else if (!snap.lastFeedback) {
        this.elFeedback.classList.add("is-hidden");
      }
      const cdPct = Math.max(0, Math.min(1, 1 - st.pulseCooldown / st.pulseMaxCooldown));
      this.elPulseFill.style.width = `${Math.round(cdPct * 100)}%`;
      const pulseReady = st.pulseCooldown <= 0.05;
      this.btnPulse.disabled = !pulseReady || snap.phase !== "playing";
      this.btnPulse.classList.toggle("is-ready", pulseReady);
      this.elPulseLabel.textContent = pulseReady ? "PULSE BURST PING" : `RECHARGING ${st.pulseCooldown.toFixed(1)}s`;
      const sel = snap.selectedTarget;
      if (sel) {
        if (sel.id !== this.lastTargetId) {
          this.lastTargetId = sel.id;
          this.setEstimatedSpeed(sel.speedLimit);
        }
        this.elTargetCallsign.textContent = `${sel.callsign} \xB7 ${sel.corridorLabel}`;
        this.elTargetKind.textContent = sel.kind === "ambulance" ? "HOVER-AMBULANCE" : sel.kind === "speeder" ? "INTERCEPTOR" : "STORM CELL";
        this.elTargetLimit.textContent = `LIM ${sel.speedLimit} m/s`;
        this.elSmogBadge.classList.toggle("is-hidden", sel.readout.smogLevel < 0.25);
        this.elF0.textContent = `${sel.readout.f0} Hz`;
        this.elCVal.textContent = `${sel.readout.c} m/s`;
        this.elFFront.textContent = sel.readout.displayFFront;
        this.elFBack.textContent = sel.readout.displayFBack;
        this.elFFront.classList.toggle("is-mach", sel.readout.isSupersonic);
        this.elFormulaHint.textContent = sel.readout.isSupersonic ? "MACH > 1 \xB7 v = c \xB7 (f\u2080 / f\u208B \u2212 1)  |  sin \u03B8 = c / v" : "DOPPLER \xB7 v = c \xB7 (f\u208A \u2212 f\u208B) / (f\u208A + f\u208B)";
        this.elGateFill.style.width = `${Math.round(sel.gateProgress * 100)}%`;
        this.elGateFill.classList.toggle("is-urgent", sel.isUrgent);
        const limPct = (sel.speedLimit - 40) / 460 * 100;
        const machPct = (sel.readout.c - 40) / 460 * 100;
        this.elLimitMarker.style.left = `${Math.max(2, Math.min(98, limPct))}%`;
        this.elMachMarker.style.left = `${Math.max(2, Math.min(98, machPct))}%`;
        this.btnCite.disabled = false;
        this.btnClear.disabled = false;
        this.updatePredictedReadout();
      } else {
        this.lastTargetId = null;
        this.elTargetCallsign.textContent = "SCANNING CORRIDORS...";
        this.elTargetKind.textContent = "NO LOCK";
        this.elTargetLimit.textContent = "LIM ---";
        this.elSmogBadge.classList.add("is-hidden");
        this.elF0.textContent = "---";
        this.elCVal.textContent = `${st.waveSpeed} m/s`;
        this.elFFront.textContent = "---";
        this.elFBack.textContent = "---";
        this.elFFront.classList.remove("is-mach");
        this.elFormulaHint.textContent = "CLICK ANY EMITTER OR RING TO LOCK";
        this.elGateFill.style.width = "0%";
        this.btnCite.disabled = true;
        this.btnClear.disabled = true;
        this.elPredReadout.textContent = "AWAITING RADAR LOCK";
      }
      if (snap.recentCitations.length === 0) {
        this.elCitationLog.innerHTML = '<div class="log-empty">No citations routed yet this shift.</div>';
      } else {
        this.elCitationLog.innerHTML = snap.recentCitations.slice(0, 2).map((r) => {
          const cls = r.verdict === "cited" ? "is-cited" : r.verdict === "cleared" ? "is-cleared" : "is-miss";
          const tag = r.verdict === "cited" ? `+$${r.fine}` : r.verdict === "cleared" ? `CLEAR +$${r.fine}` : r.verdict === "breach" ? "BREACH" : "ERROR";
          return `<div class="log-row ${cls}"><span>${r.callsign} \xB7 ${r.trueSpeed} m/s</span><strong>${tag}</strong></div>`;
        }).join("");
      }
      if (snap.phase === "gameover") {
        const acc = st.totalAttempts > 0 ? Math.round(st.correctCount / st.totalAttempts * 100) : 0;
        this.elGoScore.textContent = `$${st.score.toLocaleString()}`;
        this.elGoBest.textContent = `$${st.highScore.toLocaleString()}`;
        this.elGoAcc.textContent = `${acc}%`;
        this.elGoStreak.textContent = `${st.bestStreak}`;
        this.elGoMach.textContent = `${st.machCaught}`;
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "siren_doppler_radar_highscore_v1";
  async function safeGetNumber(key, defaultValue) {
    if (window.pillowfort?.storage) {
      try {
        const result = await Promise.race([
          window.pillowfort.storage.get(key, defaultValue),
          new Promise((resolve) => setTimeout(() => resolve(defaultValue), 1e3))
        ]);
        const num = typeof result === "number" ? result : Number(result);
        return Number.isFinite(num) && num > 0 ? num : defaultValue;
      } catch {
        return memoryStore.get(key) ?? defaultValue;
      }
    }
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = raw ? Number.parseInt(raw, 10) : defaultValue;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
    } catch {
      return memoryStore.get(key) ?? defaultValue;
    }
  }
  async function safeSetNumber(key, value) {
    const clean = Math.max(0, Math.floor(value));
    memoryStore.set(key, clean);
    if (window.pillowfort?.storage) {
      try {
        await window.pillowfort.storage.set(key, clean);
        return;
      } catch {
        return;
      }
    }
    try {
      window.localStorage.setItem(key, String(clean));
    } catch {
    }
  }
  async function loadHighScore() {
    return safeGetNumber(HIGH_SCORE_KEY, 0);
  }
  function saveHighScore(score) {
    void safeSetNumber(HIGH_SCORE_KEY, score);
  }

  // src/scenes/RadarScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/shifts.ts
  var BASE_SHIFTS = [
    {
      shiftNumber: 1,
      name: "NIGHT WATCH",
      subtitle: "Subsonic corridors \xB7 Read wavefront compression",
      quota: 5,
      baseWaveSpeed: 340,
      corridorLimits: [170, 200, 180],
      spawnInterval: 5.2,
      maxActive: 2,
      smogCount: 1,
      supersonicChance: 0,
      stormChance: 0.15,
      stormSurgeEnabled: false,
      speederChance: 0.68
    },
    {
      shiftNumber: 2,
      name: "SMOG FRONT",
      subtitle: "Heavy atmospheric smog \xB7 Fire Pulse Burst [SPACE]",
      quota: 6,
      baseWaveSpeed: 340,
      corridorLimits: [180, 210, 170],
      spawnInterval: 4.5,
      maxActive: 3,
      smogCount: 3,
      supersonicChance: 0.18,
      stormChance: 0.25,
      stormSurgeEnabled: false,
      speederChance: 0.72
    },
    {
      shiftNumber: 3,
      name: "STORM SURGE",
      subtitle: "Erratic storm surges shift medium wave speed c",
      quota: 7,
      baseWaveSpeed: 340,
      corridorLimits: [190, 220, 180],
      spawnInterval: 4.1,
      maxActive: 3,
      smogCount: 3,
      supersonicChance: 0.32,
      stormChance: 0.35,
      stormSurgeEnabled: true,
      speederChance: 0.75
    },
    {
      shiftNumber: 4,
      name: "MACH CORRIDOR",
      subtitle: "Supersonic interceptors \xB7 Track V-shaped Mach cones",
      quota: 8,
      baseWaveSpeed: 340,
      corridorLimits: [200, 240, 190],
      spawnInterval: 3.7,
      maxActive: 4,
      smogCount: 4,
      supersonicChance: 0.45,
      stormChance: 0.3,
      stormSurgeEnabled: true,
      speederChance: 0.78
    }
  ];
  function getShiftConfig(shiftNumber) {
    if (shiftNumber <= BASE_SHIFTS.length) {
      return BASE_SHIFTS[shiftNumber - 1];
    }
    const extra = shiftNumber - BASE_SHIFTS.length;
    return {
      shiftNumber,
      name: `OVERDRIVE SHIFT ${shiftNumber}`,
      subtitle: "High-density supersonic corridors & storm surges",
      quota: 8 + extra * 2,
      baseWaveSpeed: 340,
      corridorLimits: [200, 240, 190],
      spawnInterval: Math.max(2.6, 3.6 - extra * 0.2),
      maxActive: Math.min(5, 4 + Math.floor(extra / 2)),
      smogCount: Math.min(5, 4 + Math.floor(extra / 2)),
      supersonicChance: Math.min(0.6, 0.45 + extra * 0.04),
      stormChance: 0.32,
      stormSurgeEnabled: true,
      speederChance: 0.8
    };
  }

  // src/scenes/RadarScene.ts
  var CALLSIGN_PREFIX = {
    ambulance: ["MED", "EMS", "AMB", "SRN"],
    speeder: ["VEX", "KAI", "NVA", "ZET"],
    storm: ["STM", "CLD", "ARC", "VTX"]
  };
  var SOURCE_FREQUENCIES = [400, 500, 600, 680, 800];
  var RadarScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    // Game phase & shift state
    phase = "title";
    shiftCfg = getShiftConfig(1);
    stats;
    // Layout metrics (computed in computeLayout)
    viewW = 1280;
    viewH = 720;
    radarW = 940;
    topSafeY = 58;
    gateX = 760;
    obsX = 160;
    obsY = 600;
    corridors = [];
    // Visual layers
    bgImage;
    bgOverlay;
    dishSprite;
    laneGfx;
    waveGfx;
    smogGfx;
    fxGfx;
    laneLabels = [];
    targetLabels = /* @__PURE__ */ new Map();
    calloutTexts = [];
    // Entities
    targets = [];
    smogPatches = [];
    pulseWaves = [];
    beams = [];
    recentCitations = [];
    selectedTargetId = null;
    // Timers & counters
    simTime = 0;
    sweepAngle = 0;
    spawnTimer = 0;
    surgeCooldown = 9;
    nextTargetId = 1;
    nextCitationId = 1;
    hudEmitAccum = 0;
    banner = null;
    bannerTimer = 0;
    lastFeedback = null;
    feedbackSeq = 0;
    isPaused = false;
    highScore = 0;
    // Bound resize handler for clean teardown
    onResizeBound = (gameSize) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    constructor() {
      super({ key: "RadarScene" });
    }
    bindServices(audio, highScore) {
      this.audio = audio;
      this.highScore = highScore;
      if (this.stats) {
        this.stats.highScore = Math.max(this.stats.highScore, highScore);
      }
    }
    init() {
      this.phase = "title";
      this.simTime = 0;
      this.sweepAngle = 0;
      this.spawnTimer = 0;
      this.surgeCooldown = 10;
      this.nextTargetId = 1;
      this.nextCitationId = 1;
      this.selectedTargetId = null;
      this.targets = [];
      this.smogPatches = [];
      this.pulseWaves = [];
      this.beams = [];
      this.recentCitations = [];
      this.banner = null;
      this.bannerTimer = 0;
      this.lastFeedback = null;
      this.isPaused = false;
      this.resetStats(1);
    }
    preload() {
      if (!this.textures.exists("bg_city")) {
        this.load.image("bg_city", "assets/backgrounds/night_city_radar.png");
      }
      if (!this.textures.exists("hover_ambulance")) {
        this.load.image("hover_ambulance", "assets/sprites/hover_ambulance.png");
      }
      if (!this.textures.exists("hover_speeder")) {
        this.load.image("hover_speeder", "assets/sprites/hover_speeder.png");
      }
      if (!this.textures.exists("storm_cloud")) {
        this.load.image("storm_cloud", "assets/sprites/storm_cloud.png");
      }
      if (!this.textures.exists("observatory_dish")) {
        this.load.image("observatory_dish", "assets/sprites/observatory_dish.png");
      }
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.bgImage = this.add.image(this.viewW * 0.5, this.viewH * 0.5, "bg_city").setDepth(0);
      this.bgOverlay = this.add.graphics().setDepth(1);
      this.laneGfx = this.add.graphics().setDepth(2);
      this.waveGfx = this.add.graphics().setDepth(4);
      this.smogGfx = this.add.graphics().setDepth(6);
      this.dishSprite = this.add.image(this.obsX, this.obsY, "observatory_dish").setDepth(7);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.computeLayout();
      this.setupLaneLabels();
      this.spawnAttractShowcase();
      this.input.on("pointerdown", (pointer) => {
        if (this.phase !== "playing") return;
        if (pointer.x > this.radarW + 8) return;
        this.handleRadarClick(pointer.x, pointer.y);
      });
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.onResizeBound);
        this.clearAllEntities();
      });
      this.emitHudSnapshot();
    }
    startNewGame() {
      this.audio?.unlockAndStartBgm();
      this.clearAllEntities();
      this.phase = "playing";
      this.isPaused = false;
      this.simTime = 0;
      this.spawnTimer = 0.4;
      this.surgeCooldown = 11;
      this.selectedTargetId = null;
      this.recentCitations = [];
      this.lastFeedback = null;
      this.resetStats(1);
      this.computeLayout();
      this.updateLaneLabelTexts();
      this.spawnSmogPatches(this.shiftCfg.smogCount);
      this.showBanner(`SHIFT 1 \xB7 ${this.shiftCfg.name}`, this.shiftCfg.subtitle, "cyan", 3.4);
      this.spawnTarget(0, false);
      this.autoSelectNearestTarget();
      this.emitHudSnapshot();
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    stepSimulation(seconds) {
      const dt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < steps; i++) {
        this.tick(dt);
      }
      this.renderFrame();
      this.emitHudSnapshot();
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.tick(dt);
      this.renderFrame();
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.08) {
        this.hudEmitAccum = 0;
        this.emitHudSnapshot();
      }
    }
    getDebugState() {
      return {
        screen: this.phase,
        score: this.stats.score,
        lives: this.stats.integrity,
        shift: this.stats.shift,
        streak: this.stats.streak,
        activeTargets: this.targets.filter((t) => t.status === "active").length,
        selectedTargetId: this.selectedTargetId,
        waveSpeed: this.stats.waveSpeed,
        pulseReady: this.stats.pulseCooldown <= 0,
        player: {
          x: Math.round(this.obsX),
          y: Math.round(this.obsY),
          integrity: this.stats.integrity
        }
      };
    }
    selectFirstActiveTarget() {
      const active = this.targets.find((t) => t.status === "active");
      if (!active) return false;
      this.selectedTargetId = active.id;
      this.audio?.play("lock");
      this.emitHudSnapshot();
      return true;
    }
    cycleTarget() {
      const active = this.targets.filter((t) => t.status === "active");
      if (active.length === 0) return;
      const idx = active.findIndex((t) => t.id === this.selectedTargetId);
      const next = active[(idx + 1) % active.length];
      this.selectedTargetId = next.id;
      this.audio?.play("lock");
      this.emitHudSnapshot();
    }
    selectByCorridor(corridorIndex) {
      const match = this.targets.find(
        (t) => t.status === "active" && t.corridorId === corridorIndex
      );
      if (match) {
        this.selectedTargetId = match.id;
        this.audio?.play("lock");
        this.emitHudSnapshot();
      }
    }
    triggerPulseBurst() {
      if (this.phase !== "playing" || this.stats.pulseCooldown > 0) return false;
      this.audio?.unlockAndStartBgm();
      this.stats.pulseCooldown = this.stats.pulseMaxCooldown;
      this.pulseWaves.push({
        x: this.obsX,
        y: this.obsY,
        radius: 18,
        maxRadius: Math.hypot(this.radarW, this.viewH) * 1.05,
        alpha: 1
      });
      this.audio?.play("pulse");
      this.cameras.main.shake(120, 25e-4);
      this.addCallout(this.obsX, this.obsY - 34, "PULSE BURST PING", "#38f6ff");
      this.setFeedback("PULSE BURST EMITTED \xB7 CLEARING SMOG STATIC", "info");
      this.emitHudSnapshot();
      return true;
    }
    submitTargetDecision(action, estSpeed) {
      if (this.phase !== "playing" || this.selectedTargetId === null) return false;
      const target = this.targets.find(
        (t) => t.id === this.selectedTargetId && t.status === "active"
      );
      if (!target) return false;
      this.audio?.unlockAndStartBgm();
      this.stats.totalAttempts += 1;
      const result = evaluateTargetAction(
        action,
        estSpeed,
        target.trueSpeed,
        target.speedLimit,
        this.stats.waveSpeed,
        this.stats.streak
      );
      if (result.accurate) {
        target.status = result.verdict === "cited" ? "cited" : "cleared";
        target.resolvedTimer = 1.6;
        this.stats.correctCount += 1;
        this.stats.streak += 1;
        this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
        this.stats.score += result.fine;
        if (result.verdict === "cited") {
          this.stats.finesTotal += result.fine;
          if (target.trueSpeed >= this.stats.waveSpeed) {
            this.stats.machCaught += 1;
          }
          this.audio?.play("citation");
          this.beams.push({
            fromX: this.obsX,
            fromY: this.obsY,
            toX: target.x,
            toY: target.y,
            color: 3733247,
            timer: 0,
            duration: 0.55
          });
          this.addCallout(
            target.x,
            target.y - 26,
            `TICKET ROUTED +$${result.fine}`,
            "#38f6ff"
          );
        } else {
          this.audio?.play("clear");
          this.beams.push({
            fromX: this.obsX,
            fromY: this.obsY,
            toX: target.x,
            toY: target.y,
            color: 3462041,
            timer: 0,
            duration: 0.4
          });
          this.addCallout(target.x, target.y - 26, `CLEAR +$${result.fine}`, "#34d399");
        }
        if (this.stats.score > this.stats.highScore) {
          this.stats.highScore = this.stats.score;
          this.highScore = this.stats.score;
          saveHighScore(this.stats.highScore);
        }
        this.pushCitationRecord(target, estSpeed, result.fine, result.verdict, 100 - result.errorPct);
        this.setFeedback(result.feedback, "good");
        this.advanceShiftProgress();
      } else {
        target.status = "breached";
        target.resolvedTimer = 1.3;
        this.stats.streak = 0;
        this.stats.integrity = Math.max(0, this.stats.integrity - 1);
        this.audio?.play("wrong");
        this.cameras.main.shake(180, 45e-4);
        this.beams.push({
          fromX: this.obsX,
          fromY: this.obsY,
          toX: target.x,
          toY: target.y,
          color: 16732754,
          timer: 0,
          duration: 0.45
        });
        this.addCallout(target.x, target.y - 26, `TRUE: ${target.trueSpeed} m/s`, "#ff6b6b");
        this.pushCitationRecord(target, estSpeed, 0, "wrong", Math.max(0, 100 - result.errorPct));
        this.setFeedback(result.feedback, "bad");
        this.checkGameOver();
      }
      this.selectedTargetId = null;
      this.autoSelectNearestTarget();
      this.emitHudSnapshot();
      return true;
    }
    resetStats(shiftNum) {
      this.shiftCfg = getShiftConfig(shiftNum);
      this.stats = {
        score: 0,
        finesTotal: 0,
        shift: shiftNum,
        shiftName: this.shiftCfg.name,
        shiftProgress: 0,
        shiftQuota: this.shiftCfg.quota,
        streak: 0,
        bestStreak: 0,
        integrity: 5,
        maxIntegrity: 5,
        correctCount: 0,
        totalAttempts: 0,
        machCaught: 0,
        waveSpeed: this.shiftCfg.baseWaveSpeed,
        stormSurgeActive: false,
        stormSurgeTimer: 0,
        pulseCooldown: 0,
        pulseMaxCooldown: 7.5,
        highScore: this.highScore
      };
    }
    advanceShiftProgress() {
      this.stats.shiftProgress += 1;
      if (this.stats.shiftProgress >= this.stats.shiftQuota) {
        const nextShift = this.stats.shift + 1;
        const shiftBonus = 250 * this.stats.shift;
        this.stats.score += shiftBonus;
        if (this.stats.score > this.stats.highScore) {
          this.stats.highScore = this.stats.score;
          this.highScore = this.stats.score;
          saveHighScore(this.stats.highScore);
        }
        this.stats.integrity = Math.min(this.stats.maxIntegrity, this.stats.integrity + 1);
        this.shiftCfg = getShiftConfig(nextShift);
        this.stats.shift = nextShift;
        this.stats.shiftName = this.shiftCfg.name;
        this.stats.shiftProgress = 0;
        this.stats.shiftQuota = this.shiftCfg.quota;
        this.stats.waveSpeed = this.shiftCfg.baseWaveSpeed;
        this.stats.stormSurgeActive = false;
        this.stats.stormSurgeTimer = 0;
        this.computeLayout();
        this.updateLaneLabelTexts();
        this.spawnSmogPatches(this.shiftCfg.smogCount);
        this.audio?.play("shift");
        this.showBanner(
          `SHIFT ${nextShift} \xB7 ${this.shiftCfg.name}`,
          `+$${shiftBonus} BONUS \xB7 ${this.shiftCfg.subtitle}`,
          "green",
          4
        );
      }
    }
    checkGameOver() {
      if (this.stats.integrity <= 0) {
        this.phase = "gameover";
        this.selectedTargetId = null;
        this.showBanner("OBSERVATORY OFFLINE", "Shift integrity depleted", "red", 4);
        this.emitHudSnapshot();
      }
    }
    computeLayout() {
      const w = this.viewW;
      const h = this.viewH;
      const isCompact = w < 780 || h < 470;
      const consoleW = w >= 1024 ? 326 : isCompact ? 304 : 284;
      this.radarW = Math.max(320, w - consoleW - 18);
      this.topSafeY = isCompact ? 42 : 58;
      this.gateX = Math.max(220, this.radarW - (isCompact ? 42 : 66));
      this.obsX = Math.max(58, this.radarW * 0.12);
      this.obsY = h - (isCompact ? 42 : 62);
      const limits = this.shiftCfg.corridorLimits;
      this.corridors = [
        { id: 0, label: "LANE A", yNorm: 0.23, speedLimit: limits[0] },
        { id: 1, label: "LANE B", yNorm: 0.51, speedLimit: limits[1] },
        { id: 2, label: "LANE C", yNorm: 0.78, speedLimit: limits[2] }
      ];
      if (this.bgImage) {
        this.bgImage.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / this.bgImage.width;
        const scaleY = h / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (this.dishSprite) {
        this.dishSprite.setPosition(this.obsX, this.obsY);
        const dishTargetPx = isCompact ? 54 : 74;
        this.dishSprite.setScale(dishTargetPx / 256);
      }
      for (const t of this.targets) {
        t.y = this.getCorridorY(t.corridorId);
        if (t.sprite) {
          t.sprite.setPosition(t.x, t.y);
        }
      }
      this.positionLaneLabels();
    }
    getCorridorY(corridorId) {
      const c = this.corridors[corridorId] ?? this.corridors[0];
      const usableH = Math.max(180, this.viewH - this.topSafeY - 24);
      return this.topSafeY + usableH * c.yNorm;
    }
    setupLaneLabels() {
      for (const lbl of this.laneLabels) lbl.destroy();
      this.laneLabels = [];
      for (let i = 0; i < 3; i++) {
        const txt = this.add.text(0, 0, "", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#7dd3fc",
          backgroundColor: "rgba(8, 16, 30, 0.84)",
          padding: { x: 6, y: 3 }
        }).setOrigin(1, 0.5).setDepth(5);
        this.laneLabels.push(txt);
      }
      const gateHeader = this.add.text(0, 0, "RADAR GATE", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#38f6ff",
        backgroundColor: "rgba(8, 16, 30, 0.85)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0).setDepth(5);
      this.laneLabels.push(gateHeader);
      this.updateLaneLabelTexts();
      this.positionLaneLabels();
    }
    updateLaneLabelTexts() {
      for (let i = 0; i < 3; i++) {
        const c = this.corridors[i];
        if (!c || !this.laneLabels[i]) continue;
        this.laneLabels[i].setText(`${c.label} \xB7 LIM ${c.speedLimit} m/s`);
      }
    }
    positionLaneLabels() {
      for (let i = 0; i < 3; i++) {
        const lbl = this.laneLabels[i];
        if (!lbl) continue;
        const y = this.getCorridorY(i);
        lbl.setPosition(this.gateX - 12, y - 34);
      }
      const gateHeader = this.laneLabels[3];
      if (gateHeader) {
        gateHeader.setPosition(this.gateX, this.topSafeY + 6);
      }
    }
    handleResize(width, height) {
      this.viewW = width;
      this.viewH = height;
      this.computeLayout();
    }
    spawnAttractShowcase() {
      this.clearAllEntities();
      this.spawnCustomTarget(0, "ambulance", 210, 500, this.radarW * 0.25);
      this.spawnCustomTarget(1, "speeder", 420, 600, this.radarW * 0.12);
      this.spawnCustomTarget(2, "storm", 150, 400, this.radarW * 0.45);
      this.spawnSmogPatches(2);
    }
    spawnCustomTarget(corridorId, kind, trueSpeed, f0, startX) {
      const c = this.corridors[corridorId] ?? this.corridors[0];
      const id = this.nextTargetId++;
      const prefixes = CALLSIGN_PREFIX[kind];
      const callsign = `${prefixes[id % prefixes.length]}-${100 + id * 73 % 890}`;
      const y = this.getCorridorY(corridorId);
      const spriteKey = kind === "ambulance" ? "hover_ambulance" : kind === "speeder" ? "hover_speeder" : "storm_cloud";
      const sprite = this.add.image(startX, y, spriteKey).setDepth(7);
      const scale = kind === "storm" ? 0.26 : 0.24;
      sprite.setScale(scale);
      const target = {
        id,
        callsign,
        kind,
        corridorId,
        x: startX,
        y,
        trueSpeed,
        speedLimit: c.speedLimit,
        f0,
        status: "active",
        emitAccum: 0,
        rings: [],
        smogInterference: 0,
        noiseSeed: id * 3.17,
        machBoomPlayed: false,
        resolvedTimer: 0,
        isSpeeder: trueSpeed > c.speedLimit,
        sprite
      };
      const cPx = this.getWaveSpeedPx();
      const vPx = trueSpeed / this.stats.waveSpeed * cPx;
      for (let k = 1; k <= 3; k++) {
        const age = k * 0.42;
        target.rings.push({
          x: startX - vPx * age,
          y,
          radius: cPx * age,
          maxRadius: 195,
          alpha: Math.max(0.1, 1 - cPx * age / 195),
          vRatio: trueSpeed / this.stats.waveSpeed,
          isStorm: kind === "storm"
        });
      }
      const tag = this.add.text(startX, y + 24, callsign, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e2f4ff",
        backgroundColor: "rgba(8, 16, 32, 0.8)",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5, 0).setDepth(8);
      this.targetLabels.set(id, tag);
      this.targets.push(target);
    }
    spawnTarget(preferredCorridor, allowSupersonic = true) {
      const candidates = [0, 1, 2].filter((cid) => {
        return !this.targets.some(
          (t) => t.status === "active" && t.corridorId === cid && t.x < this.radarW * 0.32
        );
      });
      if (candidates.length === 0) return;
      const corridorId = preferredCorridor !== void 0 && candidates.includes(preferredCorridor) ? preferredCorridor : candidates[Math.floor(Math.random() * candidates.length)];
      const limit = this.corridors[corridorId].speedLimit;
      const roll = Math.random();
      let kind = "ambulance";
      if (roll < this.shiftCfg.stormChance) {
        kind = "storm";
      } else if (roll < this.shiftCfg.stormChance + 0.42) {
        kind = "speeder";
      }
      const isSupersonic = allowSupersonic && kind !== "storm" && Math.random() < this.shiftCfg.supersonicChance;
      const isSpeeder = isSupersonic || Math.random() < this.shiftCfg.speederChance;
      let trueSpeed;
      if (isSupersonic) {
        trueSpeed = Math.round(this.stats.waveSpeed * (1.08 + Math.random() * 0.34) / 5) * 5;
      } else if (isSpeeder) {
        const minSpd = limit + 35;
        const maxSpd = Math.min(this.stats.waveSpeed - 25, limit + 125);
        trueSpeed = Math.round((minSpd + Math.random() * Math.max(20, maxSpd - minSpd)) / 5) * 5;
      } else {
        const minSpd = Math.max(70, limit - 85);
        const maxSpd = Math.max(minSpd + 15, limit - 25);
        trueSpeed = Math.round((minSpd + Math.random() * (maxSpd - minSpd)) / 5) * 5;
      }
      const f0 = SOURCE_FREQUENCIES[Math.floor(Math.random() * SOURCE_FREQUENCIES.length)];
      this.spawnCustomTarget(corridorId, kind, trueSpeed, f0, 26);
      if (isSupersonic && this.phase === "playing") {
        this.audio?.play("mach");
        this.addCallout(95, this.getCorridorY(corridorId) - 24, "SONIC BOOM \xB7 MACH > 1!", "#fde047");
      }
    }
    spawnSmogPatches(count) {
      this.smogPatches = [];
      for (let i = 0; i < count; i++) {
        this.smogPatches.push({
          id: i + 1,
          x: this.radarW * (0.28 + i * 0.23 % 0.52),
          y: this.topSafeY + (this.viewH - this.topSafeY) * (0.22 + i * 0.29 % 0.58),
          vx: (i % 2 === 0 ? 1 : -1) * (10 + i * 2.5),
          vy: (i % 3 === 0 ? 1 : -1) * (6 + i * 1.5),
          radius: 74 + i % 3 * 18,
          density: 0.78,
          clearedTimer: 0,
          phase: i * 1.9
        });
      }
    }
    getWaveSpeedPx() {
      const base = Math.max(58, Math.min(92, this.radarW * 0.088));
      return base * (this.stats.waveSpeed / 340);
    }
    tick(dt) {
      this.simTime += dt;
      this.sweepAngle = (this.sweepAngle + dt * 1.15) % (Math.PI * 2);
      if (this.dishSprite) {
        this.dishSprite.rotation = this.sweepAngle * 0.45;
      }
      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        if (this.bannerTimer === 0) this.banner = null;
      }
      if (this.stats.pulseCooldown > 0) {
        this.stats.pulseCooldown = Math.max(0, this.stats.pulseCooldown - dt);
      }
      if (this.phase === "playing" && this.shiftCfg.stormSurgeEnabled) {
        if (this.stats.stormSurgeActive) {
          this.stats.stormSurgeTimer -= dt;
          if (this.stats.stormSurgeTimer <= 0) {
            this.stats.stormSurgeActive = false;
            this.stats.waveSpeed = this.shiftCfg.baseWaveSpeed;
            this.surgeCooldown = 14 + Math.random() * 6;
            this.setFeedback("ATMOSPHERE STABILIZED \xB7 c = 340 m/s", "info");
          }
        } else {
          this.surgeCooldown -= dt;
          if (this.surgeCooldown <= 0) {
            this.stats.stormSurgeActive = true;
            this.stats.stormSurgeTimer = 12;
            const shiftedC = Math.random() < 0.5 ? 280 : 400;
            this.stats.waveSpeed = shiftedC;
            this.audio?.play("storm");
            this.showBanner(
              "STORM SURGE DETECTED",
              `Medium wave speed shifted to c = ${shiftedC} m/s`,
              "amber",
              3.2
            );
            this.setFeedback(`STORM SURGE \xB7 WAVE SPEED c = ${shiftedC} m/s`, "info");
          }
        }
      }
      for (const s of this.smogPatches) {
        s.phase += dt * 0.9;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.x < 90 || s.x > this.gateX - 40) s.vx *= -1;
        if (s.y < this.topSafeY + 55 || s.y > this.viewH - 65) s.vy *= -1;
        if (s.clearedTimer > 0) {
          s.clearedTimer = Math.max(0, s.clearedTimer - dt);
        }
      }
      for (let i = this.pulseWaves.length - 1; i >= 0; i--) {
        const p = this.pulseWaves[i];
        p.radius += 540 * dt;
        p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);
        for (const s of this.smogPatches) {
          const dist = Math.hypot(s.x - p.x, s.y - p.y);
          if (Math.abs(dist - p.radius) < 42 && s.clearedTimer < 8.5) {
            s.clearedTimer = 9;
          }
        }
        if (p.radius >= p.maxRadius) {
          this.pulseWaves.splice(i, 1);
        }
      }
      for (let i = this.beams.length - 1; i >= 0; i--) {
        this.beams[i].timer += dt;
        if (this.beams[i].timer >= this.beams[i].duration) {
          this.beams.splice(i, 1);
        }
      }
      for (let i = this.calloutTexts.length - 1; i >= 0; i--) {
        const c = this.calloutTexts[i];
        c.data.timer += dt;
        c.data.y += c.data.vy * dt;
        c.obj.setPosition(c.data.x, c.data.y);
        c.obj.setAlpha(Math.max(0, 1 - c.data.timer / c.data.duration));
        if (c.data.timer >= c.data.duration) {
          c.obj.destroy();
          this.calloutTexts.splice(i, 1);
        }
      }
      if (this.phase === "playing") {
        const activeCount = this.targets.filter((t) => t.status === "active").length;
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && activeCount < this.shiftCfg.maxActive) {
          this.spawnTarget();
          this.spawnTimer = this.shiftCfg.spawnInterval;
          if (this.selectedTargetId === null) {
            this.autoSelectNearestTarget();
          }
        }
      }
      const cPx = this.getWaveSpeedPx();
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        const vRatio = t.trueSpeed / this.stats.waveSpeed;
        const moveSpeedPx = t.status === "cited" ? Math.max(18, vRatio * cPx * 0.25) : vRatio * cPx;
        t.x += moveSpeedPx * dt;
        if (t.sprite) {
          t.sprite.setPosition(t.x, t.y + Math.sin(this.simTime * 5 + t.id) * 1.8);
          if (t.kind === "storm") {
            t.sprite.rotation += dt * 0.65;
          }
          if (t.status === "cited") {
            t.sprite.setAlpha(0.75);
          } else if (t.status === "cleared") {
            t.sprite.setAlpha(0.65);
          }
        }
        const lbl = this.targetLabels.get(t.id);
        if (lbl) {
          lbl.setPosition(t.x, t.y + 22);
          const isSel = t.id === this.selectedTargetId && this.phase === "playing";
          lbl.setColor(isSel ? "#38f6ff" : t.status === "cited" ? "#34d399" : "#cbd5e1");
        }
        let smog = 0;
        for (const s of this.smogPatches) {
          if (s.clearedTimer > 0) continue;
          const d = Math.hypot(t.x - s.x, t.y - s.y);
          if (d < s.radius) {
            const factor = (1 - d / s.radius) * s.density;
            smog = Math.max(smog, factor);
          }
        }
        t.smogInterference = smog;
        const emitPeriod = t.kind === "storm" ? 0.56 : 0.42;
        t.emitAccum += dt;
        if (t.emitAccum >= emitPeriod && t.status === "active") {
          t.emitAccum -= emitPeriod;
          t.rings.push({
            x: t.x,
            y: t.y,
            radius: 8,
            maxRadius: t.kind === "storm" ? 210 : 185,
            alpha: 0.92,
            vRatio,
            isStorm: t.kind === "storm"
          });
        }
        for (let rIdx = t.rings.length - 1; rIdx >= 0; rIdx--) {
          const ring = t.rings[rIdx];
          ring.radius += cPx * dt;
          ring.alpha = Math.max(0, 1 - ring.radius / ring.maxRadius);
          if (ring.radius >= ring.maxRadius) {
            t.rings.splice(rIdx, 1);
          }
        }
        if (this.phase === "title") {
          if (t.x > this.radarW + 40) {
            t.x = -20;
            t.rings = [];
          }
          continue;
        }
        if (t.status === "active" && t.x >= this.gateX) {
          if (t.isSpeeder) {
            t.status = "breached";
            t.resolvedTimer = 1;
            this.stats.streak = 0;
            this.stats.integrity = Math.max(0, this.stats.integrity - 1);
            this.audio?.play("miss");
            this.cameras.main.shake(200, 5e-3);
            this.addCallout(
              this.gateX - 45,
              t.y - 26,
              `GATE BREACH! (${t.trueSpeed} m/s)`,
              "#ff5252"
            );
            this.pushCitationRecord(t, 0, 0, "breach", 0);
            this.setFeedback(
              `MISSED SPEEDER ${t.callsign} (${t.trueSpeed} m/s > ${t.speedLimit})`,
              "bad"
            );
            if (this.selectedTargetId === t.id) {
              this.selectedTargetId = null;
              this.autoSelectNearestTarget();
            }
            this.checkGameOver();
            this.emitHudSnapshot();
          } else {
            t.status = "passed";
            t.resolvedTimer = 0.6;
            this.addCallout(this.gateX - 36, t.y - 22, "LEGAL PASS", "#94a3b8");
            if (this.selectedTargetId === t.id) {
              this.selectedTargetId = null;
              this.autoSelectNearestTarget();
            }
          }
        }
        if (t.status !== "active") {
          t.resolvedTimer -= dt;
          if (t.resolvedTimer <= 0 || t.x > this.radarW + 60) {
            this.destroyTarget(t);
            this.targets.splice(i, 1);
          }
        }
      }
    }
    renderFrame() {
      const w = this.viewW;
      const h = this.viewH;
      this.bgOverlay.clear();
      this.bgOverlay.fillStyle(396572, 0.56);
      this.bgOverlay.fillRect(0, 0, w, h);
      this.bgOverlay.lineStyle(1, 1985899, 0.28);
      for (let r = 120; r <= Math.max(w, h); r += 130) {
        this.bgOverlay.strokeCircle(this.obsX, this.obsY, r);
      }
      const sweepLen = Math.hypot(this.radarW, h);
      this.bgOverlay.lineStyle(2, 3733247, 0.16);
      this.bgOverlay.beginPath();
      this.bgOverlay.moveTo(this.obsX, this.obsY);
      this.bgOverlay.lineTo(
        this.obsX + Math.cos(this.sweepAngle) * sweepLen,
        this.obsY + Math.sin(this.sweepAngle) * sweepLen
      );
      this.bgOverlay.strokePath();
      this.laneGfx.clear();
      for (const c of this.corridors) {
        const cy = this.getCorridorY(c.id);
        const laneH = 44;
        this.laneGfx.fillStyle(795709, 0.42);
        this.laneGfx.fillRect(0, cy - laneH * 0.5, this.gateX, laneH);
        this.laneGfx.lineStyle(1.5, 2282478, 0.36);
        this.laneGfx.beginPath();
        this.laneGfx.moveTo(0, cy - laneH * 0.5);
        this.laneGfx.lineTo(this.gateX, cy - laneH * 0.5);
        this.laneGfx.moveTo(0, cy + laneH * 0.5);
        this.laneGfx.lineTo(this.gateX, cy + laneH * 0.5);
        this.laneGfx.strokePath();
        const offset = this.simTime * 38 % 64;
        this.laneGfx.lineStyle(1.5, 3718648, 0.24);
        for (let x = offset; x < this.gateX - 24; x += 64) {
          this.laneGfx.beginPath();
          this.laneGfx.moveTo(x - 6, cy - 7);
          this.laneGfx.lineTo(x + 2, cy);
          this.laneGfx.lineTo(x - 6, cy + 7);
          this.laneGfx.strokePath();
        }
        const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 4.5 + c.id);
        this.laneGfx.fillStyle(959977, 0.22 * pulse);
        this.laneGfx.fillRect(this.gateX - 5, cy - laneH * 0.5 - 4, 10, laneH + 8);
        this.laneGfx.lineStyle(2.5, 3733247, 0.85);
        this.laneGfx.beginPath();
        this.laneGfx.moveTo(this.gateX, cy - laneH * 0.5 - 6);
        this.laneGfx.lineTo(this.gateX, cy + laneH * 0.5 + 6);
        this.laneGfx.strokePath();
      }
      this.laneGfx.lineStyle(1.5, 3733247, 0.25);
      this.laneGfx.beginPath();
      this.laneGfx.moveTo(this.gateX, this.topSafeY);
      this.laneGfx.lineTo(this.gateX, h - 12);
      this.laneGfx.strokePath();
      this.waveGfx.clear();
      for (const t of this.targets) {
        const isSelected = t.id === this.selectedTargetId && this.phase === "playing";
        const smogDamp = 1 - t.smogInterference * 0.62;
        for (const ring of t.rings) {
          const a = ring.alpha * (isSelected ? 0.92 : 0.62) * smogDamp;
          if (a <= 0.03) continue;
          const jitterR = t.smogInterference > 0.15 ? Math.sin(this.simTime * 24 + ring.radius * 0.2) * t.smogInterference * 3.5 : 0;
          const r = Math.max(2, ring.radius + jitterR);
          const frontColor = ring.isStorm ? 8490232 : 3733247;
          const frontWidth = isSelected ? 2.4 : 1.7;
          this.waveGfx.lineStyle(frontWidth, frontColor, a);
          this.waveGfx.beginPath();
          this.waveGfx.arc(ring.x, ring.y, r, -Math.PI * 0.5, Math.PI * 0.5, false);
          this.waveGfx.strokePath();
          const rearColor = ring.isStorm ? 12616956 : 16740419;
          this.waveGfx.lineStyle(frontWidth * 0.9, rearColor, a * 0.88);
          this.waveGfx.beginPath();
          this.waveGfx.arc(ring.x, ring.y, r, Math.PI * 0.5, Math.PI * 1.5, false);
          this.waveGfx.strokePath();
        }
        const mach = t.trueSpeed / this.stats.waveSpeed;
        if (mach >= 1 && t.status === "active") {
          const sinTheta = Math.min(0.98, 1 / mach);
          const theta = Math.asin(sinTheta);
          const coneLen = 210;
          const dx = Math.cos(theta) * coneLen;
          const dy = Math.sin(theta) * coneLen;
          const shockAlpha = (0.72 + 0.25 * Math.sin(this.simTime * 14)) * smogDamp;
          this.waveGfx.lineStyle(6, 3733247, shockAlpha * 0.25);
          this.waveGfx.beginPath();
          this.waveGfx.moveTo(t.x - dx, t.y - dy);
          this.waveGfx.lineTo(t.x + 14, t.y);
          this.waveGfx.lineTo(t.x - dx, t.y + dy);
          this.waveGfx.strokePath();
          this.waveGfx.lineStyle(2.4, 16707722, shockAlpha);
          this.waveGfx.beginPath();
          this.waveGfx.moveTo(t.x - dx, t.y - dy);
          this.waveGfx.lineTo(t.x + 14, t.y);
          this.waveGfx.lineTo(t.x - dx, t.y + dy);
          this.waveGfx.strokePath();
        }
      }
      this.smogGfx.clear();
      for (const s of this.smogPatches) {
        if (s.clearedTimer > 0) {
          if (s.clearedTimer < 2) {
            const regen = 1 - s.clearedTimer / 2;
            this.smogGfx.fillStyle(2636856, 0.16 * regen);
            this.smogGfx.fillCircle(s.x, s.y, s.radius * 0.8);
          }
          continue;
        }
        const breathe = 1 + 0.05 * Math.sin(s.phase);
        const r = s.radius * breathe;
        this.smogGfx.fillStyle(2045235, 0.28);
        this.smogGfx.fillCircle(s.x, s.y, r);
        this.smogGfx.fillStyle(3560009, 0.24);
        this.smogGfx.fillCircle(s.x - r * 0.22, s.y + r * 0.12, r * 0.68);
        this.smogGfx.fillCircle(s.x + r * 0.24, s.y - r * 0.15, r * 0.62);
        this.smogGfx.lineStyle(1, 9741240, 0.18);
        this.smogGfx.strokeCircle(s.x, s.y, r * 0.94);
      }
      this.fxGfx.clear();
      for (const p of this.pulseWaves) {
        this.fxGfx.lineStyle(8, 3733247, p.alpha * 0.28);
        this.fxGfx.strokeCircle(p.x, p.y, p.radius);
        this.fxGfx.lineStyle(2.5, 14744319, p.alpha * 0.95);
        this.fxGfx.strokeCircle(p.x, p.y, p.radius);
      }
      for (const b of this.beams) {
        const a = Math.max(0, 1 - b.timer / b.duration);
        this.fxGfx.lineStyle(6, b.color, a * 0.28);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(b.fromX, b.fromY);
        this.fxGfx.lineTo(b.toX, b.toY);
        this.fxGfx.strokePath();
        this.fxGfx.lineStyle(2, 16777215, a * 0.9);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(b.fromX, b.fromY);
        this.fxGfx.lineTo(b.toX, b.toY);
        this.fxGfx.strokePath();
      }
      if (this.phase === "playing" && this.selectedTargetId !== null) {
        const sel = this.targets.find(
          (t) => t.id === this.selectedTargetId && t.status === "active"
        );
        if (sel) {
          const r = 34 + Math.sin(this.simTime * 7) * 2.5;
          const col = sel.smogInterference > 0.35 ? 16498468 : 3733247;
          this.fxGfx.lineStyle(2, col, 0.95);
          const br = 11;
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(sel.x - r, sel.y - r + br);
          this.fxGfx.lineTo(sel.x - r, sel.y - r);
          this.fxGfx.lineTo(sel.x - r + br, sel.y - r);
          this.fxGfx.moveTo(sel.x + r - br, sel.y - r);
          this.fxGfx.lineTo(sel.x + r, sel.y - r);
          this.fxGfx.lineTo(sel.x + r, sel.y - r + br);
          this.fxGfx.moveTo(sel.x + r, sel.y + r - br);
          this.fxGfx.lineTo(sel.x + r, sel.y + r);
          this.fxGfx.lineTo(sel.x + r - br, sel.y + r);
          this.fxGfx.moveTo(sel.x - r + br, sel.y + r);
          this.fxGfx.lineTo(sel.x - r, sel.y + r);
          this.fxGfx.lineTo(sel.x - r, sel.y + r - br);
          this.fxGfx.strokePath();
          this.fxGfx.lineStyle(1, col, 0.25);
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(this.obsX, this.obsY);
          this.fxGfx.lineTo(sel.x, sel.y);
          this.fxGfx.strokePath();
        }
      }
    }
    handleRadarClick(px, py) {
      let best = null;
      let bestDist = 88;
      for (const t of this.targets) {
        if (t.status !== "active") continue;
        const d = Math.hypot(t.x - px, t.y - py);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
      if (best) {
        this.selectedTargetId = best.id;
        this.audio?.play("lock");
        this.emitHudSnapshot();
      }
    }
    autoSelectNearestTarget() {
      const active = this.targets.filter((t) => t.status === "active");
      if (active.length === 0) {
        this.selectedTargetId = null;
        return;
      }
      active.sort((a, b) => b.x - a.x);
      this.selectedTargetId = active[0].id;
    }
    pushCitationRecord(target, estSpeed, fine, verdict, accuracyPct) {
      this.recentCitations.unshift({
        id: this.nextCitationId++,
        callsign: target.callsign,
        kind: target.kind,
        trueSpeed: target.trueSpeed,
        estSpeed,
        fine,
        verdict,
        accuracyPct
      });
      if (this.recentCitations.length > 4) {
        this.recentCitations.length = 4;
      }
    }
    addCallout(x, y, text, color) {
      const obj = this.add.text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#040914",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.calloutTexts.push({
        obj,
        data: {
          x,
          y,
          vy: -26,
          text,
          color,
          timer: 0,
          duration: 1.35
        }
      });
    }
    showBanner(title, subtitle, tone, durationSec) {
      this.banner = { title, subtitle, tone };
      this.bannerTimer = durationSec;
    }
    setFeedback(text, tone) {
      this.feedbackSeq += 1;
      this.lastFeedback = { text, tone, seq: this.feedbackSeq };
    }
    destroyTarget(t) {
      t.sprite?.destroy();
      const lbl = this.targetLabels.get(t.id);
      if (lbl) {
        lbl.destroy();
        this.targetLabels.delete(t.id);
      }
    }
    clearAllEntities() {
      for (const t of this.targets) {
        this.destroyTarget(t);
      }
      this.targets = [];
      for (const c of this.calloutTexts) {
        c.obj.destroy();
      }
      this.calloutTexts = [];
      this.pulseWaves = [];
      this.beams = [];
    }
    emitHudSnapshot() {
      let selectedPayload = null;
      if (this.phase === "playing" && this.selectedTargetId !== null) {
        const sel = this.targets.find(
          (t) => t.id === this.selectedTargetId && t.status === "active"
        );
        if (sel) {
          const readout = computeDopplerReadout(
            sel.trueSpeed,
            sel.f0,
            this.stats.waveSpeed,
            sel.smogInterference,
            this.simTime,
            sel.noiseSeed
          );
          const gateProgress = import_phaser.default.Math.Clamp(sel.x / Math.max(1, this.gateX), 0, 1);
          selectedPayload = {
            id: sel.id,
            callsign: sel.callsign,
            kind: sel.kind,
            corridorLabel: this.corridors[sel.corridorId]?.label ?? "LANE A",
            speedLimit: sel.speedLimit,
            trueSpeed: sel.trueSpeed,
            readout,
            gateProgress,
            isUrgent: gateProgress > 0.72
          };
        }
      }
      this.bus.emit("snapshot", {
        phase: this.phase,
        stats: { ...this.stats },
        selectedTarget: selectedPayload,
        recentCitations: [...this.recentCitations],
        banner: this.banner ? { ...this.banner } : null,
        lastFeedback: this.lastFeedback ? { ...this.lastFeedback } : null
      });
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const audio = new RadarAudio();
    const scene = new RadarScene();
    const hud = new HudController({
      onStart: () => {
        scene.startNewGame();
      },
      onPulse: () => {
        scene.triggerPulseBurst();
      },
      onSubmit: (action, estSpeed) => {
        scene.submitTargetDecision(action, estSpeed);
      },
      onCycleTarget: () => {
        scene.cycleTarget();
      },
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        return audio.toggleMute();
      }
    });
    scene.bus.on("snapshot", (snap) => {
      hud.render(snap);
    });
    void loadHighScore().then((hs) => {
      scene.bindServices(audio, hs);
    });
    scene.bindServices(audio, 0);
    const container = document.getElementById("game-container") ?? document.body;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060d1c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    const canvas = game.canvas;
    if (canvas) {
      canvas.style.touchAction = "none";
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener("webglcontextrestored", () => {
        scene.setPaused(false);
      });
    }
    window.addEventListener("keydown", (e) => {
      const state = scene.getDebugState();
      if (state.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        scene.startNewGame();
        return;
      }
      if (state.screen === "gameover" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        scene.startNewGame();
        return;
      }
      if (state.screen !== "playing") return;
      if (e.code === "Space") {
        e.preventDefault();
        scene.triggerPulseBurst();
      } else if (e.code === "Tab") {
        e.preventDefault();
        scene.cycleTarget();
      } else if (e.code === "Digit1") {
        scene.selectByCorridor(0);
      } else if (e.code === "Digit2") {
        scene.selectByCorridor(1);
      } else if (e.code === "Digit3") {
        scene.selectByCorridor(2);
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        hud.nudgeSpeed(-10);
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        hud.nudgeSpeed(10);
      } else if (e.code === "Enter") {
        e.preventDefault();
        scene.submitTargetDecision("cite", hud.getEstimatedSpeed());
      } else if (e.code === "KeyC") {
        e.preventDefault();
        scene.submitTargetDecision("clear", hud.getEstimatedSpeed());
      }
    });
    window.game = {
      get state() {
        return scene.getDebugState();
      },
      sim(seconds) {
        scene.stepSimulation(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      selectFirstTarget() {
        return scene.selectFirstActiveTarget();
      },
      triggerPulse() {
        return scene.triggerPulseBurst();
      },
      submitAction(action, estSpeed) {
        const spd = estSpeed ?? hud.getEstimatedSpeed();
        if (estSpeed !== void 0) hud.setEstimatedSpeed(estSpeed);
        return scene.submitTargetDecision(action, spd);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXB0dFl1by9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RvcHBsZXIudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9SYWRhclNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL3NoaWZ0cy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJhZGFyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBsb2FkSGlnaFNjb3JlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBSYWRhclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmFkYXJTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIE9GTCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IFJhZGFyQXVkaW8oKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgUmFkYXJTY2VuZSgpO1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICBvblN0YXJ0OiAoKSA9PiB7XG4gICAgICBzY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICAgIG9uUHVsc2U6ICgpID0+IHtcbiAgICAgIHNjZW5lLnRyaWdnZXJQdWxzZUJ1cnN0KCk7XG4gICAgfSxcbiAgICBvblN1Ym1pdDogKGFjdGlvbiwgZXN0U3BlZWQpID0+IHtcbiAgICAgIHNjZW5lLnN1Ym1pdFRhcmdldERlY2lzaW9uKGFjdGlvbiwgZXN0U3BlZWQpO1xuICAgIH0sXG4gICAgb25DeWNsZVRhcmdldDogKCkgPT4ge1xuICAgICAgc2NlbmUuY3ljbGVUYXJnZXQoKTtcbiAgICB9LFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgc2NlbmUuYnVzLm9uKCdzbmFwc2hvdCcsIChzbmFwKSA9PiB7XG4gICAgaHVkLnJlbmRlcihzbmFwKTtcbiAgfSk7XG5cbiAgLy8gSHlkcmF0ZSBoaWdoIHNjb3JlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cFxuICB2b2lkIGxvYWRIaWdoU2NvcmUoKS50aGVuKChocykgPT4ge1xuICAgIHNjZW5lLmJpbmRTZXJ2aWNlcyhhdWRpbywgaHMpO1xuICB9KTtcbiAgc2NlbmUuYmluZFNlcnZpY2VzKGF1ZGlvLCAwKTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwZDFjJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGNsZWFubHlcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuc3R5bGUudG91Y2hBY3Rpb24gPSAnbm9uZSc7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0pO1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGZhc3QgcmFkYXIgb3BlcmF0aW9uXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBjb25zdCBzdGF0ZSA9IHNjZW5lLmdldERlYnVnU3RhdGUoKTtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzY2VuZS50cmlnZ2VyUHVsc2VCdXJzdCgpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnVGFiJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc2NlbmUuY3ljbGVUYXJnZXQoKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MScpIHtcbiAgICAgIHNjZW5lLnNlbGVjdEJ5Q29ycmlkb3IoMCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdEaWdpdDInKSB7XG4gICAgICBzY2VuZS5zZWxlY3RCeUNvcnJpZG9yKDEpO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQzJykge1xuICAgICAgc2NlbmUuc2VsZWN0QnlDb3JyaWRvcigyKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGh1ZC5udWRnZVNwZWVkKC0xMCk7XG4gICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaHVkLm51ZGdlU3BlZWQoMTApO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzY2VuZS5zdWJtaXRUYXJnZXREZWNpc2lvbignY2l0ZScsIGh1ZC5nZXRFc3RpbWF0ZWRTcGVlZCgpKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUMnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzY2VuZS5zdWJtaXRUYXJnZXREZWNpc2lvbignY2xlYXInLCBodWQuZ2V0RXN0aW1hdGVkU3BlZWQoKSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXREZWJ1Z1N0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHNlbGVjdEZpcnN0VGFyZ2V0KCkge1xuICAgICAgcmV0dXJuIHNjZW5lLnNlbGVjdEZpcnN0QWN0aXZlVGFyZ2V0KCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUHVsc2UoKSB7XG4gICAgICByZXR1cm4gc2NlbmUudHJpZ2dlclB1bHNlQnVyc3QoKTtcbiAgICB9LFxuICAgIHN1Ym1pdEFjdGlvbihhY3Rpb246ICdjaXRlJyB8ICdjbGVhcicsIGVzdFNwZWVkPzogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzcGQgPSBlc3RTcGVlZCA/PyBodWQuZ2V0RXN0aW1hdGVkU3BlZWQoKTtcbiAgICAgIGlmIChlc3RTcGVlZCAhPT0gdW5kZWZpbmVkKSBodWQuc2V0RXN0aW1hdGVkU3BlZWQoZXN0U3BlZWQpO1xuICAgICAgcmV0dXJuIHNjZW5lLnN1Ym1pdFRhcmdldERlY2lzaW9uKGFjdGlvbiwgc3BkKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnbG9jaydcbiAgfCAnY2l0YXRpb24nXG4gIHwgJ2NsZWFyJ1xuICB8ICd3cm9uZydcbiAgfCAncHVsc2UnXG4gIHwgJ21hY2gnXG4gIHwgJ21pc3MnXG4gIHwgJ3N0b3JtJ1xuICB8ICdzaGlmdCc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgY2l0YXRpb246ICdhc3NldHMvYXVkaW8vc2Z4X2NpdGF0aW9uLndhdicsXG4gIGNsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGVhci53YXYnLFxuICB3cm9uZzogJ2Fzc2V0cy9hdWRpby9zZnhfd3Jvbmcud2F2JyxcbiAgcHVsc2U6ICdhc3NldHMvYXVkaW8vc2Z4X3B1bHNlX2J1cnN0LndhdicsXG4gIG1hY2g6ICdhc3NldHMvYXVkaW8vc2Z4X21hY2hfYm9vbS53YXYnLFxuICBtaXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYXRlX21pc3Mud2F2JyxcbiAgc3Rvcm06ICdhc3NldHMvYXVkaW8vc2Z4X3N0b3JtX3N1cmdlLndhdicsXG4gIHNoaWZ0OiAnYXNzZXRzL2F1ZGlvL3NmeF9zaGlmdF9jbGVhci53YXYnLFxufTtcblxuY29uc3QgU0ZYX1ZPTFVNRVM6IFJlY29yZDxTZnhOYW1lLCBudW1iZXI+ID0ge1xuICBsb2NrOiAwLjQyLFxuICBjaXRhdGlvbjogMC41NSxcbiAgY2xlYXI6IDAuNDUsXG4gIHdyb25nOiAwLjUyLFxuICBwdWxzZTogMC42NSxcbiAgbWFjaDogMC42MixcbiAgbWlzczogMC41OCxcbiAgc3Rvcm06IDAuNDgsXG4gIHNoaWZ0OiAwLjU4LFxufTtcblxuZXhwb3J0IGNsYXNzIFJhZGFyQXVkaW8ge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeCA9IG5ldyBNYXA8U2Z4TmFtZSwgSG93bD4oKTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIElnbm9yZSBhdXRvcGxheSByZXN0cmljdGlvbnMgaW4gaGVhZGxlc3MgcnVuc1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vcmFkYXJfYW1iaWVudC5tcDMnXSxcbiAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgIHZvbHVtZTogMC4zMixcbiAgICAgICAgICBodG1sNTogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IFtuYW1lLCBzcmNdIG9mIE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgW1NmeE5hbWUsIHN0cmluZ11bXSkge1xuICAgICAgICBpZiAoIXRoaXMuc2Z4LmhhcyhuYW1lKSkge1xuICAgICAgICAgIHRoaXMuc2Z4LnNldChcbiAgICAgICAgICAgIG5hbWUsXG4gICAgICAgICAgICBuZXcgSG93bCh7XG4gICAgICAgICAgICAgIHNyYzogW3NyY10sXG4gICAgICAgICAgICAgIHZvbHVtZTogU0ZYX1ZPTFVNRVNbbmFtZV0sXG4gICAgICAgICAgICB9KVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnguZ2V0KG5hbWUpO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBEb3BwbGVyUmVhZG91dCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIFB1cmUgRG9wcGxlciBFZmZlY3QgJiBXYXZlZnJvbnQgQ29tcHJlc3Npb24gcGh5c2ljcyBjYWxjdWxhdGlvbnMgKEhTIFBoeXNpY3MgRzktRzEyKS5cbiAqXG4gKiBTdGF0aW9uYXJ5IG9ic2VydmVyLCBtb3Zpbmcgc291cmNlIGF0IHNwZWVkIHZfcyBpbiBtZWRpdW0gd2l0aCB3YXZlIHNwZWVkIGM6XG4gKiAgIEFwcHJvYWNoaW5nIChmcm9udCk6IGZfZnJvbnQgPSBmXzAgKiBjIC8gKGMgLSB2X3MpICAgZm9yIHZfcyA8IGNcbiAqICAgUmVjZWRpbmcgICAgKGJhY2spOiAgZl9iYWNrICA9IGZfMCAqIGMgLyAoYyArIHZfcylcbiAqICAgTWFjaCBudW1iZXI6ICAgICAgICAgTSA9IHZfcyAvIGNcbiAqICAgTWFjaCBjb25lIGhhbGYtYW5nbGUgKGZvciBNID4gMSk6IHNpbih0aGV0YSkgPSBjIC8gdl9zID0gMSAvIE1cbiAqL1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZURvcHBsZXJSZWFkb3V0KFxuICB0cnVlU3BlZWQ6IG51bWJlcixcbiAgZjA6IG51bWJlcixcbiAgYzogbnVtYmVyLFxuICBzbW9nTGV2ZWw6IG51bWJlcixcbiAgdGltZVNlYzogbnVtYmVyLFxuICBub2lzZVNlZWQ6IG51bWJlclxuKTogRG9wcGxlclJlYWRvdXQge1xuICBjb25zdCBtYWNoID0gdHJ1ZVNwZWVkIC8gYztcbiAgY29uc3QgaXNTdXBlcnNvbmljID0gdHJ1ZVNwZWVkID49IGM7XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyB0aW1lLXZhcnlpbmcgc3RhdGljIGppdHRlciB3aGVuIG9ic2N1cmVkIGJ5IGF0bW9zcGhlcmljIHNtb2dcbiAgY29uc3Qgaml0dGVyRnJvbnQgPVxuICAgIHNtb2dMZXZlbCA+IDAuMDVcbiAgICAgID8gTWF0aC5zaW4odGltZVNlYyAqIDExLjMgKyBub2lzZVNlZWQpICogc21vZ0xldmVsICogNDggK1xuICAgICAgICBNYXRoLmNvcyh0aW1lU2VjICogMTkuNyArIG5vaXNlU2VlZCAqIDIuMSkgKiBzbW9nTGV2ZWwgKiAyMlxuICAgICAgOiAwO1xuICBjb25zdCBqaXR0ZXJCYWNrID1cbiAgICBzbW9nTGV2ZWwgPiAwLjA1XG4gICAgICA/IE1hdGguY29zKHRpbWVTZWMgKiA5LjggKyBub2lzZVNlZWQgKiAxLjQpICogc21vZ0xldmVsICogMzQgK1xuICAgICAgICBNYXRoLnNpbih0aW1lU2VjICogMTcuMiArIG5vaXNlU2VlZCAqIDAuNykgKiBzbW9nTGV2ZWwgKiAxNlxuICAgICAgOiAwO1xuXG4gIGNvbnN0IGV4YWN0RkJhY2sgPSBmMCAqIChjIC8gKGMgKyB0cnVlU3BlZWQpKTtcbiAgY29uc3QgZkJhY2sgPSBNYXRoLm1heCg0MCwgTWF0aC5yb3VuZChleGFjdEZCYWNrICsgaml0dGVyQmFjaykpO1xuXG4gIGxldCBmRnJvbnQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFjaEFuZ2xlRGVnOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgbGV0IGNvbXByZXNzaW9uUmF0aW8gPSBJbmZpbml0eTtcbiAgbGV0IGRpc3BsYXlGRnJvbnQgPSAnTUFDSCBDT05FJztcblxuICBpZiAoIWlzU3VwZXJzb25pYykge1xuICAgIGNvbnN0IGV4YWN0RkZyb250ID0gZjAgKiAoYyAvIChjIC0gdHJ1ZVNwZWVkKSk7XG4gICAgZkZyb250ID0gTWF0aC5tYXgoZjAgKyA1LCBNYXRoLnJvdW5kKGV4YWN0RkZyb250ICsgaml0dGVyRnJvbnQpKTtcbiAgICBjb21wcmVzc2lvblJhdGlvID0gZkZyb250IC8gTWF0aC5tYXgoMSwgZkJhY2spO1xuICAgIGRpc3BsYXlGRnJvbnQgPSBzbW9nTGV2ZWwgPiAwLjY1ID8gYH4ke2ZGcm9udH0gSHpgIDogYCR7ZkZyb250fSBIemA7XG4gIH0gZWxzZSB7XG4gICAgY29uc3Qgc2luVGhldGEgPSBNYXRoLm1pbigxLCBjIC8gTWF0aC5tYXgoYyArIDEsIHRydWVTcGVlZCkpO1xuICAgIG1hY2hBbmdsZURlZyA9IE1hdGgucm91bmQoKE1hdGguYXNpbihzaW5UaGV0YSkgKiAxODApIC8gTWF0aC5QSSk7XG4gICAgZGlzcGxheUZGcm9udCA9IGBTSE9DSyAke21hY2hBbmdsZURlZ31cdTAwQjBgO1xuICB9XG5cbiAgY29uc3QgZGlzcGxheUZCYWNrID0gc21vZ0xldmVsID4gMC42NSA/IGB+JHtmQmFja30gSHpgIDogYCR7ZkJhY2t9IEh6YDtcblxuICByZXR1cm4ge1xuICAgIGYwLFxuICAgIGMsXG4gICAgZkZyb250LFxuICAgIGZCYWNrLFxuICAgIG1hY2gsXG4gICAgaXNTdXBlcnNvbmljLFxuICAgIG1hY2hBbmdsZURlZyxcbiAgICBjb21wcmVzc2lvblJhdGlvLFxuICAgIHNtb2dMZXZlbCxcbiAgICBkaXNwbGF5RkZyb250LFxuICAgIGRpc3BsYXlGQmFjayxcbiAgfTtcbn1cblxuLyoqXG4gKiBQcmVkaWN0cyB3aGF0IGZfZnJvbnQgYW5kIGZfYmFjayBhIGRpYWxlZCBzcGVlZCBlc3RpbWF0ZSB3b3VsZCBwcm9kdWNlLFxuICogZ2l2aW5nIHRoZSBwbGF5ZXIgdGFjdGlsZSB2aXN1YWwvbnVtZXJpY2FsIGZlZWRiYWNrIHdoaWxlIHByZXNlcnZpbmcgY2FsY3VsYXRpb24gc2tpbGwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcmVkaWN0RnJlcXVlbmNpZXNGb3JTcGVlZChcbiAgZXN0U3BlZWQ6IG51bWJlcixcbiAgZjA6IG51bWJlcixcbiAgYzogbnVtYmVyXG4pOiB7IGZGcm9udExhYmVsOiBzdHJpbmc7IGZCYWNrTGFiZWw6IHN0cmluZzsgbWFjaExhYmVsOiBzdHJpbmcgfSB7XG4gIGNvbnN0IG1hY2ggPSBlc3RTcGVlZCAvIGM7XG4gIGNvbnN0IGZCYWNrID0gTWF0aC5yb3VuZChmMCAqIChjIC8gKGMgKyBlc3RTcGVlZCkpKTtcbiAgaWYgKGVzdFNwZWVkID49IGMpIHtcbiAgICBjb25zdCBkZWcgPSBNYXRoLnJvdW5kKChNYXRoLmFzaW4oTWF0aC5taW4oMSwgYyAvIE1hdGgubWF4KGMgKyAxLCBlc3RTcGVlZCkpKSAqIDE4MCkgLyBNYXRoLlBJKTtcbiAgICByZXR1cm4ge1xuICAgICAgZkZyb250TGFiZWw6IGBTSE9DSyAke2RlZ31cdTAwQjBgLFxuICAgICAgZkJhY2tMYWJlbDogYCR7ZkJhY2t9IEh6YCxcbiAgICAgIG1hY2hMYWJlbDogYE0gJHttYWNoLnRvRml4ZWQoMil9YCxcbiAgICB9O1xuICB9XG4gIGNvbnN0IGZGcm9udCA9IE1hdGgucm91bmQoZjAgKiAoYyAvIChjIC0gZXN0U3BlZWQpKSk7XG4gIHJldHVybiB7XG4gICAgZkZyb250TGFiZWw6IGAke2ZGcm9udH0gSHpgLFxuICAgIGZCYWNrTGFiZWw6IGAke2ZCYWNrfSBIemAsXG4gICAgbWFjaExhYmVsOiBgTSAke21hY2gudG9GaXhlZCgyKX1gLFxuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEV2YWx1YXRpb25SZXN1bHQge1xuICBhY2N1cmF0ZTogYm9vbGVhbjtcbiAgdmVyZGljdDogJ2NpdGVkJyB8ICdjbGVhcmVkJyB8ICd3cm9uZyc7XG4gIGVycm9yUGN0OiBudW1iZXI7XG4gIGZpbmU6IG51bWJlcjtcbiAgZmVlZGJhY2s6IHN0cmluZztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVGFyZ2V0QWN0aW9uKFxuICBhY3Rpb246ICdjaXRlJyB8ICdjbGVhcicsXG4gIGVzdFNwZWVkOiBudW1iZXIsXG4gIHRydWVTcGVlZDogbnVtYmVyLFxuICBzcGVlZExpbWl0OiBudW1iZXIsXG4gIGM6IG51bWJlcixcbiAgc3RyZWFrOiBudW1iZXJcbik6IEV2YWx1YXRpb25SZXN1bHQge1xuICBjb25zdCBpc0FjdHVhbGx5U3BlZWRlciA9IHRydWVTcGVlZCA+IHNwZWVkTGltaXQ7XG4gIGNvbnN0IGVyckFicyA9IE1hdGguYWJzKGVzdFNwZWVkIC0gdHJ1ZVNwZWVkKTtcbiAgY29uc3QgZXJyb3JQY3QgPSBNYXRoLnJvdW5kKChlcnJBYnMgLyBNYXRoLm1heCgxLCB0cnVlU3BlZWQpKSAqIDEwMCk7XG4gIC8vIEdlbmVyb3VzIHlldCBtZWFuaW5nZnVsIFx1MDBCMTE0JSBvciBcdTAwQjEyNCBtL3MgdG9sZXJhbmNlIGZvciBmYXN0IGFyY2FkZS1waHlzaWNzIHBsYXlcbiAgY29uc3Qgd2l0aGluVG9sZXJhbmNlID0gZXJyb3JQY3QgPD0gMTQgfHwgZXJyQWJzIDw9IDI0O1xuXG4gIGlmIChhY3Rpb24gPT09ICdjbGVhcicpIHtcbiAgICBpZiAoIWlzQWN0dWFsbHlTcGVlZGVyKSB7XG4gICAgICBjb25zdCBib251cyA9IDExMCArIE1hdGgubWluKHN0cmVhaywgOCkgKiAxNTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGFjY3VyYXRlOiB0cnVlLFxuICAgICAgICB2ZXJkaWN0OiAnY2xlYXJlZCcsXG4gICAgICAgIGVycm9yUGN0LFxuICAgICAgICBmaW5lOiBib251cyxcbiAgICAgICAgZmVlZGJhY2s6IGBDT01QTElBTlQgVkVSSUZJRUQgKCR7dHJ1ZVNwZWVkfSBtL3MgXHUyMjY0ICR7c3BlZWRMaW1pdH0pIFx1MDBCNyArJCR7Ym9udXN9YCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBhY2N1cmF0ZTogZmFsc2UsXG4gICAgICB2ZXJkaWN0OiAnd3JvbmcnLFxuICAgICAgZXJyb3JQY3QsXG4gICAgICBmaW5lOiAwLFxuICAgICAgZmVlZGJhY2s6IGBGQUxTRSBDTEVBUiEgVHJ1ZSBzcGVlZCB3YXMgJHt0cnVlU3BlZWR9IG0vcyAoTGltaXQgJHtzcGVlZExpbWl0fSlgLFxuICAgIH07XG4gIH1cblxuICAvLyBBY3Rpb24gPT09ICdjaXRlJ1xuICBpZiAoIWlzQWN0dWFsbHlTcGVlZGVyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjY3VyYXRlOiBmYWxzZSxcbiAgICAgIHZlcmRpY3Q6ICd3cm9uZycsXG4gICAgICBlcnJvclBjdCxcbiAgICAgIGZpbmU6IDAsXG4gICAgICBmZWVkYmFjazogYEZBTFNFIENJVEFUSU9OISBMZWdhbCBhdCAke3RydWVTcGVlZH0gbS9zIChMaW1pdCAke3NwZWVkTGltaXR9KWAsXG4gICAgfTtcbiAgfVxuXG4gIGlmICghd2l0aGluVG9sZXJhbmNlKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGFjY3VyYXRlOiBmYWxzZSxcbiAgICAgIHZlcmRpY3Q6ICd3cm9uZycsXG4gICAgICBlcnJvclBjdCxcbiAgICAgIGZpbmU6IDAsXG4gICAgICBmZWVkYmFjazogYENBTEMgT0ZGIEJZICR7ZXJyb3JQY3R9JSBcdTAwQjcgRXN0ICR7ZXN0U3BlZWR9IHZzIFRydWUgJHt0cnVlU3BlZWR9IG0vc2AsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IG92ZXJTcGVlZCA9IHRydWVTcGVlZCAtIHNwZWVkTGltaXQ7XG4gIGNvbnN0IG1hY2hCb251cyA9IHRydWVTcGVlZCA+PSBjID8gMTQwIDogMDtcbiAgY29uc3QgcHJlY2lzaW9uQm9udXMgPSBlcnJvclBjdCA8PSA1ID8gODAgOiBlcnJvclBjdCA8PSAxMCA/IDQwIDogMDtcbiAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbihzdHJlYWssIDEwKSAqIDIwO1xuICBjb25zdCBmaW5lID0gTWF0aC5yb3VuZCgxNjAgKyBvdmVyU3BlZWQgKiAxLjEgKyBtYWNoQm9udXMgKyBwcmVjaXNpb25Cb251cyArIHN0cmVha0JvbnVzKTtcblxuICBjb25zdCBhY2NUYWcgPSBlcnJvclBjdCA8PSA1ID8gJ0VYQUNUIExPQ0snIDogYFx1MDBCMSR7ZXJyb3JQY3R9JSBFUlJgO1xuICBjb25zdCBtYWNoVGFnID0gdHJ1ZVNwZWVkID49IGMgPyAnIFx1MDBCNyBNQUNIIEJSRUFLRVInIDogJyc7XG4gIHJldHVybiB7XG4gICAgYWNjdXJhdGU6IHRydWUsXG4gICAgdmVyZGljdDogJ2NpdGVkJyxcbiAgICBlcnJvclBjdCxcbiAgICBmaW5lLFxuICAgIGZlZWRiYWNrOiBgVElDS0VUIFJPVVRFRCAoJHt0cnVlU3BlZWR9IG0vcyBcdTAwQjcgJHthY2NUYWd9JHttYWNoVGFnfSkgXHUwMEI3ICskJHtmaW5lfWAsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgcHJlZGljdEZyZXF1ZW5jaWVzRm9yU3BlZWQgfSBmcm9tICcuL2RvcHBsZXInO1xuaW1wb3J0IHR5cGUgeyBIdWRTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUHVsc2U6ICgpID0+IHZvaWQ7XG4gIG9uU3VibWl0OiAoYWN0aW9uOiAnY2l0ZScgfCAnY2xlYXInLCBlc3RTcGVlZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkN5Y2xlVGFyZ2V0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEh1ZENhbGxiYWNrcztcbiAgcHJpdmF0ZSBlc3RTcGVlZCA9IDIwMDtcbiAgcHJpdmF0ZSBsYXN0VGFyZ2V0SWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RGZWVkYmFja1NlcSA9IDA7XG5cbiAgLy8gRE9NIEVsZW1lbnRzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUm9vdCE6IEhUTUxFbGVtZW50O1xuXG4gIC8vIFRvcCBiYXJcbiAgcHJpdmF0ZSBlbFNoaWZ0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcm9ncmVzcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFN0cmVhayE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsV2F2ZVNwZWVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxJbnRlZ3JpdHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gQmFubmVyICYgZmVlZGJhY2tcbiAgcHJpdmF0ZSBlbEJhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQmFubmVyVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJhbm5lclN1YiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2shOiBIVE1MRWxlbWVudDtcblxuICAvLyBDb25zb2xlXG4gIHByaXZhdGUgZWxUYXJnZXRDYWxsc2lnbiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGFyZ2V0S2luZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGFyZ2V0TGltaXQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNtb2dCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRjAhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENWYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZGcm9udCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRkJhY2shOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEZvcm11bGFIaW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHYXRlRmlsbCE6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEVzdGltYXRvclxuICBwcml2YXRlIHNsaWRlclNwZWVkITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbEVzdFNwZWVkITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQcmVkUmVhZG91dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTGltaXRNYXJrZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbE1hY2hNYXJrZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NaW51cyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBsdXMhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DaXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2xlYXIhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QdWxzZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsUHVsc2VGaWxsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxQdWxzZUxhYmVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDaXRhdGlvbkxvZyE6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEdhbWVvdmVyIHN1bW1hcnlcbiAgcHJpdmF0ZSBlbEdvU2NvcmUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvQmVzdCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsR29BY2MhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEdvU3RyZWFrITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxHb01hY2ghOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RTbmFwc2hvdDogSHVkU25hcHNob3QgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYmluZEVsZW1lbnRzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHE8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIEhVRCBlbGVtZW50ICMke2lkfWApO1xuICAgIHJldHVybiBlbCBhcyBUO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRWxlbWVudHMoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IHRoaXMucSgnZ2FtZW92ZXItb3ZlcmxheScpO1xuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMucSgnaHVkLXJvb3QnKTtcblxuICAgIHRoaXMuZWxTaGlmdCA9IHRoaXMucSgnaHVkLXNoaWZ0Jyk7XG4gICAgdGhpcy5lbFByb2dyZXNzID0gdGhpcy5xKCdodWQtcHJvZ3Jlc3MnKTtcbiAgICB0aGlzLmVsU2NvcmUgPSB0aGlzLnEoJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuZWxTdHJlYWsgPSB0aGlzLnEoJ2h1ZC1zdHJlYWsnKTtcbiAgICB0aGlzLmVsV2F2ZVNwZWVkID0gdGhpcy5xKCdodWQtYy1zcGVlZCcpO1xuICAgIHRoaXMuZWxJbnRlZ3JpdHkgPSB0aGlzLnEoJ2h1ZC1pbnRlZ3JpdHknKTtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLnEoJ2J0bi1tdXRlJyk7XG5cbiAgICB0aGlzLmVsQmFubmVyID0gdGhpcy5xKCdzaGlmdC1iYW5uZXInKTtcbiAgICB0aGlzLmVsQmFubmVyVGl0bGUgPSB0aGlzLnEoJ2Jhbm5lci10aXRsZScpO1xuICAgIHRoaXMuZWxCYW5uZXJTdWIgPSB0aGlzLnEoJ2Jhbm5lci1zdWInKTtcbiAgICB0aGlzLmVsRmVlZGJhY2sgPSB0aGlzLnEoJ2ZlZWRiYWNrLXRvYXN0Jyk7XG5cbiAgICB0aGlzLmVsVGFyZ2V0Q2FsbHNpZ24gPSB0aGlzLnEoJ3RhcmdldC1jYWxsc2lnbicpO1xuICAgIHRoaXMuZWxUYXJnZXRLaW5kID0gdGhpcy5xKCd0YXJnZXQta2luZCcpO1xuICAgIHRoaXMuZWxUYXJnZXRMaW1pdCA9IHRoaXMucSgndGFyZ2V0LWxpbWl0Jyk7XG4gICAgdGhpcy5lbFNtb2dCYWRnZSA9IHRoaXMucSgnc21vZy1iYWRnZScpO1xuICAgIHRoaXMuZWxGMCA9IHRoaXMucSgndmFsLWYwJyk7XG4gICAgdGhpcy5lbENWYWwgPSB0aGlzLnEoJ3ZhbC1jJyk7XG4gICAgdGhpcy5lbEZGcm9udCA9IHRoaXMucSgndmFsLWZmcm9udCcpO1xuICAgIHRoaXMuZWxGQmFjayA9IHRoaXMucSgndmFsLWZiYWNrJyk7XG4gICAgdGhpcy5lbEZvcm11bGFIaW50ID0gdGhpcy5xKCdmb3JtdWxhLWhpbnQnKTtcbiAgICB0aGlzLmVsR2F0ZUZpbGwgPSB0aGlzLnEoJ2dhdGUtcHJvZ3Jlc3MtZmlsbCcpO1xuXG4gICAgdGhpcy5zbGlkZXJTcGVlZCA9IHRoaXMucSgnc3BlZWQtc2xpZGVyJyk7XG4gICAgdGhpcy5lbEVzdFNwZWVkID0gdGhpcy5xKCdlc3Qtc3BlZWQtdmFsJyk7XG4gICAgdGhpcy5lbFByZWRSZWFkb3V0ID0gdGhpcy5xKCdwcmVkLXJlYWRvdXQnKTtcbiAgICB0aGlzLmVsTGltaXRNYXJrZXIgPSB0aGlzLnEoJ3NsaWRlci1saW1pdC1tYXJrZXInKTtcbiAgICB0aGlzLmVsTWFjaE1hcmtlciA9IHRoaXMucSgnc2xpZGVyLW1hY2gtbWFya2VyJyk7XG4gICAgdGhpcy5idG5NaW51cyA9IHRoaXMucSgnYnRuLXNwZWVkLW1pbnVzJyk7XG4gICAgdGhpcy5idG5QbHVzID0gdGhpcy5xKCdidG4tc3BlZWQtcGx1cycpO1xuICAgIHRoaXMuYnRuQ2l0ZSA9IHRoaXMucSgnYnRuLWNpdGUnKTtcbiAgICB0aGlzLmJ0bkNsZWFyID0gdGhpcy5xKCdidG4tY2xlYXInKTtcbiAgICB0aGlzLmJ0blB1bHNlID0gdGhpcy5xKCdidG4tcHVsc2UnKTtcbiAgICB0aGlzLmVsUHVsc2VGaWxsID0gdGhpcy5xKCdwdWxzZS1jZC1maWxsJyk7XG4gICAgdGhpcy5lbFB1bHNlTGFiZWwgPSB0aGlzLnEoJ3B1bHNlLWxhYmVsJyk7XG4gICAgdGhpcy5lbENpdGF0aW9uTG9nID0gdGhpcy5xKCdjaXRhdGlvbi1sb2cnKTtcblxuICAgIHRoaXMuZWxHb1Njb3JlID0gdGhpcy5xKCdnby1zY29yZScpO1xuICAgIHRoaXMuZWxHb0Jlc3QgPSB0aGlzLnEoJ2dvLWJlc3QnKTtcbiAgICB0aGlzLmVsR29BY2MgPSB0aGlzLnEoJ2dvLWFjYycpO1xuICAgIHRoaXMuZWxHb1N0cmVhayA9IHRoaXMucSgnZ28tc3RyZWFrJyk7XG4gICAgdGhpcy5lbEdvTWFjaCA9IHRoaXMucSgnZ28tbWFjaCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ0blN0YXJ0ID0gdGhpcy5xPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gICAgY29uc3QgYnRuUmVzdGFydCA9IHRoaXMucTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXN0YXJ0Jyk7XG4gICAgY29uc3QgYnRuTmV4dFRhcmdldCA9IHRoaXMucTxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1uZXh0LXRhcmdldCcpO1xuXG4gICAgYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIGJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIGJ0bk5leHRUYXJnZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbkN5Y2xlVGFyZ2V0KCkpO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgICB0aGlzLmJ0bk11dGUuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbXV0ZWQnLCBtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zZXRFc3RpbWF0ZWRTcGVlZChOdW1iZXIodGhpcy5zbGlkZXJTcGVlZC52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NaW51cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMubnVkZ2VTcGVlZCgtMTApKTtcbiAgICB0aGlzLmJ0blBsdXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm51ZGdlU3BlZWQoMTApKTtcblxuICAgIHRoaXMuYnRuQ2l0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3VibWl0KCdjaXRlJywgdGhpcy5lc3RTcGVlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsZWFyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdWJtaXQoJ2NsZWFyJywgdGhpcy5lc3RTcGVlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blB1bHNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QdWxzZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIGNvbnRyb2wgaGludHMgZm9yIGNvYXJzZSBwb2ludGVyICh0b3VjaC9waG9uZSlcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWEgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgY29uc3QgaGludHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVza3RvcC1rZXktaGludHMnKTtcbiAgICAgIGlmIChoaW50cykge1xuICAgICAgICBoaW50cy50ZXh0Q29udGVudCA9ICdUQVAgVEFSR0VUIFx1MDBCNyBTTElERSBWRUxPQ0lUWSBcdTAwQjcgQ0lURSBPUiBDTEVBUic7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG51ZGdlU3BlZWQoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2V0RXN0aW1hdGVkU3BlZWQodGhpcy5lc3RTcGVlZCArIGRlbHRhKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFc3RpbWF0ZWRTcGVlZCh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZXN0U3BlZWQgPSBNYXRoLm1heCg0MCwgTWF0aC5taW4oNTAwLCBNYXRoLnJvdW5kKHZhbCAvIDUpICogNSkpO1xuICAgIHRoaXMuc2xpZGVyU3BlZWQudmFsdWUgPSBTdHJpbmcodGhpcy5lc3RTcGVlZCk7XG4gICAgdGhpcy5lbEVzdFNwZWVkLnRleHRDb250ZW50ID0gYCR7dGhpcy5lc3RTcGVlZH0gbS9zYDtcbiAgICB0aGlzLnVwZGF0ZVByZWRpY3RlZFJlYWRvdXQoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFc3RpbWF0ZWRTcGVlZCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmVzdFNwZWVkO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcmVkaWN0ZWRSZWFkb3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbCA9IHRoaXMubGFzdFNuYXBzaG90Py5zZWxlY3RlZFRhcmdldDtcbiAgICBpZiAoIXNlbCkge1xuICAgICAgdGhpcy5lbFByZWRSZWFkb3V0LnRleHRDb250ZW50ID0gJ0xPQ0sgQSBUQVJHRVQgVE8gQ09NUEFSRSc7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZWQgPSBwcmVkaWN0RnJlcXVlbmNpZXNGb3JTcGVlZChcbiAgICAgIHRoaXMuZXN0U3BlZWQsXG4gICAgICBzZWwucmVhZG91dC5mMCxcbiAgICAgIHNlbC5yZWFkb3V0LmNcbiAgICApO1xuICAgIHRoaXMuZWxQcmVkUmVhZG91dC50ZXh0Q29udGVudCA9IGBBVCAke3RoaXMuZXN0U3BlZWR9OiBmXHUyMDhBICR7cHJlZC5mRnJvbnRMYWJlbH0gXHUwMEI3IGZcdTIwOEIgJHtwcmVkLmZCYWNrTGFiZWx9ICgke3ByZWQubWFjaExhYmVsfSlgO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubGFzdFNuYXBzaG90ID0gc25hcDtcblxuICAgIC8vIFBoYXNlIG92ZXJsYXlzXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtaGlkZGVuJywgc25hcC5waGFzZSAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtaGlkZGVuJywgc25hcC5waGFzZSAhPT0gJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC50b2dnbGUoJ2lzLWhpZGRlbicsIHNuYXAucGhhc2UgPT09ICd0aXRsZScpO1xuXG4gICAgLy8gVG9wIGJhciBtZXRyaWNzXG4gICAgY29uc3Qgc3QgPSBzbmFwLnN0YXRzO1xuICAgIHRoaXMuZWxTaGlmdC50ZXh0Q29udGVudCA9IGBTSElGVCAke3N0LnNoaWZ0fSBcdTAwQjcgJHtzdC5zaGlmdE5hbWV9YDtcbiAgICB0aGlzLmVsUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgJHtzdC5zaGlmdFByb2dyZXNzfS8ke3N0LnNoaWZ0UXVvdGF9YDtcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSBgJCR7c3Quc2NvcmUudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgIHRoaXMuZWxTdHJlYWsudGV4dENvbnRlbnQgPSBgXHUwMEQ3JHtzdC5zdHJlYWt9YDtcbiAgICB0aGlzLmVsV2F2ZVNwZWVkLnRleHRDb250ZW50ID0gYGMgPSAke3N0LndhdmVTcGVlZH0gbS9zYDtcbiAgICB0aGlzLmVsV2F2ZVNwZWVkLmNsYXNzTGlzdC50b2dnbGUoJ2lzLXN1cmdlJywgc3Quc3Rvcm1TdXJnZUFjdGl2ZSk7XG5cbiAgICAvLyBJbnRlZ3JpdHkgcGlwc1xuICAgIGxldCBwaXBzID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdC5tYXhJbnRlZ3JpdHk7IGkrKykge1xuICAgICAgcGlwcyArPSBgPHNwYW4gY2xhc3M9XCJwaXAgJHtpIDwgc3QuaW50ZWdyaXR5ID8gJ2lzLW9uJyA6ICcnfVwiPjwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmVsSW50ZWdyaXR5LmlubmVySFRNTCA9IHBpcHM7XG5cbiAgICAvLyBCYW5uZXJcbiAgICBpZiAoc25hcC5iYW5uZXIgJiYgc25hcC5waGFzZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWhpZGRlbicpO1xuICAgICAgdGhpcy5lbEJhbm5lci5kYXRhc2V0LnRvbmUgPSBzbmFwLmJhbm5lci50b25lO1xuICAgICAgdGhpcy5lbEJhbm5lclRpdGxlLnRleHRDb250ZW50ID0gc25hcC5iYW5uZXIudGl0bGU7XG4gICAgICB0aGlzLmVsQmFubmVyU3ViLnRleHRDb250ZW50ID0gc25hcC5iYW5uZXIuc3VidGl0bGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaXMtaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gRmVlZGJhY2sgdG9hc3RcbiAgICBpZiAoc25hcC5sYXN0RmVlZGJhY2sgJiYgc25hcC5sYXN0RmVlZGJhY2suc2VxICE9PSB0aGlzLmxhc3RGZWVkYmFja1NlcSkge1xuICAgICAgdGhpcy5sYXN0RmVlZGJhY2tTZXEgPSBzbmFwLmxhc3RGZWVkYmFjay5zZXE7XG4gICAgICB0aGlzLmVsRmVlZGJhY2sudGV4dENvbnRlbnQgPSBzbmFwLmxhc3RGZWVkYmFjay50ZXh0O1xuICAgICAgdGhpcy5lbEZlZWRiYWNrLmRhdGFzZXQudG9uZSA9IHNuYXAubGFzdEZlZWRiYWNrLnRvbmU7XG4gICAgICB0aGlzLmVsRmVlZGJhY2suY2xhc3NMaXN0LnJlbW92ZSgnaXMtaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmICghc25hcC5sYXN0RmVlZGJhY2spIHtcbiAgICAgIHRoaXMuZWxGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBCdXJzdCBidXR0b24gc3RhdGVcbiAgICBjb25zdCBjZFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIDEgLSBzdC5wdWxzZUNvb2xkb3duIC8gc3QucHVsc2VNYXhDb29sZG93bikpO1xuICAgIHRoaXMuZWxQdWxzZUZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKGNkUGN0ICogMTAwKX0lYDtcbiAgICBjb25zdCBwdWxzZVJlYWR5ID0gc3QucHVsc2VDb29sZG93biA8PSAwLjA1O1xuICAgIHRoaXMuYnRuUHVsc2UuZGlzYWJsZWQgPSAhcHVsc2VSZWFkeSB8fCBzbmFwLnBoYXNlICE9PSAncGxheWluZyc7XG4gICAgdGhpcy5idG5QdWxzZS5jbGFzc0xpc3QudG9nZ2xlKCdpcy1yZWFkeScsIHB1bHNlUmVhZHkpO1xuICAgIHRoaXMuZWxQdWxzZUxhYmVsLnRleHRDb250ZW50ID0gcHVsc2VSZWFkeVxuICAgICAgPyAnUFVMU0UgQlVSU1QgUElORydcbiAgICAgIDogYFJFQ0hBUkdJTkcgJHtzdC5wdWxzZUNvb2xkb3duLnRvRml4ZWQoMSl9c2A7XG5cbiAgICAvLyBTZWxlY3RlZCBUYXJnZXQgVGVsZW1ldHJ5XG4gICAgY29uc3Qgc2VsID0gc25hcC5zZWxlY3RlZFRhcmdldDtcbiAgICBpZiAoc2VsKSB7XG4gICAgICBpZiAoc2VsLmlkICE9PSB0aGlzLmxhc3RUYXJnZXRJZCkge1xuICAgICAgICB0aGlzLmxhc3RUYXJnZXRJZCA9IHNlbC5pZDtcbiAgICAgICAgLy8gUmVzZXQgZXN0aW1hdG9yIHRvIHRoZSBjb3JyaWRvciBzcGVlZCBsaW1pdCBzbyB0aGUgcGxheWVyIGFjdGl2ZWx5IGRpYWxzIHVwIG9yIGRvd25cbiAgICAgICAgdGhpcy5zZXRFc3RpbWF0ZWRTcGVlZChzZWwuc3BlZWRMaW1pdCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZWxUYXJnZXRDYWxsc2lnbi50ZXh0Q29udGVudCA9IGAke3NlbC5jYWxsc2lnbn0gXHUwMEI3ICR7c2VsLmNvcnJpZG9yTGFiZWx9YDtcbiAgICAgIHRoaXMuZWxUYXJnZXRLaW5kLnRleHRDb250ZW50ID1cbiAgICAgICAgc2VsLmtpbmQgPT09ICdhbWJ1bGFuY2UnXG4gICAgICAgICAgPyAnSE9WRVItQU1CVUxBTkNFJ1xuICAgICAgICAgIDogc2VsLmtpbmQgPT09ICdzcGVlZGVyJ1xuICAgICAgICAgID8gJ0lOVEVSQ0VQVE9SJ1xuICAgICAgICAgIDogJ1NUT1JNIENFTEwnO1xuICAgICAgdGhpcy5lbFRhcmdldExpbWl0LnRleHRDb250ZW50ID0gYExJTSAke3NlbC5zcGVlZExpbWl0fSBtL3NgO1xuICAgICAgdGhpcy5lbFNtb2dCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdpcy1oaWRkZW4nLCBzZWwucmVhZG91dC5zbW9nTGV2ZWwgPCAwLjI1KTtcblxuICAgICAgdGhpcy5lbEYwLnRleHRDb250ZW50ID0gYCR7c2VsLnJlYWRvdXQuZjB9IEh6YDtcbiAgICAgIHRoaXMuZWxDVmFsLnRleHRDb250ZW50ID0gYCR7c2VsLnJlYWRvdXQuY30gbS9zYDtcbiAgICAgIHRoaXMuZWxGRnJvbnQudGV4dENvbnRlbnQgPSBzZWwucmVhZG91dC5kaXNwbGF5RkZyb250O1xuICAgICAgdGhpcy5lbEZCYWNrLnRleHRDb250ZW50ID0gc2VsLnJlYWRvdXQuZGlzcGxheUZCYWNrO1xuICAgICAgdGhpcy5lbEZGcm9udC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tYWNoJywgc2VsLnJlYWRvdXQuaXNTdXBlcnNvbmljKTtcblxuICAgICAgdGhpcy5lbEZvcm11bGFIaW50LnRleHRDb250ZW50ID0gc2VsLnJlYWRvdXQuaXNTdXBlcnNvbmljXG4gICAgICAgID8gJ01BQ0ggPiAxIFx1MDBCNyB2ID0gYyBcdTAwQjcgKGZcdTIwODAgLyBmXHUyMDhCIFx1MjIxMiAxKSAgfCAgc2luIFx1MDNCOCA9IGMgLyB2J1xuICAgICAgICA6ICdET1BQTEVSIFx1MDBCNyB2ID0gYyBcdTAwQjcgKGZcdTIwOEEgXHUyMjEyIGZcdTIwOEIpIC8gKGZcdTIwOEEgKyBmXHUyMDhCKSc7XG5cbiAgICAgIHRoaXMuZWxHYXRlRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQoc2VsLmdhdGVQcm9ncmVzcyAqIDEwMCl9JWA7XG4gICAgICB0aGlzLmVsR2F0ZUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtdXJnZW50Jywgc2VsLmlzVXJnZW50KTtcblxuICAgICAgLy8gUG9zaXRpb24gTGltaXQgYW5kIE1hY2ggMSBtYXJrZXJzIGFsb25nIHNsaWRlciB0cmFjayAoNDAuLjUwMClcbiAgICAgIGNvbnN0IGxpbVBjdCA9ICgoc2VsLnNwZWVkTGltaXQgLSA0MCkgLyA0NjApICogMTAwO1xuICAgICAgY29uc3QgbWFjaFBjdCA9ICgoc2VsLnJlYWRvdXQuYyAtIDQwKSAvIDQ2MCkgKiAxMDA7XG4gICAgICB0aGlzLmVsTGltaXRNYXJrZXIuc3R5bGUubGVmdCA9IGAke01hdGgubWF4KDIsIE1hdGgubWluKDk4LCBsaW1QY3QpKX0lYDtcbiAgICAgIHRoaXMuZWxNYWNoTWFya2VyLnN0eWxlLmxlZnQgPSBgJHtNYXRoLm1heCgyLCBNYXRoLm1pbig5OCwgbWFjaFBjdCkpfSVgO1xuXG4gICAgICB0aGlzLmJ0bkNpdGUuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuQ2xlYXIuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlUHJlZGljdGVkUmVhZG91dCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RUYXJnZXRJZCA9IG51bGw7XG4gICAgICB0aGlzLmVsVGFyZ2V0Q2FsbHNpZ24udGV4dENvbnRlbnQgPSAnU0NBTk5JTkcgQ09SUklET1JTLi4uJztcbiAgICAgIHRoaXMuZWxUYXJnZXRLaW5kLnRleHRDb250ZW50ID0gJ05PIExPQ0snO1xuICAgICAgdGhpcy5lbFRhcmdldExpbWl0LnRleHRDb250ZW50ID0gJ0xJTSAtLS0nO1xuICAgICAgdGhpcy5lbFNtb2dCYWRnZS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxGMC50ZXh0Q29udGVudCA9ICctLS0nO1xuICAgICAgdGhpcy5lbENWYWwudGV4dENvbnRlbnQgPSBgJHtzdC53YXZlU3BlZWR9IG0vc2A7XG4gICAgICB0aGlzLmVsRkZyb250LnRleHRDb250ZW50ID0gJy0tLSc7XG4gICAgICB0aGlzLmVsRkJhY2sudGV4dENvbnRlbnQgPSAnLS0tJztcbiAgICAgIHRoaXMuZWxGRnJvbnQuY2xhc3NMaXN0LnJlbW92ZSgnaXMtbWFjaCcpO1xuICAgICAgdGhpcy5lbEZvcm11bGFIaW50LnRleHRDb250ZW50ID0gJ0NMSUNLIEFOWSBFTUlUVEVSIE9SIFJJTkcgVE8gTE9DSyc7XG4gICAgICB0aGlzLmVsR2F0ZUZpbGwuc3R5bGUud2lkdGggPSAnMCUnO1xuICAgICAgdGhpcy5idG5DaXRlLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYnRuQ2xlYXIuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lbFByZWRSZWFkb3V0LnRleHRDb250ZW50ID0gJ0FXQUlUSU5HIFJBREFSIExPQ0snO1xuICAgIH1cblxuICAgIC8vIENpdGF0aW9uIExvZyAoY29tcGFjdCBsYXN0IDIgcmVjb3JkcylcbiAgICBpZiAoc25hcC5yZWNlbnRDaXRhdGlvbnMubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmVsQ2l0YXRpb25Mb2cuaW5uZXJIVE1MID1cbiAgICAgICAgJzxkaXYgY2xhc3M9XCJsb2ctZW1wdHlcIj5ObyBjaXRhdGlvbnMgcm91dGVkIHlldCB0aGlzIHNoaWZ0LjwvZGl2Pic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxDaXRhdGlvbkxvZy5pbm5lckhUTUwgPSBzbmFwLnJlY2VudENpdGF0aW9uc1xuICAgICAgICAuc2xpY2UoMCwgMilcbiAgICAgICAgLm1hcCgocikgPT4ge1xuICAgICAgICAgIGNvbnN0IGNscyA9XG4gICAgICAgICAgICByLnZlcmRpY3QgPT09ICdjaXRlZCdcbiAgICAgICAgICAgICAgPyAnaXMtY2l0ZWQnXG4gICAgICAgICAgICAgIDogci52ZXJkaWN0ID09PSAnY2xlYXJlZCdcbiAgICAgICAgICAgICAgPyAnaXMtY2xlYXJlZCdcbiAgICAgICAgICAgICAgOiAnaXMtbWlzcyc7XG4gICAgICAgICAgY29uc3QgdGFnID1cbiAgICAgICAgICAgIHIudmVyZGljdCA9PT0gJ2NpdGVkJ1xuICAgICAgICAgICAgICA/IGArJCR7ci5maW5lfWBcbiAgICAgICAgICAgICAgOiByLnZlcmRpY3QgPT09ICdjbGVhcmVkJ1xuICAgICAgICAgICAgICA/IGBDTEVBUiArJCR7ci5maW5lfWBcbiAgICAgICAgICAgICAgOiByLnZlcmRpY3QgPT09ICdicmVhY2gnXG4gICAgICAgICAgICAgID8gJ0JSRUFDSCdcbiAgICAgICAgICAgICAgOiAnRVJST1InO1xuICAgICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImxvZy1yb3cgJHtjbHN9XCI+PHNwYW4+JHtyLmNhbGxzaWdufSBcdTAwQjcgJHtyLnRydWVTcGVlZH0gbS9zPC9zcGFuPjxzdHJvbmc+JHt0YWd9PC9zdHJvbmc+PC9kaXY+YDtcbiAgICAgICAgfSlcbiAgICAgICAgLmpvaW4oJycpO1xuICAgIH1cblxuICAgIC8vIEdhbWVvdmVyIHN1bW1hcnlcbiAgICBpZiAoc25hcC5waGFzZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgYWNjID1cbiAgICAgICAgc3QudG90YWxBdHRlbXB0cyA+IDBcbiAgICAgICAgICA/IE1hdGgucm91bmQoKHN0LmNvcnJlY3RDb3VudCAvIHN0LnRvdGFsQXR0ZW1wdHMpICogMTAwKVxuICAgICAgICAgIDogMDtcbiAgICAgIHRoaXMuZWxHb1Njb3JlLnRleHRDb250ZW50ID0gYCQke3N0LnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICAgIHRoaXMuZWxHb0Jlc3QudGV4dENvbnRlbnQgPSBgJCR7c3QuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YDtcbiAgICAgIHRoaXMuZWxHb0FjYy50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcbiAgICAgIHRoaXMuZWxHb1N0cmVhay50ZXh0Q29udGVudCA9IGAke3N0LmJlc3RTdHJlYWt9YDtcbiAgICAgIHRoaXMuZWxHb01hY2gudGV4dENvbnRlbnQgPSBgJHtzdC5tYWNoQ2F1Z2h0fWA7XG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdzaXJlbl9kb3BwbGVyX3JhZGFyX2hpZ2hzY29yZV92MSc7XG5cbmFzeW5jIGZ1bmN0aW9uIHNhZmVHZXROdW1iZXIoa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogbnVtYmVyKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PG51bWJlcj4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudW1iZXI+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoZGVmYXVsdFZhbHVlKSwgMTAwMCkpLFxuICAgICAgXSk7XG4gICAgICBjb25zdCBudW0gPSB0eXBlb2YgcmVzdWx0ID09PSAnbnVtYmVyJyA/IHJlc3VsdCA6IE51bWJlcihyZXN1bHQpO1xuICAgICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShudW0pICYmIG51bSA+IDAgPyBudW0gOiBkZWZhdWx0VmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gZGVmYXVsdFZhbHVlO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIGNvbnN0IHBhcnNlZCA9IHJhdyA/IE51bWJlci5wYXJzZUludChyYXcsIDEwKSA6IGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHBhcnNlZCkgJiYgcGFyc2VkID4gMCA/IHBhcnNlZCA6IGRlZmF1bHRWYWx1ZTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBzYWZlU2V0TnVtYmVyKGtleTogc3RyaW5nLCB2YWx1ZTogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcih2YWx1ZSkpO1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCBjbGVhbik7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChrZXksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBTdHJpbmcoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRIaWdoU2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgcmV0dXJuIHNhZmVHZXROdW1iZXIoSElHSF9TQ09SRV9LRVksIDApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUhpZ2hTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gIHZvaWQgc2FmZVNldE51bWJlcihISUdIX1NDT1JFX0tFWSwgc2NvcmUpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBjb21wdXRlRG9wcGxlclJlYWRvdXQsIGV2YWx1YXRlVGFyZ2V0QWN0aW9uIH0gZnJvbSAnLi4vZG9wcGxlcic7XG5pbXBvcnQgeyBnZXRTaGlmdENvbmZpZyB9IGZyb20gJy4uL3NoaWZ0cyc7XG5pbXBvcnQgdHlwZSB7IFJhZGFyQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBzYXZlSGlnaFNjb3JlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUge1xuICBDaXRhdGlvbkJlYW0sXG4gIENpdGF0aW9uUmVjb3JkLFxuICBDb3JyaWRvckNvbmZpZyxcbiAgRW1pdHRlcktpbmQsXG4gIEZsb2F0aW5nQ2FsbG91dCxcbiAgR2FtZVBoYXNlLFxuICBHYW1lU3RhdHMsXG4gIEh1ZFNuYXBzaG90LFxuICBQdWxzZVdhdmUsXG4gIFJhZGFyVGFyZ2V0LFxuICBTaGlmdENvbmZpZyxcbiAgU21vZ1BhdGNoLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IENBTExTSUdOX1BSRUZJWDogUmVjb3JkPEVtaXR0ZXJLaW5kLCBzdHJpbmdbXT4gPSB7XG4gIGFtYnVsYW5jZTogWydNRUQnLCAnRU1TJywgJ0FNQicsICdTUk4nXSxcbiAgc3BlZWRlcjogWydWRVgnLCAnS0FJJywgJ05WQScsICdaRVQnXSxcbiAgc3Rvcm06IFsnU1RNJywgJ0NMRCcsICdBUkMnLCAnVlRYJ10sXG59O1xuXG5jb25zdCBTT1VSQ0VfRlJFUVVFTkNJRVMgPSBbNDAwLCA1MDAsIDYwMCwgNjgwLCA4MDBdO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJhZGFyU2NlbmVFdmVudHMge1xuICBzbmFwc2hvdDogKHNuYXA6IEh1ZFNuYXBzaG90KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUmFkYXJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyPFJhZGFyU2NlbmVFdmVudHM+KCk7XG4gIHByaXZhdGUgYXVkaW8hOiBSYWRhckF1ZGlvO1xuXG4gIC8vIEdhbWUgcGhhc2UgJiBzaGlmdCBzdGF0ZVxuICBwcml2YXRlIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwcml2YXRlIHNoaWZ0Q2ZnOiBTaGlmdENvbmZpZyA9IGdldFNoaWZ0Q29uZmlnKDEpO1xuICBwcml2YXRlIHN0YXRzITogR2FtZVN0YXRzO1xuXG4gIC8vIExheW91dCBtZXRyaWNzIChjb21wdXRlZCBpbiBjb21wdXRlTGF5b3V0KVxuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSByYWRhclcgPSA5NDA7XG4gIHByaXZhdGUgdG9wU2FmZVkgPSA1ODtcbiAgcHJpdmF0ZSBnYXRlWCA9IDc2MDtcbiAgcHJpdmF0ZSBvYnNYID0gMTYwO1xuICBwcml2YXRlIG9ic1kgPSA2MDA7XG4gIHByaXZhdGUgY29ycmlkb3JzOiBDb3JyaWRvckNvbmZpZ1tdID0gW107XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmdPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRpc2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGFuZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNtb2dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFuZUxhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHRhcmdldExhYmVscyA9IG5ldyBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4oKTtcbiAgcHJpdmF0ZSBjYWxsb3V0VGV4dHM6IHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgZGF0YTogRmxvYXRpbmdDYWxsb3V0IH1bXSA9IFtdO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgdGFyZ2V0czogUmFkYXJUYXJnZXRbXSA9IFtdO1xuICBwcml2YXRlIHNtb2dQYXRjaGVzOiBTbW9nUGF0Y2hbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlV2F2ZXM6IFB1bHNlV2F2ZVtdID0gW107XG4gIHByaXZhdGUgYmVhbXM6IENpdGF0aW9uQmVhbVtdID0gW107XG4gIHByaXZhdGUgcmVjZW50Q2l0YXRpb25zOiBDaXRhdGlvblJlY29yZFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRUYXJnZXRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gVGltZXJzICYgY291bnRlcnNcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzd2VlcEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdXJnZUNvb2xkb3duID0gOTtcbiAgcHJpdmF0ZSBuZXh0VGFyZ2V0SWQgPSAxO1xuICBwcml2YXRlIG5leHRDaXRhdGlvbklkID0gMTtcbiAgcHJpdmF0ZSBodWRFbWl0QWNjdW0gPSAwO1xuICBwcml2YXRlIGJhbm5lcjogSHVkU25hcHNob3RbJ2Jhbm5lciddID0gbnVsbDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgbGFzdEZlZWRiYWNrOiBIdWRTbmFwc2hvdFsnbGFzdEZlZWRiYWNrJ10gPSBudWxsO1xuICBwcml2YXRlIGZlZWRiYWNrU2VxID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQgPT4ge1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnUmFkYXJTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZFNlcnZpY2VzKGF1ZGlvOiBSYWRhckF1ZGlvLCBoaWdoU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmhpZ2hTY29yZSA9IGhpZ2hTY29yZTtcbiAgICBpZiAodGhpcy5zdGF0cykge1xuICAgICAgdGhpcy5zdGF0cy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnN0YXRzLmhpZ2hTY29yZSwgaGlnaFNjb3JlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc3dlZXBBbmdsZSA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMDtcbiAgICB0aGlzLnN1cmdlQ29vbGRvd24gPSAxMDtcbiAgICB0aGlzLm5leHRUYXJnZXRJZCA9IDE7XG4gICAgdGhpcy5uZXh0Q2l0YXRpb25JZCA9IDE7XG4gICAgdGhpcy5zZWxlY3RlZFRhcmdldElkID0gbnVsbDtcbiAgICB0aGlzLnRhcmdldHMgPSBbXTtcbiAgICB0aGlzLnNtb2dQYXRjaGVzID0gW107XG4gICAgdGhpcy5wdWxzZVdhdmVzID0gW107XG4gICAgdGhpcy5iZWFtcyA9IFtdO1xuICAgIHRoaXMucmVjZW50Q2l0YXRpb25zID0gW107XG4gICAgdGhpcy5iYW5uZXIgPSBudWxsO1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSAwO1xuICAgIHRoaXMubGFzdEZlZWRiYWNrID0gbnVsbDtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5yZXNldFN0YXRzKDEpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnYmdfY2l0eScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2NpdHknLCAnYXNzZXRzL2JhY2tncm91bmRzL25pZ2h0X2NpdHlfcmFkYXIucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hvdmVyX2FtYnVsYW5jZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hvdmVyX2FtYnVsYW5jZScsICdhc3NldHMvc3ByaXRlcy9ob3Zlcl9hbWJ1bGFuY2UucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2hvdmVyX3NwZWVkZXInKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdob3Zlcl9zcGVlZGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2hvdmVyX3NwZWVkZXIucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3N0b3JtX2Nsb3VkJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rvcm1fY2xvdWQnLCAnYXNzZXRzL3Nwcml0ZXMvc3Rvcm1fY2xvdWQucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ29ic2VydmF0b3J5X2Rpc2gnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdvYnNlcnZhdG9yeV9kaXNoJywgJ2Fzc2V0cy9zcHJpdGVzL29ic2VydmF0b3J5X2Rpc2gucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXICogMC41LCB0aGlzLnZpZXdIICogMC41LCAnYmdfY2l0eScpLnNldERlcHRoKDApO1xuICAgIHRoaXMuYmdPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLmxhbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMud2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5zbW9nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmRpc2hTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLm9ic1gsIHRoaXMub2JzWSwgJ29ic2VydmF0b3J5X2Rpc2gnKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMuc2V0dXBMYW5lTGFiZWxzKCk7XG4gICAgdGhpcy5zcGF3bkF0dHJhY3RTaG93Y2FzZSgpO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIC8vIElnbm9yZSB0YXBzIGluc2lkZSB0aGUgcmlnaHQtc2lkZSBjb25zb2xlIGFyZWFcbiAgICAgIGlmIChwb2ludGVyLnggPiB0aGlzLnJhZGFyVyArIDgpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlUmFkYXJDbGljayhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgdGhpcy5jbGVhckFsbEVudGl0aWVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuY2xlYXJBbGxFbnRpdGllcygpO1xuICAgIHRoaXMucGhhc2UgPSAncGxheWluZyc7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC40O1xuICAgIHRoaXMuc3VyZ2VDb29sZG93biA9IDExO1xuICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IG51bGw7XG4gICAgdGhpcy5yZWNlbnRDaXRhdGlvbnMgPSBbXTtcbiAgICB0aGlzLmxhc3RGZWVkYmFjayA9IG51bGw7XG4gICAgdGhpcy5yZXNldFN0YXRzKDEpO1xuICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgIHRoaXMudXBkYXRlTGFuZUxhYmVsVGV4dHMoKTtcbiAgICB0aGlzLnNwYXduU21vZ1BhdGNoZXModGhpcy5zaGlmdENmZy5zbW9nQ291bnQpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcihgU0hJRlQgMSBcdTAwQjcgJHt0aGlzLnNoaWZ0Q2ZnLm5hbWV9YCwgdGhpcy5zaGlmdENmZy5zdWJ0aXRsZSwgJ2N5YW4nLCAzLjQpO1xuXG4gICAgLy8gU3Bhd24gYW4gaW1tZWRpYXRlIGZpcnN0IHRhcmdldCBzbyBnYW1lcGxheSBzdGFydHMgd2l0aCB6ZXJvIGRlYWQgYWlyXG4gICAgdGhpcy5zcGF3blRhcmdldCgwLCBmYWxzZSk7XG4gICAgdGhpcy5hdXRvU2VsZWN0TmVhcmVzdFRhcmdldCgpO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSBwYXVzZWQ7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSAxIC8gNjA7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBkdCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy50aWNrKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy50aWNrKGR0KTtcbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG5cbiAgICB0aGlzLmh1ZEVtaXRBY2N1bSArPSBkdDtcbiAgICBpZiAodGhpcy5odWRFbWl0QWNjdW0gPj0gMC4wOCkge1xuICAgICAgdGhpcy5odWRFbWl0QWNjdW0gPSAwO1xuICAgICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0RGVidWdTdGF0ZSgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc3RhdHMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zdGF0cy5pbnRlZ3JpdHksXG4gICAgICBzaGlmdDogdGhpcy5zdGF0cy5zaGlmdCxcbiAgICAgIHN0cmVhazogdGhpcy5zdGF0cy5zdHJlYWssXG4gICAgICBhY3RpdmVUYXJnZXRzOiB0aGlzLnRhcmdldHMuZmlsdGVyKCh0KSA9PiB0LnN0YXR1cyA9PT0gJ2FjdGl2ZScpLmxlbmd0aCxcbiAgICAgIHNlbGVjdGVkVGFyZ2V0SWQ6IHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCxcbiAgICAgIHdhdmVTcGVlZDogdGhpcy5zdGF0cy53YXZlU3BlZWQsXG4gICAgICBwdWxzZVJlYWR5OiB0aGlzLnN0YXRzLnB1bHNlQ29vbGRvd24gPD0gMCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMub2JzWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5vYnNZKSxcbiAgICAgICAgaW50ZWdyaXR5OiB0aGlzLnN0YXRzLmludGVncml0eSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RGaXJzdEFjdGl2ZVRhcmdldCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnRhcmdldHMuZmluZCgodCkgPT4gdC5zdGF0dXMgPT09ICdhY3RpdmUnKTtcbiAgICBpZiAoIWFjdGl2ZSkgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IGFjdGl2ZS5pZDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdsb2NrJyk7XG4gICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjeWNsZVRhcmdldCgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnRhcmdldHMuZmlsdGVyKCh0KSA9PiB0LnN0YXR1cyA9PT0gJ2FjdGl2ZScpO1xuICAgIGlmIChhY3RpdmUubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgaWR4ID0gYWN0aXZlLmZpbmRJbmRleCgodCkgPT4gdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRhcmdldElkKTtcbiAgICBjb25zdCBuZXh0ID0gYWN0aXZlWyhpZHggKyAxKSAlIGFjdGl2ZS5sZW5ndGhdO1xuICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IG5leHQuaWQ7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnbG9jaycpO1xuICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0QnlDb3JyaWRvcihjb3JyaWRvckluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtYXRjaCA9IHRoaXMudGFyZ2V0cy5maW5kKFxuICAgICAgKHQpID0+IHQuc3RhdHVzID09PSAnYWN0aXZlJyAmJiB0LmNvcnJpZG9ySWQgPT09IGNvcnJpZG9ySW5kZXhcbiAgICApO1xuICAgIGlmIChtYXRjaCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFRhcmdldElkID0gbWF0Y2guaWQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdsb2NrJyk7XG4gICAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUHVsc2VCdXJzdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdHMucHVsc2VDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc3RhdHMucHVsc2VDb29sZG93biA9IHRoaXMuc3RhdHMucHVsc2VNYXhDb29sZG93bjtcbiAgICB0aGlzLnB1bHNlV2F2ZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLm9ic1gsXG4gICAgICB5OiB0aGlzLm9ic1ksXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiBNYXRoLmh5cG90KHRoaXMucmFkYXJXLCB0aGlzLnZpZXdIKSAqIDEuMDUsXG4gICAgICBhbHBoYTogMSxcbiAgICB9KTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwdWxzZScpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDI1KTtcbiAgICB0aGlzLmFkZENhbGxvdXQodGhpcy5vYnNYLCB0aGlzLm9ic1kgLSAzNCwgJ1BVTFNFIEJVUlNUIFBJTkcnLCAnIzM4ZjZmZicpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soJ1BVTFNFIEJVUlNUIEVNSVRURUQgXHUwMEI3IENMRUFSSU5HIFNNT0cgU1RBVElDJywgJ2luZm8nKTtcbiAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdFRhcmdldERlY2lzaW9uKGFjdGlvbjogJ2NpdGUnIHwgJ2NsZWFyJywgZXN0U3BlZWQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycgfHwgdGhpcy5zZWxlY3RlZFRhcmdldElkID09PSBudWxsKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy50YXJnZXRzLmZpbmQoXG4gICAgICAodCkgPT4gdC5pZCA9PT0gdGhpcy5zZWxlY3RlZFRhcmdldElkICYmIHQuc3RhdHVzID09PSAnYWN0aXZlJ1xuICAgICk7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zdGF0cy50b3RhbEF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCByZXN1bHQgPSBldmFsdWF0ZVRhcmdldEFjdGlvbihcbiAgICAgIGFjdGlvbixcbiAgICAgIGVzdFNwZWVkLFxuICAgICAgdGFyZ2V0LnRydWVTcGVlZCxcbiAgICAgIHRhcmdldC5zcGVlZExpbWl0LFxuICAgICAgdGhpcy5zdGF0cy53YXZlU3BlZWQsXG4gICAgICB0aGlzLnN0YXRzLnN0cmVha1xuICAgICk7XG5cbiAgICBpZiAocmVzdWx0LmFjY3VyYXRlKSB7XG4gICAgICB0YXJnZXQuc3RhdHVzID0gcmVzdWx0LnZlcmRpY3QgPT09ICdjaXRlZCcgPyAnY2l0ZWQnIDogJ2NsZWFyZWQnO1xuICAgICAgdGFyZ2V0LnJlc29sdmVkVGltZXIgPSAxLjY7XG4gICAgICB0aGlzLnN0YXRzLmNvcnJlY3RDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdGF0cy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc3RhdHMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc3RhdHMuYmVzdFN0cmVhaywgdGhpcy5zdGF0cy5zdHJlYWspO1xuICAgICAgdGhpcy5zdGF0cy5zY29yZSArPSByZXN1bHQuZmluZTtcbiAgICAgIGlmIChyZXN1bHQudmVyZGljdCA9PT0gJ2NpdGVkJykge1xuICAgICAgICB0aGlzLnN0YXRzLmZpbmVzVG90YWwgKz0gcmVzdWx0LmZpbmU7XG4gICAgICAgIGlmICh0YXJnZXQudHJ1ZVNwZWVkID49IHRoaXMuc3RhdHMud2F2ZVNwZWVkKSB7XG4gICAgICAgICAgdGhpcy5zdGF0cy5tYWNoQ2F1Z2h0ICs9IDE7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2l0YXRpb24nKTtcbiAgICAgICAgdGhpcy5iZWFtcy5wdXNoKHtcbiAgICAgICAgICBmcm9tWDogdGhpcy5vYnNYLFxuICAgICAgICAgIGZyb21ZOiB0aGlzLm9ic1ksXG4gICAgICAgICAgdG9YOiB0YXJnZXQueCxcbiAgICAgICAgICB0b1k6IHRhcmdldC55LFxuICAgICAgICAgIGNvbG9yOiAweDM4ZjZmZixcbiAgICAgICAgICB0aW1lcjogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMC41NSxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYWRkQ2FsbG91dChcbiAgICAgICAgICB0YXJnZXQueCxcbiAgICAgICAgICB0YXJnZXQueSAtIDI2LFxuICAgICAgICAgIGBUSUNLRVQgUk9VVEVEICskJHtyZXN1bHQuZmluZX1gLFxuICAgICAgICAgICcjMzhmNmZmJ1xuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY2xlYXInKTtcbiAgICAgICAgdGhpcy5iZWFtcy5wdXNoKHtcbiAgICAgICAgICBmcm9tWDogdGhpcy5vYnNYLFxuICAgICAgICAgIGZyb21ZOiB0aGlzLm9ic1ksXG4gICAgICAgICAgdG9YOiB0YXJnZXQueCxcbiAgICAgICAgICB0b1k6IHRhcmdldC55LFxuICAgICAgICAgIGNvbG9yOiAweDM0ZDM5OSxcbiAgICAgICAgICB0aW1lcjogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMC40LFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5hZGRDYWxsb3V0KHRhcmdldC54LCB0YXJnZXQueSAtIDI2LCBgQ0xFQVIgKyQke3Jlc3VsdC5maW5lfWAsICcjMzRkMzk5Jyk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN0YXRzLnNjb3JlID4gdGhpcy5zdGF0cy5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5zdGF0cy5oaWdoU2NvcmUgPSB0aGlzLnN0YXRzLnNjb3JlO1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc3RhdHMuc2NvcmU7XG4gICAgICAgIHNhdmVIaWdoU2NvcmUodGhpcy5zdGF0cy5oaWdoU2NvcmUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnB1c2hDaXRhdGlvblJlY29yZCh0YXJnZXQsIGVzdFNwZWVkLCByZXN1bHQuZmluZSwgcmVzdWx0LnZlcmRpY3QsIDEwMCAtIHJlc3VsdC5lcnJvclBjdCk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHJlc3VsdC5mZWVkYmFjaywgJ2dvb2QnKTtcbiAgICAgIHRoaXMuYWR2YW5jZVNoaWZ0UHJvZ3Jlc3MoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGFyZ2V0LnN0YXR1cyA9ICdicmVhY2hlZCc7XG4gICAgICB0YXJnZXQucmVzb2x2ZWRUaW1lciA9IDEuMztcbiAgICAgIHRoaXMuc3RhdHMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc3RhdHMuaW50ZWdyaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0cy5pbnRlZ3JpdHkgLSAxKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3dyb25nJyk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0NSk7XG4gICAgICB0aGlzLmJlYW1zLnB1c2goe1xuICAgICAgICBmcm9tWDogdGhpcy5vYnNYLFxuICAgICAgICBmcm9tWTogdGhpcy5vYnNZLFxuICAgICAgICB0b1g6IHRhcmdldC54LFxuICAgICAgICB0b1k6IHRhcmdldC55LFxuICAgICAgICBjb2xvcjogMHhmZjUyNTIsXG4gICAgICAgIHRpbWVyOiAwLFxuICAgICAgICBkdXJhdGlvbjogMC40NSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KHRhcmdldC54LCB0YXJnZXQueSAtIDI2LCBgVFJVRTogJHt0YXJnZXQudHJ1ZVNwZWVkfSBtL3NgLCAnI2ZmNmI2YicpO1xuICAgICAgdGhpcy5wdXNoQ2l0YXRpb25SZWNvcmQodGFyZ2V0LCBlc3RTcGVlZCwgMCwgJ3dyb25nJywgTWF0aC5tYXgoMCwgMTAwIC0gcmVzdWx0LmVycm9yUGN0KSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHJlc3VsdC5mZWVkYmFjaywgJ2JhZCcpO1xuICAgICAgdGhpcy5jaGVja0dhbWVPdmVyKCk7XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZFRhcmdldElkID0gbnVsbDtcbiAgICB0aGlzLmF1dG9TZWxlY3ROZWFyZXN0VGFyZ2V0KCk7XG4gICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRTdGF0cyhzaGlmdE51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdENmZyA9IGdldFNoaWZ0Q29uZmlnKHNoaWZ0TnVtKTtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgc2NvcmU6IDAsXG4gICAgICBmaW5lc1RvdGFsOiAwLFxuICAgICAgc2hpZnQ6IHNoaWZ0TnVtLFxuICAgICAgc2hpZnROYW1lOiB0aGlzLnNoaWZ0Q2ZnLm5hbWUsXG4gICAgICBzaGlmdFByb2dyZXNzOiAwLFxuICAgICAgc2hpZnRRdW90YTogdGhpcy5zaGlmdENmZy5xdW90YSxcbiAgICAgIHN0cmVhazogMCxcbiAgICAgIGJlc3RTdHJlYWs6IDAsXG4gICAgICBpbnRlZ3JpdHk6IDUsXG4gICAgICBtYXhJbnRlZ3JpdHk6IDUsXG4gICAgICBjb3JyZWN0Q291bnQ6IDAsXG4gICAgICB0b3RhbEF0dGVtcHRzOiAwLFxuICAgICAgbWFjaENhdWdodDogMCxcbiAgICAgIHdhdmVTcGVlZDogdGhpcy5zaGlmdENmZy5iYXNlV2F2ZVNwZWVkLFxuICAgICAgc3Rvcm1TdXJnZUFjdGl2ZTogZmFsc2UsXG4gICAgICBzdG9ybVN1cmdlVGltZXI6IDAsXG4gICAgICBwdWxzZUNvb2xkb3duOiAwLFxuICAgICAgcHVsc2VNYXhDb29sZG93bjogNy41LFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2hpZnRQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRzLnNoaWZ0UHJvZ3Jlc3MgKz0gMTtcbiAgICBpZiAodGhpcy5zdGF0cy5zaGlmdFByb2dyZXNzID49IHRoaXMuc3RhdHMuc2hpZnRRdW90YSkge1xuICAgICAgY29uc3QgbmV4dFNoaWZ0ID0gdGhpcy5zdGF0cy5zaGlmdCArIDE7XG4gICAgICBjb25zdCBzaGlmdEJvbnVzID0gMjUwICogdGhpcy5zdGF0cy5zaGlmdDtcbiAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gc2hpZnRCb251cztcbiAgICAgIGlmICh0aGlzLnN0YXRzLnNjb3JlID4gdGhpcy5zdGF0cy5oaWdoU2NvcmUpIHtcbiAgICAgICAgdGhpcy5zdGF0cy5oaWdoU2NvcmUgPSB0aGlzLnN0YXRzLnNjb3JlO1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc3RhdHMuc2NvcmU7XG4gICAgICAgIHNhdmVIaWdoU2NvcmUodGhpcy5zdGF0cy5oaWdoU2NvcmUpO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGF0cy5pbnRlZ3JpdHkgPSBNYXRoLm1pbih0aGlzLnN0YXRzLm1heEludGVncml0eSwgdGhpcy5zdGF0cy5pbnRlZ3JpdHkgKyAxKTtcbiAgICAgIHRoaXMuc2hpZnRDZmcgPSBnZXRTaGlmdENvbmZpZyhuZXh0U2hpZnQpO1xuICAgICAgdGhpcy5zdGF0cy5zaGlmdCA9IG5leHRTaGlmdDtcbiAgICAgIHRoaXMuc3RhdHMuc2hpZnROYW1lID0gdGhpcy5zaGlmdENmZy5uYW1lO1xuICAgICAgdGhpcy5zdGF0cy5zaGlmdFByb2dyZXNzID0gMDtcbiAgICAgIHRoaXMuc3RhdHMuc2hpZnRRdW90YSA9IHRoaXMuc2hpZnRDZmcucXVvdGE7XG4gICAgICB0aGlzLnN0YXRzLndhdmVTcGVlZCA9IHRoaXMuc2hpZnRDZmcuYmFzZVdhdmVTcGVlZDtcbiAgICAgIHRoaXMuc3RhdHMuc3Rvcm1TdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zdGF0cy5zdG9ybVN1cmdlVGltZXIgPSAwO1xuXG4gICAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICAgIHRoaXMudXBkYXRlTGFuZUxhYmVsVGV4dHMoKTtcbiAgICAgIHRoaXMuc3Bhd25TbW9nUGF0Y2hlcyh0aGlzLnNoaWZ0Q2ZnLnNtb2dDb3VudCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzaGlmdCcpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICBgU0hJRlQgJHtuZXh0U2hpZnR9IFx1MDBCNyAke3RoaXMuc2hpZnRDZmcubmFtZX1gLFxuICAgICAgICBgKyQke3NoaWZ0Qm9udXN9IEJPTlVTIFx1MDBCNyAke3RoaXMuc2hpZnRDZmcuc3VidGl0bGV9YCxcbiAgICAgICAgJ2dyZWVuJyxcbiAgICAgICAgNC4wXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0cy5pbnRlZ3JpdHkgPD0gMCkge1xuICAgICAgdGhpcy5waGFzZSA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNlbGVjdGVkVGFyZ2V0SWQgPSBudWxsO1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdPQlNFUlZBVE9SWSBPRkZMSU5FJywgJ1NoaWZ0IGludGVncml0eSBkZXBsZXRlZCcsICdyZWQnLCA0LjApO1xuICAgICAgdGhpcy5lbWl0SHVkU25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG5cbiAgICAvLyBSZXNlcnZlIHJpZ2h0LXNpZGUgdGVsZW1ldHJ5IGNvbnNvbGUgd2lkdGggc28gcmFkYXIgY29ycmlkb3JzIG5ldmVyIHNpdCB1bmRlciBIVURcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgNzgwIHx8IGggPCA0NzA7XG4gICAgY29uc3QgY29uc29sZVcgPSB3ID49IDEwMjQgPyAzMjYgOiBpc0NvbXBhY3QgPyAzMDQgOiAyODQ7XG4gICAgdGhpcy5yYWRhclcgPSBNYXRoLm1heCgzMjAsIHcgLSBjb25zb2xlVyAtIDE4KTtcbiAgICB0aGlzLnRvcFNhZmVZID0gaXNDb21wYWN0ID8gNDIgOiA1ODtcblxuICAgIHRoaXMuZ2F0ZVggPSBNYXRoLm1heCgyMjAsIHRoaXMucmFkYXJXIC0gKGlzQ29tcGFjdCA/IDQyIDogNjYpKTtcbiAgICB0aGlzLm9ic1ggPSBNYXRoLm1heCg1OCwgdGhpcy5yYWRhclcgKiAwLjEyKTtcbiAgICB0aGlzLm9ic1kgPSBoIC0gKGlzQ29tcGFjdCA/IDQyIDogNjIpO1xuXG4gICAgLy8gQWxpZ24gY29ycmlkb3JzIHRvIHRoZSBuaWdodC1jaXR5IHJhZGFyIHN0cmVldCBhdmVudWVzXG4gICAgY29uc3QgbGltaXRzID0gdGhpcy5zaGlmdENmZy5jb3JyaWRvckxpbWl0cztcbiAgICB0aGlzLmNvcnJpZG9ycyA9IFtcbiAgICAgIHsgaWQ6IDAsIGxhYmVsOiAnTEFORSBBJywgeU5vcm06IDAuMjMsIHNwZWVkTGltaXQ6IGxpbWl0c1swXSB9LFxuICAgICAgeyBpZDogMSwgbGFiZWw6ICdMQU5FIEInLCB5Tm9ybTogMC41MSwgc3BlZWRMaW1pdDogbGltaXRzWzFdIH0sXG4gICAgICB7IGlkOiAyLCBsYWJlbDogJ0xBTkUgQycsIHlOb3JtOiAwLjc4LCBzcGVlZExpbWl0OiBsaW1pdHNbMl0gfSxcbiAgICBdO1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGlzaFNwcml0ZSkge1xuICAgICAgdGhpcy5kaXNoU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMub2JzWCwgdGhpcy5vYnNZKTtcbiAgICAgIGNvbnN0IGRpc2hUYXJnZXRQeCA9IGlzQ29tcGFjdCA/IDU0IDogNzQ7XG4gICAgICB0aGlzLmRpc2hTcHJpdGUuc2V0U2NhbGUoZGlzaFRhcmdldFB4IC8gMjU2KTtcbiAgICB9XG5cbiAgICAvLyBSZS1wb3NpdGlvbiBhY3RpdmUgdGFyZ2V0cyBvbnRvIHVwZGF0ZWQgY29ycmlkb3IgWSBjb29yZGluYXRlc1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRhcmdldHMpIHtcbiAgICAgIHQueSA9IHRoaXMuZ2V0Q29ycmlkb3JZKHQuY29ycmlkb3JJZCk7XG4gICAgICBpZiAodC5zcHJpdGUpIHtcbiAgICAgICAgdC5zcHJpdGUuc2V0UG9zaXRpb24odC54LCB0LnkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucG9zaXRpb25MYW5lTGFiZWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGdldENvcnJpZG9yWShjb3JyaWRvcklkOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmNvcnJpZG9yc1tjb3JyaWRvcklkXSA/PyB0aGlzLmNvcnJpZG9yc1swXTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMTgwLCB0aGlzLnZpZXdIIC0gdGhpcy50b3BTYWZlWSAtIDI0KTtcbiAgICByZXR1cm4gdGhpcy50b3BTYWZlWSArIHVzYWJsZUggKiBjLnlOb3JtO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExhbmVMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5sYW5lTGFiZWxzKSBsYmwuZGVzdHJveSgpO1xuICAgIHRoaXMubGFuZUxhYmVscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxNiwgMzAsIDAuODQpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcbiAgICAgIHRoaXMubGFuZUxhYmVscy5wdXNoKHR4dCk7XG4gICAgfVxuICAgIGNvbnN0IGdhdGVIZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JBREFSIEdBVEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZjZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTYsIDMwLCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDUpO1xuICAgIHRoaXMubGFuZUxhYmVscy5wdXNoKGdhdGVIZWFkZXIpO1xuICAgIHRoaXMudXBkYXRlTGFuZUxhYmVsVGV4dHMoKTtcbiAgICB0aGlzLnBvc2l0aW9uTGFuZUxhYmVscygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMYW5lTGFiZWxUZXh0cygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29ycmlkb3JzW2ldO1xuICAgICAgaWYgKCFjIHx8ICF0aGlzLmxhbmVMYWJlbHNbaV0pIGNvbnRpbnVlO1xuICAgICAgdGhpcy5sYW5lTGFiZWxzW2ldLnNldFRleHQoYCR7Yy5sYWJlbH0gXHUwMEI3IExJTSAke2Muc3BlZWRMaW1pdH0gbS9zYCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkxhbmVMYWJlbHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMubGFuZUxhYmVsc1tpXTtcbiAgICAgIGlmICghbGJsKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmdldENvcnJpZG9yWShpKTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbih0aGlzLmdhdGVYIC0gMTIsIHkgLSAzNCk7XG4gICAgfVxuICAgIGNvbnN0IGdhdGVIZWFkZXIgPSB0aGlzLmxhbmVMYWJlbHNbM107XG4gICAgaWYgKGdhdGVIZWFkZXIpIHtcbiAgICAgIGdhdGVIZWFkZXIuc2V0UG9zaXRpb24odGhpcy5nYXRlWCwgdGhpcy50b3BTYWZlWSArIDYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHdpZHRoO1xuICAgIHRoaXMudmlld0ggPSBoZWlnaHQ7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQXR0cmFjdFNob3djYXNlKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBbGxFbnRpdGllcygpO1xuICAgIC8vIFNob3djYXNlIG9uZSBzdWJzb25pYyBhbWJ1bGFuY2UgYW5kIG9uZSBzdXBlcnNvbmljIGludGVyY2VwdG9yIG9uIHRoZSB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnNwYXduQ3VzdG9tVGFyZ2V0KDAsICdhbWJ1bGFuY2UnLCAyMTAsIDUwMCwgdGhpcy5yYWRhclcgKiAwLjI1KTtcbiAgICB0aGlzLnNwYXduQ3VzdG9tVGFyZ2V0KDEsICdzcGVlZGVyJywgNDIwLCA2MDAsIHRoaXMucmFkYXJXICogMC4xMik7XG4gICAgdGhpcy5zcGF3bkN1c3RvbVRhcmdldCgyLCAnc3Rvcm0nLCAxNTAsIDQwMCwgdGhpcy5yYWRhclcgKiAwLjQ1KTtcbiAgICB0aGlzLnNwYXduU21vZ1BhdGNoZXMoMik7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3VzdG9tVGFyZ2V0KFxuICAgIGNvcnJpZG9ySWQ6IG51bWJlcixcbiAgICBraW5kOiBFbWl0dGVyS2luZCxcbiAgICB0cnVlU3BlZWQ6IG51bWJlcixcbiAgICBmMDogbnVtYmVyLFxuICAgIHN0YXJ0WDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmNvcnJpZG9yc1tjb3JyaWRvcklkXSA/PyB0aGlzLmNvcnJpZG9yc1swXTtcbiAgICBjb25zdCBpZCA9IHRoaXMubmV4dFRhcmdldElkKys7XG4gICAgY29uc3QgcHJlZml4ZXMgPSBDQUxMU0lHTl9QUkVGSVhba2luZF07XG4gICAgY29uc3QgY2FsbHNpZ24gPSBgJHtwcmVmaXhlc1tpZCAlIHByZWZpeGVzLmxlbmd0aF19LSR7MTAwICsgKChpZCAqIDczKSAlIDg5MCl9YDtcbiAgICBjb25zdCB5ID0gdGhpcy5nZXRDb3JyaWRvclkoY29ycmlkb3JJZCk7XG5cbiAgICBjb25zdCBzcHJpdGVLZXkgPVxuICAgICAga2luZCA9PT0gJ2FtYnVsYW5jZSdcbiAgICAgICAgPyAnaG92ZXJfYW1idWxhbmNlJ1xuICAgICAgICA6IGtpbmQgPT09ICdzcGVlZGVyJ1xuICAgICAgICA/ICdob3Zlcl9zcGVlZGVyJ1xuICAgICAgICA6ICdzdG9ybV9jbG91ZCc7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzdGFydFgsIHksIHNwcml0ZUtleSkuc2V0RGVwdGgoNyk7XG4gICAgY29uc3Qgc2NhbGUgPSBraW5kID09PSAnc3Rvcm0nID8gMC4yNiA6IDAuMjQ7XG4gICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcblxuICAgIGNvbnN0IHRhcmdldDogUmFkYXJUYXJnZXQgPSB7XG4gICAgICBpZCxcbiAgICAgIGNhbGxzaWduLFxuICAgICAga2luZCxcbiAgICAgIGNvcnJpZG9ySWQsXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5LFxuICAgICAgdHJ1ZVNwZWVkLFxuICAgICAgc3BlZWRMaW1pdDogYy5zcGVlZExpbWl0LFxuICAgICAgZjAsXG4gICAgICBzdGF0dXM6ICdhY3RpdmUnLFxuICAgICAgZW1pdEFjY3VtOiAwLFxuICAgICAgcmluZ3M6IFtdLFxuICAgICAgc21vZ0ludGVyZmVyZW5jZTogMCxcbiAgICAgIG5vaXNlU2VlZDogaWQgKiAzLjE3LFxuICAgICAgbWFjaEJvb21QbGF5ZWQ6IGZhbHNlLFxuICAgICAgcmVzb2x2ZWRUaW1lcjogMCxcbiAgICAgIGlzU3BlZWRlcjogdHJ1ZVNwZWVkID4gYy5zcGVlZExpbWl0LFxuICAgICAgc3ByaXRlLFxuICAgIH07XG5cbiAgICAvLyBQcmUtc2VlZCAzIHdhdmVmcm9udCByaW5ncyBzbyB0YXJnZXRzIGltbWVkaWF0ZWx5IGRpc3BsYXkgbGVnaWJsZSBEb3BwbGVyIGNvbXByZXNzaW9uXG4gICAgY29uc3QgY1B4ID0gdGhpcy5nZXRXYXZlU3BlZWRQeCgpO1xuICAgIGNvbnN0IHZQeCA9ICh0cnVlU3BlZWQgLyB0aGlzLnN0YXRzLndhdmVTcGVlZCkgKiBjUHg7XG4gICAgZm9yIChsZXQgayA9IDE7IGsgPD0gMzsgaysrKSB7XG4gICAgICBjb25zdCBhZ2UgPSBrICogMC40MjtcbiAgICAgIHRhcmdldC5yaW5ncy5wdXNoKHtcbiAgICAgICAgeDogc3RhcnRYIC0gdlB4ICogYWdlLFxuICAgICAgICB5LFxuICAgICAgICByYWRpdXM6IGNQeCAqIGFnZSxcbiAgICAgICAgbWF4UmFkaXVzOiAxOTUsXG4gICAgICAgIGFscGhhOiBNYXRoLm1heCgwLjEsIDEgLSAoY1B4ICogYWdlKSAvIDE5NSksXG4gICAgICAgIHZSYXRpbzogdHJ1ZVNwZWVkIC8gdGhpcy5zdGF0cy53YXZlU3BlZWQsXG4gICAgICAgIGlzU3Rvcm06IGtpbmQgPT09ICdzdG9ybScsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCB0YWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc3RhcnRYLCB5ICsgMjQsIGNhbGxzaWduLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZjRmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTYsIDMyLCAwLjgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy50YXJnZXRMYWJlbHMuc2V0KGlkLCB0YWcpO1xuICAgIHRoaXMudGFyZ2V0cy5wdXNoKHRhcmdldCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGFyZ2V0KHByZWZlcnJlZENvcnJpZG9yPzogbnVtYmVyLCBhbGxvd1N1cGVyc29uaWMgPSB0cnVlKTogdm9pZCB7XG4gICAgLy8gUGljayBhIGNvcnJpZG9yIHdpdGhvdXQgYSByZWNlbnRseSBzcGF3bmVkIHZlaGljbGUgbmVhciB0aGUgbGVmdCBlZGdlXG4gICAgY29uc3QgY2FuZGlkYXRlcyA9IFswLCAxLCAyXS5maWx0ZXIoKGNpZCkgPT4ge1xuICAgICAgcmV0dXJuICF0aGlzLnRhcmdldHMuc29tZShcbiAgICAgICAgKHQpID0+IHQuc3RhdHVzID09PSAnYWN0aXZlJyAmJiB0LmNvcnJpZG9ySWQgPT09IGNpZCAmJiB0LnggPCB0aGlzLnJhZGFyVyAqIDAuMzJcbiAgICAgICk7XG4gICAgfSk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBjb3JyaWRvcklkID1cbiAgICAgIHByZWZlcnJlZENvcnJpZG9yICE9PSB1bmRlZmluZWQgJiYgY2FuZGlkYXRlcy5pbmNsdWRlcyhwcmVmZXJyZWRDb3JyaWRvcilcbiAgICAgICAgPyBwcmVmZXJyZWRDb3JyaWRvclxuICAgICAgICA6IGNhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2FuZGlkYXRlcy5sZW5ndGgpXTtcblxuICAgIGNvbnN0IGxpbWl0ID0gdGhpcy5jb3JyaWRvcnNbY29ycmlkb3JJZF0uc3BlZWRMaW1pdDtcbiAgICBjb25zdCByb2xsID0gTWF0aC5yYW5kb20oKTtcbiAgICBsZXQga2luZDogRW1pdHRlcktpbmQgPSAnYW1idWxhbmNlJztcbiAgICBpZiAocm9sbCA8IHRoaXMuc2hpZnRDZmcuc3Rvcm1DaGFuY2UpIHtcbiAgICAgIGtpbmQgPSAnc3Rvcm0nO1xuICAgIH0gZWxzZSBpZiAocm9sbCA8IHRoaXMuc2hpZnRDZmcuc3Rvcm1DaGFuY2UgKyAwLjQyKSB7XG4gICAgICBraW5kID0gJ3NwZWVkZXInO1xuICAgIH1cblxuICAgIGNvbnN0IGlzU3VwZXJzb25pYyA9XG4gICAgICBhbGxvd1N1cGVyc29uaWMgJiZcbiAgICAgIGtpbmQgIT09ICdzdG9ybScgJiZcbiAgICAgIE1hdGgucmFuZG9tKCkgPCB0aGlzLnNoaWZ0Q2ZnLnN1cGVyc29uaWNDaGFuY2U7XG4gICAgY29uc3QgaXNTcGVlZGVyID0gaXNTdXBlcnNvbmljIHx8IE1hdGgucmFuZG9tKCkgPCB0aGlzLnNoaWZ0Q2ZnLnNwZWVkZXJDaGFuY2U7XG5cbiAgICBsZXQgdHJ1ZVNwZWVkOiBudW1iZXI7XG4gICAgaWYgKGlzU3VwZXJzb25pYykge1xuICAgICAgLy8gTWFjaCAxLjA4IHRvIDEuNDJcbiAgICAgIHRydWVTcGVlZCA9IE1hdGgucm91bmQoKHRoaXMuc3RhdHMud2F2ZVNwZWVkICogKDEuMDggKyBNYXRoLnJhbmRvbSgpICogMC4zNCkpIC8gNSkgKiA1O1xuICAgIH0gZWxzZSBpZiAoaXNTcGVlZGVyKSB7XG4gICAgICAvLyBDbGVhcmx5IGFib3ZlIHNwZWVkIGxpbWl0IChieSAzNSB0byAxMjAgbS9zKSwgYmVsb3cgTWFjaCAxXG4gICAgICBjb25zdCBtaW5TcGQgPSBsaW1pdCArIDM1O1xuICAgICAgY29uc3QgbWF4U3BkID0gTWF0aC5taW4odGhpcy5zdGF0cy53YXZlU3BlZWQgLSAyNSwgbGltaXQgKyAxMjUpO1xuICAgICAgdHJ1ZVNwZWVkID1cbiAgICAgICAgTWF0aC5yb3VuZCgobWluU3BkICsgTWF0aC5yYW5kb20oKSAqIE1hdGgubWF4KDIwLCBtYXhTcGQgLSBtaW5TcGQpKSAvIDUpICogNTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ2xlYXJseSBsZWdhbCAoYmVsb3cgbGltaXQgYnkgMjUgdG8gODUgbS9zKVxuICAgICAgY29uc3QgbWluU3BkID0gTWF0aC5tYXgoNzAsIGxpbWl0IC0gODUpO1xuICAgICAgY29uc3QgbWF4U3BkID0gTWF0aC5tYXgobWluU3BkICsgMTUsIGxpbWl0IC0gMjUpO1xuICAgICAgdHJ1ZVNwZWVkID0gTWF0aC5yb3VuZCgobWluU3BkICsgTWF0aC5yYW5kb20oKSAqIChtYXhTcGQgLSBtaW5TcGQpKSAvIDUpICogNTtcbiAgICB9XG5cbiAgICBjb25zdCBmMCA9IFNPVVJDRV9GUkVRVUVOQ0lFU1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBTT1VSQ0VfRlJFUVVFTkNJRVMubGVuZ3RoKV07XG4gICAgdGhpcy5zcGF3bkN1c3RvbVRhcmdldChjb3JyaWRvcklkLCBraW5kLCB0cnVlU3BlZWQsIGYwLCAyNik7XG5cbiAgICBpZiAoaXNTdXBlcnNvbmljICYmIHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbWFjaCcpO1xuICAgICAgdGhpcy5hZGRDYWxsb3V0KDk1LCB0aGlzLmdldENvcnJpZG9yWShjb3JyaWRvcklkKSAtIDI0LCAnU09OSUMgQk9PTSBcdTAwQjcgTUFDSCA+IDEhJywgJyNmZGUwNDcnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU21vZ1BhdGNoZXMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc21vZ1BhdGNoZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuc21vZ1BhdGNoZXMucHVzaCh7XG4gICAgICAgIGlkOiBpICsgMSxcbiAgICAgICAgeDogdGhpcy5yYWRhclcgKiAoMC4yOCArICgoaSAqIDAuMjMpICUgMC41MikpLFxuICAgICAgICB5OiB0aGlzLnRvcFNhZmVZICsgKHRoaXMudmlld0ggLSB0aGlzLnRvcFNhZmVZKSAqICgwLjIyICsgKChpICogMC4yOSkgJSAwLjU4KSksXG4gICAgICAgIHZ4OiAoaSAlIDIgPT09IDAgPyAxIDogLTEpICogKDEwICsgaSAqIDIuNSksXG4gICAgICAgIHZ5OiAoaSAlIDMgPT09IDAgPyAxIDogLTEpICogKDYgKyBpICogMS41KSxcbiAgICAgICAgcmFkaXVzOiA3NCArIChpICUgMykgKiAxOCxcbiAgICAgICAgZGVuc2l0eTogMC43OCxcbiAgICAgICAgY2xlYXJlZFRpbWVyOiAwLFxuICAgICAgICBwaGFzZTogaSAqIDEuOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0V2F2ZVNwZWVkUHgoKTogbnVtYmVyIHtcbiAgICAvLyBWaXN1YWwgd2F2ZSBwcm9wYWdhdGlvbiBzcGVlZCBpbiBwaXhlbHMvc2VjIHNjYWxlZCB0byByYWRhciB3aWR0aFxuICAgIC8vIFRhcmdldHMgbW92ZSBhdCB2X3B4ID0gKHRydWVTcGVlZCAvIHdhdmVTcGVlZCkgKiBjUHgsIHNvIE1hY2ggMSBtYXRjaGVzIGNQeCFcbiAgICBjb25zdCBiYXNlID0gTWF0aC5tYXgoNTgsIE1hdGgubWluKDkyLCB0aGlzLnJhZGFyVyAqIDAuMDg4KSk7XG4gICAgcmV0dXJuIGJhc2UgKiAodGhpcy5zdGF0cy53YXZlU3BlZWQgLyAzNDApO1xuICB9XG5cbiAgcHJpdmF0ZSB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5zd2VlcEFuZ2xlID0gKHRoaXMuc3dlZXBBbmdsZSArIGR0ICogMS4xNSkgJSAoTWF0aC5QSSAqIDIpO1xuXG4gICAgaWYgKHRoaXMuZGlzaFNwcml0ZSkge1xuICAgICAgdGhpcy5kaXNoU3ByaXRlLnJvdGF0aW9uID0gdGhpcy5zd2VlcEFuZ2xlICogMC40NTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJhbm5lclRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPT09IDApIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0cy5wdWxzZUNvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5zdGF0cy5wdWxzZUNvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0cy5wdWxzZUNvb2xkb3duIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIFN0b3JtIFN1cmdlIG1lY2hhbmljIChTaGlmdHMgMyspXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJyAmJiB0aGlzLnNoaWZ0Q2ZnLnN0b3JtU3VyZ2VFbmFibGVkKSB7XG4gICAgICBpZiAodGhpcy5zdGF0cy5zdG9ybVN1cmdlQWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3RhdHMuc3Rvcm1TdXJnZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5zdGF0cy5zdG9ybVN1cmdlVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3RhdHMuc3Rvcm1TdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3RhdHMud2F2ZVNwZWVkID0gdGhpcy5zaGlmdENmZy5iYXNlV2F2ZVNwZWVkO1xuICAgICAgICAgIHRoaXMuc3VyZ2VDb29sZG93biA9IDE0ICsgTWF0aC5yYW5kb20oKSAqIDY7XG4gICAgICAgICAgdGhpcy5zZXRGZWVkYmFjaygnQVRNT1NQSEVSRSBTVEFCSUxJWkVEIFx1MDBCNyBjID0gMzQwIG0vcycsICdpbmZvJyk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3VyZ2VDb29sZG93biAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuc3VyZ2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zdGF0cy5zdG9ybVN1cmdlQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnN0YXRzLnN0b3JtU3VyZ2VUaW1lciA9IDEyO1xuICAgICAgICAgIGNvbnN0IHNoaWZ0ZWRDID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IDI4MCA6IDQwMDtcbiAgICAgICAgICB0aGlzLnN0YXRzLndhdmVTcGVlZCA9IHNoaWZ0ZWRDO1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3N0b3JtJyk7XG4gICAgICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICAgICAgJ1NUT1JNIFNVUkdFIERFVEVDVEVEJyxcbiAgICAgICAgICAgIGBNZWRpdW0gd2F2ZSBzcGVlZCBzaGlmdGVkIHRvIGMgPSAke3NoaWZ0ZWRDfSBtL3NgLFxuICAgICAgICAgICAgJ2FtYmVyJyxcbiAgICAgICAgICAgIDMuMlxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5zZXRGZWVkYmFjayhgU1RPUk0gU1VSR0UgXHUwMEI3IFdBVkUgU1BFRUQgYyA9ICR7c2hpZnRlZEN9IG0vc2AsICdpbmZvJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc21vZyBwYXRjaGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc21vZ1BhdGNoZXMpIHtcbiAgICAgIHMucGhhc2UgKz0gZHQgKiAwLjk7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLnggPCA5MCB8fCBzLnggPiB0aGlzLmdhdGVYIC0gNDApIHMudnggKj0gLTE7XG4gICAgICBpZiAocy55IDwgdGhpcy50b3BTYWZlWSArIDU1IHx8IHMueSA+IHRoaXMudmlld0ggLSA2NSkgcy52eSAqPSAtMTtcbiAgICAgIGlmIChzLmNsZWFyZWRUaW1lciA+IDApIHtcbiAgICAgICAgcy5jbGVhcmVkVGltZXIgPSBNYXRoLm1heCgwLCBzLmNsZWFyZWRUaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgUHVsc2UgQnVyc3Qgd2F2ZXMgYW5kIGRpc3BlcnNlIHNtb2cgcGF0Y2hlcyBvbiBjb250YWN0XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VXYXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucHVsc2VXYXZlc1tpXTtcbiAgICAgIHAucmFkaXVzICs9IDU0MCAqIGR0O1xuICAgICAgcC5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLnJhZGl1cyAvIHAubWF4UmFkaXVzKTtcblxuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc21vZ1BhdGNoZXMpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3Qocy54IC0gcC54LCBzLnkgLSBwLnkpO1xuICAgICAgICBpZiAoTWF0aC5hYnMoZGlzdCAtIHAucmFkaXVzKSA8IDQyICYmIHMuY2xlYXJlZFRpbWVyIDwgOC41KSB7XG4gICAgICAgICAgcy5jbGVhcmVkVGltZXIgPSA5LjA7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHAucmFkaXVzID49IHAubWF4UmFkaXVzKSB7XG4gICAgICAgIHRoaXMucHVsc2VXYXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNpdGF0aW9uIGJlYW1zXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYmVhbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuYmVhbXNbaV0udGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5iZWFtc1tpXS50aW1lciA+PSB0aGlzLmJlYW1zW2ldLmR1cmF0aW9uKSB7XG4gICAgICAgIHRoaXMuYmVhbXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FsbG91dFRleHRzW2ldO1xuICAgICAgYy5kYXRhLnRpbWVyICs9IGR0O1xuICAgICAgYy5kYXRhLnkgKz0gYy5kYXRhLnZ5ICogZHQ7XG4gICAgICBjLm9iai5zZXRQb3NpdGlvbihjLmRhdGEueCwgYy5kYXRhLnkpO1xuICAgICAgYy5vYmouc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGMuZGF0YS50aW1lciAvIGMuZGF0YS5kdXJhdGlvbikpO1xuICAgICAgaWYgKGMuZGF0YS50aW1lciA+PSBjLmRhdGEuZHVyYXRpb24pIHtcbiAgICAgICAgYy5vYmouZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhbGxvdXRUZXh0cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gdGFyZ2V0cyBkdXJpbmcgYWN0aXZlIGdhbWVwbGF5XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYWN0aXZlQ291bnQgPSB0aGlzLnRhcmdldHMuZmlsdGVyKCh0KSA9PiB0LnN0YXR1cyA9PT0gJ2FjdGl2ZScpLmxlbmd0aDtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiBhY3RpdmVDb3VudCA8IHRoaXMuc2hpZnRDZmcubWF4QWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3Bhd25UYXJnZXQoKTtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gdGhpcy5zaGlmdENmZy5zcGF3bkludGVydmFsO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFRhcmdldElkID09PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5hdXRvU2VsZWN0TmVhcmVzdFRhcmdldCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRhcmdldHMgJiBEb3BwbGVyIHdhdmVmcm9udCByaW5nc1xuICAgIGNvbnN0IGNQeCA9IHRoaXMuZ2V0V2F2ZVNwZWVkUHgoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy50YXJnZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy50YXJnZXRzW2ldO1xuICAgICAgY29uc3QgdlJhdGlvID0gdC50cnVlU3BlZWQgLyB0aGlzLnN0YXRzLndhdmVTcGVlZDtcbiAgICAgIGNvbnN0IG1vdmVTcGVlZFB4ID1cbiAgICAgICAgdC5zdGF0dXMgPT09ICdjaXRlZCdcbiAgICAgICAgICA/IE1hdGgubWF4KDE4LCB2UmF0aW8gKiBjUHggKiAwLjI1KVxuICAgICAgICAgIDogdlJhdGlvICogY1B4O1xuXG4gICAgICB0LnggKz0gbW92ZVNwZWVkUHggKiBkdDtcblxuICAgICAgLy8gU3VidGxlIGhvdmVyIGJvYiAvIHN0b3JtIHJvdGF0aW9uXG4gICAgICBpZiAodC5zcHJpdGUpIHtcbiAgICAgICAgdC5zcHJpdGUuc2V0UG9zaXRpb24odC54LCB0LnkgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1ICsgdC5pZCkgKiAxLjgpO1xuICAgICAgICBpZiAodC5raW5kID09PSAnc3Rvcm0nKSB7XG4gICAgICAgICAgdC5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjY1O1xuICAgICAgICB9XG4gICAgICAgIGlmICh0LnN0YXR1cyA9PT0gJ2NpdGVkJykge1xuICAgICAgICAgIHQuc3ByaXRlLnNldEFscGhhKDAuNzUpO1xuICAgICAgICB9IGVsc2UgaWYgKHQuc3RhdHVzID09PSAnY2xlYXJlZCcpIHtcbiAgICAgICAgICB0LnNwcml0ZS5zZXRBbHBoYSgwLjY1KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgbGFiZWxcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMudGFyZ2V0TGFiZWxzLmdldCh0LmlkKTtcbiAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKHQueCwgdC55ICsgMjIpO1xuICAgICAgICBjb25zdCBpc1NlbCA9IHQuaWQgPT09IHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCAmJiB0aGlzLnBoYXNlID09PSAncGxheWluZyc7XG4gICAgICAgIGxibC5zZXRDb2xvcihpc1NlbCA/ICcjMzhmNmZmJyA6IHQuc3RhdHVzID09PSAnY2l0ZWQnID8gJyMzNGQzOTknIDogJyNjYmQ1ZTEnKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcHV0ZSBhdG1vc3BoZXJpYyBzbW9nIGludGVyZmVyZW5jZSBvbiB0aGlzIHRhcmdldFxuICAgICAgbGV0IHNtb2cgPSAwO1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc21vZ1BhdGNoZXMpIHtcbiAgICAgICAgaWYgKHMuY2xlYXJlZFRpbWVyID4gMCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHQueCAtIHMueCwgdC55IC0gcy55KTtcbiAgICAgICAgaWYgKGQgPCBzLnJhZGl1cykge1xuICAgICAgICAgIGNvbnN0IGZhY3RvciA9ICgxIC0gZCAvIHMucmFkaXVzKSAqIHMuZGVuc2l0eTtcbiAgICAgICAgICBzbW9nID0gTWF0aC5tYXgoc21vZywgZmFjdG9yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdC5zbW9nSW50ZXJmZXJlbmNlID0gc21vZztcblxuICAgICAgLy8gRW1pdCBleHBhbmRpbmcgY2lyY3VsYXIgd2F2ZWZyb250IHJpbmdzIGF0IHN0ZWFkeSBpbnRlcnZhbHNcbiAgICAgIGNvbnN0IGVtaXRQZXJpb2QgPSB0LmtpbmQgPT09ICdzdG9ybScgPyAwLjU2IDogMC40MjtcbiAgICAgIHQuZW1pdEFjY3VtICs9IGR0O1xuICAgICAgaWYgKHQuZW1pdEFjY3VtID49IGVtaXRQZXJpb2QgJiYgdC5zdGF0dXMgPT09ICdhY3RpdmUnKSB7XG4gICAgICAgIHQuZW1pdEFjY3VtIC09IGVtaXRQZXJpb2Q7XG4gICAgICAgIHQucmluZ3MucHVzaCh7XG4gICAgICAgICAgeDogdC54LFxuICAgICAgICAgIHk6IHQueSxcbiAgICAgICAgICByYWRpdXM6IDgsXG4gICAgICAgICAgbWF4UmFkaXVzOiB0LmtpbmQgPT09ICdzdG9ybScgPyAyMTAgOiAxODUsXG4gICAgICAgICAgYWxwaGE6IDAuOTIsXG4gICAgICAgICAgdlJhdGlvLFxuICAgICAgICAgIGlzU3Rvcm06IHQua2luZCA9PT0gJ3N0b3JtJyxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEV4cGFuZCByaW5ncyBhdCBtZWRpdW0gd2F2ZSBzcGVlZCBjUHhcbiAgICAgIGZvciAobGV0IHJJZHggPSB0LnJpbmdzLmxlbmd0aCAtIDE7IHJJZHggPj0gMDsgcklkeC0tKSB7XG4gICAgICAgIGNvbnN0IHJpbmcgPSB0LnJpbmdzW3JJZHhdO1xuICAgICAgICByaW5nLnJhZGl1cyArPSBjUHggKiBkdDtcbiAgICAgICAgcmluZy5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSByaW5nLnJhZGl1cyAvIHJpbmcubWF4UmFkaXVzKTtcbiAgICAgICAgaWYgKHJpbmcucmFkaXVzID49IHJpbmcubWF4UmFkaXVzKSB7XG4gICAgICAgICAgdC5yaW5ncy5zcGxpY2UocklkeCwgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQXR0cmFjdCBtb2RlIHdyYXAtYXJvdW5kIG9uIHRpdGxlIHNjcmVlblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKHQueCA+IHRoaXMucmFkYXJXICsgNDApIHtcbiAgICAgICAgICB0LnggPSAtMjA7XG4gICAgICAgICAgdC5yaW5ncyA9IFtdO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBSYWRhciBHYXRlIGNyb3NzaW5nIGR1cmluZyBnYW1lcGxheVxuICAgICAgaWYgKHQuc3RhdHVzID09PSAnYWN0aXZlJyAmJiB0LnggPj0gdGhpcy5nYXRlWCkge1xuICAgICAgICBpZiAodC5pc1NwZWVkZXIpIHtcbiAgICAgICAgICB0LnN0YXR1cyA9ICdicmVhY2hlZCc7XG4gICAgICAgICAgdC5yZXNvbHZlZFRpbWVyID0gMS4wO1xuICAgICAgICAgIHRoaXMuc3RhdHMuc3RyZWFrID0gMDtcbiAgICAgICAgICB0aGlzLnN0YXRzLmludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdHMuaW50ZWdyaXR5IC0gMSk7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnbWlzcycpO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIwMCwgMC4wMDUpO1xuICAgICAgICAgIHRoaXMuYWRkQ2FsbG91dChcbiAgICAgICAgICAgIHRoaXMuZ2F0ZVggLSA0NSxcbiAgICAgICAgICAgIHQueSAtIDI2LFxuICAgICAgICAgICAgYEdBVEUgQlJFQUNIISAoJHt0LnRydWVTcGVlZH0gbS9zKWAsXG4gICAgICAgICAgICAnI2ZmNTI1MidcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMucHVzaENpdGF0aW9uUmVjb3JkKHQsIDAsIDAsICdicmVhY2gnLCAwKTtcbiAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAgICAgYE1JU1NFRCBTUEVFREVSICR7dC5jYWxsc2lnbn0gKCR7dC50cnVlU3BlZWR9IG0vcyA+ICR7dC5zcGVlZExpbWl0fSlgLFxuICAgICAgICAgICAgJ2JhZCdcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkVGFyZ2V0SWQgPT09IHQuaWQpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmF1dG9TZWxlY3ROZWFyZXN0VGFyZ2V0KCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuY2hlY2tHYW1lT3ZlcigpO1xuICAgICAgICAgIHRoaXMuZW1pdEh1ZFNuYXBzaG90KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTGVnYWwgdmVoaWNsZSBwYXNzZWQgc2FmZWx5IHdpdGhvdXQgY2l0YXRpb25cbiAgICAgICAgICB0LnN0YXR1cyA9ICdwYXNzZWQnO1xuICAgICAgICAgIHQucmVzb2x2ZWRUaW1lciA9IDAuNjtcbiAgICAgICAgICB0aGlzLmFkZENhbGxvdXQodGhpcy5nYXRlWCAtIDM2LCB0LnkgLSAyMiwgJ0xFR0FMIFBBU1MnLCAnIzk0YTNiOCcpO1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkVGFyZ2V0SWQgPT09IHQuaWQpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmF1dG9TZWxlY3ROZWFyZXN0VGFyZ2V0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0LnN0YXR1cyAhPT0gJ2FjdGl2ZScpIHtcbiAgICAgICAgdC5yZXNvbHZlZFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodC5yZXNvbHZlZFRpbWVyIDw9IDAgfHwgdC54ID4gdGhpcy5yYWRhclcgKyA2MCkge1xuICAgICAgICAgIHRoaXMuZGVzdHJveVRhcmdldCh0KTtcbiAgICAgICAgICB0aGlzLnRhcmdldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcblxuICAgIC8vIDEuIFRhY3RpY2FsIGRhcmsgcmFkYXIgdGludCAmIGNvbmNlbnRyaWMgcmFuZ2UgcmluZ3Mgb3ZlciBjaXR5IGJhY2tkcm9wXG4gICAgdGhpcy5iZ092ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLmJnT3ZlcmxheS5maWxsU3R5bGUoMHgwNjBkMWMsIDAuNTYpO1xuICAgIHRoaXMuYmdPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGNvbmNlbnRyaWMgcmFkYXIgcmFuZ2UgcmluZ3MgY2VudGVyZWQgb24gT2JzZXJ2YXRvcnkgRGlzaFxuICAgIHRoaXMuYmdPdmVybGF5LmxpbmVTdHlsZSgxLCAweDFlNGQ2YiwgMC4yOCk7XG4gICAgZm9yIChsZXQgciA9IDEyMDsgciA8PSBNYXRoLm1heCh3LCBoKTsgciArPSAxMzApIHtcbiAgICAgIHRoaXMuYmdPdmVybGF5LnN0cm9rZUNpcmNsZSh0aGlzLm9ic1gsIHRoaXMub2JzWSwgcik7XG4gICAgfVxuXG4gICAgLy8gUm90YXRpbmcgb2JzZXJ2YXRvcnkgcmFkYXIgc3dlZXAgbGluZVxuICAgIGNvbnN0IHN3ZWVwTGVuID0gTWF0aC5oeXBvdCh0aGlzLnJhZGFyVywgaCk7XG4gICAgdGhpcy5iZ092ZXJsYXkubGluZVN0eWxlKDIsIDB4MzhmNmZmLCAwLjE2KTtcbiAgICB0aGlzLmJnT3ZlcmxheS5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmJnT3ZlcmxheS5tb3ZlVG8odGhpcy5vYnNYLCB0aGlzLm9ic1kpO1xuICAgIHRoaXMuYmdPdmVybGF5LmxpbmVUbyhcbiAgICAgIHRoaXMub2JzWCArIE1hdGguY29zKHRoaXMuc3dlZXBBbmdsZSkgKiBzd2VlcExlbixcbiAgICAgIHRoaXMub2JzWSArIE1hdGguc2luKHRoaXMuc3dlZXBBbmdsZSkgKiBzd2VlcExlblxuICAgICk7XG4gICAgdGhpcy5iZ092ZXJsYXkuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gMi4gVHJhZmZpYyBDb3JyaWRvcnMgJiBSYWRhciBHYXRlIExpbmVcbiAgICB0aGlzLmxhbmVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb3JyaWRvcnMpIHtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5nZXRDb3JyaWRvclkoYy5pZCk7XG4gICAgICBjb25zdCBsYW5lSCA9IDQ0O1xuXG4gICAgICAvLyBHbG93aW5nIGNvcnJpZG9yIGJhbmRcbiAgICAgIHRoaXMubGFuZUdmeC5maWxsU3R5bGUoMHgwYzI0M2QsIDAuNDIpO1xuICAgICAgdGhpcy5sYW5lR2Z4LmZpbGxSZWN0KDAsIGN5IC0gbGFuZUggKiAwLjUsIHRoaXMuZ2F0ZVgsIGxhbmVIKTtcblxuICAgICAgLy8gQ29ycmlkb3IgYm9yZGVyc1xuICAgICAgdGhpcy5sYW5lR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MjJkM2VlLCAwLjM2KTtcbiAgICAgIHRoaXMubGFuZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMubGFuZUdmeC5tb3ZlVG8oMCwgY3kgLSBsYW5lSCAqIDAuNSk7XG4gICAgICB0aGlzLmxhbmVHZngubGluZVRvKHRoaXMuZ2F0ZVgsIGN5IC0gbGFuZUggKiAwLjUpO1xuICAgICAgdGhpcy5sYW5lR2Z4Lm1vdmVUbygwLCBjeSArIGxhbmVIICogMC41KTtcbiAgICAgIHRoaXMubGFuZUdmeC5saW5lVG8odGhpcy5nYXRlWCwgY3kgKyBsYW5lSCAqIDAuNSk7XG4gICAgICB0aGlzLmxhbmVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBkaXJlY3Rpb25hbCBjaGV2cm9uc1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gKHRoaXMuc2ltVGltZSAqIDM4KSAlIDY0O1xuICAgICAgdGhpcy5sYW5lR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjI0KTtcbiAgICAgIGZvciAobGV0IHggPSBvZmZzZXQ7IHggPCB0aGlzLmdhdGVYIC0gMjQ7IHggKz0gNjQpIHtcbiAgICAgICAgdGhpcy5sYW5lR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmxhbmVHZngubW92ZVRvKHggLSA2LCBjeSAtIDcpO1xuICAgICAgICB0aGlzLmxhbmVHZngubGluZVRvKHggKyAyLCBjeSk7XG4gICAgICAgIHRoaXMubGFuZUdmeC5saW5lVG8oeCAtIDYsIGN5ICsgNyk7XG4gICAgICAgIHRoaXMubGFuZUdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJhZGFyIEdhdGUgbm9kZSBvbiBjb3JyaWRvclxuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDQuNSArIGMuaWQpO1xuICAgICAgdGhpcy5sYW5lR2Z4LmZpbGxTdHlsZSgweDBlYTVlOSwgMC4yMiAqIHB1bHNlKTtcbiAgICAgIHRoaXMubGFuZUdmeC5maWxsUmVjdCh0aGlzLmdhdGVYIC0gNSwgY3kgLSBsYW5lSCAqIDAuNSAtIDQsIDEwLCBsYW5lSCArIDgpO1xuICAgICAgdGhpcy5sYW5lR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzhmNmZmLCAwLjg1KTtcbiAgICAgIHRoaXMubGFuZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMubGFuZUdmeC5tb3ZlVG8odGhpcy5nYXRlWCwgY3kgLSBsYW5lSCAqIDAuNSAtIDYpO1xuICAgICAgdGhpcy5sYW5lR2Z4LmxpbmVUbyh0aGlzLmdhdGVYLCBjeSArIGxhbmVIICogMC41ICsgNik7XG4gICAgICB0aGlzLmxhbmVHZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIENvbnRpbnVvdXMgdmVydGljYWwgUmFkYXIgR2F0ZSBiZWFtXG4gICAgdGhpcy5sYW5lR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MzhmNmZmLCAwLjI1KTtcbiAgICB0aGlzLmxhbmVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5sYW5lR2Z4Lm1vdmVUbyh0aGlzLmdhdGVYLCB0aGlzLnRvcFNhZmVZKTtcbiAgICB0aGlzLmxhbmVHZngubGluZVRvKHRoaXMuZ2F0ZVgsIGggLSAxMik7XG4gICAgdGhpcy5sYW5lR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIDMuIERvcHBsZXIgV2F2ZWZyb250IFJpbmdzICYgU3VwZXJzb25pYyBNYWNoIENvbmVzXG4gICAgdGhpcy53YXZlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGFyZ2V0cykge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHQuaWQgPT09IHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCAmJiB0aGlzLnBoYXNlID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBzbW9nRGFtcCA9IDEgLSB0LnNtb2dJbnRlcmZlcmVuY2UgKiAwLjYyO1xuXG4gICAgICBmb3IgKGNvbnN0IHJpbmcgb2YgdC5yaW5ncykge1xuICAgICAgICBjb25zdCBhID0gcmluZy5hbHBoYSAqIChpc1NlbGVjdGVkID8gMC45MiA6IDAuNjIpICogc21vZ0RhbXA7XG4gICAgICAgIGlmIChhIDw9IDAuMDMpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGppdHRlclIgPVxuICAgICAgICAgIHQuc21vZ0ludGVyZmVyZW5jZSA+IDAuMTVcbiAgICAgICAgICAgID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMjQgKyByaW5nLnJhZGl1cyAqIDAuMikgKiB0LnNtb2dJbnRlcmZlcmVuY2UgKiAzLjVcbiAgICAgICAgICAgIDogMDtcbiAgICAgICAgY29uc3QgciA9IE1hdGgubWF4KDIsIHJpbmcucmFkaXVzICsgaml0dGVyUik7XG5cbiAgICAgICAgLy8gRnJvbnQgaGVtaXNwaGVyZSAoYXBwcm9hY2hpbmcgLT4gYmx1ZXNoaWZ0IGN5YW4pXG4gICAgICAgIGNvbnN0IGZyb250Q29sb3IgPSByaW5nLmlzU3Rvcm0gPyAweDgxOGNmOCA6IDB4MzhmNmZmO1xuICAgICAgICBjb25zdCBmcm9udFdpZHRoID0gaXNTZWxlY3RlZCA/IDIuNCA6IDEuNztcbiAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZShmcm9udFdpZHRoLCBmcm9udENvbG9yLCBhKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndhdmVHZnguYXJjKHJpbmcueCwgcmluZy55LCByLCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSwgZmFsc2UpO1xuICAgICAgICB0aGlzLndhdmVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIFJlYXIgaGVtaXNwaGVyZSAocmVjZWRpbmcgLT4gcmVkc2hpZnQgYW1iZXItY29yYWwpXG4gICAgICAgIGNvbnN0IHJlYXJDb2xvciA9IHJpbmcuaXNTdG9ybSA/IDB4YzA4NGZjIDogMHhmZjcwNDM7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lU3R5bGUoZnJvbnRXaWR0aCAqIDAuOSwgcmVhckNvbG9yLCBhICogMC44OCk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmFyYyhyaW5nLngsIHJpbmcueSwgciwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDEuNSwgZmFsc2UpO1xuICAgICAgICB0aGlzLndhdmVHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmFtYXRpYyBWLXNoYXBlZCBNYWNoIENvbmUgc2hvY2t3YXZlIHdoZW4gdl9zID49IGMgKE1hY2ggPiAxKVxuICAgICAgY29uc3QgbWFjaCA9IHQudHJ1ZVNwZWVkIC8gdGhpcy5zdGF0cy53YXZlU3BlZWQ7XG4gICAgICBpZiAobWFjaCA+PSAxLjAgJiYgdC5zdGF0dXMgPT09ICdhY3RpdmUnKSB7XG4gICAgICAgIGNvbnN0IHNpblRoZXRhID0gTWF0aC5taW4oMC45OCwgMSAvIG1hY2gpO1xuICAgICAgICBjb25zdCB0aGV0YSA9IE1hdGguYXNpbihzaW5UaGV0YSk7XG4gICAgICAgIGNvbnN0IGNvbmVMZW4gPSAyMTA7XG4gICAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3ModGhldGEpICogY29uZUxlbjtcbiAgICAgICAgY29uc3QgZHkgPSBNYXRoLnNpbih0aGV0YSkgKiBjb25lTGVuO1xuICAgICAgICBjb25zdCBzaG9ja0FscGhhID0gKDAuNzIgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTQpKSAqIHNtb2dEYW1wO1xuXG4gICAgICAgIC8vIE91dGVyIGx1bWlub3VzIGN5YW4gc2hvY2sgc2hlYXRoXG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lU3R5bGUoNiwgMHgzOGY2ZmYsIHNob2NrQWxwaGEgKiAwLjI1KTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndhdmVHZngubW92ZVRvKHQueCAtIGR4LCB0LnkgLSBkeSk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lVG8odC54ICsgMTQsIHQueSk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lVG8odC54IC0gZHgsIHQueSArIGR5KTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBDcmlzcCBlbGVjdHJpYyBnb2xkLXdoaXRlIE1hY2ggc2hvY2sgZnJvbnRcbiAgICAgICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgyLjQsIDB4ZmVmMDhhLCBzaG9ja0FscGhhKTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndhdmVHZngubW92ZVRvKHQueCAtIGR4LCB0LnkgLSBkeSk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lVG8odC54ICsgMTQsIHQueSk7XG4gICAgICAgIHRoaXMud2F2ZUdmeC5saW5lVG8odC54IC0gZHgsIHQueSArIGR5KTtcbiAgICAgICAgdGhpcy53YXZlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBBdG1vc3BoZXJpYyBTbW9nIFBhdGNoZXNcbiAgICB0aGlzLnNtb2dHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbW9nUGF0Y2hlcykge1xuICAgICAgaWYgKHMuY2xlYXJlZFRpbWVyID4gMCkge1xuICAgICAgICAvLyBGYWludCBkaXNzaXBhdGluZyBvdXRsaW5lIHdoaWxlIGNsZWFyZWQgYnkgUHVsc2UgQnVyc3RcbiAgICAgICAgaWYgKHMuY2xlYXJlZFRpbWVyIDwgMi4wKSB7XG4gICAgICAgICAgY29uc3QgcmVnZW4gPSAxIC0gcy5jbGVhcmVkVGltZXIgLyAyLjA7XG4gICAgICAgICAgdGhpcy5zbW9nR2Z4LmZpbGxTdHlsZSgweDI4M2MzOCwgMC4xNiAqIHJlZ2VuKTtcbiAgICAgICAgICB0aGlzLnNtb2dHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5yYWRpdXMgKiAwLjgpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYnJlYXRoZSA9IDEgKyAwLjA1ICogTWF0aC5zaW4ocy5waGFzZSk7XG4gICAgICBjb25zdCByID0gcy5yYWRpdXMgKiBicmVhdGhlO1xuICAgICAgdGhpcy5zbW9nR2Z4LmZpbGxTdHlsZSgweDFmMzUzMywgMC4yOCk7XG4gICAgICB0aGlzLnNtb2dHZnguZmlsbENpcmNsZShzLngsIHMueSwgcik7XG4gICAgICB0aGlzLnNtb2dHZnguZmlsbFN0eWxlKDB4MzY1MjQ5LCAwLjI0KTtcbiAgICAgIHRoaXMuc21vZ0dmeC5maWxsQ2lyY2xlKHMueCAtIHIgKiAwLjIyLCBzLnkgKyByICogMC4xMiwgciAqIDAuNjgpO1xuICAgICAgdGhpcy5zbW9nR2Z4LmZpbGxDaXJjbGUocy54ICsgciAqIDAuMjQsIHMueSAtIHIgKiAwLjE1LCByICogMC42Mik7XG4gICAgICB0aGlzLnNtb2dHZngubGluZVN0eWxlKDEsIDB4OTRhM2I4LCAwLjE4KTtcbiAgICAgIHRoaXMuc21vZ0dmeC5zdHJva2VDaXJjbGUocy54LCBzLnksIHIgKiAwLjk0KTtcbiAgICB9XG5cbiAgICAvLyA1LiBTZWxlY3Rpb24gUmV0aWNsZSwgUHVsc2UgQnVyc3QgV2F2ZXMgJiBDaXRhdGlvbiBCZWFtc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIFB1bHNlIEJ1cnN0IHJhZGlhbCBzb25hciB3YXZlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bHNlV2F2ZXMpIHtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDgsIDB4MzhmNmZmLCBwLmFscGhhICogMC4yOCk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5yYWRpdXMpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMi41LCAweGUwZmFmZiwgcC5hbHBoYSAqIDAuOTUpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUocC54LCBwLnksIHAucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBDaXRhdGlvbiBMb2NrIEJlYW1zXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCAxIC0gYi50aW1lciAvIGIuZHVyYXRpb24pO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoNiwgYi5jb2xvciwgYSAqIDAuMjgpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKGIuZnJvbVgsIGIuZnJvbVkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8oYi50b1gsIGIudG9ZKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgYSAqIDAuOSk7XG4gICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oYi5mcm9tWCwgYi5mcm9tWSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhiLnRvWCwgYi50b1kpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgVGFyZ2V0IFRhY3RpY2FsIExvY2sgUmV0aWNsZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxheWluZycgJiYgdGhpcy5zZWxlY3RlZFRhcmdldElkICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBzZWwgPSB0aGlzLnRhcmdldHMuZmluZChcbiAgICAgICAgKHQpID0+IHQuaWQgPT09IHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCAmJiB0LnN0YXR1cyA9PT0gJ2FjdGl2ZSdcbiAgICAgICk7XG4gICAgICBpZiAoc2VsKSB7XG4gICAgICAgIGNvbnN0IHIgPSAzNCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDcpICogMi41O1xuICAgICAgICBjb25zdCBjb2wgPSBzZWwuc21vZ0ludGVyZmVyZW5jZSA+IDAuMzUgPyAweGZiYmYyNCA6IDB4MzhmNmZmO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCBjb2wsIDAuOTUpO1xuXG4gICAgICAgIC8vIDQgY29ybmVyIGJyYWNrZXRzXG4gICAgICAgIGNvbnN0IGJyID0gMTE7XG4gICAgICAgIC8vIFRvcC1sZWZ0XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKHNlbC54IC0gciwgc2VsLnkgLSByICsgYnIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhzZWwueCAtIHIsIHNlbC55IC0gcik7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHNlbC54IC0gciArIGJyLCBzZWwueSAtIHIpO1xuICAgICAgICAvLyBUb3AtcmlnaHRcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oc2VsLnggKyByIC0gYnIsIHNlbC55IC0gcik7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHNlbC54ICsgciwgc2VsLnkgLSByKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oc2VsLnggKyByLCBzZWwueSAtIHIgKyBicik7XG4gICAgICAgIC8vIEJvdHRvbS1yaWdodFxuICAgICAgICB0aGlzLmZ4R2Z4Lm1vdmVUbyhzZWwueCArIHIsIHNlbC55ICsgciAtIGJyKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oc2VsLnggKyByLCBzZWwueSArIHIpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhzZWwueCArIHIgLSBiciwgc2VsLnkgKyByKTtcbiAgICAgICAgLy8gQm90dG9tLWxlZnRcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oc2VsLnggLSByICsgYnIsIHNlbC55ICsgcik7XG4gICAgICAgIHRoaXMuZnhHZngubGluZVRvKHNlbC54IC0gciwgc2VsLnkgKyByKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oc2VsLnggLSByLCBzZWwueSArIHIgLSBicik7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIEZhaW50IHRldGhlciBsaW5lIGZyb20gT2JzZXJ2YXRvcnkgRGlzaCB0byBsb2NrZWQgdGFyZ2V0XG4gICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDEsIGNvbCwgMC4yNSk7XG4gICAgICAgIHRoaXMuZnhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMuZnhHZngubW92ZVRvKHRoaXMub2JzWCwgdGhpcy5vYnNZKTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oc2VsLngsIHNlbC55KTtcbiAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSYWRhckNsaWNrKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgYmVzdDogUmFkYXJUYXJnZXQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSA4ODsgLy8gR2VuZXJvdXMgdGFwL2NsaWNrIGhhbG8gYXJvdW5kIHRhcmdldCBvciBpdHMgaW5uZXIgd2F2ZWZyb250c1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnRhcmdldHMpIHtcbiAgICAgIGlmICh0LnN0YXR1cyAhPT0gJ2FjdGl2ZScpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodC54IC0gcHgsIHQueSAtIHB5KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gdDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJlc3QpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IGJlc3QuaWQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdsb2NrJyk7XG4gICAgICB0aGlzLmVtaXRIdWRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXV0b1NlbGVjdE5lYXJlc3RUYXJnZXQoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy50YXJnZXRzLmZpbHRlcigodCkgPT4gdC5zdGF0dXMgPT09ICdhY3RpdmUnKTtcbiAgICBpZiAoYWN0aXZlLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zZWxlY3RlZFRhcmdldElkID0gbnVsbDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gUHJpb3JpdGl6ZSB0YXJnZXQgY2xvc2VzdCB0byB0aGUgUmFkYXIgR2F0ZVxuICAgIGFjdGl2ZS5zb3J0KChhLCBiKSA9PiBiLnggLSBhLngpO1xuICAgIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCA9IGFjdGl2ZVswXS5pZDtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaENpdGF0aW9uUmVjb3JkKFxuICAgIHRhcmdldDogUmFkYXJUYXJnZXQsXG4gICAgZXN0U3BlZWQ6IG51bWJlcixcbiAgICBmaW5lOiBudW1iZXIsXG4gICAgdmVyZGljdDogQ2l0YXRpb25SZWNvcmRbJ3ZlcmRpY3QnXSxcbiAgICBhY2N1cmFjeVBjdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMucmVjZW50Q2l0YXRpb25zLnVuc2hpZnQoe1xuICAgICAgaWQ6IHRoaXMubmV4dENpdGF0aW9uSWQrKyxcbiAgICAgIGNhbGxzaWduOiB0YXJnZXQuY2FsbHNpZ24sXG4gICAgICBraW5kOiB0YXJnZXQua2luZCxcbiAgICAgIHRydWVTcGVlZDogdGFyZ2V0LnRydWVTcGVlZCxcbiAgICAgIGVzdFNwZWVkLFxuICAgICAgZmluZSxcbiAgICAgIHZlcmRpY3QsXG4gICAgICBhY2N1cmFjeVBjdCxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5yZWNlbnRDaXRhdGlvbnMubGVuZ3RoID4gNCkge1xuICAgICAgdGhpcy5yZWNlbnRDaXRhdGlvbnMubGVuZ3RoID0gNDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZENhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IG9iaiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQwOTE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5jYWxsb3V0VGV4dHMucHVzaCh7XG4gICAgICBvYmosXG4gICAgICBkYXRhOiB7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ5OiAtMjYsXG4gICAgICAgIHRleHQsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICB0aW1lcjogMCxcbiAgICAgICAgZHVyYXRpb246IDEuMzUsXG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgc3VidGl0bGU6IHN0cmluZyxcbiAgICB0b25lOiAnY3lhbicgfCAnYW1iZXInIHwgJ3JlZCcgfCAnZ3JlZW4nLFxuICAgIGR1cmF0aW9uU2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5iYW5uZXIgPSB7IHRpdGxlLCBzdWJ0aXRsZSwgdG9uZSB9O1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSBkdXJhdGlvblNlYztcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnZ29vZCcgfCAnYmFkJyB8ICdpbmZvJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tTZXEgKz0gMTtcbiAgICB0aGlzLmxhc3RGZWVkYmFjayA9IHsgdGV4dCwgdG9uZSwgc2VxOiB0aGlzLmZlZWRiYWNrU2VxIH07XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lUYXJnZXQodDogUmFkYXJUYXJnZXQpOiB2b2lkIHtcbiAgICB0LnNwcml0ZT8uZGVzdHJveSgpO1xuICAgIGNvbnN0IGxibCA9IHRoaXMudGFyZ2V0TGFiZWxzLmdldCh0LmlkKTtcbiAgICBpZiAobGJsKSB7XG4gICAgICBsYmwuZGVzdHJveSgpO1xuICAgICAgdGhpcy50YXJnZXRMYWJlbHMuZGVsZXRlKHQuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbGxFbnRpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50YXJnZXRzKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lUYXJnZXQodCk7XG4gICAgfVxuICAgIHRoaXMudGFyZ2V0cyA9IFtdO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhbGxvdXRUZXh0cykge1xuICAgICAgYy5vYmouZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNhbGxvdXRUZXh0cyA9IFtdO1xuICAgIHRoaXMucHVsc2VXYXZlcyA9IFtdO1xuICAgIHRoaXMuYmVhbXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEh1ZFNuYXBzaG90KCk6IHZvaWQge1xuICAgIGxldCBzZWxlY3RlZFBheWxvYWQ6IEh1ZFNuYXBzaG90WydzZWxlY3RlZFRhcmdldCddID0gbnVsbDtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2VsZWN0ZWRUYXJnZXRJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc2VsID0gdGhpcy50YXJnZXRzLmZpbmQoXG4gICAgICAgICh0KSA9PiB0LmlkID09PSB0aGlzLnNlbGVjdGVkVGFyZ2V0SWQgJiYgdC5zdGF0dXMgPT09ICdhY3RpdmUnXG4gICAgICApO1xuICAgICAgaWYgKHNlbCkge1xuICAgICAgICBjb25zdCByZWFkb3V0ID0gY29tcHV0ZURvcHBsZXJSZWFkb3V0KFxuICAgICAgICAgIHNlbC50cnVlU3BlZWQsXG4gICAgICAgICAgc2VsLmYwLFxuICAgICAgICAgIHRoaXMuc3RhdHMud2F2ZVNwZWVkLFxuICAgICAgICAgIHNlbC5zbW9nSW50ZXJmZXJlbmNlLFxuICAgICAgICAgIHRoaXMuc2ltVGltZSxcbiAgICAgICAgICBzZWwubm9pc2VTZWVkXG4gICAgICAgICk7XG4gICAgICAgIGNvbnN0IGdhdGVQcm9ncmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKHNlbC54IC8gTWF0aC5tYXgoMSwgdGhpcy5nYXRlWCksIDAsIDEpO1xuICAgICAgICBzZWxlY3RlZFBheWxvYWQgPSB7XG4gICAgICAgICAgaWQ6IHNlbC5pZCxcbiAgICAgICAgICBjYWxsc2lnbjogc2VsLmNhbGxzaWduLFxuICAgICAgICAgIGtpbmQ6IHNlbC5raW5kLFxuICAgICAgICAgIGNvcnJpZG9yTGFiZWw6IHRoaXMuY29ycmlkb3JzW3NlbC5jb3JyaWRvcklkXT8ubGFiZWwgPz8gJ0xBTkUgQScsXG4gICAgICAgICAgc3BlZWRMaW1pdDogc2VsLnNwZWVkTGltaXQsXG4gICAgICAgICAgdHJ1ZVNwZWVkOiBzZWwudHJ1ZVNwZWVkLFxuICAgICAgICAgIHJlYWRvdXQsXG4gICAgICAgICAgZ2F0ZVByb2dyZXNzLFxuICAgICAgICAgIGlzVXJnZW50OiBnYXRlUHJvZ3Jlc3MgPiAwLjcyLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYnVzLmVtaXQoJ3NuYXBzaG90Jywge1xuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzdGF0czogeyAuLi50aGlzLnN0YXRzIH0sXG4gICAgICBzZWxlY3RlZFRhcmdldDogc2VsZWN0ZWRQYXlsb2FkLFxuICAgICAgcmVjZW50Q2l0YXRpb25zOiBbLi4udGhpcy5yZWNlbnRDaXRhdGlvbnNdLFxuICAgICAgYmFubmVyOiB0aGlzLmJhbm5lciA/IHsgLi4udGhpcy5iYW5uZXIgfSA6IG51bGwsXG4gICAgICBsYXN0RmVlZGJhY2s6IHRoaXMubGFzdEZlZWRiYWNrID8geyAuLi50aGlzLmxhc3RGZWVkYmFjayB9IDogbnVsbCxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB0eXBlIHsgU2hpZnRDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQkFTRV9TSElGVFM6IFNoaWZ0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMSxcbiAgICBuYW1lOiAnTklHSFQgV0FUQ0gnLFxuICAgIHN1YnRpdGxlOiAnU3Vic29uaWMgY29ycmlkb3JzIFx1MDBCNyBSZWFkIHdhdmVmcm9udCBjb21wcmVzc2lvbicsXG4gICAgcXVvdGE6IDUsXG4gICAgYmFzZVdhdmVTcGVlZDogMzQwLFxuICAgIGNvcnJpZG9yTGltaXRzOiBbMTcwLCAyMDAsIDE4MF0sXG4gICAgc3Bhd25JbnRlcnZhbDogNS4yLFxuICAgIG1heEFjdGl2ZTogMixcbiAgICBzbW9nQ291bnQ6IDEsXG4gICAgc3VwZXJzb25pY0NoYW5jZTogMC4wLFxuICAgIHN0b3JtQ2hhbmNlOiAwLjE1LFxuICAgIHN0b3JtU3VyZ2VFbmFibGVkOiBmYWxzZSxcbiAgICBzcGVlZGVyQ2hhbmNlOiAwLjY4LFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDIsXG4gICAgbmFtZTogJ1NNT0cgRlJPTlQnLFxuICAgIHN1YnRpdGxlOiAnSGVhdnkgYXRtb3NwaGVyaWMgc21vZyBcdTAwQjcgRmlyZSBQdWxzZSBCdXJzdCBbU1BBQ0VdJyxcbiAgICBxdW90YTogNixcbiAgICBiYXNlV2F2ZVNwZWVkOiAzNDAsXG4gICAgY29ycmlkb3JMaW1pdHM6IFsxODAsIDIxMCwgMTcwXSxcbiAgICBzcGF3bkludGVydmFsOiA0LjUsXG4gICAgbWF4QWN0aXZlOiAzLFxuICAgIHNtb2dDb3VudDogMyxcbiAgICBzdXBlcnNvbmljQ2hhbmNlOiAwLjE4LFxuICAgIHN0b3JtQ2hhbmNlOiAwLjI1LFxuICAgIHN0b3JtU3VyZ2VFbmFibGVkOiBmYWxzZSxcbiAgICBzcGVlZGVyQ2hhbmNlOiAwLjcyLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDMsXG4gICAgbmFtZTogJ1NUT1JNIFNVUkdFJyxcbiAgICBzdWJ0aXRsZTogJ0VycmF0aWMgc3Rvcm0gc3VyZ2VzIHNoaWZ0IG1lZGl1bSB3YXZlIHNwZWVkIGMnLFxuICAgIHF1b3RhOiA3LFxuICAgIGJhc2VXYXZlU3BlZWQ6IDM0MCxcbiAgICBjb3JyaWRvckxpbWl0czogWzE5MCwgMjIwLCAxODBdLFxuICAgIHNwYXduSW50ZXJ2YWw6IDQuMSxcbiAgICBtYXhBY3RpdmU6IDMsXG4gICAgc21vZ0NvdW50OiAzLFxuICAgIHN1cGVyc29uaWNDaGFuY2U6IDAuMzIsXG4gICAgc3Rvcm1DaGFuY2U6IDAuMzUsXG4gICAgc3Rvcm1TdXJnZUVuYWJsZWQ6IHRydWUsXG4gICAgc3BlZWRlckNoYW5jZTogMC43NSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA0LFxuICAgIG5hbWU6ICdNQUNIIENPUlJJRE9SJyxcbiAgICBzdWJ0aXRsZTogJ1N1cGVyc29uaWMgaW50ZXJjZXB0b3JzIFx1MDBCNyBUcmFjayBWLXNoYXBlZCBNYWNoIGNvbmVzJyxcbiAgICBxdW90YTogOCxcbiAgICBiYXNlV2F2ZVNwZWVkOiAzNDAsXG4gICAgY29ycmlkb3JMaW1pdHM6IFsyMDAsIDI0MCwgMTkwXSxcbiAgICBzcGF3bkludGVydmFsOiAzLjcsXG4gICAgbWF4QWN0aXZlOiA0LFxuICAgIHNtb2dDb3VudDogNCxcbiAgICBzdXBlcnNvbmljQ2hhbmNlOiAwLjQ1LFxuICAgIHN0b3JtQ2hhbmNlOiAwLjMsXG4gICAgc3Rvcm1TdXJnZUVuYWJsZWQ6IHRydWUsXG4gICAgc3BlZWRlckNoYW5jZTogMC43OCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdE51bWJlcjogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBpZiAoc2hpZnROdW1iZXIgPD0gQkFTRV9TSElGVFMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIEJBU0VfU0hJRlRTW3NoaWZ0TnVtYmVyIC0gMV07XG4gIH1cbiAgY29uc3QgZXh0cmEgPSBzaGlmdE51bWJlciAtIEJBU0VfU0hJRlRTLmxlbmd0aDtcbiAgcmV0dXJuIHtcbiAgICBzaGlmdE51bWJlcixcbiAgICBuYW1lOiBgT1ZFUkRSSVZFIFNISUZUICR7c2hpZnROdW1iZXJ9YCxcbiAgICBzdWJ0aXRsZTogJ0hpZ2gtZGVuc2l0eSBzdXBlcnNvbmljIGNvcnJpZG9ycyAmIHN0b3JtIHN1cmdlcycsXG4gICAgcXVvdGE6IDggKyBleHRyYSAqIDIsXG4gICAgYmFzZVdhdmVTcGVlZDogMzQwLFxuICAgIGNvcnJpZG9yTGltaXRzOiBbMjAwLCAyNDAsIDE5MF0sXG4gICAgc3Bhd25JbnRlcnZhbDogTWF0aC5tYXgoMi42LCAzLjYgLSBleHRyYSAqIDAuMiksXG4gICAgbWF4QWN0aXZlOiBNYXRoLm1pbig1LCA0ICsgTWF0aC5mbG9vcihleHRyYSAvIDIpKSxcbiAgICBzbW9nQ291bnQ6IE1hdGgubWluKDUsIDQgKyBNYXRoLmZsb29yKGV4dHJhIC8gMikpLFxuICAgIHN1cGVyc29uaWNDaGFuY2U6IE1hdGgubWluKDAuNiwgMC40NSArIGV4dHJhICogMC4wNCksXG4gICAgc3Rvcm1DaGFuY2U6IDAuMzIsXG4gICAgc3Rvcm1TdXJnZUVuYWJsZWQ6IHRydWUsXG4gICAgc3BlZWRlckNoYW5jZTogMC44LFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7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QUFBQSxNQUM5QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVSxJQUFJO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFVBQVUsS0FBSztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxvQkFBb0I7QUFDbEIsZUFBTyxNQUFNLHdCQUF3QjtBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxlQUFlO0FBQ2IsZUFBTyxNQUFNLGtCQUFrQjtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxhQUFhLFFBQTBCLFVBQW1CO0FBQ3hELGNBQU0sTUFBTSxZQUFZLElBQUksa0JBQWtCO0FBQzlDLFlBQUksYUFBYSxPQUFXLEtBQUksa0JBQWtCLFFBQVE7QUFDMUQsZUFBTyxNQUFNLHFCQUFxQixRQUFRLEdBQUc7QUFBQSxNQUMvQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
