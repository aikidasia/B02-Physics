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

  // ../tmp/pf-build-phaser-shim-qZssrh/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-qZssrh/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/ObservatoryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    thruster = null;
    sfx = {};
    unlocked = false;
    muted = false;
    thrusterPlaying = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_observatory.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      this.thruster = new import_howler.Howl({
        src: ["assets/audio/sfx_thruster.wav"],
        loop: true,
        volume: 0.42,
        preload: true
      });
      const map = {
        chute: { src: "assets/audio/sfx_chute.wav", vol: 0.58 },
        debris: { src: "assets/audio/sfx_debris.wav", vol: 0.5 },
        impact_soft: { src: "assets/audio/sfx_impact_soft.wav", vol: 0.65 },
        impact_hard: { src: "assets/audio/sfx_impact_hard.wav", vol: 0.72 },
        seal: { src: "assets/audio/sfx_seal.wav", vol: 0.72 },
        ui_click: { src: "assets/audio/sfx_ui_click.wav", vol: 0.4 },
        launch: { src: "assets/audio/sfx_launch.wav", vol: 0.58 }
      };
      Object.keys(map).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [map[key].src],
          volume: map[key].vol,
          preload: true
        });
      });
    }
    unlock() {
      if (!this.bgm) this.init();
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
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(mute);
      if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      if (mute) {
        this.setThruster(false);
      }
    }
    isMuted() {
      return this.muted;
    }
    play(key) {
      if (this.muted || !this.unlocked) return;
      this.sfx[key]?.play();
    }
    setThruster(active) {
      if (!this.thruster || !this.unlocked || this.muted) {
        if (this.thrusterPlaying && this.thruster) {
          this.thruster.stop();
          this.thrusterPlaying = false;
        }
        return;
      }
      if (active && !this.thrusterPlaying) {
        this.thruster.play();
        this.thrusterPlaying = true;
      } else if (!active && this.thrusterPlaying) {
        this.thruster.stop();
        this.thrusterPlaying = false;
      }
    }
  };

  // src/types.ts
  var WORLDS = {
    moon: {
      id: "moon",
      name: "MOON",
      subtitle: "Lunar Craters",
      gravity: 1.62,
      airDensity: 0,
      bgKey: "bg_moon",
      brief: "VACUUM (\u03C1 = 0.00): Zero air drag! Feathers & boulders fall identically \u2014 parachutes do nothing. Rely on retro-thrusters!",
      padHalfWidth: 26,
      debrisCount: 3,
      skyTopColor: 329486,
      dustColor: 13358561,
      windStrength: 0
    },
    mars: {
      id: "mars",
      name: "MARS",
      subtitle: "Martian Canyons",
      gravity: 3.71,
      airDensity: 0.22,
      bgKey: "bg_mars",
      brief: "THIN ATMOSPHERE (\u03C1 = 0.22): Low air drag. Use a large canopy plus a final retro-thruster burn for safe touchdown.",
      padHalfWidth: 24,
      debrisCount: 4,
      skyTopColor: 2759997,
      dustColor: 14251846,
      windStrength: 0.25
    },
    earth: {
      id: "earth",
      name: "EARTH",
      subtitle: "Alpine Mountain Base",
      gravity: 9.81,
      airDensity: 1.22,
      bgKey: "bg_earth",
      brief: "DENSE ATMOSPHERE (\u03C1 = 1.22): Strong air drag! Match canopy area to pod mass to hit safe terminal velocity quickly.",
      padHalfWidth: 22,
      debrisCount: 4,
      skyTopColor: 731739,
      dustColor: 9741240,
      windStrength: 0.45
    }
  };
  var MASS_PRESETS = {
    light: { label: "LIGHT", kg: 120 },
    medium: { label: "MEDIUM", kg: 220 },
    heavy: { label: "HEAVY", kg: 360 }
  };
  var CHUTE_PRESETS = {
    none: { label: "NONE", area: 0, scale: 0 },
    small: { label: "SMALL", area: 18, scale: 0.72 },
    medium: { label: "MEDIUM", area: 42, scale: 0.96 },
    large: { label: "LARGE", area: 80, scale: 1.22 }
  };
  var HULL_UPGRADES = [
    { level: 1, maxImpactSpeed: 8, cost: 0 },
    { level: 2, maxImpactSpeed: 10.5, cost: 120 },
    { level: 3, maxImpactSpeed: 13, cost: 260 },
    { level: 4, maxImpactSpeed: 16, cost: 450 }
  ];
  var THRUSTER_UPGRADES = [
    { level: 1, thrustN: 2e3, fuelSeconds: 8.5, cost: 0 },
    { level: 2, thrustN: 2600, fuelSeconds: 11, cost: 120 },
    { level: 3, thrustN: 3300, fuelSeconds: 13.5, cost: 260 },
    { level: 4, thrustN: 4200, fuelSeconds: 16.5, cost: 450 }
  ];
  var AGENCY_RANKS = [
    { minStreak: 0, title: "ORBITAL INTERN" },
    { minStreak: 1, title: "DROP TECHNICIAN" },
    { minStreak: 3, title: "TRAJECTORY SPECIALIST" },
    { minStreak: 5, title: "ATMOSPHERIC PILOT" },
    { minStreak: 8, title: "MASTER DROP ENGINEER" },
    { minStreak: 12, title: "GALACTIC AGENCY DIRECTOR" }
  ];
  function getAgencyRank(streak) {
    let title = AGENCY_RANKS[0].title;
    for (const r of AGENCY_RANKS) {
      if (streak >= r.minStreak) title = r.title;
    }
    return title;
  }
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    credits: 0,
    highScore: 0,
    bestStreak: 0,
    hullLevel: 1,
    thrusterLevel: 1,
    completedWorlds: [],
    muted: false
  };

  // src/physics.ts
  var START_ALTITUDE = 360;
  var AUTO_CHUTE_ALTITUDE = 210;
  var CORRIDOR_HALF_WIDTH = 135;
  var POD_BASE_AREA = 0.6;
  var DRAG_COEFF = 1.4;
  function computeTerminalVelocity(config, chuteOpen, chuteDamaged = false) {
    const world = WORLDS[config.worldId];
    if (world.airDensity <= 0) return Infinity;
    const mass = MASS_PRESETS[config.massPreset].kg;
    const chuteArea = chuteOpen ? CHUTE_PRESETS[config.chutePreset].area * (chuteDamaged ? 0.55 : 1) : 0;
    const area = POD_BASE_AREA + chuteArea;
    return Math.sqrt(2 * mass * world.gravity / (world.airDensity * DRAG_COEFF * area));
  }
  function getHullLimit(hullLevel) {
    const idx = Math.min(HULL_UPGRADES.length - 1, Math.max(0, hullLevel - 1));
    return HULL_UPGRADES[idx].maxImpactSpeed;
  }
  function getThrusterStats(thrusterLevel) {
    const idx = Math.min(THRUSTER_UPGRADES.length - 1, Math.max(0, thrusterLevel - 1));
    return THRUSTER_UPGRADES[idx];
  }
  var DropSim = class {
    config;
    altitude = START_ALTITUDE;
    x = 0;
    // meters, 0 is center of landing pad
    vx = 0;
    // m/s
    vy = 0;
    // m/s downward positive
    angle = 0;
    // radians
    angularVel = 0;
    fuel = 1;
    // 0..1
    chuteState = "stowed";
    chuteDeployProgress = 0;
    // 0..1
    elapsedTime = 0;
    outcome = "flying";
    impactSpeed = 0;
    bounces = 0;
    settleTimer = 0;
    debris = [];
    thrusting = false;
    lateralDir = 0;
    // -1, 0, 1
    result = null;
    rngSeed;
    constructor(config, seed = 1337) {
      this.config = { ...config };
      this.rngSeed = seed;
      this.reset(config, seed);
    }
    nextRand() {
      this.rngSeed = this.rngSeed * 1664525 + 1013904223 >>> 0;
      return this.rngSeed / 4294967296;
    }
    reset(config, seed) {
      this.config = { ...config };
      if (seed !== void 0) this.rngSeed = seed >>> 0;
      this.altitude = START_ALTITUDE;
      this.x = (this.nextRand() - 0.5) * 44;
      this.vx = 0;
      this.vy = 2;
      this.angle = 0;
      this.angularVel = 0;
      this.fuel = 1;
      this.chuteState = "stowed";
      this.chuteDeployProgress = 0;
      this.elapsedTime = 0;
      this.outcome = "flying";
      this.impactSpeed = 0;
      this.bounces = 0;
      this.settleTimer = 0;
      this.thrusting = false;
      this.lateralDir = 0;
      this.result = null;
      this.spawnDebris();
    }
    spawnDebris() {
      const world = WORLDS[this.config.worldId];
      this.debris = [];
      const bands = world.debrisCount;
      for (let i = 0; i < bands; i++) {
        const fromLeft = i % 2 === 0;
        const alt = 75 + (START_ALTITUDE - 130) * (i + 0.5) / bands + (this.nextRand() - 0.5) * 24;
        const speedX = (14 + this.nextRand() * 14) * (fromLeft ? 1 : -1);
        const startX = fromLeft ? -CORRIDOR_HALF_WIDTH - 20 - this.nextRand() * 60 : CORRIDOR_HALF_WIDTH + 20 + this.nextRand() * 60;
        this.debris.push({
          id: i + 1,
          x: startX,
          altitude: alt,
          vx: speedX,
          vy: 1.5 + this.nextRand() * 3,
          radius: 9.5,
          angle: this.nextRand() * Math.PI * 2,
          spin: (this.nextRand() - 0.5) * 3.6,
          hit: false
        });
      }
    }
    getCurrentTerminalVelocity() {
      const open = this.chuteState === "open" || this.chuteState === "deploying" || this.chuteState === "damaged";
      return computeTerminalVelocity(this.config, open, this.chuteState === "damaged");
    }
    step(dt, input, currentStreak) {
      const events = [];
      if (this.outcome === "success" || this.outcome === "off_target" || this.outcome === "crashed") {
        return events;
      }
      const world = WORLDS[this.config.worldId];
      const mass = MASS_PRESETS[this.config.massPreset].kg;
      const chuteInfo = CHUTE_PRESETS[this.config.chutePreset];
      const thruster = getThrusterStats(this.config.thrusterLevel);
      const hullLimit = getHullLimit(this.config.hullLevel);
      this.elapsedTime += dt;
      if (this.outcome === "flying" && this.chuteState === "stowed" && chuteInfo.area > 0 && (input.deployChute && this.altitude < START_ALTITUDE - 15 || this.altitude <= AUTO_CHUTE_ALTITUDE)) {
        if (world.airDensity <= 0) {
          this.chuteState = "limp_vacuum";
          this.chuteDeployProgress = 0.01;
          events.push({ type: "chute_vacuum" });
        } else {
          this.chuteState = "deploying";
          this.chuteDeployProgress = 0.01;
          events.push({ type: "chute_deploy" });
        }
      }
      if (this.chuteState === "deploying" || this.chuteState === "limp_vacuum") {
        this.chuteDeployProgress = Math.min(1, this.chuteDeployProgress + dt * 2.4);
        if (this.chuteState === "deploying" && this.chuteDeployProgress >= 1) {
          this.chuteState = "open";
        }
      }
      let ay = world.gravity;
      let ax = 0;
      if (world.airDensity > 0) {
        let activeChuteArea = 0;
        if (this.chuteState === "deploying") {
          activeChuteArea = chuteInfo.area * this.chuteDeployProgress;
        } else if (this.chuteState === "open") {
          activeChuteArea = chuteInfo.area;
        } else if (this.chuteState === "damaged") {
          activeChuteArea = chuteInfo.area * 0.55;
        }
        const effArea = POD_BASE_AREA + activeChuteArea;
        const dragAccelY = 0.5 * world.airDensity * DRAG_COEFF * effArea * this.vy * Math.abs(this.vy) / mass;
        ay -= dragAccelY;
        ax -= this.vx * (0.25 + 0.15 * world.airDensity);
        if (this.outcome === "flying") {
          ax += Math.sin(this.elapsedTime * 0.7) * world.windStrength;
        }
      } else {
        ax -= this.vx * 0.18;
      }
      this.thrusting = false;
      if (this.outcome === "flying" && input.thrust && this.fuel > 0) {
        this.thrusting = true;
        const fuelUse = dt / thruster.fuelSeconds;
        this.fuel = Math.max(0, this.fuel - fuelUse);
        ay -= thruster.thrustN / mass;
      }
      this.lateralDir = 0;
      if (this.outcome === "flying") {
        if (input.left && !input.right) this.lateralDir = -1;
        else if (input.right && !input.left) this.lateralDir = 1;
        const latAccel = 7200 / mass * 0.45;
        ax += this.lateralDir * latAccel;
      }
      this.vx += ax * dt;
      this.vy += ay * dt;
      this.vx = Math.max(-45, Math.min(45, this.vx));
      this.vy = Math.max(-28, Math.min(110, this.vy));
      this.x += this.vx * dt;
      this.altitude -= this.vy * dt;
      if (this.x < -CORRIDOR_HALF_WIDTH) {
        this.x = -CORRIDOR_HALF_WIDTH;
        this.vx = Math.abs(this.vx) * 0.4;
      } else if (this.x > CORRIDOR_HALF_WIDTH) {
        this.x = CORRIDOR_HALF_WIDTH;
        this.vx = -Math.abs(this.vx) * 0.4;
      }
      if (this.outcome === "flying") {
        const targetAngle = Math.max(-0.35, Math.min(0.35, this.vx * 0.016));
        this.angle += (targetAngle - this.angle) * Math.min(1, dt * 6);
      } else if (this.outcome === "bouncing") {
        this.angle += this.angularVel * dt;
      }
      for (const d of this.debris) {
        d.x += d.vx * dt;
        d.altitude -= d.vy * dt;
        d.angle += d.spin * dt;
        if (d.vx > 0 && d.x > CORRIDOR_HALF_WIDTH + 60) {
          d.x = -CORRIDOR_HALF_WIDTH - 40;
        } else if (d.vx < 0 && d.x < -CORRIDOR_HALF_WIDTH - 60) {
          d.x = CORRIDOR_HALF_WIDTH + 40;
        }
        if (!d.hit && this.outcome === "flying") {
          const dx = d.x - this.x;
          const dy = d.altitude - this.altitude;
          const dist = Math.hypot(dx, dy);
          if (dist < d.radius + 9) {
            d.hit = true;
            this.vx += Math.sign(d.vx || 1) * 14;
            this.vy += 4.2;
            this.angularVel += (d.vx > 0 ? 1 : -1) * 2.5;
            if (this.chuteState === "open") {
              this.chuteState = "damaged";
            }
            events.push({ type: "debris_hit" });
          } else if (dist < d.radius + 20 && Math.abs(dy) < 12) {
            if (d.id > 0) {
              d.id = -d.id;
              events.push({ type: "debris_graze" });
            }
          }
        }
      }
      if (this.altitude <= 0) {
        this.altitude = 0;
        const hitSpeed = Math.abs(this.vy);
        if (this.outcome === "flying") {
          this.impactSpeed = hitSpeed;
          const onPad = Math.abs(this.x) <= world.padHalfWidth;
          if (hitSpeed <= hullLimit && onPad) {
            this.vy = 0;
            this.vx *= 0.2;
            this.angle = 0;
            this.outcome = "success";
            this.result = this.buildResult("success", currentStreak);
            events.push({ type: "impact_soft", impactSpeed: hitSpeed });
            events.push({ type: "finished" });
          } else if (hitSpeed <= hullLimit && !onPad) {
            this.vy = 0;
            this.vx *= 0.25;
            this.outcome = "off_target";
            this.result = this.buildResult("off_target", currentStreak);
            events.push({ type: "impact_soft", impactSpeed: hitSpeed });
            events.push({ type: "finished" });
          } else {
            this.outcome = "bouncing";
            this.bounces = 1;
            this.vy = -Math.min(26, hitSpeed * 0.48);
            this.vx += (this.x >= 0 ? 1 : -1) * (8 + hitSpeed * 0.35);
            this.angularVel = (this.vx >= 0 ? 1 : -1) * (4.5 + hitSpeed * 0.12);
            this.chuteState = "stowed";
            events.push({ type: "impact_hard", impactSpeed: hitSpeed });
          }
        } else if (this.outcome === "bouncing") {
          if (this.vy > 4.5 && this.bounces < 3) {
            this.bounces++;
            this.vy = -this.vy * 0.42;
            this.vx *= 0.72;
            this.angularVel *= 0.7;
            events.push({ type: "impact_hard", impactSpeed: hitSpeed });
          } else {
            this.vy = 0;
            this.vx *= 0.85;
            this.angularVel *= 0.85;
            this.settleTimer += dt;
            if (this.settleTimer >= 0.45) {
              this.outcome = "crashed";
              this.result = this.buildResult("crashed", currentStreak);
              events.push({ type: "finished" });
            }
          }
        }
      }
      return events;
    }
    buildResult(outcome, currentStreak) {
      const world = WORLDS[this.config.worldId];
      const hullLimit = getHullLimit(this.config.hullLevel);
      const dist = Math.abs(this.x);
      const fuelPct = Math.round(this.fuel * 100);
      if (outcome === "success") {
        const baseScore = 500;
        const accuracyRatio = Math.max(0, 1 - dist / world.padHalfWidth);
        const accuracyBonus = Math.round(accuracyRatio * 300);
        const speedRatio = Math.max(0, Math.min(1, (32 - this.elapsedTime) / 18));
        const speedBonus = Math.round(speedRatio * 300);
        const fuelBonus = Math.round(this.fuel * 150);
        const multiplier = Number((1 + Math.min(2, currentStreak * 0.25)).toFixed(2));
        const totalScore = Math.round((baseScore + accuracyBonus + speedBonus + fuelBonus) * multiplier);
        const creditsEarned = Math.max(40, Math.round(totalScore * 0.22));
        let tip2 = "Clean telemetry! Try reducing canopy area or firing a late retro-burn for a faster Speed Bonus.";
        if (this.config.worldId === "moon") {
          tip2 = "Vacuum mastery! Without air resistance, only your retro-thrusters counter lunar gravity (1.62 m/s\xB2).";
        } else if (this.config.worldId === "mars") {
          tip2 = "Great Martian entry! Thin air slows you partway, and precision thrust seals the touchdown.";
        }
        return {
          outcome,
          impactSpeed: this.impactSpeed,
          hullLimit,
          distanceFromCenter: dist,
          elapsedTime: this.elapsedTime,
          fuelRemainingPct: fuelPct,
          baseScore,
          accuracyBonus,
          speedBonus,
          fuelBonus,
          multiplier,
          totalScore,
          creditsEarned,
          tip: tip2
        };
      }
      if (outcome === "off_target") {
        const totalScore = 150;
        const creditsEarned = 35;
        return {
          outcome,
          impactSpeed: this.impactSpeed,
          hullLimit,
          distanceFromCenter: dist,
          elapsedTime: this.elapsedTime,
          fuelRemainingPct: fuelPct,
          baseScore: 150,
          accuracyBonus: 0,
          speedBonus: 0,
          fuelBonus: 0,
          multiplier: 1,
          totalScore,
          creditsEarned,
          tip: "Safe touchdown speed, but you missed the illuminated landing pad! Use lateral micro-thrusters (A/D or \u25C0/\u25B6) to center your pod."
        };
      }
      let tip = `Impact velocity (${this.impactSpeed.toFixed(1)} m/s) exceeded your hull limit (${hullLimit.toFixed(1)} m/s), causing a hard bounce.`;
      if (world.airDensity === 0) {
        tip = `Lunar vacuum has zero air drag \u2014 parachutes cannot slow you down! Hold RETRO THRUST before touchdown to drop below ${hullLimit.toFixed(1)} m/s.`;
      } else if (this.config.chutePreset === "none" || this.config.chutePreset === "small") {
        tip = `Increase parachute canopy surface area to lower terminal velocity, or fire retro-thrusters right before impact!`;
      } else {
        tip = `Impact (${this.impactSpeed.toFixed(1)} m/s) exceeded hull limit (${hullLimit.toFixed(1)} m/s). Lighten pod mass, use a larger canopy, fire retro-thrusters, or upgrade Reinforced Hull!`;
      }
      return {
        outcome: "crashed",
        impactSpeed: this.impactSpeed,
        hullLimit,
        distanceFromCenter: dist,
        elapsedTime: this.elapsedTime,
        fuelRemainingPct: fuelPct,
        baseScore: 0,
        accuracyBonus: 0,
        speedBonus: 0,
        fuelBonus: 0,
        multiplier: 1,
        totalScore: 0,
        creditsEarned: 15,
        // small salvage credit so player never gets stuck
        tip
      };
    }
  };

  // src/platform.ts
  var SAVE_KEY = "gdo_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function readFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function writeFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedWorlds: [] };
    }
    const obj = raw;
    const validWorlds = ["moon", "mars", "earth"];
    const completedWorlds = Array.isArray(obj.completedWorlds) ? obj.completedWorlds.filter((w) => validWorlds.includes(w)) : [];
    return {
      schemaVersion: 1,
      credits: typeof obj.credits === "number" && Number.isFinite(obj.credits) ? Math.max(0, Math.floor(obj.credits)) : 0,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      bestStreak: typeof obj.bestStreak === "number" && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
      hullLevel: typeof obj.hullLevel === "number" && Number.isFinite(obj.hullLevel) ? Math.min(4, Math.max(1, Math.floor(obj.hullLevel))) : 1,
      thrusterLevel: typeof obj.thrusterLevel === "number" && Number.isFinite(obj.thrusterLevel) ? Math.min(4, Math.max(1, Math.floor(obj.thrusterLevel))) : 1,
      completedWorlds,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 1200));
        const raw = await Promise.race([storage.get(SAVE_KEY, void 0), timeout]);
        if (raw) return sanitizeSave(raw);
      } catch {
      }
    }
    return sanitizeSave(readFallback(SAVE_KEY));
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    writeFallback(SAVE_KEY, clean);
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function triggerHaptic(ms) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/ui.ts
  var GameUI = class {
    titleScreen = document.getElementById("title-screen");
    titleRecord = document.getElementById("title-record");
    btnStart = document.getElementById("btn-start-game");
    topBar = document.getElementById("top-bar");
    hudRank = document.getElementById("hud-rank");
    hudStreak = document.getElementById("hud-streak");
    hudScore = document.getElementById("hud-score");
    btnAbort = document.getElementById("btn-abort");
    btnMute = document.getElementById("btn-mute");
    prepPanel = document.getElementById("prep-panel");
    prepCredits = document.getElementById("prep-credits");
    prepWorldMeta = document.getElementById("prep-world-meta");
    prepWorldBrief = document.getElementById("prep-world-brief");
    prepMassVal = document.getElementById("prep-mass-val");
    prepChuteVal = document.getElementById("prep-chute-val");
    predVt = document.getElementById("pred-vt");
    predHull = document.getElementById("pred-hull");
    predStatus = document.getElementById("pred-status");
    btnUpgHull = document.getElementById("btn-upg-hull");
    btnUpgThruster = document.getElementById("btn-upg-thruster");
    btnLaunch = document.getElementById("btn-launch-drop");
    telemetryHud = document.getElementById("telemetry-hud");
    teleAlt = document.getElementById("tele-alt");
    teleVel = document.getElementById("tele-vel");
    teleVt = document.getElementById("tele-vt");
    teleHull = document.getElementById("tele-hull");
    teleChute = document.getElementById("tele-chute");
    teleTime = document.getElementById("tele-time");
    teleFuelPct = document.getElementById("tele-fuel-pct");
    teleFuelBar = document.getElementById("tele-fuel-bar");
    flightControls = document.getElementById("flight-controls");
    flightHint = document.getElementById("flight-hint");
    btnLeft = document.getElementById("btn-left");
    btnRight = document.getElementById("btn-right");
    btnChute = document.getElementById("btn-chute");
    btnThrust = document.getElementById("btn-thrust");
    resultOverlay = document.getElementById("result-overlay");
    resultTitle = document.getElementById("result-title");
    resultGrid = document.getElementById("result-grid");
    resultTip = document.getElementById("result-tip");
    btnReconfig = document.getElementById("btn-reconfig");
    btnRetry = document.getElementById("btn-retry");
    handlers;
    constructor(handlers) {
      this.handlers = handlers;
      this.bindEvents();
      this.updateControlHint();
    }
    updateControlHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.flightHint.textContent = "HOLD RETRO THRUST \xB7 TAP \u25C0/\u25B6 TO DODGE";
      } else {
        this.flightHint.textContent = "SPACE / W: RETRO THRUST \xB7 A / D: STEER \xB7 P: CHUTE";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.handlers.onStartGame());
      this.btnLaunch.addEventListener("click", () => this.handlers.onLaunchDrop());
      this.btnAbort.addEventListener("click", () => this.handlers.onAbortToPrep());
      this.btnReconfig.addEventListener("click", () => this.handlers.onAbortToPrep());
      this.btnRetry.addEventListener("click", () => this.handlers.onRetryDrop());
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
      this.btnUpgHull.addEventListener("click", () => this.handlers.onUpgradeHull());
      this.btnUpgThruster.addEventListener("click", () => this.handlers.onUpgradeThruster());
      document.querySelectorAll("#world-selector .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const w = btn.dataset.world;
          if (w) this.handlers.onSelectWorld(w);
        });
      });
      document.querySelectorAll("#mass-selector .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = btn.dataset.mass;
          if (m) this.handlers.onSelectMass(m);
        });
      });
      document.querySelectorAll("#chute-selector .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = btn.dataset.chute;
          if (c) this.handlers.onSelectChute(c);
        });
      });
      const bindHold = (el, ctrl) => {
        const down = (e) => {
          e.preventDefault();
          el.classList.add("pressed");
          this.handlers.onTouchControl(ctrl, true);
        };
        const up = (e) => {
          e.preventDefault();
          el.classList.remove("pressed");
          this.handlers.onTouchControl(ctrl, false);
        };
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointerleave", up);
        el.addEventListener("pointercancel", up);
      };
      bindHold(this.btnLeft, "left");
      bindHold(this.btnRight, "right");
      bindHold(this.btnThrust, "thrust");
      this.btnChute.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.btnChute.classList.add("pressed");
        this.handlers.onTouchControl("chute", true);
      });
      this.btnChute.addEventListener("pointerup", () => {
        this.btnChute.classList.remove("pressed");
        this.handlers.onTouchControl("chute", false);
      });
    }
    setScreen(screen) {
      this.titleScreen.classList.toggle("hidden", screen !== "title");
      this.topBar.classList.toggle("hidden", screen === "title");
      this.prepPanel.classList.toggle("hidden", screen !== "prep");
      this.telemetryHud.classList.toggle("hidden", screen !== "playing");
      this.flightControls.classList.toggle("hidden", screen !== "playing");
      this.btnAbort.classList.toggle("hidden", screen !== "playing");
      this.resultOverlay.classList.toggle("hidden", screen !== "result");
    }
    updateMuteButton(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    updateHeader(score, streak, save) {
      const rank = getAgencyRank(Math.max(streak, save.bestStreak));
      this.hudRank.textContent = rank;
      this.hudStreak.textContent = `STREAK: ${streak}`;
      this.hudScore.textContent = `SCORE: ${score}`;
      this.titleRecord.textContent = `RANK: ${rank} \xB7 BEST SCORE: ${save.highScore}`;
    }
    updatePrep(config, save) {
      const world = WORLDS[config.worldId];
      const mass = MASS_PRESETS[config.massPreset];
      const chute = CHUTE_PRESETS[config.chutePreset];
      this.prepCredits.textContent = `${save.credits} CR`;
      this.prepWorldMeta.textContent = `g = ${world.gravity.toFixed(2)} m/s\xB2 \xB7 \u03C1 = ${world.airDensity.toFixed(2)}`;
      this.prepWorldBrief.textContent = world.brief;
      this.prepMassVal.textContent = `${mass.kg} kg`;
      this.prepChuteVal.textContent = `${chute.area} m\xB2`;
      document.querySelectorAll("#world-selector .seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.world === config.worldId);
      });
      document.querySelectorAll("#mass-selector .seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mass === config.massPreset);
      });
      document.querySelectorAll("#chute-selector .seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.chute === config.chutePreset);
      });
      const vt = computeTerminalVelocity(config, chute.area > 0);
      const hullLimit = getHullLimit(save.hullLevel);
      this.predHull.textContent = `${hullLimit.toFixed(1)} m/s`;
      if (!Number.isFinite(vt)) {
        this.predVt.textContent = "\u221E (VACUUM)";
        this.predStatus.textContent = "USE RETRO";
        this.predStatus.className = "status-chip chip-warn";
      } else {
        this.predVt.textContent = `${vt.toFixed(1)} m/s`;
        if (vt <= hullLimit) {
          this.predStatus.textContent = "SAFE";
          this.predStatus.className = "status-chip chip-safe";
        } else if (vt <= hullLimit * 1.6) {
          this.predStatus.textContent = "RETRO REQ";
          this.predStatus.className = "status-chip chip-warn";
        } else {
          this.predStatus.textContent = "TOO FAST";
          this.predStatus.className = "status-chip chip-danger";
        }
      }
      const nextHull = HULL_UPGRADES[save.hullLevel];
      if (nextHull) {
        const strong = this.btnUpgHull.querySelector("strong");
        const span = this.btnUpgHull.querySelector("span");
        strong.textContent = `HULL Lv.${save.hullLevel} \u2192 ${nextHull.level}`;
        span.textContent = `Limit ${nextHull.maxImpactSpeed.toFixed(1)} m/s \xB7 ${nextHull.cost} CR`;
        this.btnUpgHull.disabled = save.credits < nextHull.cost;
      } else {
        const strong = this.btnUpgHull.querySelector("strong");
        const span = this.btnUpgHull.querySelector("span");
        strong.textContent = `HULL MAX (Lv.4)`;
        span.textContent = `Limit ${hullLimit.toFixed(1)} m/s`;
        this.btnUpgHull.disabled = true;
      }
      const nextThruster = THRUSTER_UPGRADES[save.thrusterLevel];
      if (nextThruster) {
        const strong = this.btnUpgThruster.querySelector("strong");
        const span = this.btnUpgThruster.querySelector("span");
        strong.textContent = `RETRO Lv.${save.thrusterLevel} \u2192 ${nextThruster.level}`;
        span.textContent = `${nextThruster.fuelSeconds.toFixed(1)}s Fuel \xB7 ${nextThruster.cost} CR`;
        this.btnUpgThruster.disabled = save.credits < nextThruster.cost;
      } else {
        const strong = this.btnUpgThruster.querySelector("strong");
        const span = this.btnUpgThruster.querySelector("span");
        strong.textContent = `RETRO MAX (Lv.4)`;
        span.textContent = `Max Thrust & Fuel`;
        this.btnUpgThruster.disabled = true;
      }
    }
    updateTelemetry(sim) {
      const hullLimit = getHullLimit(sim.config.hullLevel);
      const vt = sim.getCurrentTerminalVelocity();
      const speed = Math.max(0, sim.vy);
      this.teleAlt.textContent = `${sim.altitude.toFixed(1)} m`;
      this.teleVel.textContent = `${speed.toFixed(1)} m/s`;
      if (speed <= hullLimit) {
        this.teleVel.style.color = "#4ade80";
      } else if (speed <= hullLimit * 1.45) {
        this.teleVel.style.color = "#fbbf24";
      } else {
        this.teleVel.style.color = "#f87171";
      }
      this.teleVt.textContent = Number.isFinite(vt) ? `${vt.toFixed(1)} m/s` : "\u221E VACUUM";
      this.teleHull.textContent = `${hullLimit.toFixed(1)} m/s`;
      this.teleTime.textContent = `${sim.elapsedTime.toFixed(1)} s`;
      const fuelPct = Math.round(sim.fuel * 100);
      this.teleFuelPct.textContent = `${fuelPct}%`;
      this.teleFuelBar.style.width = `${fuelPct}%`;
      const hasChute = CHUTE_PRESETS[sim.config.chutePreset].area > 0;
      if (!hasChute) {
        this.teleChute.textContent = "NONE";
        this.teleChute.style.color = "#94a3b8";
        this.btnChute.disabled = true;
      } else if (sim.chuteState === "stowed") {
        this.teleChute.textContent = `ARMED @${AUTO_CHUTE_ALTITUDE}m`;
        this.teleChute.style.color = "#38bdf8";
        this.btnChute.disabled = false;
      } else if (sim.chuteState === "limp_vacuum") {
        this.teleChute.textContent = "VACUUM (0 DRAG)";
        this.teleChute.style.color = "#f59e0b";
        this.btnChute.disabled = true;
      } else if (sim.chuteState === "damaged") {
        this.teleChute.textContent = "DAMAGED (55%)";
        this.teleChute.style.color = "#f87171";
        this.btnChute.disabled = true;
      } else {
        this.teleChute.textContent = "DEPLOYED";
        this.teleChute.style.color = "#4ade80";
        this.btnChute.disabled = true;
      }
    }
    showResult(result, streak) {
      const sealBox = document.getElementById("agency-seal-box");
      const sealLabel = document.getElementById("agency-seal-label");
      if (result.outcome === "success") {
        this.resultTitle.textContent = "PINPOINT TOUCHDOWN";
        this.resultTitle.style.color = "#4ade80";
        this.btnRetry.textContent = "NEXT DROP";
        if (sealBox && sealLabel) {
          sealLabel.textContent = `${getAgencyRank(streak)} \xB7 APPROVED`;
          sealBox.classList.remove("hidden", "slamming");
          void sealBox.offsetWidth;
          sealBox.classList.add("slamming");
        }
      } else if (result.outcome === "off_target") {
        this.resultTitle.textContent = "OFF-TARGET LANDING";
        this.resultTitle.style.color = "#fbbf24";
        this.btnRetry.textContent = "RETRY DROP";
        sealBox?.classList.add("hidden");
      } else {
        this.resultTitle.textContent = "HULL IMPACT EXCEEDED";
        this.resultTitle.style.color = "#f87171";
        this.btnRetry.textContent = "RETRY DROP";
        sealBox?.classList.add("hidden");
      }
      const rows = [
        ["Impact Velocity", `${result.impactSpeed.toFixed(1)} m/s (Limit ${result.hullLimit.toFixed(1)})`],
        ["Pad Offset", `${result.distanceFromCenter.toFixed(1)} m`],
        ["Descent Time", `${result.elapsedTime.toFixed(1)} s`],
        ["Pinpoint Bonus", `+${result.accuracyBonus}`],
        ["Speed Bonus", `+${result.speedBonus}`],
        ["Fuel Bonus", `+${result.fuelBonus}`],
        ["Streak Multiplier", `\xD7${result.multiplier.toFixed(2)} (${getAgencyRank(streak)})`],
        ["Total Score", `${result.totalScore}`],
        ["Credits Earned", `+${result.creditsEarned} CR`]
      ];
      this.resultGrid.innerHTML = rows.map(
        ([k, v]) => `<span style="color:#94a3b8">${k}</span><span style="font-weight:700;text-align:right">${v}</span>`
      ).join("");
      this.resultTip.textContent = result.tip;
      this.setScreen("result");
    }
  };

  // src/scenes/ObservatoryScene.ts
  var ObservatoryScene = class extends import_phaser.default.Scene {
    ui;
    audio;
    sim;
    save = { ...DEFAULT_SAVE, completedWorlds: [] };
    config = {
      worldId: "earth",
      massPreset: "medium",
      chutePreset: "medium",
      hullLevel: 1,
      thrusterLevel: 1
    };
    screen = "title";
    sessionScore = 0;
    streak = 0;
    dropSeed = 101;
    paused = false;
    // Visual objects
    bgImage;
    padSprite;
    podSprite;
    canopySprite;
    sealSprite;
    sealBanner;
    vacuumCallout;
    rulerGfx;
    fxGfx;
    debrisSprites = /* @__PURE__ */ new Map();
    // Lightweight particle pool
    particles = [];
    // Input state
    keys;
    touchInput = {
      left: false,
      right: false,
      thrust: false,
      deployChute: false
    };
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    groundY = 580;
    skyTopY = 86;
    centerX = 640;
    metersToPxX = 3.2;
    accumulator = 0;
    titleBobTime = 0;
    unsubscribeAutoSave = null;
    boundResize = null;
    constructor() {
      super({ key: "ObservatoryScene" });
    }
    preload() {
      this.load.image("bg_moon", "assets/backgrounds/bg_moon.png");
      this.load.image("bg_mars", "assets/backgrounds/bg_mars.png");
      this.load.image("bg_earth", "assets/backgrounds/bg_earth.png");
      this.load.image("pod", "assets/sprites/pod.png");
      this.load.image("canopy", "assets/sprites/canopy.png");
      this.load.image("debris", "assets/sprites/debris.png");
      this.load.image("pad", "assets/sprites/pad.png");
      this.load.image("seal", "assets/sprites/seal.png");
    }
    create() {
      this.screen = "title";
      this.sessionScore = 0;
      this.streak = 0;
      this.paused = false;
      this.accumulator = 0;
      this.titleBobTime = 0;
      this.particles = [];
      this.debrisSprites.clear();
      this.audio = new AudioManager(false);
      this.audio.init();
      this.sim = new DropSim(this.config, this.dropSeed);
      this.bgImage = this.add.image(0, 0, WORLDS[this.config.worldId].bgKey).setOrigin(0.5, 0.8);
      this.rulerGfx = this.add.graphics().setDepth(5);
      this.padSprite = this.add.image(0, 0, "pad").setOrigin(0.5, 0.72).setDepth(6);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.canopySprite = this.add.image(0, 0, "canopy").setOrigin(0.5, 0.96).setDepth(9).setVisible(false);
      this.podSprite = this.add.image(0, 0, "pod").setOrigin(0.5, 0.82).setDepth(10);
      this.vacuumCallout = this.add.text(0, 0, "VACUUM: 0 DRAG!", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        color: "#fbbf24",
        backgroundColor: "rgba(9, 16, 29, 0.86)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1).setDepth(14).setVisible(false);
      this.sealSprite = this.add.image(0, 0, "seal").setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
      this.sealBanner = this.add.text(0, 0, "AGENCY APPROVED", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "20px",
        color: "#fde68a",
        stroke: "#09101d",
        strokeThickness: 5
      }).setOrigin(0.5, 0).setDepth(21).setVisible(false);
      if (this.input.keyboard) {
        this.keys = {
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          p: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.P),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
          r: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R)
        };
      }
      this.ui = new GameUI({
        onStartGame: () => this.enterPrep(),
        onSelectWorld: (w) => this.selectWorld(w),
        onSelectMass: (m) => this.selectMass(m),
        onSelectChute: (c) => this.selectChute(c),
        onUpgradeHull: () => this.upgradeHull(),
        onUpgradeThruster: () => this.upgradeThruster(),
        onLaunchDrop: () => this.launchDrop(),
        onAbortToPrep: () => this.enterPrep(),
        onRetryDrop: () => this.launchDrop(),
        onToggleMute: () => this.toggleMute(),
        onTouchControl: (ctrl, active) => {
          this.audio.unlock();
          if (ctrl === "chute") this.touchInput.deployChute = active;
          else this.touchInput[ctrl] = active;
        }
      });
      this.ui.setScreen("title");
      this.ui.updateHeader(this.sessionScore, this.streak, this.save);
      this.ui.updatePrep(this.config, this.save);
      this.layout(this.scale.width, this.scale.height);
      this.boundResize = (size) => {
        this.layout(size.width, size.height);
      };
      this.scale.on("resize", this.boundResize);
      void loadSaveData().then((loaded) => {
        this.save = loaded;
        this.config.hullLevel = loaded.hullLevel;
        this.config.thrusterLevel = loaded.thrusterLevel;
        this.audio.setMuted(loaded.muted);
        this.ui.updateMuteButton(loaded.muted);
        this.ui.updateHeader(this.sessionScore, this.streak, this.save);
        this.ui.updatePrep(this.config, this.save);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
          this.boundResize = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
        this.audio.setThruster(false);
      });
      this.registerWindowHandle();
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 3,
          streak: 0,
          credits: 0,
          world: this.config.worldId,
          player: {
            x: 0,
            altitude: START_ALTITUDE,
            vx: 0,
            vy: 0,
            fuel: 1,
            chuteState: "stowed",
            outcome: "flying"
          }
        },
        sim: (seconds) => {
          if (this.screen === "prep") {
            this.launchDrop();
          }
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderScene();
        },
        pause: () => {
          this.paused = true;
          this.audio.setThruster(false);
        },
        resume: () => {
          this.paused = false;
        },
        launchDrop: () => this.launchDrop(),
        selectWorld: (w) => this.selectWorld(w)
      };
      this.syncWindowState();
    }
    syncWindowState() {
      if (!window.game) return;
      const st = window.game.state;
      st.screen = this.screen === "title" ? "title" : "playing";
      st.score = this.sessionScore;
      st.streak = this.streak;
      st.credits = this.save.credits;
      st.world = this.config.worldId;
      st.player = {
        x: Number(this.sim.x.toFixed(2)),
        altitude: Number(this.sim.altitude.toFixed(2)),
        vx: Number(this.sim.vx.toFixed(2)),
        vy: Number(this.sim.vy.toFixed(2)),
        fuel: Number(this.sim.fuel.toFixed(2)),
        chuteState: this.sim.chuteState,
        outcome: this.sim.outcome
      };
    }
    layout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      this.groundY = Math.round(this.viewH * 0.89);
      this.skyTopY = Math.round(Math.max(58, this.viewH * 0.13));
      const isWide = this.viewW >= 780;
      this.centerX = isWide ? Math.round(this.viewW * 0.42) : Math.round(this.viewW * 0.46);
      const usableHalfW = Math.max(120, Math.min(this.centerX - 48, this.viewW * 0.38));
      this.metersToPxX = usableHalfW / CORRIDOR_HALF_WIDTH;
      const bgW = this.bgImage.width || 2048;
      const bgH = this.bgImage.height || 1024;
      const scale = Math.max(this.viewW / bgW, this.viewH * 1.06 / bgH);
      this.bgImage.setOrigin(0.5, 1);
      this.bgImage.setScale(scale);
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH);
      const world = WORLDS[this.config.worldId];
      const padPxWidth = Math.max(96, world.padHalfWidth * 2 * this.metersToPxX * 1.35);
      const padScale = padPxWidth / 384;
      this.padSprite.setOrigin(0.5, 0.88);
      this.padSprite.setScale(padScale);
      this.padSprite.setPosition(this.centerX, this.groundY + 12);
      const podScale = Math.max(0.18, Math.min(0.32, this.viewH / 2350));
      this.podSprite.setScale(podScale);
      const sealX = this.viewW >= 720 ? this.viewW * 0.3 : this.viewW * 0.5;
      const sealY = this.viewW >= 720 ? this.viewH * 0.46 : this.viewH * 0.24;
      this.sealSprite.setPosition(sealX, sealY);
      this.sealBanner.setPosition(sealX, sealY + Math.min(115, this.viewH * 0.19));
      this.renderScene();
    }
    enterPrep() {
      this.audio.unlock();
      this.audio.play("ui_click");
      this.audio.setThruster(false);
      this.screen = "prep";
      this.sealSprite.setVisible(false);
      this.sealBanner.setVisible(false);
      this.vacuumCallout.setVisible(false);
      this.clearDebrisSprites();
      this.sim.reset(this.config, this.dropSeed);
      this.ui.setScreen("prep");
      this.ui.updatePrep(this.config, this.save);
      this.ui.updateHeader(this.sessionScore, this.streak, this.save);
      this.layout(this.viewW, this.viewH);
      this.syncWindowState();
    }
    selectWorld(worldId) {
      this.audio.unlock();
      this.audio.play("ui_click");
      this.config.worldId = worldId;
      this.bgImage.setTexture(WORLDS[worldId].bgKey);
      this.sim.reset(this.config, this.dropSeed);
      this.ui.updatePrep(this.config, this.save);
      this.layout(this.viewW, this.viewH);
      this.syncWindowState();
    }
    selectMass(mass) {
      this.audio.unlock();
      this.audio.play("ui_click");
      this.config.massPreset = mass;
      this.ui.updatePrep(this.config, this.save);
    }
    selectChute(chute) {
      this.audio.unlock();
      this.audio.play("ui_click");
      this.config.chutePreset = chute;
      this.ui.updatePrep(this.config, this.save);
    }
    upgradeHull() {
      this.audio.unlock();
      const next = HULL_UPGRADES[this.save.hullLevel];
      if (!next || this.save.credits < next.cost) return;
      this.save.credits -= next.cost;
      this.save.hullLevel = next.level;
      this.config.hullLevel = next.level;
      this.audio.play("seal");
      this.ui.updatePrep(this.config, this.save);
      void persistSaveData(this.save);
    }
    upgradeThruster() {
      this.audio.unlock();
      const next = THRUSTER_UPGRADES[this.save.thrusterLevel];
      if (!next || this.save.credits < next.cost) return;
      this.save.credits -= next.cost;
      this.save.thrusterLevel = next.level;
      this.config.thrusterLevel = next.level;
      this.audio.play("seal");
      this.ui.updatePrep(this.config, this.save);
      void persistSaveData(this.save);
    }
    toggleMute() {
      this.audio.unlock();
      const nextMuted = !this.audio.isMuted();
      this.audio.setMuted(nextMuted);
      this.save.muted = nextMuted;
      this.ui.updateMuteButton(nextMuted);
      void persistSaveData(this.save);
    }
    launchDrop() {
      this.audio.unlock();
      this.audio.play("launch");
      this.dropSeed = (this.dropSeed + 7919) % 1e5;
      this.config.hullLevel = this.save.hullLevel;
      this.config.thrusterLevel = this.save.thrusterLevel;
      this.sim.reset(this.config, this.dropSeed);
      this.screen = "playing";
      this.particles = [];
      this.sealSprite.setVisible(false);
      this.sealBanner.setVisible(false);
      this.vacuumCallout.setVisible(false);
      this.touchInput = { left: false, right: false, thrust: false, deployChute: false };
      this.syncDebrisSprites();
      this.ui.setScreen("playing");
      this.ui.updateTelemetry(this.sim);
      this.layout(this.viewW, this.viewH);
      this.syncWindowState();
    }
    clearDebrisSprites() {
      this.debrisSprites.forEach((s) => s.destroy());
      this.debrisSprites.clear();
    }
    syncDebrisSprites() {
      this.clearDebrisSprites();
      const debrisScale = Math.max(0.14, Math.min(0.24, this.viewH / 3200));
      for (const d of this.sim.debris) {
        const sprite = this.add.image(0, 0, "debris").setScale(debrisScale).setDepth(9);
        this.debrisSprites.set(Math.abs(d.id), sprite);
      }
    }
    readInput() {
      let gpLeft = false;
      let gpRight = false;
      let gpThrust = false;
      let gpChute = false;
      try {
        const pads = navigator.getGamepads?.();
        const pad = pads?.[0];
        if (pad) {
          if ((pad.axes[0] ?? 0) < -0.3 || pad.buttons[14]?.pressed) gpLeft = true;
          if ((pad.axes[0] ?? 0) > 0.3 || pad.buttons[15]?.pressed) gpRight = true;
          if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) gpThrust = true;
          if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) gpChute = true;
        }
      } catch {
      }
      const kb = this.keys;
      return {
        left: Boolean(this.touchInput.left || gpLeft || kb?.left.isDown || kb?.a.isDown),
        right: Boolean(this.touchInput.right || gpRight || kb?.right.isDown || kb?.d.isDown),
        thrust: Boolean(this.touchInput.thrust || gpThrust || kb?.space.isDown || kb?.w.isDown || kb?.up.isDown),
        deployChute: Boolean(this.touchInput.deployChute || gpChute || kb?.p.isDown || kb?.s.isDown || kb?.down.isDown)
      };
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      if (this.screen === "prep" && this.keys && import_phaser.default.Input.Keyboard.JustDown(this.keys.enter)) {
        this.launchDrop();
        return;
      }
      if (this.screen === "result" && this.keys && (import_phaser.default.Input.Keyboard.JustDown(this.keys.r) || import_phaser.default.Input.Keyboard.JustDown(this.keys.enter))) {
        this.launchDrop();
        return;
      }
      if (this.screen === "playing") {
        this.accumulator += dt;
        const fixedDt = 1 / 60;
        while (this.accumulator >= fixedDt) {
          this.stepSimulation(fixedDt);
          this.accumulator -= fixedDt;
        }
        this.ui.updateTelemetry(this.sim);
      } else {
        this.titleBobTime += dt;
        this.audio.setThruster(false);
      }
      this.updateParticles(dt);
      this.renderScene();
      this.syncWindowState();
    }
    stepSimulation(dt) {
      if (this.screen !== "playing") return;
      const input = this.readInput();
      const events = this.sim.step(dt, input, this.streak);
      this.audio.setThruster(this.sim.thrusting);
      if (this.sim.thrusting) {
        const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
        for (let i = 0; i < 2; i++) {
          this.particles.push({
            x: podPx.x + (Math.random() - 0.5) * 12,
            y: podPx.y + 4,
            vx: (Math.random() - 0.5) * 35,
            vy: 110 + Math.random() * 80,
            life: 0.28,
            maxLife: 0.28,
            size: 4 + Math.random() * 4,
            color: Math.random() > 0.4 ? 16096779 : 3718648
          });
        }
      }
      if (this.sim.lateralDir !== 0 && this.sim.outcome === "flying") {
        const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
        this.particles.push({
          x: podPx.x - this.sim.lateralDir * 16,
          y: podPx.y - 20,
          vx: -this.sim.lateralDir * (60 + Math.random() * 30),
          vy: (Math.random() - 0.5) * 20,
          life: 0.18,
          maxLife: 0.18,
          size: 3,
          color: 14742270
        });
      }
      for (const ev of events) {
        if (ev.type === "chute_deploy") {
          this.audio.play("chute");
          triggerHaptic(18);
        } else if (ev.type === "chute_vacuum") {
          this.audio.play("chute");
          this.vacuumCallout.setVisible(true);
        } else if (ev.type === "debris_graze") {
          this.audio.play("debris");
        } else if (ev.type === "debris_hit") {
          this.audio.play("impact_hard");
          this.cameras.main.shake(180, 8e-3);
          triggerHaptic(35);
          const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
          this.spawnBurst(podPx.x, podPx.y - 16, 16498468, 14);
        } else if (ev.type === "impact_soft") {
          this.audio.play("impact_soft");
          triggerHaptic(22);
          const podPx = this.worldToScreen(this.sim.x, 0);
          this.spawnBurst(podPx.x, podPx.y, WORLDS[this.config.worldId].dustColor, 16);
        } else if (ev.type === "impact_hard") {
          this.audio.play("impact_hard");
          this.cameras.main.shake(220, 0.012);
          triggerHaptic(45);
          const podPx = this.worldToScreen(this.sim.x, 0);
          this.spawnBurst(podPx.x, podPx.y, 15680580, 18);
          this.spawnBurst(podPx.x, podPx.y, WORLDS[this.config.worldId].dustColor, 12);
        } else if (ev.type === "finished" && this.sim.result) {
          this.finishDrop();
        }
      }
    }
    finishDrop() {
      const res = this.sim.result;
      if (!res) return;
      this.audio.setThruster(false);
      this.screen = "result";
      if (res.outcome === "success") {
        this.streak += 1;
        this.sessionScore += res.totalScore;
        this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
        this.save.highScore = Math.max(this.save.highScore, this.sessionScore);
        if (!this.save.completedWorlds.includes(this.config.worldId)) {
          this.save.completedWorlds.push(this.config.worldId);
        }
        this.triggerAgencySealSlam();
      } else {
        this.streak = 0;
      }
      this.save.credits += res.creditsEarned;
      void persistSaveData(this.save);
      this.ui.updateHeader(this.sessionScore, this.streak, this.save);
      this.ui.showResult(res, this.streak);
      this.syncWindowState();
    }
    triggerAgencySealSlam() {
      this.audio.play("seal");
      this.cameras.main.shake(140, 9e-3);
      triggerHaptic(30);
      const burstX = this.viewW >= 720 ? this.viewW * 0.3 : this.viewW * 0.5;
      const burstY = this.viewW >= 720 ? this.viewH * 0.46 : this.viewH * 0.3;
      this.spawnBurst(burstX, burstY, 3718648, 20);
      this.spawnBurst(burstX, burstY, 16498468, 16);
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          size: 3 + Math.random() * 4,
          color
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
      }
    }
    worldToScreen(xMeters, altMeters) {
      const px = this.centerX + xMeters * this.metersToPxX;
      const normAlt = Math.max(0, Math.min(1, altMeters / START_ALTITUDE));
      const py = this.groundY - normAlt * (this.groundY - this.skyTopY);
      return { x: px, y: py };
    }
    renderScene() {
      const world = WORLDS[this.config.worldId];
      const normAlt = this.screen === "playing" ? this.sim.altitude / START_ALTITUDE : 1;
      this.bgImage.setY(this.viewH + (1 - normAlt) * 8);
      this.rulerGfx.clear();
      const rulerX = 24;
      this.rulerGfx.lineStyle(1.5, 3718648, 0.42);
      this.rulerGfx.lineBetween(rulerX, this.skyTopY, rulerX, this.groundY);
      for (let alt = 0; alt <= START_ALTITUDE; alt += 60) {
        const pt = this.worldToScreen(0, alt);
        this.rulerGfx.lineStyle(1.5, 3718648, 0.55);
        this.rulerGfx.lineBetween(rulerX - 6, pt.y, rulerX + 6, pt.y);
      }
      if (CHUTE_PRESETS[this.config.chutePreset].area > 0 && world.airDensity > 0) {
        const chuteY = this.worldToScreen(0, AUTO_CHUTE_ALTITUDE).y;
        this.rulerGfx.lineStyle(1.5, 16096779, 0.42);
        for (let x = rulerX + 12; x < this.centerX + CORRIDOR_HALF_WIDTH * this.metersToPxX; x += 18) {
          this.rulerGfx.lineBetween(x, chuteY, x + 9, chuteY);
        }
      }
      const padHalfPx = world.padHalfWidth * this.metersToPxX;
      this.rulerGfx.lineStyle(1.5, 2278750, 0.35);
      this.rulerGfx.lineBetween(this.centerX - padHalfPx, this.groundY - 4, this.centerX - padHalfPx, this.groundY - 72);
      this.rulerGfx.lineBetween(this.centerX + padHalfPx, this.groundY - 4, this.centerX + padHalfPx, this.groundY - 72);
      const podPos = this.screen === "playing" || this.screen === "result" ? this.worldToScreen(this.sim.x, this.sim.altitude) : {
        x: this.centerX,
        y: this.skyTopY + 34 + Math.sin(this.titleBobTime * 2.2) * 8
      };
      this.podSprite.setPosition(podPos.x, podPos.y);
      this.podSprite.setRotation(this.screen === "playing" || this.screen === "result" ? this.sim.angle : Math.sin(this.titleBobTime * 1.4) * 0.04);
      this.rulerGfx.fillStyle(16096779, 0.95);
      this.rulerGfx.fillTriangle(rulerX + 10, podPos.y, rulerX + 20, podPos.y - 5, rulerX + 20, podPos.y + 5);
      const chutePreset = CHUTE_PRESETS[this.config.chutePreset];
      if (this.screen === "playing" && chutePreset.area > 0 && this.sim.chuteState !== "stowed") {
        const baseScale = this.podSprite.scale * 1.35 * chutePreset.scale;
        const bloom = Math.max(0.15, this.sim.chuteDeployProgress);
        this.canopySprite.setVisible(true);
        this.canopySprite.setPosition(podPos.x, podPos.y - this.podSprite.displayHeight * 0.72);
        if (this.sim.chuteState === "limp_vacuum") {
          this.canopySprite.setScale(baseScale * 0.45 * bloom, baseScale * 0.85 * bloom);
          this.canopySprite.setRotation(0.85 + Math.sin(this.sim.elapsedTime * 5) * 0.12);
          this.canopySprite.setAlpha(0.75);
          this.vacuumCallout.setPosition(podPos.x, podPos.y - this.podSprite.displayHeight * 1.55);
        } else {
          this.canopySprite.setScale(baseScale * bloom, baseScale * (0.75 + 0.25 * bloom));
          this.canopySprite.setRotation(this.sim.angle * 0.7 + Math.sin(this.sim.elapsedTime * 3.5) * 0.04);
          this.canopySprite.setAlpha(this.sim.chuteState === "damaged" ? 0.65 : 1);
        }
      } else {
        this.canopySprite.setVisible(false);
      }
      this.fxGfx.clear();
      if (this.screen === "playing" && this.sim.thrusting) {
        const flameLen = 24 + Math.random() * 18;
        this.fxGfx.fillStyle(16096779, 0.88);
        this.fxGfx.fillTriangle(
          podPos.x - 10,
          podPos.y - 2,
          podPos.x + 10,
          podPos.y - 2,
          podPos.x,
          podPos.y + flameLen
        );
        this.fxGfx.fillStyle(3718648, 0.92);
        this.fxGfx.fillTriangle(
          podPos.x - 5,
          podPos.y - 2,
          podPos.x + 5,
          podPos.y - 2,
          podPos.x,
          podPos.y + flameLen * 0.62
        );
      }
      if (this.screen === "playing" && world.airDensity === 0 && this.sim.outcome === "flying") {
        const refX = rulerX + 38;
        const refY = podPos.y;
        this.fxGfx.fillStyle(9741240, 0.9);
        this.fxGfx.fillCircle(refX, refY, 5);
        this.fxGfx.fillStyle(14742270, 0.9);
        this.fxGfx.fillEllipse(refX + 14, refY, 10, 4);
      }
      if (this.screen === "playing") {
        for (const d of this.sim.debris) {
          const sprite = this.debrisSprites.get(Math.abs(d.id));
          if (!sprite) continue;
          const pos = this.worldToScreen(d.x, d.altitude);
          sprite.setPosition(pos.x, pos.y).setRotation(d.angle).setVisible(!d.hit && d.altitude > 6);
          if (!d.hit && d.altitude > 10 && Math.abs(d.altitude - this.sim.altitude) < 95) {
            this.fxGfx.lineStyle(1.5, 15680580, 0.35);
            this.fxGfx.lineBetween(pos.x, pos.y, pos.x + d.vx * 1.4, pos.y + d.vy * 1.4);
          }
        }
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
      }
      if (this.screen === "playing" && this.sim.altitude < 95 && this.sim.outcome === "flying") {
        const hullLimit = getHullLimit(this.config.hullLevel);
        const safe = this.sim.vy <= hullLimit;
        const onPad = Math.abs(this.sim.x) <= world.padHalfWidth;
        const ringColor = safe && onPad ? 2278750 : safe ? 16096779 : 15680580;
        this.fxGfx.lineStyle(2, ringColor, 0.65);
        this.fxGfx.strokeEllipse(podPos.x, this.groundY, 34, 9);
      }
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!document.fonts?.ready) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const container = document.getElementById("game-container");
    if (!container) return;
    const config = {
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#050811",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ObservatoryScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (!canvas) return;
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    });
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXFac3NyaC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT2JzZXJ2YXRvcnlTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE9ic2VydmF0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9PYnNlcnZhdG9yeVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gd2FpdEZvckZvbnRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoIWRvY3VtZW50LmZvbnRzPy5yZWFkeSkgcmV0dXJuO1xuICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgXSk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHdhaXRGb3JGb250cygpO1xuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpO1xuICBpZiAoIWNvbnRhaW5lcikgcmV0dXJuO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MDgxMScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW09ic2VydmF0b3J5U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBHdWFyZCBhZ2FpbnN0IFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmICghY2FudmFzKSByZXR1cm47XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQVVUT19DSFVURV9BTFRJVFVERSxcbiAgQ09SUklET1JfSEFMRl9XSURUSCxcbiAgQ29udHJvbElucHV0LFxuICBEcm9wU2ltLFxuICBTVEFSVF9BTFRJVFVERSxcbiAgZ2V0SHVsbExpbWl0LFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCB0cmlnZ2VySGFwdGljIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQ0hVVEVfUFJFU0VUUyxcbiAgQ2h1dGVQcmVzZXQsXG4gIERFRkFVTFRfU0FWRSxcbiAgRHJvcENvbmZpZyxcbiAgR2FtZVNjcmVlbixcbiAgSFVMTF9VUEdSQURFUyxcbiAgTWFzc1ByZXNldCxcbiAgU2F2ZURhdGEsXG4gIFRIUlVTVEVSX1VQR1JBREVTLFxuICBXT1JMRFMsXG4gIFdvcmxkSWQsXG4gIGdldEFnZW5jeVJhbmssXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4uL3VpJztcblxuZXhwb3J0IGNsYXNzIE9ic2VydmF0b3J5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNpbSE6IERyb3BTaW07XG5cbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRXb3JsZHM6IFtdIH07XG4gIHByaXZhdGUgY29uZmlnOiBEcm9wQ29uZmlnID0ge1xuICAgIHdvcmxkSWQ6ICdlYXJ0aCcsXG4gICAgbWFzc1ByZXNldDogJ21lZGl1bScsXG4gICAgY2h1dGVQcmVzZXQ6ICdtZWRpdW0nLFxuICAgIGh1bGxMZXZlbDogMSxcbiAgICB0aHJ1c3RlckxldmVsOiAxLFxuICB9O1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzZXNzaW9uU2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgZHJvcFNlZWQgPSAxMDE7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gVmlzdWFsIG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwb2RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fub3B5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNlYWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2VhbEJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZhY3V1bUNhbGxvdXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBydWxlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkZWJyaXNTcHJpdGVzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0gbmV3IE1hcCgpO1xuXG4gIC8vIExpZ2h0d2VpZ2h0IHBhcnRpY2xlIHBvb2xcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEFycmF5PHtcbiAgICB4OiBudW1iZXI7XG4gICAgeTogbnVtYmVyO1xuICAgIHZ4OiBudW1iZXI7XG4gICAgdnk6IG51bWJlcjtcbiAgICBsaWZlOiBudW1iZXI7XG4gICAgbWF4TGlmZTogbnVtYmVyO1xuICAgIHNpemU6IG51bWJlcjtcbiAgICBjb2xvcjogbnVtYmVyO1xuICB9PiA9IFtdO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkb3duOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGVudGVyOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgcHJpdmF0ZSB0b3VjaElucHV0OiBDb250cm9sSW5wdXQgPSB7XG4gICAgbGVmdDogZmFsc2UsXG4gICAgcmlnaHQ6IGZhbHNlLFxuICAgIHRocnVzdDogZmFsc2UsXG4gICAgZGVwbG95Q2h1dGU6IGZhbHNlLFxuICB9O1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGdyb3VuZFkgPSA1ODA7XG4gIHByaXZhdGUgc2t5VG9wWSA9IDg2O1xuICBwcml2YXRlIGNlbnRlclggPSA2NDA7XG4gIHByaXZhdGUgbWV0ZXJzVG9QeFggPSAzLjI7XG4gIHByaXZhdGUgYWNjdW11bGF0b3IgPSAwO1xuICBwcml2YXRlIHRpdGxlQm9iVGltZSA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYm91bmRSZXNpemU6ICgoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdPYnNlcnZhdG9yeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfbW9vbicsICdhc3NldHMvYmFja2dyb3VuZHMvYmdfbW9vbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX21hcnMnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX21hcnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19lYXJ0aCcsICdhc3NldHMvYmFja2dyb3VuZHMvYmdfZWFydGgucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb2QnLCAnYXNzZXRzL3Nwcml0ZXMvcG9kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2Fub3B5JywgJ2Fzc2V0cy9zcHJpdGVzL2Nhbm9weS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpcycsICdhc3NldHMvc3ByaXRlcy9kZWJyaXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYWQnLCAnYXNzZXRzL3Nwcml0ZXMvcGFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2VhbCcsICdhc3NldHMvc3ByaXRlcy9zZWFsLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zZXNzaW9uU2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWNjdW11bGF0b3IgPSAwO1xuICAgIHRoaXMudGl0bGVCb2JUaW1lID0gMDtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuZGVicmlzU3ByaXRlcy5jbGVhcigpO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8uaW5pdCgpO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgRHJvcFNpbSh0aGlzLmNvbmZpZywgdGhpcy5kcm9wU2VlZCk7XG5cbiAgICAvLyBCdWlsZCB2aXN1YWwgc2NlbmUgbGF5ZXJzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgV09STERTW3RoaXMuY29uZmlnLndvcmxkSWRdLmJnS2V5KS5zZXRPcmlnaW4oMC41LCAwLjgpO1xuICAgIHRoaXMucnVsZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMucGFkU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BhZCcpLnNldE9yaWdpbigwLjUsIDAuNzIpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgdGhpcy5jYW5vcHlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2Fub3B5Jykuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0RGVwdGgoOSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wb2RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncG9kJykuc2V0T3JpZ2luKDAuNSwgMC44Mikuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy52YWN1dW1DYWxsb3V0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWQUNVVU06IDAgRFJBRyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDksIDE2LCAyOSwgMC44NiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuc2VhbFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzZWFsJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZWFsQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBR0VOQ1kgQVBQUk9WRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZGU2OGEnLFxuICAgICAgICBzdHJva2U6ICcjMDkxMDFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIxKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gS2V5Ym9hcmQgYmluZGluZ3NcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBsZWZ0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICAgIHJpZ2h0OiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgdXA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIHA6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5QKSxcbiAgICAgICAgczogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTiksXG4gICAgICAgIGVudGVyOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgICByOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUiksXG4gICAgICB9O1xuICAgIH1cblxuICAgIC8vIEluaXRpYWxpemUgVUlcbiAgICB0aGlzLnVpID0gbmV3IEdhbWVVSSh7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5lbnRlclByZXAoKSxcbiAgICAgIG9uU2VsZWN0V29ybGQ6ICh3KSA9PiB0aGlzLnNlbGVjdFdvcmxkKHcpLFxuICAgICAgb25TZWxlY3RNYXNzOiAobSkgPT4gdGhpcy5zZWxlY3RNYXNzKG0pLFxuICAgICAgb25TZWxlY3RDaHV0ZTogKGMpID0+IHRoaXMuc2VsZWN0Q2h1dGUoYyksXG4gICAgICBvblVwZ3JhZGVIdWxsOiAoKSA9PiB0aGlzLnVwZ3JhZGVIdWxsKCksXG4gICAgICBvblVwZ3JhZGVUaHJ1c3RlcjogKCkgPT4gdGhpcy51cGdyYWRlVGhydXN0ZXIoKSxcbiAgICAgIG9uTGF1bmNoRHJvcDogKCkgPT4gdGhpcy5sYXVuY2hEcm9wKCksXG4gICAgICBvbkFib3J0VG9QcmVwOiAoKSA9PiB0aGlzLmVudGVyUHJlcCgpLFxuICAgICAgb25SZXRyeURyb3A6ICgpID0+IHRoaXMubGF1bmNoRHJvcCgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uVG91Y2hDb250cm9sOiAoY3RybCwgYWN0aXZlKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGlmIChjdHJsID09PSAnY2h1dGUnKSB0aGlzLnRvdWNoSW5wdXQuZGVwbG95Q2h1dGUgPSBhY3RpdmU7XG4gICAgICAgIGVsc2UgdGhpcy50b3VjaElucHV0W2N0cmxdID0gYWN0aXZlO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMudWkuc2V0U2NyZWVuKCd0aXRsZScpO1xuICAgIHRoaXMudWkudXBkYXRlSGVhZGVyKHRoaXMuc2Vzc2lvblNjb3JlLCB0aGlzLnN0cmVhaywgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVByZXAodGhpcy5jb25maWcsIHRoaXMuc2F2ZSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmJvdW5kUmVzaXplID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgcmVuZGVyXG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuY29uZmlnLmh1bGxMZXZlbCA9IGxvYWRlZC5odWxsTGV2ZWw7XG4gICAgICB0aGlzLmNvbmZpZy50aHJ1c3RlckxldmVsID0gbG9hZGVkLnRocnVzdGVyTGV2ZWw7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZU11dGVCdXR0b24obG9hZGVkLm11dGVkKTtcbiAgICAgIHRoaXMudWkudXBkYXRlSGVhZGVyKHRoaXMuc2Vzc2lvblNjb3JlLCB0aGlzLnN0cmVhaywgdGhpcy5zYXZlKTtcbiAgICAgIHRoaXMudWkudXBkYXRlUHJlcCh0aGlzLmNvbmZpZywgdGhpcy5zYXZlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemUpO1xuICAgICAgICB0aGlzLmJvdW5kUmVzaXplID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnNldFRocnVzdGVyKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBzdHJlYWs6IDAsXG4gICAgICAgIGNyZWRpdHM6IDAsXG4gICAgICAgIHdvcmxkOiB0aGlzLmNvbmZpZy53b3JsZElkLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICB4OiAwLFxuICAgICAgICAgIGFsdGl0dWRlOiBTVEFSVF9BTFRJVFVERSxcbiAgICAgICAgICB2eDogMCxcbiAgICAgICAgICB2eTogMCxcbiAgICAgICAgICBmdWVsOiAxLFxuICAgICAgICAgIGNodXRlU3RhdGU6ICdzdG93ZWQnLFxuICAgICAgICAgIG91dGNvbWU6ICdmbHlpbmcnLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwcmVwJykge1xuICAgICAgICAgIHRoaXMubGF1bmNoRHJvcCgpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyU2NlbmUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8uc2V0VGhydXN0ZXIoZmFsc2UpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaERyb3A6ICgpID0+IHRoaXMubGF1bmNoRHJvcCgpLFxuICAgICAgc2VsZWN0V29ybGQ6ICh3OiBXb3JsZElkKSA9PiB0aGlzLnNlbGVjdFdvcmxkKHcpLFxuICAgIH07XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ID0gd2luZG93LmdhbWUuc3RhdGU7XG4gICAgc3Quc2NyZWVuID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyAndGl0bGUnIDogJ3BsYXlpbmcnO1xuICAgIHN0LnNjb3JlID0gdGhpcy5zZXNzaW9uU2NvcmU7XG4gICAgc3Quc3RyZWFrID0gdGhpcy5zdHJlYWs7XG4gICAgc3QuY3JlZGl0cyA9IHRoaXMuc2F2ZS5jcmVkaXRzO1xuICAgIHN0LndvcmxkID0gdGhpcy5jb25maWcud29ybGRJZDtcbiAgICBzdC5wbGF5ZXIgPSB7XG4gICAgICB4OiBOdW1iZXIodGhpcy5zaW0ueC50b0ZpeGVkKDIpKSxcbiAgICAgIGFsdGl0dWRlOiBOdW1iZXIodGhpcy5zaW0uYWx0aXR1ZGUudG9GaXhlZCgyKSksXG4gICAgICB2eDogTnVtYmVyKHRoaXMuc2ltLnZ4LnRvRml4ZWQoMikpLFxuICAgICAgdnk6IE51bWJlcih0aGlzLnNpbS52eS50b0ZpeGVkKDIpKSxcbiAgICAgIGZ1ZWw6IE51bWJlcih0aGlzLnNpbS5mdWVsLnRvRml4ZWQoMikpLFxuICAgICAgY2h1dGVTdGF0ZTogdGhpcy5zaW0uY2h1dGVTdGF0ZSxcbiAgICAgIG91dGNvbWU6IHRoaXMuc2ltLm91dGNvbWUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMwMCwgaCk7XG4gICAgdGhpcy5ncm91bmRZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogMC44OSk7XG4gICAgdGhpcy5za3lUb3BZID0gTWF0aC5yb3VuZChNYXRoLm1heCg1OCwgdGhpcy52aWV3SCAqIDAuMTMpKTtcblxuICAgIC8vIFNoaWZ0IGRyb3AgY29ycmlkb3Igc2xpZ2h0bHkgbGVmdCBvbiBkZXNrdG9wIHdoZW4gcHJlcCBwYW5lbCBvciB0ZWxlbWV0cnkgSFVEIGlzIGRvY2tlZCByaWdodFxuICAgIGNvbnN0IGlzV2lkZSA9IHRoaXMudmlld1cgPj0gNzgwO1xuICAgIHRoaXMuY2VudGVyWCA9IGlzV2lkZSA/IE1hdGgucm91bmQodGhpcy52aWV3VyAqIDAuNDIpIDogTWF0aC5yb3VuZCh0aGlzLnZpZXdXICogMC40Nik7XG4gICAgY29uc3QgdXNhYmxlSGFsZlcgPSBNYXRoLm1heCgxMjAsIE1hdGgubWluKHRoaXMuY2VudGVyWCAtIDQ4LCB0aGlzLnZpZXdXICogMC4zOCkpO1xuICAgIHRoaXMubWV0ZXJzVG9QeFggPSB1c2FibGVIYWxmVyAvIENPUlJJRE9SX0hBTEZfV0lEVEg7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBwbGFuZXRhcnkgYmFja2dyb3VuZCBhbmNob3JlZCBhdCBib3R0b20gZWRnZSBzbyB0ZXJyYWluIGZyYW1lcyBjbGVhbmx5IHdpdGggemVybyB0b3AgZ2FwXG4gICAgY29uc3QgYmdXID0gdGhpcy5iZ0ltYWdlLndpZHRoIHx8IDIwNDg7XG4gICAgY29uc3QgYmdIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIGJnVywgKHRoaXMudmlld0ggKiAxLjA2KSAvIGJnSCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKHNjYWxlKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBMYW5kaW5nIHBhZCBzaXplZCB0byBtYXRjaCB3b3JsZCdzIHBhZEhhbGZXaWR0aCwgZmVldCBwbGFudGVkIG9uIGdyb3VuZFlcbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEU1t0aGlzLmNvbmZpZy53b3JsZElkXTtcbiAgICBjb25zdCBwYWRQeFdpZHRoID0gTWF0aC5tYXgoOTYsIHdvcmxkLnBhZEhhbGZXaWR0aCAqIDIgKiB0aGlzLm1ldGVyc1RvUHhYICogMS4zNSk7XG4gICAgY29uc3QgcGFkU2NhbGUgPSBwYWRQeFdpZHRoIC8gMzg0OyAvLyBib2R5IGRlY2sgd2lkdGggaW4gNTEyeDEyOCB0ZXh0dXJlIGlzIDM4NHB4XG4gICAgdGhpcy5wYWRTcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC44OCk7XG4gICAgdGhpcy5wYWRTcHJpdGUuc2V0U2NhbGUocGFkU2NhbGUpO1xuICAgIHRoaXMucGFkU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY2VudGVyWCwgdGhpcy5ncm91bmRZICsgMTIpO1xuXG4gICAgLy8gUG9kIHNjYWxlXG4gICAgY29uc3QgcG9kU2NhbGUgPSBNYXRoLm1heCgwLjE4LCBNYXRoLm1pbigwLjMyLCB0aGlzLnZpZXdIIC8gMjM1MCkpO1xuICAgIHRoaXMucG9kU3ByaXRlLnNldFNjYWxlKHBvZFNjYWxlKTtcblxuICAgIC8vIFNlYWwgcG9zaXRpb24gKGxlZnQtY2VudGVyIHNvIGl0IGRvZXNuJ3QgY29sbGlkZSB3aXRoIHJpZ2h0LWRvY2tlZCByZXN1bHQgY2FyZClcbiAgICBjb25zdCBzZWFsWCA9IHRoaXMudmlld1cgPj0gNzIwID8gdGhpcy52aWV3VyAqIDAuMzAgOiB0aGlzLnZpZXdXICogMC41O1xuICAgIGNvbnN0IHNlYWxZID0gdGhpcy52aWV3VyA+PSA3MjAgPyB0aGlzLnZpZXdIICogMC40NiA6IHRoaXMudmlld0ggKiAwLjI0O1xuICAgIHRoaXMuc2VhbFNwcml0ZS5zZXRQb3NpdGlvbihzZWFsWCwgc2VhbFkpO1xuICAgIHRoaXMuc2VhbEJhbm5lci5zZXRQb3NpdGlvbihzZWFsWCwgc2VhbFkgKyBNYXRoLm1pbigxMTUsIHRoaXMudmlld0ggKiAwLjE5KSk7XG5cbiAgICB0aGlzLnJlbmRlclNjZW5lKCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyUHJlcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLmF1ZGlvLnNldFRocnVzdGVyKGZhbHNlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwcmVwJztcbiAgICB0aGlzLnNlYWxTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZWFsQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudmFjdXVtQ2FsbG91dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNsZWFyRGVicmlzU3ByaXRlcygpO1xuICAgIHRoaXMuc2ltLnJlc2V0KHRoaXMuY29uZmlnLCB0aGlzLmRyb3BTZWVkKTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncHJlcCcpO1xuICAgIHRoaXMudWkudXBkYXRlUHJlcCh0aGlzLmNvbmZpZywgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUhlYWRlcih0aGlzLnNlc3Npb25TY29yZSwgdGhpcy5zdHJlYWssIHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RXb3JsZCh3b3JsZElkOiBXb3JsZElkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5jb25maWcud29ybGRJZCA9IHdvcmxkSWQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFRleHR1cmUoV09STERTW3dvcmxkSWRdLmJnS2V5KTtcbiAgICB0aGlzLnNpbS5yZXNldCh0aGlzLmNvbmZpZywgdGhpcy5kcm9wU2VlZCk7XG4gICAgdGhpcy51aS51cGRhdGVQcmVwKHRoaXMuY29uZmlnLCB0aGlzLnNhdmUpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE1hc3MobWFzczogTWFzc1ByZXNldCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuY29uZmlnLm1hc3NQcmVzZXQgPSBtYXNzO1xuICAgIHRoaXMudWkudXBkYXRlUHJlcCh0aGlzLmNvbmZpZywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Q2h1dGUoY2h1dGU6IENodXRlUHJlc2V0KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJyk7XG4gICAgdGhpcy5jb25maWcuY2h1dGVQcmVzZXQgPSBjaHV0ZTtcbiAgICB0aGlzLnVpLnVwZGF0ZVByZXAodGhpcy5jb25maWcsIHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZ3JhZGVIdWxsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9IEhVTExfVVBHUkFERVNbdGhpcy5zYXZlLmh1bGxMZXZlbF07XG4gICAgaWYgKCFuZXh0IHx8IHRoaXMuc2F2ZS5jcmVkaXRzIDwgbmV4dC5jb3N0KSByZXR1cm47XG4gICAgdGhpcy5zYXZlLmNyZWRpdHMgLT0gbmV4dC5jb3N0O1xuICAgIHRoaXMuc2F2ZS5odWxsTGV2ZWwgPSBuZXh0LmxldmVsO1xuICAgIHRoaXMuY29uZmlnLmh1bGxMZXZlbCA9IG5leHQubGV2ZWw7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZWFsJyk7XG4gICAgdGhpcy51aS51cGRhdGVQcmVwKHRoaXMuY29uZmlnLCB0aGlzLnNhdmUpO1xuICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZ3JhZGVUaHJ1c3RlcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHQgPSBUSFJVU1RFUl9VUEdSQURFU1t0aGlzLnNhdmUudGhydXN0ZXJMZXZlbF07XG4gICAgaWYgKCFuZXh0IHx8IHRoaXMuc2F2ZS5jcmVkaXRzIDwgbmV4dC5jb3N0KSByZXR1cm47XG4gICAgdGhpcy5zYXZlLmNyZWRpdHMgLT0gbmV4dC5jb3N0O1xuICAgIHRoaXMuc2F2ZS50aHJ1c3RlckxldmVsID0gbmV4dC5sZXZlbDtcbiAgICB0aGlzLmNvbmZpZy50aHJ1c3RlckxldmVsID0gbmV4dC5sZXZlbDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NlYWwnKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVByZXAodGhpcy5jb25maWcsIHRoaXMuc2F2ZSk7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHRNdXRlZCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKG5leHRNdXRlZCk7XG4gICAgdGhpcy5zYXZlLm11dGVkID0gbmV4dE11dGVkO1xuICAgIHRoaXMudWkudXBkYXRlTXV0ZUJ1dHRvbihuZXh0TXV0ZWQpO1xuICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoRHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbGF1bmNoJyk7XG4gICAgdGhpcy5kcm9wU2VlZCA9ICh0aGlzLmRyb3BTZWVkICsgNzkxOSkgJSAxMDAwMDA7XG4gICAgdGhpcy5jb25maWcuaHVsbExldmVsID0gdGhpcy5zYXZlLmh1bGxMZXZlbDtcbiAgICB0aGlzLmNvbmZpZy50aHJ1c3RlckxldmVsID0gdGhpcy5zYXZlLnRocnVzdGVyTGV2ZWw7XG4gICAgdGhpcy5zaW0ucmVzZXQodGhpcy5jb25maWcsIHRoaXMuZHJvcFNlZWQpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zZWFsU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2VhbEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnZhY3V1bUNhbGxvdXQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50b3VjaElucHV0ID0geyBsZWZ0OiBmYWxzZSwgcmlnaHQ6IGZhbHNlLCB0aHJ1c3Q6IGZhbHNlLCBkZXBsb3lDaHV0ZTogZmFsc2UgfTtcbiAgICB0aGlzLnN5bmNEZWJyaXNTcHJpdGVzKCk7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeSh0aGlzLnNpbSk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEZWJyaXNTcHJpdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuZGVicmlzU3ByaXRlcy5mb3JFYWNoKChzKSA9PiBzLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5kZWJyaXNTcHJpdGVzLmNsZWFyKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNEZWJyaXNTcHJpdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJEZWJyaXNTcHJpdGVzKCk7XG4gICAgY29uc3QgZGVicmlzU2NhbGUgPSBNYXRoLm1heCgwLjE0LCBNYXRoLm1pbigwLjI0LCB0aGlzLnZpZXdIIC8gMzIwMCkpO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLnNpbS5kZWJyaXMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZWJyaXMnKS5zZXRTY2FsZShkZWJyaXNTY2FsZSkuc2V0RGVwdGgoOSk7XG4gICAgICB0aGlzLmRlYnJpc1Nwcml0ZXMuc2V0KE1hdGguYWJzKGQuaWQpLCBzcHJpdGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVhZElucHV0KCk6IENvbnRyb2xJbnB1dCB7XG4gICAgbGV0IGdwTGVmdCA9IGZhbHNlO1xuICAgIGxldCBncFJpZ2h0ID0gZmFsc2U7XG4gICAgbGV0IGdwVGhydXN0ID0gZmFsc2U7XG4gICAgbGV0IGdwQ2h1dGUgPSBmYWxzZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgaWYgKChwYWQuYXhlc1swXSA/PyAwKSA8IC0wLjMgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBncExlZnQgPSB0cnVlO1xuICAgICAgICBpZiAoKHBhZC5heGVzWzBdID8/IDApID4gMC4zIHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgZ3BSaWdodCA9IHRydWU7XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s3XT8ucHJlc3NlZCkgZ3BUaHJ1c3QgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpIGdwQ2h1dGUgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGdhbWVwYWQgc2VjdXJpdHkgcmVzdHJpY3Rpb25zXG4gICAgfVxuXG4gICAgY29uc3Qga2IgPSB0aGlzLmtleXM7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxlZnQ6IEJvb2xlYW4odGhpcy50b3VjaElucHV0LmxlZnQgfHwgZ3BMZWZ0IHx8IGtiPy5sZWZ0LmlzRG93biB8fCBrYj8uYS5pc0Rvd24pLFxuICAgICAgcmlnaHQ6IEJvb2xlYW4odGhpcy50b3VjaElucHV0LnJpZ2h0IHx8IGdwUmlnaHQgfHwga2I/LnJpZ2h0LmlzRG93biB8fCBrYj8uZC5pc0Rvd24pLFxuICAgICAgdGhydXN0OiBCb29sZWFuKHRoaXMudG91Y2hJbnB1dC50aHJ1c3QgfHwgZ3BUaHJ1c3QgfHwga2I/LnNwYWNlLmlzRG93biB8fCBrYj8udy5pc0Rvd24gfHwga2I/LnVwLmlzRG93biksXG4gICAgICBkZXBsb3lDaHV0ZTogQm9vbGVhbih0aGlzLnRvdWNoSW5wdXQuZGVwbG95Q2h1dGUgfHwgZ3BDaHV0ZSB8fCBrYj8ucC5pc0Rvd24gfHwga2I/LnMuaXNEb3duIHx8IGtiPy5kb3duLmlzRG93biksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG5cbiAgICAvLyBRdWljayBrZXlib2FyZCBzaG9ydGN1dHMgb24gcHJlcC9yZXN1bHQgc2NyZWVuc1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3ByZXAnICYmIHRoaXMua2V5cyAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLmVudGVyKSkge1xuICAgICAgdGhpcy5sYXVuY2hEcm9wKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3Jlc3VsdCcgJiYgdGhpcy5rZXlzICYmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzLnIpIHx8IFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXMuZW50ZXIpKSkge1xuICAgICAgdGhpcy5sYXVuY2hEcm9wKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuYWNjdW11bGF0b3IgKz0gZHQ7XG4gICAgICBjb25zdCBmaXhlZER0ID0gMSAvIDYwO1xuICAgICAgd2hpbGUgKHRoaXMuYWNjdW11bGF0b3IgPj0gZml4ZWREdCkge1xuICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGZpeGVkRHQpO1xuICAgICAgICB0aGlzLmFjY3VtdWxhdG9yIC09IGZpeGVkRHQ7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnVwZGF0ZVRlbGVtZXRyeSh0aGlzLnNpbSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCb2JUaW1lICs9IGR0O1xuICAgICAgdGhpcy5hdWRpby5zZXRUaHJ1c3RlcihmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVuZGVyU2NlbmUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBpbnB1dCA9IHRoaXMucmVhZElucHV0KCk7XG4gICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uc3RlcChkdCwgaW5wdXQsIHRoaXMuc3RyZWFrKTtcblxuICAgIHRoaXMuYXVkaW8uc2V0VGhydXN0ZXIodGhpcy5zaW0udGhydXN0aW5nKTtcblxuICAgIC8vIFNwYXduIHRocnVzdGVyIGV4aGF1c3QgcGFydGljbGVzXG4gICAgaWYgKHRoaXMuc2ltLnRocnVzdGluZykge1xuICAgICAgY29uc3QgcG9kUHggPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy5zaW0ueCwgdGhpcy5zaW0uYWx0aXR1ZGUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogcG9kUHgueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyLFxuICAgICAgICAgIHk6IHBvZFB4LnkgKyA0LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNSxcbiAgICAgICAgICB2eTogMTEwICsgTWF0aC5yYW5kb20oKSAqIDgwLFxuICAgICAgICAgIGxpZmU6IDAuMjgsXG4gICAgICAgICAgbWF4TGlmZTogMC4yOCxcbiAgICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjQgPyAweGY1OWUwYiA6IDB4MzhiZGY4LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMYXRlcmFsIFJDUyBwdWZmc1xuICAgIGlmICh0aGlzLnNpbS5sYXRlcmFsRGlyICE9PSAwICYmIHRoaXMuc2ltLm91dGNvbWUgPT09ICdmbHlpbmcnKSB7XG4gICAgICBjb25zdCBwb2RQeCA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnNpbS54LCB0aGlzLnNpbS5hbHRpdHVkZSk7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogcG9kUHgueCAtIHRoaXMuc2ltLmxhdGVyYWxEaXIgKiAxNixcbiAgICAgICAgeTogcG9kUHgueSAtIDIwLFxuICAgICAgICB2eDogLXRoaXMuc2ltLmxhdGVyYWxEaXIgKiAoNjAgKyBNYXRoLnJhbmRvbSgpICogMzApLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICAgIGxpZmU6IDAuMTgsXG4gICAgICAgIG1heExpZmU6IDAuMTgsXG4gICAgICAgIHNpemU6IDMsXG4gICAgICAgIGNvbG9yOiAweGUwZjJmZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2NodXRlX2RlcGxveScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjaHV0ZScpO1xuICAgICAgICB0cmlnZ2VySGFwdGljKDE4KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2NodXRlX3ZhY3V1bScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjaHV0ZScpO1xuICAgICAgICB0aGlzLnZhY3V1bUNhbGxvdXQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2RlYnJpc19ncmF6ZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkZWJyaXMnKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2RlYnJpc19oaXQnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnaW1wYWN0X2hhcmQnKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwOCk7XG4gICAgICAgIHRyaWdnZXJIYXB0aWMoMzUpO1xuICAgICAgICBjb25zdCBwb2RQeCA9IHRoaXMud29ybGRUb1NjcmVlbih0aGlzLnNpbS54LCB0aGlzLnNpbS5hbHRpdHVkZSk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChwb2RQeC54LCBwb2RQeC55IC0gMTYsIDB4ZmJiZjI0LCAxNCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdpbXBhY3Rfc29mdCcpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdpbXBhY3Rfc29mdCcpO1xuICAgICAgICB0cmlnZ2VySGFwdGljKDIyKTtcbiAgICAgICAgY29uc3QgcG9kUHggPSB0aGlzLndvcmxkVG9TY3JlZW4odGhpcy5zaW0ueCwgMCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChwb2RQeC54LCBwb2RQeC55LCBXT1JMRFNbdGhpcy5jb25maWcud29ybGRJZF0uZHVzdENvbG9yLCAxNik7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICdpbXBhY3RfaGFyZCcpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdpbXBhY3RfaGFyZCcpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDEyKTtcbiAgICAgICAgdHJpZ2dlckhhcHRpYyg0NSk7XG4gICAgICAgIGNvbnN0IHBvZFB4ID0gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMuc2ltLngsIDApO1xuICAgICAgICB0aGlzLnNwYXduQnVyc3QocG9kUHgueCwgcG9kUHgueSwgMHhlZjQ0NDQsIDE4KTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvZFB4LngsIHBvZFB4LnksIFdPUkxEU1t0aGlzLmNvbmZpZy53b3JsZElkXS5kdXN0Q29sb3IsIDEyKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2ZpbmlzaGVkJyAmJiB0aGlzLnNpbS5yZXN1bHQpIHtcbiAgICAgICAgdGhpcy5maW5pc2hEcm9wKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hEcm9wKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuc2ltLnJlc3VsdDtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8uc2V0VGhydXN0ZXIoZmFsc2UpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3Jlc3VsdCc7XG5cbiAgICBpZiAocmVzLm91dGNvbWUgPT09ICdzdWNjZXNzJykge1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuc2Vzc2lvblNjb3JlICs9IHJlcy50b3RhbFNjb3JlO1xuICAgICAgdGhpcy5zYXZlLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnNhdmUuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2Vzc2lvblNjb3JlKTtcbiAgICAgIGlmICghdGhpcy5zYXZlLmNvbXBsZXRlZFdvcmxkcy5pbmNsdWRlcyh0aGlzLmNvbmZpZy53b3JsZElkKSkge1xuICAgICAgICB0aGlzLnNhdmUuY29tcGxldGVkV29ybGRzLnB1c2godGhpcy5jb25maWcud29ybGRJZCk7XG4gICAgICB9XG4gICAgICB0aGlzLnRyaWdnZXJBZ2VuY3lTZWFsU2xhbSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlLmNyZWRpdHMgKz0gcmVzLmNyZWRpdHNFYXJuZWQ7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcblxuICAgIHRoaXMudWkudXBkYXRlSGVhZGVyKHRoaXMuc2Vzc2lvblNjb3JlLCB0aGlzLnN0cmVhaywgdGhpcy5zYXZlKTtcbiAgICB0aGlzLnVpLnNob3dSZXN1bHQocmVzLCB0aGlzLnN0cmVhayk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckFnZW5jeVNlYWxTbGFtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2VhbCcpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE0MCwgMC4wMDkpO1xuICAgIHRyaWdnZXJIYXB0aWMoMzApO1xuXG4gICAgY29uc3QgYnVyc3RYID0gdGhpcy52aWV3VyA+PSA3MjAgPyB0aGlzLnZpZXdXICogMC4zMCA6IHRoaXMudmlld1cgKiAwLjU7XG4gICAgY29uc3QgYnVyc3RZID0gdGhpcy52aWV3VyA+PSA3MjAgPyB0aGlzLnZpZXdIICogMC40NiA6IHRoaXMudmlld0ggKiAwLjMwO1xuICAgIHRoaXMuc3Bhd25CdXJzdChidXJzdFgsIGJ1cnN0WSwgMHgzOGJkZjgsIDIwKTtcbiAgICB0aGlzLnNwYXduQnVyc3QoYnVyc3RYLCBidXJzdFksIDB4ZmJiZjI0LCAxNik7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDQwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA0NSxcbiAgICAgICAgbGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjcsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAxMjAgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHdvcmxkVG9TY3JlZW4oeE1ldGVyczogbnVtYmVyLCBhbHRNZXRlcnM6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcHggPSB0aGlzLmNlbnRlclggKyB4TWV0ZXJzICogdGhpcy5tZXRlcnNUb1B4WDtcbiAgICBjb25zdCBub3JtQWx0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgYWx0TWV0ZXJzIC8gU1RBUlRfQUxUSVRVREUpKTtcbiAgICBjb25zdCBweSA9IHRoaXMuZ3JvdW5kWSAtIG5vcm1BbHQgKiAodGhpcy5ncm91bmRZIC0gdGhpcy5za3lUb3BZKTtcbiAgICByZXR1cm4geyB4OiBweCwgeTogcHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3Qgd29ybGQgPSBXT1JMRFNbdGhpcy5jb25maWcud29ybGRJZF07XG5cbiAgICAvLyBTdWJ0bGUgdmVydGljYWwgcGFyYWxsYXggb24gYmFja2dyb3VuZCBkdXJpbmcgZGVzY2VudFxuICAgIGNvbnN0IG5vcm1BbHQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5zaW0uYWx0aXR1ZGUgLyBTVEFSVF9BTFRJVFVERSA6IDE7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFkodGhpcy52aWV3SCArICgxIC0gbm9ybUFsdCkgKiA4KTtcblxuICAgIC8vIERyYXcgY3Jvc3Mtc2VjdGlvbiBhbHRpbWV0ZXIgcnVsZXIgJiBsYW5kaW5nIHpvbmUgY29ycmlkb3IgZ3VpZGVzXG4gICAgdGhpcy5ydWxlckdmeC5jbGVhcigpO1xuXG4gICAgLy8gVmVydGljYWwgcnVsZXIgbGluZSBvbiBsZWZ0XG4gICAgY29uc3QgcnVsZXJYID0gMjQ7XG4gICAgdGhpcy5ydWxlckdmeC5saW5lU3R5bGUoMS41LCAweDM4YmRmOCwgMC40Mik7XG4gICAgdGhpcy5ydWxlckdmeC5saW5lQmV0d2VlbihydWxlclgsIHRoaXMuc2t5VG9wWSwgcnVsZXJYLCB0aGlzLmdyb3VuZFkpO1xuXG4gICAgZm9yIChsZXQgYWx0ID0gMDsgYWx0IDw9IFNUQVJUX0FMVElUVURFOyBhbHQgKz0gNjApIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy53b3JsZFRvU2NyZWVuKDAsIGFsdCk7XG4gICAgICB0aGlzLnJ1bGVyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjU1KTtcbiAgICAgIHRoaXMucnVsZXJHZngubGluZUJldHdlZW4ocnVsZXJYIC0gNiwgcHQueSwgcnVsZXJYICsgNiwgcHQueSk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1jaHV0ZSBhbHRpdHVkZSBkYXNoZWQgcmVmZXJlbmNlIGxpbmVcbiAgICBpZiAoQ0hVVEVfUFJFU0VUU1t0aGlzLmNvbmZpZy5jaHV0ZVByZXNldF0uYXJlYSA+IDAgJiYgd29ybGQuYWlyRGVuc2l0eSA+IDApIHtcbiAgICAgIGNvbnN0IGNodXRlWSA9IHRoaXMud29ybGRUb1NjcmVlbigwLCBBVVRPX0NIVVRFX0FMVElUVURFKS55O1xuICAgICAgdGhpcy5ydWxlckdmeC5saW5lU3R5bGUoMS41LCAweGY1OWUwYiwgMC40Mik7XG4gICAgICBmb3IgKGxldCB4ID0gcnVsZXJYICsgMTI7IHggPCB0aGlzLmNlbnRlclggKyBDT1JSSURPUl9IQUxGX1dJRFRIICogdGhpcy5tZXRlcnNUb1B4WDsgeCArPSAxOCkge1xuICAgICAgICB0aGlzLnJ1bGVyR2Z4LmxpbmVCZXR3ZWVuKHgsIGNodXRlWSwgeCArIDksIGNodXRlWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSWxsdW1pbmF0ZWQgbGFuZGluZyBjb3JyaWRvciBndWlkZSBiZWFtcyBhYm92ZSB0aGUgcGFkXG4gICAgY29uc3QgcGFkSGFsZlB4ID0gd29ybGQucGFkSGFsZldpZHRoICogdGhpcy5tZXRlcnNUb1B4WDtcbiAgICB0aGlzLnJ1bGVyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MjJjNTVlLCAwLjM1KTtcbiAgICB0aGlzLnJ1bGVyR2Z4LmxpbmVCZXR3ZWVuKHRoaXMuY2VudGVyWCAtIHBhZEhhbGZQeCwgdGhpcy5ncm91bmRZIC0gNCwgdGhpcy5jZW50ZXJYIC0gcGFkSGFsZlB4LCB0aGlzLmdyb3VuZFkgLSA3Mik7XG4gICAgdGhpcy5ydWxlckdmeC5saW5lQmV0d2Vlbih0aGlzLmNlbnRlclggKyBwYWRIYWxmUHgsIHRoaXMuZ3JvdW5kWSAtIDQsIHRoaXMuY2VudGVyWCArIHBhZEhhbGZQeCwgdGhpcy5ncm91bmRZIC0gNzIpO1xuXG4gICAgLy8gUG9kIHBvc2l0aW9uXG4gICAgY29uc3QgcG9kUG9zID1cbiAgICAgIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zY3JlZW4gPT09ICdyZXN1bHQnXG4gICAgICAgID8gdGhpcy53b3JsZFRvU2NyZWVuKHRoaXMuc2ltLngsIHRoaXMuc2ltLmFsdGl0dWRlKVxuICAgICAgICA6IHtcbiAgICAgICAgICAgIHg6IHRoaXMuY2VudGVyWCxcbiAgICAgICAgICAgIHk6IHRoaXMuc2t5VG9wWSArIDM0ICsgTWF0aC5zaW4odGhpcy50aXRsZUJvYlRpbWUgKiAyLjIpICogOCxcbiAgICAgICAgICB9O1xuXG4gICAgdGhpcy5wb2RTcHJpdGUuc2V0UG9zaXRpb24ocG9kUG9zLngsIHBvZFBvcy55KTtcbiAgICB0aGlzLnBvZFNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAncmVzdWx0JyA/IHRoaXMuc2ltLmFuZ2xlIDogTWF0aC5zaW4odGhpcy50aXRsZUJvYlRpbWUgKiAxLjQpICogMC4wNCk7XG5cbiAgICAvLyBQb2QgYWx0aXR1ZGUgbWFya2VyIG9uIHJ1bGVyXG4gICAgdGhpcy5ydWxlckdmeC5maWxsU3R5bGUoMHhmNTllMGIsIDAuOTUpO1xuICAgIHRoaXMucnVsZXJHZnguZmlsbFRyaWFuZ2xlKHJ1bGVyWCArIDEwLCBwb2RQb3MueSwgcnVsZXJYICsgMjAsIHBvZFBvcy55IC0gNSwgcnVsZXJYICsgMjAsIHBvZFBvcy55ICsgNSk7XG5cbiAgICAvLyBQYXJhY2h1dGUgY2Fub3B5XG4gICAgY29uc3QgY2h1dGVQcmVzZXQgPSBDSFVURV9QUkVTRVRTW3RoaXMuY29uZmlnLmNodXRlUHJlc2V0XTtcbiAgICBpZiAoXG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICBjaHV0ZVByZXNldC5hcmVhID4gMCAmJlxuICAgICAgdGhpcy5zaW0uY2h1dGVTdGF0ZSAhPT0gJ3N0b3dlZCdcbiAgICApIHtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMucG9kU3ByaXRlLnNjYWxlICogMS4zNSAqIGNodXRlUHJlc2V0LnNjYWxlO1xuICAgICAgY29uc3QgYmxvb20gPSBNYXRoLm1heCgwLjE1LCB0aGlzLnNpbS5jaHV0ZURlcGxveVByb2dyZXNzKTtcbiAgICAgIHRoaXMuY2Fub3B5U3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNhbm9weVNwcml0ZS5zZXRQb3NpdGlvbihwb2RQb3MueCwgcG9kUG9zLnkgLSB0aGlzLnBvZFNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC43Mik7XG4gICAgICBpZiAodGhpcy5zaW0uY2h1dGVTdGF0ZSA9PT0gJ2xpbXBfdmFjdXVtJykge1xuICAgICAgICAvLyBEcm9vcHkgbGltcCBjYW5vcHkgaW4gTW9vbiB2YWN1dW0hXG4gICAgICAgIHRoaXMuY2Fub3B5U3ByaXRlLnNldFNjYWxlKGJhc2VTY2FsZSAqIDAuNDUgKiBibG9vbSwgYmFzZVNjYWxlICogMC44NSAqIGJsb29tKTtcbiAgICAgICAgdGhpcy5jYW5vcHlTcHJpdGUuc2V0Um90YXRpb24oMC44NSArIE1hdGguc2luKHRoaXMuc2ltLmVsYXBzZWRUaW1lICogNSkgKiAwLjEyKTtcbiAgICAgICAgdGhpcy5jYW5vcHlTcHJpdGUuc2V0QWxwaGEoMC43NSk7XG4gICAgICAgIHRoaXMudmFjdXVtQ2FsbG91dC5zZXRQb3NpdGlvbihwb2RQb3MueCwgcG9kUG9zLnkgLSB0aGlzLnBvZFNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMS41NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbm9weVNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiBibG9vbSwgYmFzZVNjYWxlICogKDAuNzUgKyAwLjI1ICogYmxvb20pKTtcbiAgICAgICAgdGhpcy5jYW5vcHlTcHJpdGUuc2V0Um90YXRpb24odGhpcy5zaW0uYW5nbGUgKiAwLjcgKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkVGltZSAqIDMuNSkgKiAwLjA0KTtcbiAgICAgICAgdGhpcy5jYW5vcHlTcHJpdGUuc2V0QWxwaGEodGhpcy5zaW0uY2h1dGVTdGF0ZSA9PT0gJ2RhbWFnZWQnID8gMC42NSA6IDEpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbm9weVNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgZGVicmlzICYgd2FybmluZyB0cmFqZWN0b3JpZXNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBSZXRyby10aHJ1c3RlciBmbGFtZSBjb25lXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5zaW0udGhydXN0aW5nKSB7XG4gICAgICBjb25zdCBmbGFtZUxlbiA9IDI0ICsgTWF0aC5yYW5kb20oKSAqIDE4O1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoMHhmNTllMGIsIDAuODgpO1xuICAgICAgdGhpcy5meEdmeC5maWxsVHJpYW5nbGUoXG4gICAgICAgIHBvZFBvcy54IC0gMTAsXG4gICAgICAgIHBvZFBvcy55IC0gMixcbiAgICAgICAgcG9kUG9zLnggKyAxMCxcbiAgICAgICAgcG9kUG9zLnkgLSAyLFxuICAgICAgICBwb2RQb3MueCxcbiAgICAgICAgcG9kUG9zLnkgKyBmbGFtZUxlbixcbiAgICAgICk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDM4YmRmOCwgMC45Mik7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgICAgcG9kUG9zLnggLSA1LFxuICAgICAgICBwb2RQb3MueSAtIDIsXG4gICAgICAgIHBvZFBvcy54ICsgNSxcbiAgICAgICAgcG9kUG9zLnkgLSAyLFxuICAgICAgICBwb2RQb3MueCxcbiAgICAgICAgcG9kUG9zLnkgKyBmbGFtZUxlbiAqIDAuNjIsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIE1vb24gVmFjdXVtIEVxdWl2YWxlbmNlIG1pbmkgdGVsZW1ldHJ5IGluZGljYXRvciAoZmVhdGhlciAmIGJvdWxkZXIgZmFsbGluZyBzaWRlIGJ5IHNpZGUhKVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHdvcmxkLmFpckRlbnNpdHkgPT09IDAgJiYgdGhpcy5zaW0ub3V0Y29tZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgIGNvbnN0IHJlZlggPSBydWxlclggKyAzODtcbiAgICAgIGNvbnN0IHJlZlkgPSBwb2RQb3MueTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4OTRhM2I4LCAwLjkpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHJlZlgsIHJlZlksIDUpOyAvLyBib3VsZGVyXG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGUwZjJmZSwgMC45KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbEVsbGlwc2UocmVmWCArIDE0LCByZWZZLCAxMCwgNCk7IC8vIGZlYXRoZXIgYXQgZXhhY3Qgc2FtZSB5IVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5zaW0uZGVicmlzKSB7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuZGVicmlzU3ByaXRlcy5nZXQoTWF0aC5hYnMoZC5pZCkpO1xuICAgICAgICBpZiAoIXNwcml0ZSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMud29ybGRUb1NjcmVlbihkLngsIGQuYWx0aXR1ZGUpO1xuICAgICAgICBzcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXRSb3RhdGlvbihkLmFuZ2xlKS5zZXRWaXNpYmxlKCFkLmhpdCAmJiBkLmFsdGl0dWRlID4gNik7XG4gICAgICAgIC8vIFN1YnRsZSBoYXphcmQgdHJhamVjdG9yeSBoaW50IGFoZWFkIG9mIGRlYnJpc1xuICAgICAgICBpZiAoIWQuaGl0ICYmIGQuYWx0aXR1ZGUgPiAxMCAmJiBNYXRoLmFicyhkLmFsdGl0dWRlIC0gdGhpcy5zaW0uYWx0aXR1ZGUpIDwgOTUpIHtcbiAgICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZWY0NDQ0LCAwLjM1KTtcbiAgICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVCZXR3ZWVuKHBvcy54LCBwb3MueSwgcG9zLnggKyBkLnZ4ICogMS40LCBwb3MueSArIGQudnkgKiAxLjQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogYWxwaGEpO1xuICAgIH1cblxuICAgIC8vIEhpZ2hsaWdodCBzYWZlIHZzIHVuc2FmZSBzcGVlZCByaW5nIHVuZGVyIHBvZCBuZWFyIGdyb3VuZFxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc2ltLmFsdGl0dWRlIDwgOTUgJiYgdGhpcy5zaW0ub3V0Y29tZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgIGNvbnN0IGh1bGxMaW1pdCA9IGdldEh1bGxMaW1pdCh0aGlzLmNvbmZpZy5odWxsTGV2ZWwpO1xuICAgICAgY29uc3Qgc2FmZSA9IHRoaXMuc2ltLnZ5IDw9IGh1bGxMaW1pdDtcbiAgICAgIGNvbnN0IG9uUGFkID0gTWF0aC5hYnModGhpcy5zaW0ueCkgPD0gd29ybGQucGFkSGFsZldpZHRoO1xuICAgICAgY29uc3QgcmluZ0NvbG9yID0gc2FmZSAmJiBvblBhZCA/IDB4MjJjNTVlIDogc2FmZSA/IDB4ZjU5ZTBiIDogMHhlZjQ0NDQ7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCByaW5nQ29sb3IsIDAuNjUpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VFbGxpcHNlKHBvZFBvcy54LCB0aGlzLmdyb3VuZFksIDM0LCA5KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG50eXBlIFNmeEtleSA9XG4gIHwgJ2NodXRlJ1xuICB8ICdkZWJyaXMnXG4gIHwgJ2ltcGFjdF9zb2Z0J1xuICB8ICdpbXBhY3RfaGFyZCdcbiAgfCAnc2VhbCdcbiAgfCAndWlfY2xpY2snXG4gIHwgJ2xhdW5jaCc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRocnVzdGVyOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0aHJ1c3RlclBsYXlpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fb2JzZXJ2YXRvcnkubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMudGhydXN0ZXIgPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF90aHJ1c3Rlci53YXYnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuNDIsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3QgbWFwOiBSZWNvcmQ8U2Z4S2V5LCB7IHNyYzogc3RyaW5nOyB2b2w6IG51bWJlciB9PiA9IHtcbiAgICAgIGNodXRlOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfY2h1dGUud2F2Jywgdm9sOiAwLjU4IH0sXG4gICAgICBkZWJyaXM6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9kZWJyaXMud2F2Jywgdm9sOiAwLjUgfSxcbiAgICAgIGltcGFjdF9zb2Z0OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfaW1wYWN0X3NvZnQud2F2Jywgdm9sOiAwLjY1IH0sXG4gICAgICBpbXBhY3RfaGFyZDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2ltcGFjdF9oYXJkLndhdicsIHZvbDogMC43MiB9LFxuICAgICAgc2VhbDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3NlYWwud2F2Jywgdm9sOiAwLjcyIH0sXG4gICAgICB1aV9jbGljazogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicsIHZvbDogMC40IH0sXG4gICAgICBsYXVuY2g6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9sYXVuY2gud2F2Jywgdm9sOiAwLjU4IH0sXG4gICAgfTtcblxuICAgIChPYmplY3Qua2V5cyhtYXApIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW21hcFtrZXldLnNyY10sXG4gICAgICAgIHZvbHVtZTogbWFwW2tleV0udm9sLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ20pIHRoaXMuaW5pdCgpO1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBhdWRpbyBjb250ZXh0IHJlc3VtZSBpc3N1ZXNcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlO1xuICAgIEhvd2xlci5tdXRlKG11dGUpO1xuICAgIGlmICghbXV0ZSAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gICAgaWYgKG11dGUpIHtcbiAgICAgIHRoaXMuc2V0VGhydXN0ZXIoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuc2Z4W2tleV0/LnBsYXkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaHJ1c3RlcihhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGhydXN0ZXIgfHwgIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkge1xuICAgICAgaWYgKHRoaXMudGhydXN0ZXJQbGF5aW5nICYmIHRoaXMudGhydXN0ZXIpIHtcbiAgICAgICAgdGhpcy50aHJ1c3Rlci5zdG9wKCk7XG4gICAgICAgIHRoaXMudGhydXN0ZXJQbGF5aW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChhY3RpdmUgJiYgIXRoaXMudGhydXN0ZXJQbGF5aW5nKSB7XG4gICAgICB0aGlzLnRocnVzdGVyLnBsYXkoKTtcbiAgICAgIHRoaXMudGhydXN0ZXJQbGF5aW5nID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKCFhY3RpdmUgJiYgdGhpcy50aHJ1c3RlclBsYXlpbmcpIHtcbiAgICAgIHRoaXMudGhydXN0ZXIuc3RvcCgpO1xuICAgICAgdGhpcy50aHJ1c3RlclBsYXlpbmcgPSBmYWxzZTtcbiAgICB9XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBXb3JsZElkID0gJ21vb24nIHwgJ21hcnMnIHwgJ2VhcnRoJztcbmV4cG9ydCB0eXBlIE1hc3NQcmVzZXQgPSAnbGlnaHQnIHwgJ21lZGl1bScgfCAnaGVhdnknO1xuZXhwb3J0IHR5cGUgQ2h1dGVQcmVzZXQgPSAnbm9uZScgfCAnc21hbGwnIHwgJ21lZGl1bScgfCAnbGFyZ2UnO1xuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncHJlcCcgfCAncGxheWluZycgfCAncmVzdWx0JztcbmV4cG9ydCB0eXBlIERyb3BPdXRjb21lID0gJ2ZseWluZycgfCAnYm91bmNpbmcnIHwgJ3N1Y2Nlc3MnIHwgJ29mZl90YXJnZXQnIHwgJ2NyYXNoZWQnO1xuZXhwb3J0IHR5cGUgQ2h1dGVTdGF0ZSA9ICdzdG93ZWQnIHwgJ2RlcGxveWluZycgfCAnb3BlbicgfCAnbGltcF92YWN1dW0nIHwgJ2RhbWFnZWQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmxkQ29uZmlnIHtcbiAgaWQ6IFdvcmxkSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgZ3Jhdml0eTogbnVtYmVyOyAvLyBtL3NeMlxuICBhaXJEZW5zaXR5OiBudW1iZXI7IC8vIGtnL21eMyBlZmZlY3RpdmUgZHJhZyBkZW5zaXR5XG4gIGJnS2V5OiBzdHJpbmc7XG4gIGJyaWVmOiBzdHJpbmc7XG4gIHBhZEhhbGZXaWR0aDogbnVtYmVyOyAvLyBtZXRlcnNcbiAgZGVicmlzQ291bnQ6IG51bWJlcjtcbiAgc2t5VG9wQ29sb3I6IG51bWJlcjtcbiAgZHVzdENvbG9yOiBudW1iZXI7XG4gIHdpbmRTdHJlbmd0aDogbnVtYmVyOyAvLyBtL3NeMiBzdWJ0bGUgY3Jvc3N3aW5kXG59XG5cbmV4cG9ydCBjb25zdCBXT1JMRFM6IFJlY29yZDxXb3JsZElkLCBXb3JsZENvbmZpZz4gPSB7XG4gIG1vb246IHtcbiAgICBpZDogJ21vb24nLFxuICAgIG5hbWU6ICdNT09OJyxcbiAgICBzdWJ0aXRsZTogJ0x1bmFyIENyYXRlcnMnLFxuICAgIGdyYXZpdHk6IDEuNjIsXG4gICAgYWlyRGVuc2l0eTogMC4wLFxuICAgIGJnS2V5OiAnYmdfbW9vbicsXG4gICAgYnJpZWY6ICdWQUNVVU0gKFx1MDNDMSA9IDAuMDApOiBaZXJvIGFpciBkcmFnISBGZWF0aGVycyAmIGJvdWxkZXJzIGZhbGwgaWRlbnRpY2FsbHkgXHUyMDE0IHBhcmFjaHV0ZXMgZG8gbm90aGluZy4gUmVseSBvbiByZXRyby10aHJ1c3RlcnMhJyxcbiAgICBwYWRIYWxmV2lkdGg6IDI2LFxuICAgIGRlYnJpc0NvdW50OiAzLFxuICAgIHNreVRvcENvbG9yOiAweDA1MDcwZSxcbiAgICBkdXN0Q29sb3I6IDB4Y2JkNWUxLFxuICAgIHdpbmRTdHJlbmd0aDogMCxcbiAgfSxcbiAgbWFyczoge1xuICAgIGlkOiAnbWFycycsXG4gICAgbmFtZTogJ01BUlMnLFxuICAgIHN1YnRpdGxlOiAnTWFydGlhbiBDYW55b25zJyxcbiAgICBncmF2aXR5OiAzLjcxLFxuICAgIGFpckRlbnNpdHk6IDAuMjIsXG4gICAgYmdLZXk6ICdiZ19tYXJzJyxcbiAgICBicmllZjogJ1RISU4gQVRNT1NQSEVSRSAoXHUwM0MxID0gMC4yMik6IExvdyBhaXIgZHJhZy4gVXNlIGEgbGFyZ2UgY2Fub3B5IHBsdXMgYSBmaW5hbCByZXRyby10aHJ1c3RlciBidXJuIGZvciBzYWZlIHRvdWNoZG93bi4nLFxuICAgIHBhZEhhbGZXaWR0aDogMjQsXG4gICAgZGVicmlzQ291bnQ6IDQsXG4gICAgc2t5VG9wQ29sb3I6IDB4MmExZDNkLFxuICAgIGR1c3RDb2xvcjogMHhkOTc3NDYsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjI1LFxuICB9LFxuICBlYXJ0aDoge1xuICAgIGlkOiAnZWFydGgnLFxuICAgIG5hbWU6ICdFQVJUSCcsXG4gICAgc3VidGl0bGU6ICdBbHBpbmUgTW91bnRhaW4gQmFzZScsXG4gICAgZ3Jhdml0eTogOS44MSxcbiAgICBhaXJEZW5zaXR5OiAxLjIyLFxuICAgIGJnS2V5OiAnYmdfZWFydGgnLFxuICAgIGJyaWVmOiAnREVOU0UgQVRNT1NQSEVSRSAoXHUwM0MxID0gMS4yMik6IFN0cm9uZyBhaXIgZHJhZyEgTWF0Y2ggY2Fub3B5IGFyZWEgdG8gcG9kIG1hc3MgdG8gaGl0IHNhZmUgdGVybWluYWwgdmVsb2NpdHkgcXVpY2tseS4nLFxuICAgIHBhZEhhbGZXaWR0aDogMjIsXG4gICAgZGVicmlzQ291bnQ6IDQsXG4gICAgc2t5VG9wQ29sb3I6IDB4MGIyYTViLFxuICAgIGR1c3RDb2xvcjogMHg5NGEzYjgsXG4gICAgd2luZFN0cmVuZ3RoOiAwLjQ1LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1BU1NfUFJFU0VUUzogUmVjb3JkPE1hc3NQcmVzZXQsIHsgbGFiZWw6IHN0cmluZzsga2c6IG51bWJlciB9PiA9IHtcbiAgbGlnaHQ6IHsgbGFiZWw6ICdMSUdIVCcsIGtnOiAxMjAgfSxcbiAgbWVkaXVtOiB7IGxhYmVsOiAnTUVESVVNJywga2c6IDIyMCB9LFxuICBoZWF2eTogeyBsYWJlbDogJ0hFQVZZJywga2c6IDM2MCB9LFxufTtcblxuZXhwb3J0IGNvbnN0IENIVVRFX1BSRVNFVFM6IFJlY29yZDxDaHV0ZVByZXNldCwgeyBsYWJlbDogc3RyaW5nOyBhcmVhOiBudW1iZXI7IHNjYWxlOiBudW1iZXIgfT4gPSB7XG4gIG5vbmU6IHsgbGFiZWw6ICdOT05FJywgYXJlYTogMCwgc2NhbGU6IDAgfSxcbiAgc21hbGw6IHsgbGFiZWw6ICdTTUFMTCcsIGFyZWE6IDE4LCBzY2FsZTogMC43MiB9LFxuICBtZWRpdW06IHsgbGFiZWw6ICdNRURJVU0nLCBhcmVhOiA0Miwgc2NhbGU6IDAuOTYgfSxcbiAgbGFyZ2U6IHsgbGFiZWw6ICdMQVJHRScsIGFyZWE6IDgwLCBzY2FsZTogMS4yMiB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEhVTExfVVBHUkFERVMgPSBbXG4gIHsgbGV2ZWw6IDEsIG1heEltcGFjdFNwZWVkOiA4LjAsIGNvc3Q6IDAgfSxcbiAgeyBsZXZlbDogMiwgbWF4SW1wYWN0U3BlZWQ6IDEwLjUsIGNvc3Q6IDEyMCB9LFxuICB7IGxldmVsOiAzLCBtYXhJbXBhY3RTcGVlZDogMTMuMCwgY29zdDogMjYwIH0sXG4gIHsgbGV2ZWw6IDQsIG1heEltcGFjdFNwZWVkOiAxNi4wLCBjb3N0OiA0NTAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUSFJVU1RFUl9VUEdSQURFUyA9IFtcbiAgeyBsZXZlbDogMSwgdGhydXN0TjogMjAwMCwgZnVlbFNlY29uZHM6IDguNSwgY29zdDogMCB9LFxuICB7IGxldmVsOiAyLCB0aHJ1c3ROOiAyNjAwLCBmdWVsU2Vjb25kczogMTEuMCwgY29zdDogMTIwIH0sXG4gIHsgbGV2ZWw6IDMsIHRocnVzdE46IDMzMDAsIGZ1ZWxTZWNvbmRzOiAxMy41LCBjb3N0OiAyNjAgfSxcbiAgeyBsZXZlbDogNCwgdGhydXN0TjogNDIwMCwgZnVlbFNlY29uZHM6IDE2LjUsIGNvc3Q6IDQ1MCB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBBZ2VuY3lSYW5rIHtcbiAgbWluU3RyZWFrOiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBBR0VOQ1lfUkFOS1M6IEFnZW5jeVJhbmtbXSA9IFtcbiAgeyBtaW5TdHJlYWs6IDAsIHRpdGxlOiAnT1JCSVRBTCBJTlRFUk4nIH0sXG4gIHsgbWluU3RyZWFrOiAxLCB0aXRsZTogJ0RST1AgVEVDSE5JQ0lBTicgfSxcbiAgeyBtaW5TdHJlYWs6IDMsIHRpdGxlOiAnVFJBSkVDVE9SWSBTUEVDSUFMSVNUJyB9LFxuICB7IG1pblN0cmVhazogNSwgdGl0bGU6ICdBVE1PU1BIRVJJQyBQSUxPVCcgfSxcbiAgeyBtaW5TdHJlYWs6IDgsIHRpdGxlOiAnTUFTVEVSIERST1AgRU5HSU5FRVInIH0sXG4gIHsgbWluU3RyZWFrOiAxMiwgdGl0bGU6ICdHQUxBQ1RJQyBBR0VOQ1kgRElSRUNUT1InIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWdlbmN5UmFuayhzdHJlYWs6IG51bWJlcik6IHN0cmluZyB7XG4gIGxldCB0aXRsZSA9IEFHRU5DWV9SQU5LU1swXS50aXRsZTtcbiAgZm9yIChjb25zdCByIG9mIEFHRU5DWV9SQU5LUykge1xuICAgIGlmIChzdHJlYWsgPj0gci5taW5TdHJlYWspIHRpdGxlID0gci50aXRsZTtcbiAgfVxuICByZXR1cm4gdGl0bGU7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIGNyZWRpdHM6IG51bWJlcjtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIGJlc3RTdHJlYWs6IG51bWJlcjtcbiAgaHVsbExldmVsOiBudW1iZXI7XG4gIHRocnVzdGVyTGV2ZWw6IG51bWJlcjtcbiAgY29tcGxldGVkV29ybGRzOiBXb3JsZElkW107XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY3JlZGl0czogMCxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBodWxsTGV2ZWw6IDEsXG4gIHRocnVzdGVyTGV2ZWw6IDEsXG4gIGNvbXBsZXRlZFdvcmxkczogW10sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgRHJvcENvbmZpZyB7XG4gIHdvcmxkSWQ6IFdvcmxkSWQ7XG4gIG1hc3NQcmVzZXQ6IE1hc3NQcmVzZXQ7XG4gIGNodXRlUHJlc2V0OiBDaHV0ZVByZXNldDtcbiAgaHVsbExldmVsOiBudW1iZXI7XG4gIHRocnVzdGVyTGV2ZWw6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEZWJyaXNJdGVtIHtcbiAgaWQ6IG51bWJlcjtcbiAgeDogbnVtYmVyOyAvLyBtZXRlcnNcbiAgYWx0aXR1ZGU6IG51bWJlcjsgLy8gbWV0ZXJzXG4gIHZ4OiBudW1iZXI7IC8vIG0vc1xuICB2eTogbnVtYmVyOyAvLyBtL3MgZG93bndhcmRcbiAgcmFkaXVzOiBudW1iZXI7IC8vIG1ldGVyc1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGluOiBudW1iZXI7XG4gIGhpdDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEcm9wUmVzdWx0IHtcbiAgb3V0Y29tZTogJ3N1Y2Nlc3MnIHwgJ29mZl90YXJnZXQnIHwgJ2NyYXNoZWQnO1xuICBpbXBhY3RTcGVlZDogbnVtYmVyO1xuICBodWxsTGltaXQ6IG51bWJlcjtcbiAgZGlzdGFuY2VGcm9tQ2VudGVyOiBudW1iZXI7XG4gIGVsYXBzZWRUaW1lOiBudW1iZXI7XG4gIGZ1ZWxSZW1haW5pbmdQY3Q6IG51bWJlcjtcbiAgYmFzZVNjb3JlOiBudW1iZXI7XG4gIGFjY3VyYWN5Qm9udXM6IG51bWJlcjtcbiAgc3BlZWRCb251czogbnVtYmVyO1xuICBmdWVsQm9udXM6IG51bWJlcjtcbiAgbXVsdGlwbGllcjogbnVtYmVyO1xuICB0b3RhbFNjb3JlOiBudW1iZXI7XG4gIGNyZWRpdHNFYXJuZWQ6IG51bWJlcjtcbiAgdGlwOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgbGl2ZXM6IG51bWJlcjtcbiAgICBzdHJlYWs6IG51bWJlcjtcbiAgICBjcmVkaXRzOiBudW1iZXI7XG4gICAgd29ybGQ6IFdvcmxkSWQ7XG4gICAgcGxheWVyOiB7XG4gICAgICB4OiBudW1iZXI7XG4gICAgICBhbHRpdHVkZTogbnVtYmVyO1xuICAgICAgdng6IG51bWJlcjtcbiAgICAgIHZ5OiBudW1iZXI7XG4gICAgICBmdWVsOiBudW1iZXI7XG4gICAgICBjaHV0ZVN0YXRlOiBDaHV0ZVN0YXRlO1xuICAgICAgb3V0Y29tZTogRHJvcE91dGNvbWU7XG4gICAgfTtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBsYXVuY2hEcm9wKCk6IHZvaWQ7XG4gIHNlbGVjdFdvcmxkKHdvcmxkOiBXb3JsZElkKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICAgICAgICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgICAgICAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgICAgb25BdXRvU2F2ZT86IChcbiAgICAgICAgICBjYWxsYmFjazogKHJlYXNvbjogc3RyaW5nKSA9PiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHZvaWQsXG4gICAgICAgICAgb3B0aW9ucz86IHsgaW50ZXJ2YWxNcz86IG51bWJlcjsga2V5Pzogc3RyaW5nIH0sXG4gICAgICAgICkgPT4gKCkgPT4gdm9pZDtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scz86IChjb25maWc6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBDSFVURV9QUkVTRVRTLFxuICBDaHV0ZVN0YXRlLFxuICBEZWJyaXNJdGVtLFxuICBEcm9wQ29uZmlnLFxuICBEcm9wT3V0Y29tZSxcbiAgRHJvcFJlc3VsdCxcbiAgSFVMTF9VUEdSQURFUyxcbiAgTUFTU19QUkVTRVRTLFxuICBUSFJVU1RFUl9VUEdSQURFUyxcbiAgV09STERTLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUQVJUX0FMVElUVURFID0gMzYwOyAvLyBtZXRlcnNcbmV4cG9ydCBjb25zdCBBVVRPX0NIVVRFX0FMVElUVURFID0gMjEwOyAvLyBtZXRlcnNcbmV4cG9ydCBjb25zdCBDT1JSSURPUl9IQUxGX1dJRFRIID0gMTM1OyAvLyBtZXRlcnNcbmNvbnN0IFBPRF9CQVNFX0FSRUEgPSAwLjY7IC8vIG1eMlxuY29uc3QgRFJBR19DT0VGRiA9IDEuNDtcblxuZXhwb3J0IGludGVyZmFjZSBDb250cm9sSW5wdXQge1xuICBsZWZ0OiBib29sZWFuO1xuICByaWdodDogYm9vbGVhbjtcbiAgdGhydXN0OiBib29sZWFuO1xuICBkZXBsb3lDaHV0ZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaW1FdmVudCB7XG4gIHR5cGU6ICdjaHV0ZV9kZXBsb3knIHwgJ2NodXRlX3ZhY3V1bScgfCAnZGVicmlzX2hpdCcgfCAnZGVicmlzX2dyYXplJyB8ICdpbXBhY3Rfc29mdCcgfCAnaW1wYWN0X2hhcmQnIHwgJ2ZpbmlzaGVkJztcbiAgaW1wYWN0U3BlZWQ/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlVGVybWluYWxWZWxvY2l0eShjb25maWc6IERyb3BDb25maWcsIGNodXRlT3BlbjogYm9vbGVhbiwgY2h1dGVEYW1hZ2VkID0gZmFsc2UpOiBudW1iZXIge1xuICBjb25zdCB3b3JsZCA9IFdPUkxEU1tjb25maWcud29ybGRJZF07XG4gIGlmICh3b3JsZC5haXJEZW5zaXR5IDw9IDApIHJldHVybiBJbmZpbml0eTtcbiAgY29uc3QgbWFzcyA9IE1BU1NfUFJFU0VUU1tjb25maWcubWFzc1ByZXNldF0ua2c7XG4gIGNvbnN0IGNodXRlQXJlYSA9IGNodXRlT3BlbiA/IENIVVRFX1BSRVNFVFNbY29uZmlnLmNodXRlUHJlc2V0XS5hcmVhICogKGNodXRlRGFtYWdlZCA/IDAuNTUgOiAxKSA6IDA7XG4gIGNvbnN0IGFyZWEgPSBQT0RfQkFTRV9BUkVBICsgY2h1dGVBcmVhO1xuICByZXR1cm4gTWF0aC5zcXJ0KCgyICogbWFzcyAqIHdvcmxkLmdyYXZpdHkpIC8gKHdvcmxkLmFpckRlbnNpdHkgKiBEUkFHX0NPRUZGICogYXJlYSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0SHVsbExpbWl0KGh1bGxMZXZlbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgaWR4ID0gTWF0aC5taW4oSFVMTF9VUEdSQURFUy5sZW5ndGggLSAxLCBNYXRoLm1heCgwLCBodWxsTGV2ZWwgLSAxKSk7XG4gIHJldHVybiBIVUxMX1VQR1JBREVTW2lkeF0ubWF4SW1wYWN0U3BlZWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUaHJ1c3RlclN0YXRzKHRocnVzdGVyTGV2ZWw6IG51bWJlcik6IHsgdGhydXN0TjogbnVtYmVyOyBmdWVsU2Vjb25kczogbnVtYmVyIH0ge1xuICBjb25zdCBpZHggPSBNYXRoLm1pbihUSFJVU1RFUl9VUEdSQURFUy5sZW5ndGggLSAxLCBNYXRoLm1heCgwLCB0aHJ1c3RlckxldmVsIC0gMSkpO1xuICByZXR1cm4gVEhSVVNURVJfVVBHUkFERVNbaWR4XTtcbn1cblxuZXhwb3J0IGNsYXNzIERyb3BTaW0ge1xuICBwdWJsaWMgY29uZmlnOiBEcm9wQ29uZmlnO1xuICBwdWJsaWMgYWx0aXR1ZGUgPSBTVEFSVF9BTFRJVFVERTtcbiAgcHVibGljIHggPSAwOyAvLyBtZXRlcnMsIDAgaXMgY2VudGVyIG9mIGxhbmRpbmcgcGFkXG4gIHB1YmxpYyB2eCA9IDA7IC8vIG0vc1xuICBwdWJsaWMgdnkgPSAwOyAvLyBtL3MgZG93bndhcmQgcG9zaXRpdmVcbiAgcHVibGljIGFuZ2xlID0gMDsgLy8gcmFkaWFuc1xuICBwdWJsaWMgYW5ndWxhclZlbCA9IDA7XG4gIHB1YmxpYyBmdWVsID0gMTsgLy8gMC4uMVxuICBwdWJsaWMgY2h1dGVTdGF0ZTogQ2h1dGVTdGF0ZSA9ICdzdG93ZWQnO1xuICBwdWJsaWMgY2h1dGVEZXBsb3lQcm9ncmVzcyA9IDA7IC8vIDAuLjFcbiAgcHVibGljIGVsYXBzZWRUaW1lID0gMDtcbiAgcHVibGljIG91dGNvbWU6IERyb3BPdXRjb21lID0gJ2ZseWluZyc7XG4gIHB1YmxpYyBpbXBhY3RTcGVlZCA9IDA7XG4gIHB1YmxpYyBib3VuY2VzID0gMDtcbiAgcHVibGljIHNldHRsZVRpbWVyID0gMDtcbiAgcHVibGljIGRlYnJpczogRGVicmlzSXRlbVtdID0gW107XG4gIHB1YmxpYyB0aHJ1c3RpbmcgPSBmYWxzZTtcbiAgcHVibGljIGxhdGVyYWxEaXIgPSAwOyAvLyAtMSwgMCwgMVxuICBwdWJsaWMgcmVzdWx0OiBEcm9wUmVzdWx0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcm5nU2VlZDogbnVtYmVyO1xuXG4gIGNvbnN0cnVjdG9yKGNvbmZpZzogRHJvcENvbmZpZywgc2VlZCA9IDEzMzcpIHtcbiAgICB0aGlzLmNvbmZpZyA9IHsgLi4uY29uZmlnIH07XG4gICAgdGhpcy5ybmdTZWVkID0gc2VlZDtcbiAgICB0aGlzLnJlc2V0KGNvbmZpZywgc2VlZCk7XG4gIH1cblxuICBwcml2YXRlIG5leHRSYW5kKCk6IG51bWJlciB7XG4gICAgdGhpcy5ybmdTZWVkID0gKHRoaXMucm5nU2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gdGhpcy5ybmdTZWVkIC8gNDI5NDk2NzI5NjtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChjb25maWc6IERyb3BDb25maWcsIHNlZWQ/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbmZpZyA9IHsgLi4uY29uZmlnIH07XG4gICAgaWYgKHNlZWQgIT09IHVuZGVmaW5lZCkgdGhpcy5ybmdTZWVkID0gc2VlZCA+Pj4gMDtcbiAgICB0aGlzLmFsdGl0dWRlID0gU1RBUlRfQUxUSVRVREU7XG4gICAgdGhpcy54ID0gKHRoaXMubmV4dFJhbmQoKSAtIDAuNSkgKiA0NDsgLy8gc2xpZ2h0IG9yYml0YWwgZW50cnkgb2Zmc2V0XG4gICAgdGhpcy52eCA9IDA7XG4gICAgdGhpcy52eSA9IDIuMDsgLy8gaW5pdGlhbCBlamVjdGlvbiB2ZWxvY2l0eVxuICAgIHRoaXMuYW5nbGUgPSAwO1xuICAgIHRoaXMuYW5ndWxhclZlbCA9IDA7XG4gICAgdGhpcy5mdWVsID0gMS4wO1xuICAgIHRoaXMuY2h1dGVTdGF0ZSA9ICdzdG93ZWQnO1xuICAgIHRoaXMuY2h1dGVEZXBsb3lQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5lbGFwc2VkVGltZSA9IDA7XG4gICAgdGhpcy5vdXRjb21lID0gJ2ZseWluZyc7XG4gICAgdGhpcy5pbXBhY3RTcGVlZCA9IDA7XG4gICAgdGhpcy5ib3VuY2VzID0gMDtcbiAgICB0aGlzLnNldHRsZVRpbWVyID0gMDtcbiAgICB0aGlzLnRocnVzdGluZyA9IGZhbHNlO1xuICAgIHRoaXMubGF0ZXJhbERpciA9IDA7XG4gICAgdGhpcy5yZXN1bHQgPSBudWxsO1xuICAgIHRoaXMuc3Bhd25EZWJyaXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EZWJyaXMoKTogdm9pZCB7XG4gICAgY29uc3Qgd29ybGQgPSBXT1JMRFNbdGhpcy5jb25maWcud29ybGRJZF07XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgICBjb25zdCBiYW5kcyA9IHdvcmxkLmRlYnJpc0NvdW50O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmFuZHM7IGkrKykge1xuICAgICAgY29uc3QgZnJvbUxlZnQgPSBpICUgMiA9PT0gMDtcbiAgICAgIGNvbnN0IGFsdCA9IDc1ICsgKChTVEFSVF9BTFRJVFVERSAtIDEzMCkgKiAoaSArIDAuNSkpIC8gYmFuZHMgKyAodGhpcy5uZXh0UmFuZCgpIC0gMC41KSAqIDI0O1xuICAgICAgY29uc3Qgc3BlZWRYID0gKDE0ICsgdGhpcy5uZXh0UmFuZCgpICogMTQpICogKGZyb21MZWZ0ID8gMSA6IC0xKTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGZyb21MZWZ0XG4gICAgICAgID8gLUNPUlJJRE9SX0hBTEZfV0lEVEggLSAyMCAtIHRoaXMubmV4dFJhbmQoKSAqIDYwXG4gICAgICAgIDogQ09SUklET1JfSEFMRl9XSURUSCArIDIwICsgdGhpcy5uZXh0UmFuZCgpICogNjA7XG4gICAgICB0aGlzLmRlYnJpcy5wdXNoKHtcbiAgICAgICAgaWQ6IGkgKyAxLFxuICAgICAgICB4OiBzdGFydFgsXG4gICAgICAgIGFsdGl0dWRlOiBhbHQsXG4gICAgICAgIHZ4OiBzcGVlZFgsXG4gICAgICAgIHZ5OiAxLjUgKyB0aGlzLm5leHRSYW5kKCkgKiAzLjAsXG4gICAgICAgIHJhZGl1czogOS41LFxuICAgICAgICBhbmdsZTogdGhpcy5uZXh0UmFuZCgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwaW46ICh0aGlzLm5leHRSYW5kKCkgLSAwLjUpICogMy42LFxuICAgICAgICBoaXQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRUZXJtaW5hbFZlbG9jaXR5KCk6IG51bWJlciB7XG4gICAgY29uc3Qgb3BlbiA9IHRoaXMuY2h1dGVTdGF0ZSA9PT0gJ29wZW4nIHx8IHRoaXMuY2h1dGVTdGF0ZSA9PT0gJ2RlcGxveWluZycgfHwgdGhpcy5jaHV0ZVN0YXRlID09PSAnZGFtYWdlZCc7XG4gICAgcmV0dXJuIGNvbXB1dGVUZXJtaW5hbFZlbG9jaXR5KHRoaXMuY29uZmlnLCBvcGVuLCB0aGlzLmNodXRlU3RhdGUgPT09ICdkYW1hZ2VkJyk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyLCBpbnB1dDogQ29udHJvbElucHV0LCBjdXJyZW50U3RyZWFrOiBudW1iZXIpOiBTaW1FdmVudFtdIHtcbiAgICBjb25zdCBldmVudHM6IFNpbUV2ZW50W10gPSBbXTtcbiAgICBpZiAodGhpcy5vdXRjb21lID09PSAnc3VjY2VzcycgfHwgdGhpcy5vdXRjb21lID09PSAnb2ZmX3RhcmdldCcgfHwgdGhpcy5vdXRjb21lID09PSAnY3Jhc2hlZCcpIHtcbiAgICAgIHJldHVybiBldmVudHM7XG4gICAgfVxuXG4gICAgY29uc3Qgd29ybGQgPSBXT1JMRFNbdGhpcy5jb25maWcud29ybGRJZF07XG4gICAgY29uc3QgbWFzcyA9IE1BU1NfUFJFU0VUU1t0aGlzLmNvbmZpZy5tYXNzUHJlc2V0XS5rZztcbiAgICBjb25zdCBjaHV0ZUluZm8gPSBDSFVURV9QUkVTRVRTW3RoaXMuY29uZmlnLmNodXRlUHJlc2V0XTtcbiAgICBjb25zdCB0aHJ1c3RlciA9IGdldFRocnVzdGVyU3RhdHModGhpcy5jb25maWcudGhydXN0ZXJMZXZlbCk7XG4gICAgY29uc3QgaHVsbExpbWl0ID0gZ2V0SHVsbExpbWl0KHRoaXMuY29uZmlnLmh1bGxMZXZlbCk7XG5cbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gUGFyYWNodXRlIGRlcGxveW1lbnQgY2hlY2sgKG1hbnVhbCBvciBhdXRvbWF0aWMgYXQgQVVUT19DSFVURV9BTFRJVFVERSlcbiAgICBpZiAoXG4gICAgICB0aGlzLm91dGNvbWUgPT09ICdmbHlpbmcnICYmXG4gICAgICB0aGlzLmNodXRlU3RhdGUgPT09ICdzdG93ZWQnICYmXG4gICAgICBjaHV0ZUluZm8uYXJlYSA+IDAgJiZcbiAgICAgICgoaW5wdXQuZGVwbG95Q2h1dGUgJiYgdGhpcy5hbHRpdHVkZSA8IFNUQVJUX0FMVElUVURFIC0gMTUpIHx8IHRoaXMuYWx0aXR1ZGUgPD0gQVVUT19DSFVURV9BTFRJVFVERSlcbiAgICApIHtcbiAgICAgIGlmICh3b3JsZC5haXJEZW5zaXR5IDw9IDApIHtcbiAgICAgICAgdGhpcy5jaHV0ZVN0YXRlID0gJ2xpbXBfdmFjdXVtJztcbiAgICAgICAgdGhpcy5jaHV0ZURlcGxveVByb2dyZXNzID0gMC4wMTtcbiAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnY2h1dGVfdmFjdXVtJyB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2h1dGVTdGF0ZSA9ICdkZXBsb3lpbmcnO1xuICAgICAgICB0aGlzLmNodXRlRGVwbG95UHJvZ3Jlc3MgPSAwLjAxO1xuICAgICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdjaHV0ZV9kZXBsb3knIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmNodXRlU3RhdGUgPT09ICdkZXBsb3lpbmcnIHx8IHRoaXMuY2h1dGVTdGF0ZSA9PT0gJ2xpbXBfdmFjdXVtJykge1xuICAgICAgdGhpcy5jaHV0ZURlcGxveVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5jaHV0ZURlcGxveVByb2dyZXNzICsgZHQgKiAyLjQpO1xuICAgICAgaWYgKHRoaXMuY2h1dGVTdGF0ZSA9PT0gJ2RlcGxveWluZycgJiYgdGhpcy5jaHV0ZURlcGxveVByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5jaHV0ZVN0YXRlID0gJ29wZW4nO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZvcmNlc1xuICAgIGxldCBheSA9IHdvcmxkLmdyYXZpdHk7XG4gICAgbGV0IGF4ID0gMDtcblxuICAgIC8vIEFpciBkcmFnIChxdWFkcmF0aWMpXG4gICAgaWYgKHdvcmxkLmFpckRlbnNpdHkgPiAwKSB7XG4gICAgICBsZXQgYWN0aXZlQ2h1dGVBcmVhID0gMDtcbiAgICAgIGlmICh0aGlzLmNodXRlU3RhdGUgPT09ICdkZXBsb3lpbmcnKSB7XG4gICAgICAgIGFjdGl2ZUNodXRlQXJlYSA9IGNodXRlSW5mby5hcmVhICogdGhpcy5jaHV0ZURlcGxveVByb2dyZXNzO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNodXRlU3RhdGUgPT09ICdvcGVuJykge1xuICAgICAgICBhY3RpdmVDaHV0ZUFyZWEgPSBjaHV0ZUluZm8uYXJlYTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jaHV0ZVN0YXRlID09PSAnZGFtYWdlZCcpIHtcbiAgICAgICAgYWN0aXZlQ2h1dGVBcmVhID0gY2h1dGVJbmZvLmFyZWEgKiAwLjU1O1xuICAgICAgfVxuICAgICAgY29uc3QgZWZmQXJlYSA9IFBPRF9CQVNFX0FSRUEgKyBhY3RpdmVDaHV0ZUFyZWE7XG4gICAgICBjb25zdCBkcmFnQWNjZWxZID0gKDAuNSAqIHdvcmxkLmFpckRlbnNpdHkgKiBEUkFHX0NPRUZGICogZWZmQXJlYSAqIHRoaXMudnkgKiBNYXRoLmFicyh0aGlzLnZ5KSkgLyBtYXNzO1xuICAgICAgYXkgLT0gZHJhZ0FjY2VsWTtcblxuICAgICAgLy8gU3VidGxlIGxhdGVyYWwgYWlyIGRhbXBpbmcgKyBsaWdodCBicmVlemVcbiAgICAgIGF4IC09IHRoaXMudnggKiAoMC4yNSArIDAuMTUgKiB3b3JsZC5haXJEZW5zaXR5KTtcbiAgICAgIGlmICh0aGlzLm91dGNvbWUgPT09ICdmbHlpbmcnKSB7XG4gICAgICAgIGF4ICs9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAwLjcpICogd29ybGQud2luZFN0cmVuZ3RoO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUaW55IFJDUyBkYW1waW5nIGluIHZhY3V1bSBzbyBzdGVlcmluZyBmZWVscyBjcmlzcFxuICAgICAgYXggLT0gdGhpcy52eCAqIDAuMTg7XG4gICAgfVxuXG4gICAgLy8gUmV0cm8tdGhydXN0ZXIgKHVwd2FyZClcbiAgICB0aGlzLnRocnVzdGluZyA9IGZhbHNlO1xuICAgIGlmICh0aGlzLm91dGNvbWUgPT09ICdmbHlpbmcnICYmIGlucHV0LnRocnVzdCAmJiB0aGlzLmZ1ZWwgPiAwKSB7XG4gICAgICB0aGlzLnRocnVzdGluZyA9IHRydWU7XG4gICAgICBjb25zdCBmdWVsVXNlID0gZHQgLyB0aHJ1c3Rlci5mdWVsU2Vjb25kcztcbiAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbCAtIGZ1ZWxVc2UpO1xuICAgICAgYXkgLT0gdGhydXN0ZXIudGhydXN0TiAvIG1hc3M7XG4gICAgfVxuXG4gICAgLy8gTGF0ZXJhbCBtaWNyby10aHJ1c3RlcnNcbiAgICB0aGlzLmxhdGVyYWxEaXIgPSAwO1xuICAgIGlmICh0aGlzLm91dGNvbWUgPT09ICdmbHlpbmcnKSB7XG4gICAgICBpZiAoaW5wdXQubGVmdCAmJiAhaW5wdXQucmlnaHQpIHRoaXMubGF0ZXJhbERpciA9IC0xO1xuICAgICAgZWxzZSBpZiAoaW5wdXQucmlnaHQgJiYgIWlucHV0LmxlZnQpIHRoaXMubGF0ZXJhbERpciA9IDE7XG4gICAgICBjb25zdCBsYXRBY2NlbCA9ICg3MjAwIC8gbWFzcykgKiAwLjQ1OyAvLyBzbmFwcHkgbGF0ZXJhbCBkb2RnZSByZWdhcmRsZXNzIG9mIHdvcmxkXG4gICAgICBheCArPSB0aGlzLmxhdGVyYWxEaXIgKiBsYXRBY2NlbDtcbiAgICB9XG5cbiAgICAvLyBJbnRlZ3JhdGUgcG9kIHZlbG9jaXR5ICYgcG9zaXRpb25cbiAgICB0aGlzLnZ4ICs9IGF4ICogZHQ7XG4gICAgdGhpcy52eSArPSBheSAqIGR0O1xuICAgIHRoaXMudnggPSBNYXRoLm1heCgtNDUsIE1hdGgubWluKDQ1LCB0aGlzLnZ4KSk7XG4gICAgdGhpcy52eSA9IE1hdGgubWF4KC0yOCwgTWF0aC5taW4oMTEwLCB0aGlzLnZ5KSk7XG5cbiAgICB0aGlzLnggKz0gdGhpcy52eCAqIGR0O1xuICAgIHRoaXMuYWx0aXR1ZGUgLT0gdGhpcy52eSAqIGR0O1xuXG4gICAgLy8gS2VlcCBpbnNpZGUgY3Jvc3Mtc2VjdGlvbiB3YWxsc1xuICAgIGlmICh0aGlzLnggPCAtQ09SUklET1JfSEFMRl9XSURUSCkge1xuICAgICAgdGhpcy54ID0gLUNPUlJJRE9SX0hBTEZfV0lEVEg7XG4gICAgICB0aGlzLnZ4ID0gTWF0aC5hYnModGhpcy52eCkgKiAwLjQ7XG4gICAgfSBlbHNlIGlmICh0aGlzLnggPiBDT1JSSURPUl9IQUxGX1dJRFRIKSB7XG4gICAgICB0aGlzLnggPSBDT1JSSURPUl9IQUxGX1dJRFRIO1xuICAgICAgdGhpcy52eCA9IC1NYXRoLmFicyh0aGlzLnZ4KSAqIDAuNDtcbiAgICB9XG5cbiAgICAvLyBQb2QgdGlsdCAvIHJvdGF0aW9uXG4gICAgaWYgKHRoaXMub3V0Y29tZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gTWF0aC5tYXgoLTAuMzUsIE1hdGgubWluKDAuMzUsIHRoaXMudnggKiAwLjAxNikpO1xuICAgICAgdGhpcy5hbmdsZSArPSAodGFyZ2V0QW5nbGUgLSB0aGlzLmFuZ2xlKSAqIE1hdGgubWluKDEsIGR0ICogNik7XG4gICAgfSBlbHNlIGlmICh0aGlzLm91dGNvbWUgPT09ICdib3VuY2luZycpIHtcbiAgICAgIHRoaXMuYW5nbGUgKz0gdGhpcy5hbmd1bGFyVmVsICogZHQ7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZhbGxpbmcgc3BhY2UgZGVicmlzICYgY2hlY2sgY29sbGlzaW9uc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpcykge1xuICAgICAgZC54ICs9IGQudnggKiBkdDtcbiAgICAgIGQuYWx0aXR1ZGUgLT0gZC52eSAqIGR0O1xuICAgICAgZC5hbmdsZSArPSBkLnNwaW4gKiBkdDtcblxuICAgICAgLy8gV3JhcCBob3Jpem9udGFsbHkgc28gY29ycmlkb3Igc3RheXMgbGl2ZWx5XG4gICAgICBpZiAoZC52eCA+IDAgJiYgZC54ID4gQ09SUklET1JfSEFMRl9XSURUSCArIDYwKSB7XG4gICAgICAgIGQueCA9IC1DT1JSSURPUl9IQUxGX1dJRFRIIC0gNDA7XG4gICAgICB9IGVsc2UgaWYgKGQudnggPCAwICYmIGQueCA8IC1DT1JSSURPUl9IQUxGX1dJRFRIIC0gNjApIHtcbiAgICAgICAgZC54ID0gQ09SUklET1JfSEFMRl9XSURUSCArIDQwO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWQuaGl0ICYmIHRoaXMub3V0Y29tZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgICAgY29uc3QgZHggPSBkLnggLSB0aGlzLng7XG4gICAgICAgIGNvbnN0IGR5ID0gZC5hbHRpdHVkZSAtIHRoaXMuYWx0aXR1ZGU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkaXN0IDwgZC5yYWRpdXMgKyA5LjApIHtcbiAgICAgICAgICBkLmhpdCA9IHRydWU7XG4gICAgICAgICAgdGhpcy52eCArPSBNYXRoLnNpZ24oZC52eCB8fCAxKSAqIDE0O1xuICAgICAgICAgIHRoaXMudnkgKz0gNC4yO1xuICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCArPSAoZC52eCA+IDAgPyAxIDogLTEpICogMi41O1xuICAgICAgICAgIGlmICh0aGlzLmNodXRlU3RhdGUgPT09ICdvcGVuJykge1xuICAgICAgICAgICAgdGhpcy5jaHV0ZVN0YXRlID0gJ2RhbWFnZWQnO1xuICAgICAgICAgIH1cbiAgICAgICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdkZWJyaXNfaGl0JyB9KTtcbiAgICAgICAgfSBlbHNlIGlmIChkaXN0IDwgZC5yYWRpdXMgKyAyMCAmJiBNYXRoLmFicyhkeSkgPCAxMikge1xuICAgICAgICAgIC8vIE5lYXItbWlzcyB3aG9vc2ggaGFuZGxlZCB2aXN1YWxseS9hdWRpYmx5IG9uY2VcbiAgICAgICAgICBpZiAoZC5pZCA+IDApIHtcbiAgICAgICAgICAgIGQuaWQgPSAtZC5pZDtcbiAgICAgICAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ2RlYnJpc19ncmF6ZScgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR3JvdW5kIGltcGFjdCBjaGVja1xuICAgIGlmICh0aGlzLmFsdGl0dWRlIDw9IDApIHtcbiAgICAgIHRoaXMuYWx0aXR1ZGUgPSAwO1xuICAgICAgY29uc3QgaGl0U3BlZWQgPSBNYXRoLmFicyh0aGlzLnZ5KTtcblxuICAgICAgaWYgKHRoaXMub3V0Y29tZSA9PT0gJ2ZseWluZycpIHtcbiAgICAgICAgdGhpcy5pbXBhY3RTcGVlZCA9IGhpdFNwZWVkO1xuICAgICAgICBjb25zdCBvblBhZCA9IE1hdGguYWJzKHRoaXMueCkgPD0gd29ybGQucGFkSGFsZldpZHRoO1xuXG4gICAgICAgIGlmIChoaXRTcGVlZCA8PSBodWxsTGltaXQgJiYgb25QYWQpIHtcbiAgICAgICAgICAvLyBQaW5wb2ludCBzYWZlIHRvdWNoZG93biFcbiAgICAgICAgICB0aGlzLnZ5ID0gMDtcbiAgICAgICAgICB0aGlzLnZ4ICo9IDAuMjtcbiAgICAgICAgICB0aGlzLmFuZ2xlID0gMDtcbiAgICAgICAgICB0aGlzLm91dGNvbWUgPSAnc3VjY2Vzcyc7XG4gICAgICAgICAgdGhpcy5yZXN1bHQgPSB0aGlzLmJ1aWxkUmVzdWx0KCdzdWNjZXNzJywgY3VycmVudFN0cmVhayk7XG4gICAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnaW1wYWN0X3NvZnQnLCBpbXBhY3RTcGVlZDogaGl0U3BlZWQgfSk7XG4gICAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnZmluaXNoZWQnIH0pO1xuICAgICAgICB9IGVsc2UgaWYgKGhpdFNwZWVkIDw9IGh1bGxMaW1pdCAmJiAhb25QYWQpIHtcbiAgICAgICAgICAvLyBTYWZlIHNwZWVkIGJ1dCBtaXNzZWQgdGFyZ2V0IHpvbmVcbiAgICAgICAgICB0aGlzLnZ5ID0gMDtcbiAgICAgICAgICB0aGlzLnZ4ICo9IDAuMjU7XG4gICAgICAgICAgdGhpcy5vdXRjb21lID0gJ29mZl90YXJnZXQnO1xuICAgICAgICAgIHRoaXMucmVzdWx0ID0gdGhpcy5idWlsZFJlc3VsdCgnb2ZmX3RhcmdldCcsIGN1cnJlbnRTdHJlYWspO1xuICAgICAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ2ltcGFjdF9zb2Z0JywgaW1wYWN0U3BlZWQ6IGhpdFNwZWVkIH0pO1xuICAgICAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ2ZpbmlzaGVkJyB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBFeGNlZWRlZCBodWxsIGltcGFjdCBsaW1pdCAtPiBib3VuY2UgcGh5c2ljcyFcbiAgICAgICAgICB0aGlzLm91dGNvbWUgPSAnYm91bmNpbmcnO1xuICAgICAgICAgIHRoaXMuYm91bmNlcyA9IDE7XG4gICAgICAgICAgdGhpcy52eSA9IC1NYXRoLm1pbigyNiwgaGl0U3BlZWQgKiAwLjQ4KTtcbiAgICAgICAgICB0aGlzLnZ4ICs9ICh0aGlzLnggPj0gMCA/IDEgOiAtMSkgKiAoOCArIGhpdFNwZWVkICogMC4zNSk7XG4gICAgICAgICAgdGhpcy5hbmd1bGFyVmVsID0gKHRoaXMudnggPj0gMCA/IDEgOiAtMSkgKiAoNC41ICsgaGl0U3BlZWQgKiAwLjEyKTtcbiAgICAgICAgICB0aGlzLmNodXRlU3RhdGUgPSAnc3Rvd2VkJztcbiAgICAgICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdpbXBhY3RfaGFyZCcsIGltcGFjdFNwZWVkOiBoaXRTcGVlZCB9KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLm91dGNvbWUgPT09ICdib3VuY2luZycpIHtcbiAgICAgICAgaWYgKHRoaXMudnkgPiA0LjUgJiYgdGhpcy5ib3VuY2VzIDwgMykge1xuICAgICAgICAgIHRoaXMuYm91bmNlcysrO1xuICAgICAgICAgIHRoaXMudnkgPSAtdGhpcy52eSAqIDAuNDI7XG4gICAgICAgICAgdGhpcy52eCAqPSAwLjcyO1xuICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCAqPSAwLjc7XG4gICAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnaW1wYWN0X2hhcmQnLCBpbXBhY3RTcGVlZDogaGl0U3BlZWQgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy52eSA9IDA7XG4gICAgICAgICAgdGhpcy52eCAqPSAwLjg1O1xuICAgICAgICAgIHRoaXMuYW5ndWxhclZlbCAqPSAwLjg1O1xuICAgICAgICAgIHRoaXMuc2V0dGxlVGltZXIgKz0gZHQ7XG4gICAgICAgICAgaWYgKHRoaXMuc2V0dGxlVGltZXIgPj0gMC40NSkge1xuICAgICAgICAgICAgdGhpcy5vdXRjb21lID0gJ2NyYXNoZWQnO1xuICAgICAgICAgICAgdGhpcy5yZXN1bHQgPSB0aGlzLmJ1aWxkUmVzdWx0KCdjcmFzaGVkJywgY3VycmVudFN0cmVhayk7XG4gICAgICAgICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdmaW5pc2hlZCcgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGV2ZW50cztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSZXN1bHQob3V0Y29tZTogJ3N1Y2Nlc3MnIHwgJ29mZl90YXJnZXQnIHwgJ2NyYXNoZWQnLCBjdXJyZW50U3RyZWFrOiBudW1iZXIpOiBEcm9wUmVzdWx0IHtcbiAgICBjb25zdCB3b3JsZCA9IFdPUkxEU1t0aGlzLmNvbmZpZy53b3JsZElkXTtcbiAgICBjb25zdCBodWxsTGltaXQgPSBnZXRIdWxsTGltaXQodGhpcy5jb25maWcuaHVsbExldmVsKTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnModGhpcy54KTtcbiAgICBjb25zdCBmdWVsUGN0ID0gTWF0aC5yb3VuZCh0aGlzLmZ1ZWwgKiAxMDApO1xuXG4gICAgaWYgKG91dGNvbWUgPT09ICdzdWNjZXNzJykge1xuICAgICAgY29uc3QgYmFzZVNjb3JlID0gNTAwO1xuICAgICAgY29uc3QgYWNjdXJhY3lSYXRpbyA9IE1hdGgubWF4KDAsIDEgLSBkaXN0IC8gd29ybGQucGFkSGFsZldpZHRoKTtcbiAgICAgIGNvbnN0IGFjY3VyYWN5Qm9udXMgPSBNYXRoLnJvdW5kKGFjY3VyYWN5UmF0aW8gKiAzMDApO1xuICAgICAgLy8gRmFzdGVyIGRlc2NlbnQgZWFybnMgaGlnaGVyIHNwZWVkIGJvbnVzICh0YXJnZXQgPD0gMjhzKVxuICAgICAgY29uc3Qgc3BlZWRSYXRpbyA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICgzMiAtIHRoaXMuZWxhcHNlZFRpbWUpIC8gMTgpKTtcbiAgICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLnJvdW5kKHNwZWVkUmF0aW8gKiAzMDApO1xuICAgICAgY29uc3QgZnVlbEJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLmZ1ZWwgKiAxNTApO1xuICAgICAgY29uc3QgbXVsdGlwbGllciA9IE51bWJlcigoMSArIE1hdGgubWluKDIuMCwgY3VycmVudFN0cmVhayAqIDAuMjUpKS50b0ZpeGVkKDIpKTtcbiAgICAgIGNvbnN0IHRvdGFsU2NvcmUgPSBNYXRoLnJvdW5kKChiYXNlU2NvcmUgKyBhY2N1cmFjeUJvbnVzICsgc3BlZWRCb251cyArIGZ1ZWxCb251cykgKiBtdWx0aXBsaWVyKTtcbiAgICAgIGNvbnN0IGNyZWRpdHNFYXJuZWQgPSBNYXRoLm1heCg0MCwgTWF0aC5yb3VuZCh0b3RhbFNjb3JlICogMC4yMikpO1xuXG4gICAgICBsZXQgdGlwID0gJ0NsZWFuIHRlbGVtZXRyeSEgVHJ5IHJlZHVjaW5nIGNhbm9weSBhcmVhIG9yIGZpcmluZyBhIGxhdGUgcmV0cm8tYnVybiBmb3IgYSBmYXN0ZXIgU3BlZWQgQm9udXMuJztcbiAgICAgIGlmICh0aGlzLmNvbmZpZy53b3JsZElkID09PSAnbW9vbicpIHtcbiAgICAgICAgdGlwID0gJ1ZhY3V1bSBtYXN0ZXJ5ISBXaXRob3V0IGFpciByZXNpc3RhbmNlLCBvbmx5IHlvdXIgcmV0cm8tdGhydXN0ZXJzIGNvdW50ZXIgbHVuYXIgZ3Jhdml0eSAoMS42MiBtL3NcdTAwQjIpLic7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29uZmlnLndvcmxkSWQgPT09ICdtYXJzJykge1xuICAgICAgICB0aXAgPSAnR3JlYXQgTWFydGlhbiBlbnRyeSEgVGhpbiBhaXIgc2xvd3MgeW91IHBhcnR3YXksIGFuZCBwcmVjaXNpb24gdGhydXN0IHNlYWxzIHRoZSB0b3VjaGRvd24uJztcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb3V0Y29tZSxcbiAgICAgICAgaW1wYWN0U3BlZWQ6IHRoaXMuaW1wYWN0U3BlZWQsXG4gICAgICAgIGh1bGxMaW1pdCxcbiAgICAgICAgZGlzdGFuY2VGcm9tQ2VudGVyOiBkaXN0LFxuICAgICAgICBlbGFwc2VkVGltZTogdGhpcy5lbGFwc2VkVGltZSxcbiAgICAgICAgZnVlbFJlbWFpbmluZ1BjdDogZnVlbFBjdCxcbiAgICAgICAgYmFzZVNjb3JlLFxuICAgICAgICBhY2N1cmFjeUJvbnVzLFxuICAgICAgICBzcGVlZEJvbnVzLFxuICAgICAgICBmdWVsQm9udXMsXG4gICAgICAgIG11bHRpcGxpZXIsXG4gICAgICAgIHRvdGFsU2NvcmUsXG4gICAgICAgIGNyZWRpdHNFYXJuZWQsXG4gICAgICAgIHRpcCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKG91dGNvbWUgPT09ICdvZmZfdGFyZ2V0Jykge1xuICAgICAgY29uc3QgdG90YWxTY29yZSA9IDE1MDtcbiAgICAgIGNvbnN0IGNyZWRpdHNFYXJuZWQgPSAzNTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG91dGNvbWUsXG4gICAgICAgIGltcGFjdFNwZWVkOiB0aGlzLmltcGFjdFNwZWVkLFxuICAgICAgICBodWxsTGltaXQsXG4gICAgICAgIGRpc3RhbmNlRnJvbUNlbnRlcjogZGlzdCxcbiAgICAgICAgZWxhcHNlZFRpbWU6IHRoaXMuZWxhcHNlZFRpbWUsXG4gICAgICAgIGZ1ZWxSZW1haW5pbmdQY3Q6IGZ1ZWxQY3QsXG4gICAgICAgIGJhc2VTY29yZTogMTUwLFxuICAgICAgICBhY2N1cmFjeUJvbnVzOiAwLFxuICAgICAgICBzcGVlZEJvbnVzOiAwLFxuICAgICAgICBmdWVsQm9udXM6IDAsXG4gICAgICAgIG11bHRpcGxpZXI6IDEsXG4gICAgICAgIHRvdGFsU2NvcmUsXG4gICAgICAgIGNyZWRpdHNFYXJuZWQsXG4gICAgICAgIHRpcDogJ1NhZmUgdG91Y2hkb3duIHNwZWVkLCBidXQgeW91IG1pc3NlZCB0aGUgaWxsdW1pbmF0ZWQgbGFuZGluZyBwYWQhIFVzZSBsYXRlcmFsIG1pY3JvLXRocnVzdGVycyAoQS9EIG9yIFx1MjVDMC9cdTI1QjYpIHRvIGNlbnRlciB5b3VyIHBvZC4nLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBDcmFzaGVkIC8gYm91bmNlZFxuICAgIGxldCB0aXAgPSBgSW1wYWN0IHZlbG9jaXR5ICgke3RoaXMuaW1wYWN0U3BlZWQudG9GaXhlZCgxKX0gbS9zKSBleGNlZWRlZCB5b3VyIGh1bGwgbGltaXQgKCR7aHVsbExpbWl0LnRvRml4ZWQoMSl9IG0vcyksIGNhdXNpbmcgYSBoYXJkIGJvdW5jZS5gO1xuICAgIGlmICh3b3JsZC5haXJEZW5zaXR5ID09PSAwKSB7XG4gICAgICB0aXAgPSBgTHVuYXIgdmFjdXVtIGhhcyB6ZXJvIGFpciBkcmFnIFx1MjAxNCBwYXJhY2h1dGVzIGNhbm5vdCBzbG93IHlvdSBkb3duISBIb2xkIFJFVFJPIFRIUlVTVCBiZWZvcmUgdG91Y2hkb3duIHRvIGRyb3AgYmVsb3cgJHtodWxsTGltaXQudG9GaXhlZCgxKX0gbS9zLmA7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNvbmZpZy5jaHV0ZVByZXNldCA9PT0gJ25vbmUnIHx8IHRoaXMuY29uZmlnLmNodXRlUHJlc2V0ID09PSAnc21hbGwnKSB7XG4gICAgICB0aXAgPSBgSW5jcmVhc2UgcGFyYWNodXRlIGNhbm9weSBzdXJmYWNlIGFyZWEgdG8gbG93ZXIgdGVybWluYWwgdmVsb2NpdHksIG9yIGZpcmUgcmV0cm8tdGhydXN0ZXJzIHJpZ2h0IGJlZm9yZSBpbXBhY3QhYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGlwID0gYEltcGFjdCAoJHt0aGlzLmltcGFjdFNwZWVkLnRvRml4ZWQoMSl9IG0vcykgZXhjZWVkZWQgaHVsbCBsaW1pdCAoJHtodWxsTGltaXQudG9GaXhlZCgxKX0gbS9zKS4gTGlnaHRlbiBwb2QgbWFzcywgdXNlIGEgbGFyZ2VyIGNhbm9weSwgZmlyZSByZXRyby10aHJ1c3RlcnMsIG9yIHVwZ3JhZGUgUmVpbmZvcmNlZCBIdWxsIWA7XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIG91dGNvbWU6ICdjcmFzaGVkJyxcbiAgICAgIGltcGFjdFNwZWVkOiB0aGlzLmltcGFjdFNwZWVkLFxuICAgICAgaHVsbExpbWl0LFxuICAgICAgZGlzdGFuY2VGcm9tQ2VudGVyOiBkaXN0LFxuICAgICAgZWxhcHNlZFRpbWU6IHRoaXMuZWxhcHNlZFRpbWUsXG4gICAgICBmdWVsUmVtYWluaW5nUGN0OiBmdWVsUGN0LFxuICAgICAgYmFzZVNjb3JlOiAwLFxuICAgICAgYWNjdXJhY3lCb251czogMCxcbiAgICAgIHNwZWVkQm9udXM6IDAsXG4gICAgICBmdWVsQm9udXM6IDAsXG4gICAgICBtdWx0aXBsaWVyOiAxLFxuICAgICAgdG90YWxTY29yZTogMCxcbiAgICAgIGNyZWRpdHNFYXJuZWQ6IDE1LCAvLyBzbWFsbCBzYWx2YWdlIGNyZWRpdCBzbyBwbGF5ZXIgbmV2ZXIgZ2V0cyBzdHVja1xuICAgICAgdGlwLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBERUZBVUxUX1NBVkUsIFNhdmVEYXRhLCBXb3JsZElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2dkb19zYXZlX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZEZhbGxiYWNrKGtleTogc3RyaW5nKTogdW5rbm93biB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IG1lbSA9IG1lbW9yeUZhbGxiYWNrLmdldChrZXkpO1xuICAgIHJldHVybiBtZW0gPyBKU09OLnBhcnNlKG1lbSkgOiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkV29ybGRzOiBbXSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdmFsaWRXb3JsZHM6IFdvcmxkSWRbXSA9IFsnbW9vbicsICdtYXJzJywgJ2VhcnRoJ107XG4gIGNvbnN0IGNvbXBsZXRlZFdvcmxkcyA9IEFycmF5LmlzQXJyYXkob2JqLmNvbXBsZXRlZFdvcmxkcylcbiAgICA/IG9iai5jb21wbGV0ZWRXb3JsZHMuZmlsdGVyKCh3KTogdyBpcyBXb3JsZElkID0+IHZhbGlkV29ybGRzLmluY2x1ZGVzKHcgYXMgV29ybGRJZCkpXG4gICAgOiBbXTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3JlZGl0czogdHlwZW9mIG9iai5jcmVkaXRzID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmNyZWRpdHMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouY3JlZGl0cykpIDogMCxcbiAgICBoaWdoU2NvcmU6IHR5cGVvZiBvYmouaGlnaFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5oaWdoU2NvcmUpKSA6IDAsXG4gICAgYmVzdFN0cmVhazogdHlwZW9mIG9iai5iZXN0U3RyZWFrID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouYmVzdFN0cmVhaykpIDogMCxcbiAgICBodWxsTGV2ZWw6IHR5cGVvZiBvYmouaHVsbExldmVsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmh1bGxMZXZlbCkgPyBNYXRoLm1pbig0LCBNYXRoLm1heCgxLCBNYXRoLmZsb29yKG9iai5odWxsTGV2ZWwpKSkgOiAxLFxuICAgIHRocnVzdGVyTGV2ZWw6IHR5cGVvZiBvYmoudGhydXN0ZXJMZXZlbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai50aHJ1c3RlckxldmVsKSA/IE1hdGgubWluKDQsIE1hdGgubWF4KDEsIE1hdGguZmxvb3Iob2JqLnRocnVzdGVyTGV2ZWwpKSkgOiAxLFxuICAgIGNvbXBsZXRlZFdvcmxkcyxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCAxMjAwKSk7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3N0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTQVZFX0tFWSwgdW5kZWZpbmVkKSwgdGltZW91dF0pO1xuICAgICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gZmFsbCB0aHJvdWdoIHRvIGxvY2FsL21lbW9yeSBmYWxsYmFja1xuICAgIH1cbiAgfVxuICByZXR1cm4gc2FuaXRpemVTYXZlKHJlYWRGYWxsYmFjayhTQVZFX0tFWSkpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGZhbGwgdGhyb3VnaFxuICAgIH1cbiAgfVxuICB3cml0ZUZhbGxiYWNrKFNBVkVfS0VZLCBjbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfSxcbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyaWdnZXJIYXB0aWMobXM6IG51bWJlcik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSB1bnN1cHBvcnRlZCBwbGF0Zm9ybXNcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENIVVRFX1BSRVNFVFMsXG4gIENodXRlUHJlc2V0LFxuICBEcm9wQ29uZmlnLFxuICBEcm9wUmVzdWx0LFxuICBHYW1lU2NyZWVuLFxuICBIVUxMX1VQR1JBREVTLFxuICBNQVNTX1BSRVNFVFMsXG4gIE1hc3NQcmVzZXQsXG4gIFNhdmVEYXRhLFxuICBUSFJVU1RFUl9VUEdSQURFUyxcbiAgV09STERTLFxuICBXb3JsZElkLFxuICBnZXRBZ2VuY3lSYW5rLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEFVVE9fQ0hVVEVfQUxUSVRVREUsIERyb3BTaW0sIGNvbXB1dGVUZXJtaW5hbFZlbG9jaXR5LCBnZXRIdWxsTGltaXQgfSBmcm9tICcuL3BoeXNpY3MnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSGFuZGxlcnMge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RXb3JsZDogKHdvcmxkOiBXb3JsZElkKSA9PiB2b2lkO1xuICBvblNlbGVjdE1hc3M6IChtYXNzOiBNYXNzUHJlc2V0KSA9PiB2b2lkO1xuICBvblNlbGVjdENodXRlOiAoY2h1dGU6IENodXRlUHJlc2V0KSA9PiB2b2lkO1xuICBvblVwZ3JhZGVIdWxsOiAoKSA9PiB2b2lkO1xuICBvblVwZ3JhZGVUaHJ1c3RlcjogKCkgPT4gdm9pZDtcbiAgb25MYXVuY2hEcm9wOiAoKSA9PiB2b2lkO1xuICBvbkFib3J0VG9QcmVwOiAoKSA9PiB2b2lkO1xuICBvblJldHJ5RHJvcDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblRvdWNoQ29udHJvbDogKGNvbnRyb2w6ICdsZWZ0JyB8ICdyaWdodCcgfCAndGhydXN0JyB8ICdjaHV0ZScsIGFjdGl2ZTogYm9vbGVhbikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVSZWNvcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtcmVjb3JkJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkUmFuayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcmFuaycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQWJvcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFib3J0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcHJlcFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXAtcGFuZWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBwcmVwQ3JlZGl0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVwLWNyZWRpdHMnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlcFdvcmxkTWV0YSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVwLXdvcmxkLW1ldGEnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlcFdvcmxkQnJpZWYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncHJlcC13b3JsZC1icmllZicpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHByZXBNYXNzVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXAtbWFzcy12YWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgcHJlcENodXRlVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZXAtY2h1dGUtdmFsJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHByZWRWdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmVkLXZ0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHByZWRIdWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZWQtaHVsbCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBwcmVkU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ByZWQtc3RhdHVzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVXBnSHVsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdXBnLWh1bGwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5VcGdUaHJ1c3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdXBnLXRocnVzdGVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gtZHJvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGVsZW1ldHJ5SHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGVtZXRyeS1odWQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlQWx0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtYWx0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHRlbGVWZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS12ZWwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZVZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtdnQnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsZUh1bGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1odWxsJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHRlbGVDaHV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWNodXRlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHRlbGVUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtdGltZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZWxlRnVlbFBjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWZ1ZWwtcGN0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHRlbGVGdWVsQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtZnVlbC1iYXInKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIGZsaWdodENvbnRyb2xzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZsaWdodC1jb250cm9scycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGZsaWdodEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxpZ2h0LWhpbnQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MZWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sZWZ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmlnaHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJpZ2h0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ2h1dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNodXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGhydXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aHJ1c3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc3VsdE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSBhcyBIVE1MSGVhZGluZ0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtZ3JpZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGlwJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVjb25maWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlY29uZmlnJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBoYW5kbGVyczogVUlIYW5kbGVycztcblxuICBjb25zdHJ1Y3RvcihoYW5kbGVyczogVUlIYW5kbGVycykge1xuICAgIHRoaXMuaGFuZGxlcnMgPSBoYW5kbGVycztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZUNvbnRyb2xIaW50KCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbnRyb2xIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuZmxpZ2h0SGludC50ZXh0Q29udGVudCA9ICdIT0xEIFJFVFJPIFRIUlVTVCBcdTAwQjcgVEFQIFx1MjVDMC9cdTI1QjYgVE8gRE9ER0UnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZsaWdodEhpbnQudGV4dENvbnRlbnQgPSAnU1BBQ0UgLyBXOiBSRVRSTyBUSFJVU1QgXHUwMEI3IEEgLyBEOiBTVEVFUiBcdTAwQjcgUDogQ0hVVEUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLmJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25MYXVuY2hEcm9wKCkpO1xuICAgIHRoaXMuYnRuQWJvcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQWJvcnRUb1ByZXAoKSk7XG4gICAgdGhpcy5idG5SZWNvbmZpZy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25BYm9ydFRvUHJlcCgpKTtcbiAgICB0aGlzLmJ0blJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vblJldHJ5RHJvcCgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmJ0blVwZ0h1bGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVXBncmFkZUh1bGwoKSk7XG4gICAgdGhpcy5idG5VcGdUaHJ1c3Rlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25VcGdyYWRlVGhydXN0ZXIoKSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI3dvcmxkLXNlbGVjdG9yIC5zZWctYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHcgPSBidG4uZGF0YXNldC53b3JsZCBhcyBXb3JsZElkO1xuICAgICAgICBpZiAodykgdGhpcy5oYW5kbGVycy5vblNlbGVjdFdvcmxkKHcpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI21hc3Mtc2VsZWN0b3IgLnNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgbSA9IGJ0bi5kYXRhc2V0Lm1hc3MgYXMgTWFzc1ByZXNldDtcbiAgICAgICAgaWYgKG0pIHRoaXMuaGFuZGxlcnMub25TZWxlY3RNYXNzKG0pO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI2NodXRlLXNlbGVjdG9yIC5zZWctYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGMgPSBidG4uZGF0YXNldC5jaHV0ZSBhcyBDaHV0ZVByZXNldDtcbiAgICAgICAgaWYgKGMpIHRoaXMuaGFuZGxlcnMub25TZWxlY3RDaHV0ZShjKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgYmluZEhvbGQgPSAoZWw6IEhUTUxCdXR0b25FbGVtZW50LCBjdHJsOiAnbGVmdCcgfCAncmlnaHQnIHwgJ3RocnVzdCcpID0+IHtcbiAgICAgIGNvbnN0IGRvd24gPSAoZTogRXZlbnQpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCdwcmVzc2VkJyk7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25Ub3VjaENvbnRyb2woY3RybCwgdHJ1ZSk7XG4gICAgICB9O1xuICAgICAgY29uc3QgdXAgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdwcmVzc2VkJyk7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25Ub3VjaENvbnRyb2woY3RybCwgZmFsc2UpO1xuICAgICAgfTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgZG93bik7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCB1cCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCB1cCk7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdXApO1xuICAgIH07XG5cbiAgICBiaW5kSG9sZCh0aGlzLmJ0bkxlZnQsICdsZWZ0Jyk7XG4gICAgYmluZEhvbGQodGhpcy5idG5SaWdodCwgJ3JpZ2h0Jyk7XG4gICAgYmluZEhvbGQodGhpcy5idG5UaHJ1c3QsICd0aHJ1c3QnKTtcblxuICAgIHRoaXMuYnRuQ2h1dGUuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5idG5DaHV0ZS5jbGFzc0xpc3QuYWRkKCdwcmVzc2VkJyk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVG91Y2hDb250cm9sKCdjaHV0ZScsIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQ2h1dGUuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5idG5DaHV0ZS5jbGFzc0xpc3QucmVtb3ZlKCdwcmVzc2VkJyk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uVG91Y2hDb250cm9sKCdjaHV0ZScsIGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICd0aXRsZScpO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5wcmVwUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncHJlcCcpO1xuICAgIHRoaXMudGVsZW1ldHJ5SHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmZsaWdodENvbnRyb2xzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmJ0bkFib3J0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncmVzdWx0Jyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSGVhZGVyKHNjb3JlOiBudW1iZXIsIHN0cmVhazogbnVtYmVyLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IHJhbmsgPSBnZXRBZ2VuY3lSYW5rKE1hdGgubWF4KHN0cmVhaywgc2F2ZS5iZXN0U3RyZWFrKSk7XG4gICAgdGhpcy5odWRSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IGBTVFJFQUs6ICR7c3RyZWFrfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGBTQ09SRTogJHtzY29yZX1gO1xuICAgIHRoaXMudGl0bGVSZWNvcmQudGV4dENvbnRlbnQgPSBgUkFOSzogJHtyYW5rfSBcdTAwQjcgQkVTVCBTQ09SRTogJHtzYXZlLmhpZ2hTY29yZX1gO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVByZXAoY29uZmlnOiBEcm9wQ29uZmlnLCBzYXZlOiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIGNvbnN0IHdvcmxkID0gV09STERTW2NvbmZpZy53b3JsZElkXTtcbiAgICBjb25zdCBtYXNzID0gTUFTU19QUkVTRVRTW2NvbmZpZy5tYXNzUHJlc2V0XTtcbiAgICBjb25zdCBjaHV0ZSA9IENIVVRFX1BSRVNFVFNbY29uZmlnLmNodXRlUHJlc2V0XTtcblxuICAgIHRoaXMucHJlcENyZWRpdHMudGV4dENvbnRlbnQgPSBgJHtzYXZlLmNyZWRpdHN9IENSYDtcbiAgICB0aGlzLnByZXBXb3JsZE1ldGEudGV4dENvbnRlbnQgPSBgZyA9ICR7d29ybGQuZ3Jhdml0eS50b0ZpeGVkKDIpfSBtL3NcdTAwQjIgXHUwMEI3IFx1MDNDMSA9ICR7d29ybGQuYWlyRGVuc2l0eS50b0ZpeGVkKDIpfWA7XG4gICAgdGhpcy5wcmVwV29ybGRCcmllZi50ZXh0Q29udGVudCA9IHdvcmxkLmJyaWVmO1xuICAgIHRoaXMucHJlcE1hc3NWYWwudGV4dENvbnRlbnQgPSBgJHttYXNzLmtnfSBrZ2A7XG4gICAgdGhpcy5wcmVwQ2h1dGVWYWwudGV4dENvbnRlbnQgPSBgJHtjaHV0ZS5hcmVhfSBtXHUwMEIyYDtcblxuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjd29ybGQtc2VsZWN0b3IgLnNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBidG4uZGF0YXNldC53b3JsZCA9PT0gY29uZmlnLndvcmxkSWQpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcjbWFzcy1zZWxlY3RvciAuc2VnLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIGJ0bi5kYXRhc2V0Lm1hc3MgPT09IGNvbmZpZy5tYXNzUHJlc2V0KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignI2NodXRlLXNlbGVjdG9yIC5zZWctYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuY2h1dGUgPT09IGNvbmZpZy5jaHV0ZVByZXNldCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCB2dCA9IGNvbXB1dGVUZXJtaW5hbFZlbG9jaXR5KGNvbmZpZywgY2h1dGUuYXJlYSA+IDApO1xuICAgIGNvbnN0IGh1bGxMaW1pdCA9IGdldEh1bGxMaW1pdChzYXZlLmh1bGxMZXZlbCk7XG4gICAgdGhpcy5wcmVkSHVsbC50ZXh0Q29udGVudCA9IGAke2h1bGxMaW1pdC50b0ZpeGVkKDEpfSBtL3NgO1xuXG4gICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUodnQpKSB7XG4gICAgICB0aGlzLnByZWRWdC50ZXh0Q29udGVudCA9ICdcdTIyMUUgKFZBQ1VVTSknO1xuICAgICAgdGhpcy5wcmVkU3RhdHVzLnRleHRDb250ZW50ID0gJ1VTRSBSRVRSTyc7XG4gICAgICB0aGlzLnByZWRTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtd2Fybic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJlZFZ0LnRleHRDb250ZW50ID0gYCR7dnQudG9GaXhlZCgxKX0gbS9zYDtcbiAgICAgIGlmICh2dCA8PSBodWxsTGltaXQpIHtcbiAgICAgICAgdGhpcy5wcmVkU3RhdHVzLnRleHRDb250ZW50ID0gJ1NBRkUnO1xuICAgICAgICB0aGlzLnByZWRTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy1jaGlwIGNoaXAtc2FmZSc7XG4gICAgICB9IGVsc2UgaWYgKHZ0IDw9IGh1bGxMaW1pdCAqIDEuNikge1xuICAgICAgICB0aGlzLnByZWRTdGF0dXMudGV4dENvbnRlbnQgPSAnUkVUUk8gUkVRJztcbiAgICAgICAgdGhpcy5wcmVkU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLXdhcm4nO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wcmVkU3RhdHVzLnRleHRDb250ZW50ID0gJ1RPTyBGQVNUJztcbiAgICAgICAgdGhpcy5wcmVkU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtY2hpcCBjaGlwLWRhbmdlcic7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBncmFkZXNcbiAgICBjb25zdCBuZXh0SHVsbCA9IEhVTExfVVBHUkFERVNbc2F2ZS5odWxsTGV2ZWxdO1xuICAgIGlmIChuZXh0SHVsbCkge1xuICAgICAgY29uc3Qgc3Ryb25nID0gdGhpcy5idG5VcGdIdWxsLnF1ZXJ5U2VsZWN0b3IoJ3N0cm9uZycpITtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmJ0blVwZ0h1bGwucXVlcnlTZWxlY3Rvcignc3BhbicpITtcbiAgICAgIHN0cm9uZy50ZXh0Q29udGVudCA9IGBIVUxMIEx2LiR7c2F2ZS5odWxsTGV2ZWx9IFx1MjE5MiAke25leHRIdWxsLmxldmVsfWA7XG4gICAgICBzcGFuLnRleHRDb250ZW50ID0gYExpbWl0ICR7bmV4dEh1bGwubWF4SW1wYWN0U3BlZWQudG9GaXhlZCgxKX0gbS9zIFx1MDBCNyAke25leHRIdWxsLmNvc3R9IENSYDtcbiAgICAgIHRoaXMuYnRuVXBnSHVsbC5kaXNhYmxlZCA9IHNhdmUuY3JlZGl0cyA8IG5leHRIdWxsLmNvc3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHN0cm9uZyA9IHRoaXMuYnRuVXBnSHVsbC5xdWVyeVNlbGVjdG9yKCdzdHJvbmcnKSE7XG4gICAgICBjb25zdCBzcGFuID0gdGhpcy5idG5VcGdIdWxsLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKSE7XG4gICAgICBzdHJvbmcudGV4dENvbnRlbnQgPSBgSFVMTCBNQVggKEx2LjQpYDtcbiAgICAgIHNwYW4udGV4dENvbnRlbnQgPSBgTGltaXQgJHtodWxsTGltaXQudG9GaXhlZCgxKX0gbS9zYDtcbiAgICAgIHRoaXMuYnRuVXBnSHVsbC5kaXNhYmxlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgbmV4dFRocnVzdGVyID0gVEhSVVNURVJfVVBHUkFERVNbc2F2ZS50aHJ1c3RlckxldmVsXTtcbiAgICBpZiAobmV4dFRocnVzdGVyKSB7XG4gICAgICBjb25zdCBzdHJvbmcgPSB0aGlzLmJ0blVwZ1RocnVzdGVyLnF1ZXJ5U2VsZWN0b3IoJ3N0cm9uZycpITtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmJ0blVwZ1RocnVzdGVyLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKSE7XG4gICAgICBzdHJvbmcudGV4dENvbnRlbnQgPSBgUkVUUk8gTHYuJHtzYXZlLnRocnVzdGVyTGV2ZWx9IFx1MjE5MiAke25leHRUaHJ1c3Rlci5sZXZlbH1gO1xuICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IGAke25leHRUaHJ1c3Rlci5mdWVsU2Vjb25kcy50b0ZpeGVkKDEpfXMgRnVlbCBcdTAwQjcgJHtuZXh0VGhydXN0ZXIuY29zdH0gQ1JgO1xuICAgICAgdGhpcy5idG5VcGdUaHJ1c3Rlci5kaXNhYmxlZCA9IHNhdmUuY3JlZGl0cyA8IG5leHRUaHJ1c3Rlci5jb3N0O1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzdHJvbmcgPSB0aGlzLmJ0blVwZ1RocnVzdGVyLnF1ZXJ5U2VsZWN0b3IoJ3N0cm9uZycpITtcbiAgICAgIGNvbnN0IHNwYW4gPSB0aGlzLmJ0blVwZ1RocnVzdGVyLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKSE7XG4gICAgICBzdHJvbmcudGV4dENvbnRlbnQgPSBgUkVUUk8gTUFYIChMdi40KWA7XG4gICAgICBzcGFuLnRleHRDb250ZW50ID0gYE1heCBUaHJ1c3QgJiBGdWVsYDtcbiAgICAgIHRoaXMuYnRuVXBnVGhydXN0ZXIuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkoc2ltOiBEcm9wU2ltKTogdm9pZCB7XG4gICAgY29uc3QgaHVsbExpbWl0ID0gZ2V0SHVsbExpbWl0KHNpbS5jb25maWcuaHVsbExldmVsKTtcbiAgICBjb25zdCB2dCA9IHNpbS5nZXRDdXJyZW50VGVybWluYWxWZWxvY2l0eSgpO1xuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5tYXgoMCwgc2ltLnZ5KTtcblxuICAgIHRoaXMudGVsZUFsdC50ZXh0Q29udGVudCA9IGAke3NpbS5hbHRpdHVkZS50b0ZpeGVkKDEpfSBtYDtcbiAgICB0aGlzLnRlbGVWZWwudGV4dENvbnRlbnQgPSBgJHtzcGVlZC50b0ZpeGVkKDEpfSBtL3NgO1xuICAgIGlmIChzcGVlZCA8PSBodWxsTGltaXQpIHtcbiAgICAgIHRoaXMudGVsZVZlbC5zdHlsZS5jb2xvciA9ICcjNGFkZTgwJztcbiAgICB9IGVsc2UgaWYgKHNwZWVkIDw9IGh1bGxMaW1pdCAqIDEuNDUpIHtcbiAgICAgIHRoaXMudGVsZVZlbC5zdHlsZS5jb2xvciA9ICcjZmJiZjI0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50ZWxlVmVsLnN0eWxlLmNvbG9yID0gJyNmODcxNzEnO1xuICAgIH1cblxuICAgIHRoaXMudGVsZVZ0LnRleHRDb250ZW50ID0gTnVtYmVyLmlzRmluaXRlKHZ0KSA/IGAke3Z0LnRvRml4ZWQoMSl9IG0vc2AgOiAnXHUyMjFFIFZBQ1VVTSc7XG4gICAgdGhpcy50ZWxlSHVsbC50ZXh0Q29udGVudCA9IGAke2h1bGxMaW1pdC50b0ZpeGVkKDEpfSBtL3NgO1xuICAgIHRoaXMudGVsZVRpbWUudGV4dENvbnRlbnQgPSBgJHtzaW0uZWxhcHNlZFRpbWUudG9GaXhlZCgxKX0gc2A7XG5cbiAgICBjb25zdCBmdWVsUGN0ID0gTWF0aC5yb3VuZChzaW0uZnVlbCAqIDEwMCk7XG4gICAgdGhpcy50ZWxlRnVlbFBjdC50ZXh0Q29udGVudCA9IGAke2Z1ZWxQY3R9JWA7XG4gICAgdGhpcy50ZWxlRnVlbEJhci5zdHlsZS53aWR0aCA9IGAke2Z1ZWxQY3R9JWA7XG5cbiAgICBjb25zdCBoYXNDaHV0ZSA9IENIVVRFX1BSRVNFVFNbc2ltLmNvbmZpZy5jaHV0ZVByZXNldF0uYXJlYSA+IDA7XG4gICAgaWYgKCFoYXNDaHV0ZSkge1xuICAgICAgdGhpcy50ZWxlQ2h1dGUudGV4dENvbnRlbnQgPSAnTk9ORSc7XG4gICAgICB0aGlzLnRlbGVDaHV0ZS5zdHlsZS5jb2xvciA9ICcjOTRhM2I4JztcbiAgICAgIHRoaXMuYnRuQ2h1dGUuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAoc2ltLmNodXRlU3RhdGUgPT09ICdzdG93ZWQnKSB7XG4gICAgICB0aGlzLnRlbGVDaHV0ZS50ZXh0Q29udGVudCA9IGBBUk1FRCBAJHtBVVRPX0NIVVRFX0FMVElUVURFfW1gO1xuICAgICAgdGhpcy50ZWxlQ2h1dGUuc3R5bGUuY29sb3IgPSAnIzM4YmRmOCc7XG4gICAgICB0aGlzLmJ0bkNodXRlLmRpc2FibGVkID0gZmFsc2U7XG4gICAgfSBlbHNlIGlmIChzaW0uY2h1dGVTdGF0ZSA9PT0gJ2xpbXBfdmFjdXVtJykge1xuICAgICAgdGhpcy50ZWxlQ2h1dGUudGV4dENvbnRlbnQgPSAnVkFDVVVNICgwIERSQUcpJztcbiAgICAgIHRoaXMudGVsZUNodXRlLnN0eWxlLmNvbG9yID0gJyNmNTllMGInO1xuICAgICAgdGhpcy5idG5DaHV0ZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIGlmIChzaW0uY2h1dGVTdGF0ZSA9PT0gJ2RhbWFnZWQnKSB7XG4gICAgICB0aGlzLnRlbGVDaHV0ZS50ZXh0Q29udGVudCA9ICdEQU1BR0VEICg1NSUpJztcbiAgICAgIHRoaXMudGVsZUNodXRlLnN0eWxlLmNvbG9yID0gJyNmODcxNzEnO1xuICAgICAgdGhpcy5idG5DaHV0ZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGVsZUNodXRlLnRleHRDb250ZW50ID0gJ0RFUExPWUVEJztcbiAgICAgIHRoaXMudGVsZUNodXRlLnN0eWxlLmNvbG9yID0gJyM0YWRlODAnO1xuICAgICAgdGhpcy5idG5DaHV0ZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dSZXN1bHQocmVzdWx0OiBEcm9wUmVzdWx0LCBzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNlYWxCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWdlbmN5LXNlYWwtYm94Jyk7XG4gICAgY29uc3Qgc2VhbExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FnZW5jeS1zZWFsLWxhYmVsJyk7XG5cbiAgICBpZiAocmVzdWx0Lm91dGNvbWUgPT09ICdzdWNjZXNzJykge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdQSU5QT0lOVCBUT1VDSERPV04nO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS5zdHlsZS5jb2xvciA9ICcjNGFkZTgwJztcbiAgICAgIHRoaXMuYnRuUmV0cnkudGV4dENvbnRlbnQgPSAnTkVYVCBEUk9QJztcbiAgICAgIGlmIChzZWFsQm94ICYmIHNlYWxMYWJlbCkge1xuICAgICAgICBzZWFsTGFiZWwudGV4dENvbnRlbnQgPSBgJHtnZXRBZ2VuY3lSYW5rKHN0cmVhayl9IFx1MDBCNyBBUFBST1ZFRGA7XG4gICAgICAgIHNlYWxCb3guY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3NsYW1taW5nJyk7XG4gICAgICAgIHZvaWQgc2VhbEJveC5vZmZzZXRXaWR0aDtcbiAgICAgICAgc2VhbEJveC5jbGFzc0xpc3QuYWRkKCdzbGFtbWluZycpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAocmVzdWx0Lm91dGNvbWUgPT09ICdvZmZfdGFyZ2V0Jykge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdPRkYtVEFSR0VUIExBTkRJTkcnO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS5zdHlsZS5jb2xvciA9ICcjZmJiZjI0JztcbiAgICAgIHRoaXMuYnRuUmV0cnkudGV4dENvbnRlbnQgPSAnUkVUUlkgRFJPUCc7XG4gICAgICBzZWFsQm94Py5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdIVUxMIElNUEFDVCBFWENFRURFRCc7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnN0eWxlLmNvbG9yID0gJyNmODcxNzEnO1xuICAgICAgdGhpcy5idG5SZXRyeS50ZXh0Q29udGVudCA9ICdSRVRSWSBEUk9QJztcbiAgICAgIHNlYWxCb3g/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIGNvbnN0IHJvd3M6IFtzdHJpbmcsIHN0cmluZ11bXSA9IFtcbiAgICAgIFsnSW1wYWN0IFZlbG9jaXR5JywgYCR7cmVzdWx0LmltcGFjdFNwZWVkLnRvRml4ZWQoMSl9IG0vcyAoTGltaXQgJHtyZXN1bHQuaHVsbExpbWl0LnRvRml4ZWQoMSl9KWBdLFxuICAgICAgWydQYWQgT2Zmc2V0JywgYCR7cmVzdWx0LmRpc3RhbmNlRnJvbUNlbnRlci50b0ZpeGVkKDEpfSBtYF0sXG4gICAgICBbJ0Rlc2NlbnQgVGltZScsIGAke3Jlc3VsdC5lbGFwc2VkVGltZS50b0ZpeGVkKDEpfSBzYF0sXG4gICAgICBbJ1BpbnBvaW50IEJvbnVzJywgYCske3Jlc3VsdC5hY2N1cmFjeUJvbnVzfWBdLFxuICAgICAgWydTcGVlZCBCb251cycsIGArJHtyZXN1bHQuc3BlZWRCb251c31gXSxcbiAgICAgIFsnRnVlbCBCb251cycsIGArJHtyZXN1bHQuZnVlbEJvbnVzfWBdLFxuICAgICAgWydTdHJlYWsgTXVsdGlwbGllcicsIGBcdTAwRDcke3Jlc3VsdC5tdWx0aXBsaWVyLnRvRml4ZWQoMil9ICgke2dldEFnZW5jeVJhbmsoc3RyZWFrKX0pYF0sXG4gICAgICBbJ1RvdGFsIFNjb3JlJywgYCR7cmVzdWx0LnRvdGFsU2NvcmV9YF0sXG4gICAgICBbJ0NyZWRpdHMgRWFybmVkJywgYCske3Jlc3VsdC5jcmVkaXRzRWFybmVkfSBDUmBdLFxuICAgIF07XG5cbiAgICB0aGlzLnJlc3VsdEdyaWQuaW5uZXJIVE1MID0gcm93c1xuICAgICAgLm1hcChcbiAgICAgICAgKFtrLCB2XSkgPT5cbiAgICAgICAgICBgPHNwYW4gc3R5bGU9XCJjb2xvcjojOTRhM2I4XCI+JHtrfTwvc3Bhbj48c3BhbiBzdHlsZT1cImZvbnQtd2VpZ2h0OjcwMDt0ZXh0LWFsaWduOnJpZ2h0XCI+JHt2fTwvc3Bhbj5gLFxuICAgICAgKVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgdGhpcy5yZXN1bHRUaXAudGV4dENvbnRlbnQgPSByZXN1bHQudGlwO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdyZXN1bHQnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEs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QU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsT0FBTyxPQUFPLGNBQWM7QUFBQSxNQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLE1BQzlCLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsZ0JBQWdCO0FBQUEsSUFDMUI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU07QUFDL0MsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxDQUFDLE9BQVE7QUFDYixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNILENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAidGlwIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
