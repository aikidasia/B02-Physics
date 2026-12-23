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

  // ../tmp/pf-build-phaser-shim-nXLBkp/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nXLBkp/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics.ts
  var HC_EV_NM = 1240;
  var MIN_WAVELENGTH_NM = 150;
  var MAX_WAVELENGTH_NM = 700;
  var METALS = [
    {
      id: "Na",
      name: "Sodium",
      workFunctionEv: 2.28,
      thresholdNm: Math.round(HC_EV_NM / 2.28),
      // 544 nm
      plateColor: 13161696,
      plateAccent: 15529215,
      chargeMultiplier: 1,
      heatRate: 1.25
    },
    {
      id: "Zn",
      name: "Zinc",
      workFunctionEv: 4.3,
      thresholdNm: Math.round(HC_EV_NM / 4.3),
      // 288 nm
      plateColor: 8296109,
      plateAccent: 11980259,
      chargeMultiplier: 1.25,
      heatRate: 1.05
    },
    {
      id: "Cu",
      name: "Copper",
      workFunctionEv: 4.7,
      thresholdNm: Math.round(HC_EV_NM / 4.7),
      // 264 nm
      plateColor: 13202243,
      plateAccent: 16230517,
      chargeMultiplier: 1.45,
      heatRate: 0.88
    },
    {
      id: "Pt",
      name: "Platinum",
      workFunctionEv: 6.35,
      thresholdNm: Math.round(HC_EV_NM / 6.35),
      // 195 nm
      plateColor: 10924735,
      plateAccent: 15135487,
      chargeMultiplier: 1.75,
      heatRate: 0.72
    }
  ];
  var METAL_MAP = {
    Na: METALS[0],
    Zn: METALS[1],
    Cu: METALS[2],
    Pt: METALS[3]
  };
  function photonEnergyEv(wavelengthNm) {
    const clamped = Math.max(MIN_WAVELENGTH_NM, Math.min(MAX_WAVELENGTH_NM, wavelengthNm));
    return HC_EV_NM / clamped;
  }
  function frequencyPhz(wavelengthNm) {
    return 300 / Math.max(MIN_WAVELENGTH_NM, wavelengthNm);
  }
  function kineticEnergyEv(wavelengthNm, workFunctionEv) {
    return Math.max(0, photonEnergyEv(wavelengthNm) - workFunctionEv);
  }
  function isAboveThreshold(wavelengthNm, workFunctionEv) {
    return photonEnergyEv(wavelengthNm) >= workFunctionEv;
  }
  function wavelengthToColor(nm) {
    let r = 0;
    let g = 0;
    let b = 0;
    let band = "VISIBLE";
    if (nm < 220) {
      const t = (nm - 150) / 70;
      r = 0.92 - t * 0.14;
      g = 0.78 - t * 0.48;
      b = 1;
      band = "DEEP UV";
    } else if (nm < 380) {
      const t = (nm - 220) / 160;
      r = 0.78 - t * 0.28;
      g = 0.3 - t * 0.22;
      b = 1;
      band = "ULTRAVIOLET";
    } else if (nm < 440) {
      r = (440 - nm) / (440 - 380);
      g = 0.08;
      b = 1;
      band = "VIOLET";
    } else if (nm < 490) {
      r = 0;
      g = (nm - 440) / (490 - 440);
      b = 1;
      band = nm < 470 ? "BLUE" : "CYAN";
    } else if (nm < 510) {
      r = 0;
      g = 1;
      b = (510 - nm) / (510 - 490);
      band = "CYAN-GREEN";
    } else if (nm < 580) {
      r = (nm - 510) / (580 - 510);
      g = 1;
      b = 0;
      band = nm < 560 ? "GREEN" : "YELLOW-GREEN";
    } else if (nm < 645) {
      r = 1;
      g = (645 - nm) / (645 - 580);
      b = 0;
      band = nm < 605 ? "YELLOW" : "ORANGE";
    } else {
      r = 1;
      g = 0.08;
      b = 0.06;
      band = "RED";
    }
    const ri = Math.round(Math.max(0, Math.min(1, r)) * 255);
    const gi = Math.round(Math.max(0, Math.min(1, g)) * 255);
    const bi = Math.round(Math.max(0, Math.min(1, b)) * 255);
    const hex = ri << 16 | gi << 8 | bi;
    const css = `rgb(${ri}, ${gi}, ${bi})`;
    return { r: ri, g: gi, b: bi, hex, css, band };
  }

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var LabAudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    lastSparkMs = 0;
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_orbital_lab.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const sfxDefs = {
        spark: { src: "assets/audio/spark.wav", vol: 0.22 },
        laser: { src: "assets/audio/laser.wav", vol: 0.55 },
        flare_warn: { src: "assets/audio/flare_warn.wav", vol: 0.45 },
        overheat: { src: "assets/audio/overheat.wav", vol: 0.48 },
        ui_click: { src: "assets/audio/ui_click.wav", vol: 0.32 },
        charge_ready: { src: "assets/audio/charge_ready.wav", vol: 0.45 },
        impact: { src: "assets/audio/impact.wav", vol: 0.5 }
      };
      Object.keys(sfxDefs).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [sfxDefs[key].src],
          volume: sfxDefs[key].vol,
          preload: true
        });
      });
    }
    unlockAndStartBgm() {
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
    play(key, rate = 1) {
      if (this.muted || !this.unlocked) return;
      const sound = this.sfx[key];
      if (!sound) return;
      if (key === "spark") {
        const now = performance.now();
        if (now - this.lastSparkMs < 85) return;
        this.lastSparkMs = now;
      }
      const id = sound.play();
      if (rate !== 1) {
        sound.rate(rate, id);
      }
    }
  };
  var labAudio = new LabAudioManager();

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var BEST_SCORE_KEY = "quantum_solar_lab_best_v1";
  async function loadBestScore() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const val = await Promise.race([
          pfStorage.get(BEST_SCORE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        const parsed = Number(val);
        if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_KEY);
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
      }
    } catch {
      const mem = memoryStore.get(BEST_SCORE_KEY);
      if (mem) {
        const parsed = Number(mem);
        if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
      }
    }
    return 0;
  }
  function saveBestScore(score) {
    const clean = Math.max(0, Math.floor(score));
    memoryStore.set(BEST_SCORE_KEY, String(clean));
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        void pfStorage.set(BEST_SCORE_KEY, clean);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(clean));
    } catch {
    }
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    screen = "title";
    score = 0;
    bestScore = 0;
    lives = 3;
    cleared = 0;
    combo = 0;
    paused = false;
    // Player controls
    metalId = "Na";
    wavelengthNm = 450;
    intensityPct = 65;
    // Lab physics state
    chargePct = 0;
    wasChargeReady = false;
    plateTempPct = 18;
    overheated = false;
    overheatCooldown = 0;
    // Solar flare state machine
    flareState = "calm";
    flareTimer = 17;
    // Simulation entities
    photons = [];
    electrons = [];
    sparks = [];
    debris = [];
    lasers = [];
    popups = [];
    photonSpawnAcc = 0;
    debrisSpawnTimer = 1.2;
    nextDebrisId = 1;
    elapsed = 0;
    chargeAlertFlash = 0;
    shieldHitFlash = 0;
    // Phaser display objects
    bgEarth;
    prismSprite;
    gfxOrbital;
    gfxChamber;
    gfxFx;
    gfxGlitch;
    txtEmitterLabel;
    txtEmitterPhi;
    txtCollectorLabel;
    txtChamberStatus;
    txtOrbitalLabel;
    layout;
    onStateChange;
    lastUiEmit = 0;
    gpCooldown = 0;
    constructor() {
      super({ key: "LabScene" });
    }
    setStateListener(cb) {
      this.onStateChange = cb;
      cb(this.getSnapshot());
    }
    preload() {
      this.load.image("orbital_earth", "assets/backgrounds/orbital_earth.png");
      this.load.image("prism_emitter", "assets/sprites/prism_emitter.png");
      this.load.image("debris_sat", "assets/sprites/debris_sat.png");
      this.load.image("debris_panel", "assets/sprites/debris_panel.png");
      this.load.image("debris_tank", "assets/sprites/debris_tank.png");
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.cleared = 0;
      this.combo = 0;
      this.paused = false;
      this.metalId = "Na";
      this.wavelengthNm = 450;
      this.intensityPct = 65;
      this.chargePct = 0;
      this.wasChargeReady = false;
      this.plateTempPct = 18;
      this.overheated = false;
      this.overheatCooldown = 0;
      this.flareState = "calm";
      this.flareTimer = 17;
      this.photons = [];
      this.electrons = [];
      this.sparks = [];
      this.debris = [];
      this.lasers = [];
      this.popups = [];
      this.photonSpawnAcc = 0;
      this.debrisSpawnTimer = 1;
      this.elapsed = 0;
      this.chargeAlertFlash = 0;
      this.shieldHitFlash = 0;
    }
    create() {
      void loadBestScore().then((val) => {
        if (val > this.bestScore) {
          this.bestScore = val;
          this.emitState();
        }
      });
      this.bgEarth = this.add.image(0, 0, "orbital_earth").setOrigin(0.5, 0.5).setDepth(0);
      this.gfxOrbital = this.add.graphics().setDepth(2);
      this.gfxChamber = this.add.graphics().setDepth(5);
      this.prismSprite = this.add.image(0, 0, "prism_emitter").setOrigin(0.5, 0.5).setDepth(7);
      this.gfxFx = this.add.graphics().setDepth(9);
      this.gfxGlitch = this.add.graphics().setDepth(15);
      this.txtOrbitalLabel = this.add.text(0, 0, "ORBITAL CORRIDOR \xB7 LEO-420KM", {
        fontFamily: "Space Mono, monospace",
        fontSize: "11px",
        color: "#89c4e8",
        backgroundColor: "rgba(5, 12, 24, 0.65)",
        padding: { x: 6, y: 2 }
      }).setDepth(6);
      this.txtEmitterLabel = this.add.text(0, 0, "Na", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#040a14",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.txtEmitterPhi = this.add.text(0, 0, "\u03C6 = 2.28 eV", {
        fontFamily: "Space Mono, monospace",
        fontSize: "11px",
        color: "#8eeeff",
        backgroundColor: "rgba(4, 10, 22, 0.78)",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5, 0).setDepth(10);
      this.txtCollectorLabel = this.add.text(0, 0, "ANODE", {
        fontFamily: "Space Mono, monospace",
        fontSize: "11px",
        color: "#8eeeff",
        backgroundColor: "rgba(4, 10, 22, 0.78)",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5, 0).setDepth(10);
      this.txtChamberStatus = this.add.text(0, 0, "EMITTING \xB7 KE = 0.48 eV", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#2ef29f",
        backgroundColor: "rgba(4, 12, 24, 0.85)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", this.handleResize, this);
        this.clearDebris();
        this.clearPopups();
      });
      this.spawnDebris(0.76, 0.42);
      this.spawnDebris(0.95, 0.62);
      this.emitState();
    }
    refreshLayout() {
      if (this.scale && this.scale.gameSize) {
        this.handleResize(this.scale.gameSize);
      }
    }
    handleResize(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(240, gameSize.height);
      const compact = w <= 920 || h <= 460;
      const topHudH = compact ? 40 : 54;
      const dockEl = document.getElementById("console-dock");
      const measuredDock = dockEl ? dockEl.getBoundingClientRect().height : 0;
      const fallbackDock = w <= 640 ? Math.min(250, h * 0.44) : compact ? Math.min(156, h * 0.4) : Math.min(176, h * 0.27);
      const dockH = measuredDock > 40 ? measuredDock + (compact ? 14 : 20) : fallbackDock;
      const playH = Math.max(150, h - dockH);
      const orbitalTop = 0;
      const orbitalH = Math.max(82, playH * (compact ? 0.44 : 0.47));
      const bulkheadH = compact ? 8 : 14;
      const chamberTop = orbitalH + bulkheadH;
      const chamberBottom = playH - (compact ? 4 : 10);
      const chamberH = Math.max(76, chamberBottom - chamberTop);
      const chamberMidY = chamberTop + chamberH * 0.5;
      const sideMargin = Math.max(14, Math.min(48, w * 0.04));
      const chamberLeft = sideMargin;
      const chamberRight = w - sideMargin;
      const chamberW = chamberRight - chamberLeft;
      const prismX = chamberLeft + chamberW * 0.11;
      const prismY = chamberMidY;
      const prismScale = Math.min(0.62, Math.max(0.28, chamberH * 0.55 / 128));
      const nozzleX = prismX + 94 * prismScale;
      const nozzleY = prismY;
      const emitterX = chamberLeft + chamberW * 0.34;
      const collectorX = chamberLeft + chamberW * 0.84;
      const plateH = Math.max(54, chamberH * 0.62);
      const plateTopY = chamberMidY - plateH * 0.5;
      this.layout = {
        width: w,
        height: h,
        topHudH,
        dockH,
        orbitalTop,
        orbitalH,
        chamberTop,
        chamberBottom,
        chamberLeft,
        chamberRight,
        chamberMidY,
        prismX,
        prismY,
        nozzleX,
        nozzleY,
        emitterX,
        collectorX,
        plateTopY,
        plateH,
        turretX: chamberLeft + chamberW * 0.12,
        turretY: orbitalH - 6
      };
      if (this.bgEarth) {
        const scaleX = w / 2048;
        const scaleY = (orbitalH + 24) / 1024;
        const bgScale = Math.max(scaleX, scaleY);
        this.bgEarth.setScale(bgScale).setPosition(w * 0.5, orbitalH * 0.58);
      }
      if (this.prismSprite) {
        this.prismSprite.setPosition(prismX, prismY).setScale(prismScale);
      }
      if (this.txtOrbitalLabel) {
        this.txtOrbitalLabel.setPosition(compact ? 54 : 16, orbitalH - 22);
        this.txtOrbitalLabel.setVisible(orbitalH > 95);
      }
      if (this.txtEmitterLabel) {
        this.txtEmitterLabel.setPosition(emitterX, chamberMidY);
        this.txtEmitterLabel.setFontSize(compact ? "15px" : "18px");
      }
      if (this.txtEmitterPhi) {
        this.txtEmitterPhi.setPosition(emitterX, plateTopY + plateH + 4);
        this.txtEmitterPhi.setFontSize(compact ? "10px" : "11px");
      }
      if (this.txtCollectorLabel) {
        this.txtCollectorLabel.setPosition(collectorX, plateTopY + plateH + 4);
        this.txtCollectorLabel.setFontSize(compact ? "10px" : "11px");
      }
      if (this.txtChamberStatus) {
        const gapCenterX = (emitterX + collectorX) * 0.5;
        this.txtChamberStatus.setPosition(gapCenterX, chamberTop + (compact ? 14 : 18));
        this.txtChamberStatus.setFontSize(compact ? "11px" : "12px");
      }
      for (const d of this.debris) {
        const targetSize = Math.min(58, Math.max(30, orbitalH * 0.24));
        d.scaleBase = targetSize / 256;
        d.sprite.setScale(d.scaleBase);
        d.sprite.setPosition(d.xNorm * w, topHudH + d.yNorm * Math.max(40, orbitalH - topHudH - 18));
      }
    }
    startGame() {
      labAudio.unlockAndStartBgm();
      labAudio.play("ui_click");
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.cleared = 0;
      this.combo = 0;
      this.chargePct = 0;
      this.wasChargeReady = false;
      this.plateTempPct = 18;
      this.overheated = false;
      this.overheatCooldown = 0;
      this.flareState = "calm";
      this.flareTimer = 17;
      this.photons = [];
      this.electrons = [];
      this.sparks = [];
      this.lasers = [];
      this.clearDebris();
      this.clearPopups();
      this.spawnDebris(0.84, 0.38);
      this.spawnDebris(1.04, 0.66);
      this.debrisSpawnTimer = 4.2;
      this.emitState();
    }
    restartGame() {
      this.startGame();
    }
    setPaused(p) {
      this.paused = p;
    }
    setMetal(id) {
      if (!METAL_MAP[id]) return;
      if (this.metalId !== id) {
        this.metalId = id;
        labAudio.play("ui_click", 1.08);
        this.emitState();
      }
    }
    setWavelength(nm) {
      const clamped = Math.round(Math.max(MIN_WAVELENGTH_NM, Math.min(MAX_WAVELENGTH_NM, nm)));
      if (clamped !== this.wavelengthNm) {
        this.wavelengthNm = clamped;
        this.emitState();
      }
    }
    setIntensity(pct) {
      const clamped = Math.round(Math.max(0, Math.min(100, pct)));
      if (clamped !== this.intensityPct) {
        this.intensityPct = clamped;
        this.emitState();
      }
    }
    fireLaser() {
      if (this.screen !== "playing" || this.chargePct < 100) return false;
      this.chargePct = 0;
      this.wasChargeReady = false;
      labAudio.play("laser");
      const sorted = [...this.debris].sort((a, b) => a.xNorm - b.xNorm);
      const targets = sorted.slice(0, Math.min(2, sorted.length));
      if (targets.length === 0) {
        const tx = this.layout.width * 0.72;
        const ty = this.layout.orbitalH * 0.45;
        this.lasers.push({ targetX: tx, targetY: ty, life: 0.42, maxLife: 0.42 });
        this.spawnBurst(tx, ty, 3729663, 12);
      } else {
        for (const target of targets) {
          const tx = target.sprite.x;
          const ty = target.sprite.y;
          this.lasers.push({ targetX: tx, targetY: ty, life: 0.48, maxLife: 0.48 });
          this.spawnBurst(tx, ty, 3729663, 18);
          this.spawnBurst(tx, ty, 16756768, 10);
          this.cleared += 1;
          this.combo += 1;
          const metalBonus = METAL_MAP[this.metalId].chargeMultiplier;
          const pts = Math.round(target.points * metalBonus + Math.min(150, this.combo * 15));
          this.score += pts;
          if (this.score > this.bestScore) {
            this.bestScore = this.score;
            saveBestScore(this.bestScore);
          }
          this.spawnScorePopup(tx, ty - 10, `+${pts}`);
          target.sprite.destroy();
          this.debris = this.debris.filter((d) => d.id !== target.id);
        }
      }
      this.cameras.main.shake(160, 4e-3);
      try {
        navigator.vibrate?.(20);
      } catch {
      }
      this.emitState();
      return true;
    }
    getSnapshot() {
      const metal = METAL_MAP[this.metalId];
      const eEv = photonEnergyEv(this.wavelengthNm);
      const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
      const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
      const activeEmission = above && this.intensityPct > 0 && !this.overheated;
      const currentUa = activeEmission ? Math.round(this.intensityPct * 0.85 * metal.chargeMultiplier) : 0;
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        lives: this.lives,
        cleared: this.cleared,
        combo: this.combo,
        metal: this.metalId,
        wavelengthNm: this.wavelengthNm,
        intensityPct: this.intensityPct,
        photonEnergyEv: Number(eEv.toFixed(2)),
        workFunctionEv: metal.workFunctionEv,
        kineticEnergyEv: Number(keEv.toFixed(2)),
        aboveThreshold: above,
        photocurrentUa: currentUa,
        chargePct: Math.round(this.chargePct),
        plateTempPct: Math.round(this.plateTempPct),
        overheated: this.overheated,
        flareState: this.flareState,
        flareTimer: Number(this.flareTimer.toFixed(1)),
        debrisCount: this.debris.length,
        muted: labAudio.isMuted(),
        player: {
          metal: this.metalId,
          wavelengthNm: this.wavelengthNm,
          intensityPct: this.intensityPct,
          chargePct: Math.round(this.chargePct)
        }
      };
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.pollGamepad(dt);
      this.stepSimulation(dt);
      this.renderAll();
      this.lastUiEmit += dt;
      if (this.lastUiEmit >= 0.08) {
        this.lastUiEmit = 0;
        this.emitState();
      }
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
      this.renderAll();
      this.emitState();
    }
    pollGamepad(dt) {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      this.gpCooldown = Math.max(0, this.gpCooldown - dt);
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      if (Math.abs(axX) > 0.25) {
        this.setWavelength(this.wavelengthNm + axX * 180 * dt);
      }
      if (Math.abs(axY) > 0.25) {
        this.setIntensity(this.intensityPct - axY * 75 * dt);
      }
      if (this.gpCooldown <= 0) {
        if (gp.buttons[0]?.pressed) {
          if (this.screen === "title" || this.screen === "gameover") {
            this.startGame();
          } else {
            this.fireLaser();
          }
          this.gpCooldown = 0.25;
        } else if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) {
          const idx = METALS.findIndex((m) => m.id === this.metalId);
          const dir = gp.buttons[5]?.pressed ? 1 : -1;
          const next = METALS[(idx + dir + METALS.length) % METALS.length];
          this.setMetal(next.id);
          this.gpCooldown = 0.25;
        }
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.chargeAlertFlash = Math.max(0, this.chargeAlertFlash - dt);
      this.shieldHitFlash = Math.max(0, this.shieldHitFlash - dt);
      const metal = METAL_MAP[this.metalId];
      const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
      const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
      const specColor = wavelengthToColor(this.wavelengthNm);
      if (this.screen === "playing") {
        this.flareTimer -= dt;
        if (this.flareState === "calm" && this.flareTimer <= 0) {
          this.flareState = "warning";
          this.flareTimer = 3.2;
          labAudio.play("flare_warn");
          this.emitState();
        } else if (this.flareState === "warning" && this.flareTimer <= 0) {
          this.flareState = "active";
          this.flareTimer = 6.2;
          this.emitState();
        } else if (this.flareState === "active" && this.flareTimer <= 0) {
          this.flareState = "calm";
          this.flareTimer = 18 + Math.random() * 6;
          this.emitState();
        }
        if (this.overheated) {
          this.overheatCooldown -= dt;
          this.plateTempPct = Math.max(24, this.plateTempPct - 24 * dt);
          if (this.overheatCooldown <= 0 && this.plateTempPct <= 30) {
            this.overheated = false;
            this.emitState();
          }
        } else {
          const intensityFrac = this.intensityPct / 100;
          if (this.flareState === "active") {
            const flareHeat = (intensityFrac * 34 - 7.5) * metal.heatRate;
            this.plateTempPct = Math.max(18, Math.min(100, this.plateTempPct + flareHeat * dt));
          } else if (this.flareState === "warning") {
            const warm = (intensityFrac * 10 - 3) * metal.heatRate;
            this.plateTempPct = Math.max(18, Math.min(92, this.plateTempPct + warm * dt));
          } else {
            const baseline = 16 + intensityFrac * 18;
            this.plateTempPct += (baseline - this.plateTempPct) * Math.min(1, dt * 1.6);
          }
          if (this.plateTempPct >= 100) {
            this.overheated = true;
            this.overheatCooldown = 3.4;
            labAudio.play("overheat");
            this.emitState();
          }
        }
      }
      if (this.intensityPct > 0) {
        const rate = 2.5 + this.intensityPct / 100 * 16;
        this.photonSpawnAcc += rate * dt;
        while (this.photonSpawnAcc >= 1) {
          this.photonSpawnAcc -= 1;
          if (this.photons.length < 48) {
            this.photons.push({
              t: 0,
              laneOffset: (Math.random() - 0.5) * 1.35,
              wavelengthNm: this.wavelengthNm,
              colorHex: specColor.hex,
              phase: Math.random() * Math.PI * 2
            });
          }
        }
      }
      for (let i = this.photons.length - 1; i >= 0; i--) {
        const p = this.photons[i];
        p.t += dt * 1.9;
        if (p.t >= 1) {
          this.photons.splice(i, 1);
          const impactY = this.layout.chamberMidY + p.laneOffset * (this.layout.plateH * 0.38);
          if (above && !this.overheated) {
            const speedNorm = 0.42 + 0.46 * Math.sqrt(Math.max(0.05, keEv));
            if (this.electrons.length < 70) {
              this.electrons.push({
                x: 0,
                yNorm: import_phaser.default.Math.Clamp(p.laneOffset * 0.72, -0.82, 0.82),
                vyNorm: (Math.random() - 0.5) * 0.14,
                speedNorm,
                keEv,
                trail: 10 + Math.min(28, keEv * 6.5)
              });
            }
            this.spawnBurst(this.layout.emitterX + 6, impactY, 3729663, 2);
          } else {
            this.spawnBurst(
              this.layout.emitterX - 4,
              impactY,
              this.overheated ? 16729943 : p.colorHex,
              2
            );
          }
        }
      }
      for (let i = this.electrons.length - 1; i >= 0; i--) {
        const e = this.electrons[i];
        e.x += e.speedNorm * dt;
        e.yNorm = import_phaser.default.Math.Clamp(e.yNorm + e.vyNorm * dt, -0.86, 0.86);
        if (e.x >= 1) {
          this.electrons.splice(i, 1);
          const hitY = this.layout.chamberMidY + e.yNorm * (this.layout.plateH * 0.42);
          this.spawnBurst(this.layout.collectorX - 6, hitY, 6355199, 3);
          if (this.screen === "playing") {
            const chargeGain = 2.4 * metal.chargeMultiplier;
            this.chargePct = Math.min(100, this.chargePct + chargeGain);
            labAudio.play("spark", 0.92 + Math.min(0.45, e.keEv * 0.08));
            if (this.chargePct >= 100 && !this.wasChargeReady) {
              this.wasChargeReady = true;
              this.chargeAlertFlash = 0.6;
              labAudio.play("charge_ready");
              this.emitState();
            }
          }
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
      for (let i = this.lasers.length - 1; i >= 0; i--) {
        this.lasers[i].life -= dt;
        if (this.lasers[i].life <= 0) {
          this.lasers.splice(i, 1);
        }
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.text.y += pop.vy * dt;
        pop.life -= dt;
        pop.text.setAlpha(Math.max(0, Math.min(1, pop.life * 1.6)));
        if (pop.life <= 0) {
          pop.text.destroy();
          this.popups.splice(i, 1);
        }
      }
      this.debrisSpawnTimer -= dt;
      const maxDebris = this.screen === "playing" ? 5 : 3;
      if (this.debrisSpawnTimer <= 0 && this.debris.length < maxDebris) {
        this.spawnDebris(1.07, 0.22 + Math.random() * 0.56);
        const speedUp = Math.min(2, this.cleared * 0.08);
        this.debrisSpawnTimer = Math.max(3, 5.8 - speedUp);
      }
      const { width, topHudH, orbitalH } = this.layout;
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.xNorm -= d.speedNorm * dt;
        d.sprite.rotation += d.rotSpeed * dt;
        d.sprite.setPosition(
          d.xNorm * width,
          topHudH + d.yNorm * Math.max(40, orbitalH - topHudH - 18)
        );
        if (d.xNorm <= 0.06) {
          if (this.screen === "playing") {
            this.spawnBurst(d.sprite.x, d.sprite.y, 16729943, 16);
            d.sprite.destroy();
            this.debris.splice(i, 1);
            this.lives = Math.max(0, this.lives - 1);
            this.combo = 0;
            this.shieldHitFlash = 0.5;
            labAudio.play("impact");
            this.cameras.main.shake(220, 8e-3);
            if (this.lives <= 0) {
              this.screen = "gameover";
            }
            this.emitState();
          } else {
            d.xNorm = 1.06;
          }
        }
      }
    }
    spawnDebris(xNorm, yNorm) {
      const keys = ["debris_sat", "debris_panel", "debris_tank"];
      const pointsMap = [150, 120, 180];
      const idx = Math.floor(Math.random() * keys.length);
      const key = keys[idx];
      const { width, topHudH, orbitalH } = this.layout;
      const targetSize = Math.min(58, Math.max(30, orbitalH * 0.24));
      const scaleBase = targetSize / 256;
      const sprite = this.add.image(xNorm * width, topHudH + yNorm * Math.max(40, orbitalH - topHudH - 18), key).setScale(scaleBase).setDepth(4);
      const baseSpeed = this.screen === "playing" ? 0.022 + Math.min(0.018, this.cleared * 12e-4) : 0.015;
      this.debris.push({
        id: this.nextDebrisId++,
        sprite,
        xNorm,
        yNorm,
        speedNorm: baseSpeed + Math.random() * 0.01,
        rotSpeed: (Math.random() - 0.5) * 0.65,
        scaleBase,
        points: pointsMap[idx],
        textureKey: key
      });
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        if (this.sparks.length > 140) break;
        const angle = Math.random() * Math.PI * 2;
        const spd = 35 + Math.random() * 140;
        const maxLife = 0.18 + Math.random() * 0.28;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          life: maxLife,
          maxLife,
          color,
          radius: 1.8 + Math.random() * 2.4
        });
      }
    }
    spawnScorePopup(x, y, label) {
      const text = this.add.text(x, y, label, {
        fontFamily: "Space Mono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#2ef29f",
        stroke: "#03121e",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.popups.push({ text, vy: -38, life: 0.9 });
    }
    clearDebris() {
      for (const d of this.debris) {
        d.sprite.destroy();
      }
      this.debris = [];
    }
    clearPopups() {
      for (const p of this.popups) {
        p.text.destroy();
      }
      this.popups = [];
    }
    renderAll() {
      const L = this.layout;
      const metal = METAL_MAP[this.metalId];
      const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
      const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
      const specColor = wavelengthToColor(this.wavelengthNm);
      const gO = this.gfxOrbital;
      gO.clear();
      const dangerX = L.width * 0.08;
      gO.lineStyle(1, 3729663, 0.14);
      gO.lineBetween(0, L.orbitalH * 0.45, L.width, L.orbitalH * 0.45);
      gO.lineBetween(0, L.orbitalH * 0.72, L.width, L.orbitalH * 0.72);
      gO.lineStyle(2, this.shieldHitFlash > 0 ? 16729943 : 3729663, 0.35);
      gO.lineBetween(dangerX, L.topHudH, dangerX, L.orbitalH);
      if (this.shieldHitFlash > 0) {
        gO.fillStyle(16729943, this.shieldHitFlash * 0.32);
        gO.fillRect(0, 0, L.width, L.orbitalH);
      }
      if (this.debris.length > 0 && this.screen === "playing") {
        const nearest = [...this.debris].sort((a, b) => a.xNorm - b.xNorm)[0];
        const tx = nearest.sprite.x;
        const ty = nearest.sprite.y;
        const ready = this.chargePct >= 100;
        const r = ready ? 26 + Math.sin(this.elapsed * 9) * 3 : 22;
        gO.lineStyle(ready ? 2.5 : 1.2, ready ? 3076767 : 3729663, ready ? 0.92 : 0.35);
        gO.strokeCircle(tx, ty, r);
        gO.lineBetween(tx - r - 6, ty, tx - r + 4, ty);
        gO.lineBetween(tx + r - 4, ty, tx + r + 6, ty);
        gO.lineBetween(tx, ty - r - 6, tx, ty - r + 4);
        gO.lineBetween(tx, ty + r - 4, tx, ty + r + 6);
      }
      gO.fillStyle(462879, 1);
      gO.fillRect(0, L.orbitalH, L.width, L.height - L.orbitalH);
      gO.fillStyle(1188408, 1);
      gO.fillRect(0, L.orbitalH - 4, L.width, 10);
      gO.lineStyle(2, 3729663, 0.55);
      gO.lineBetween(0, L.orbitalH - 4, L.width, L.orbitalH - 4);
      gO.lineStyle(1, 3729663, 0.25);
      gO.lineBetween(0, L.orbitalH + 6, L.width, L.orbitalH + 6);
      gO.fillStyle(1782610, 1);
      gO.fillRoundedRect(L.turretX - 18, L.turretY - 12, 36, 16, 4);
      gO.fillStyle(this.chargePct >= 100 ? 3076767 : 3729663, 0.95);
      gO.fillCircle(L.turretX, L.turretY - 6, 5);
      const gC = this.gfxChamber;
      gC.clear();
      const chW = L.chamberRight - L.chamberLeft;
      const chH = L.chamberBottom - L.chamberTop;
      gC.fillStyle(397086, 0.96);
      gC.fillRoundedRect(L.chamberLeft, L.chamberTop, chW, chH, 10);
      gC.lineStyle(1, 2381440, 0.18);
      const gridStep = 28;
      for (let gx = L.emitterX + gridStep; gx < L.collectorX; gx += gridStep) {
        gC.lineBetween(gx, L.chamberTop + 8, gx, L.chamberBottom - 8);
      }
      for (let gy = L.chamberTop + gridStep; gy < L.chamberBottom; gy += gridStep) {
        gC.lineBetween(L.emitterX, gy, L.collectorX, gy);
      }
      const tubePadX = 24;
      const tubeLeft = L.emitterX - tubePadX;
      const tubeRight = L.collectorX + tubePadX;
      gC.lineStyle(2, 5687551, 0.32);
      gC.strokeRoundedRect(tubeLeft, L.chamberTop + 6, tubeRight - tubeLeft, chH - 12, 14);
      gC.lineStyle(2, 16777215, 0.08);
      gC.lineBetween(tubeLeft + 16, L.chamberTop + 12, tubeRight - 16, L.chamberTop + 12);
      const activeFlow = above && this.intensityPct > 0 && !this.overheated;
      gC.lineStyle(2.5, activeFlow ? 3729663 : 2245734, activeFlow ? 0.7 : 0.45);
      gC.lineBetween(L.collectorX + 10, L.chamberMidY, L.chamberRight - 10, L.chamberMidY);
      gC.lineBetween(L.chamberRight - 10, L.chamberMidY, L.chamberRight - 10, L.orbitalH + 2);
      gC.lineBetween(L.chamberRight - 10, L.orbitalH + 2, L.turretX, L.orbitalH + 2);
      if (activeFlow) {
        const pulseT = this.elapsed * 0.9 % 1;
        const px = L.chamberRight - 10 - pulseT * (L.chamberRight - 10 - L.turretX);
        gC.fillStyle(7405567, 0.95);
        gC.fillCircle(px, L.orbitalH + 2, 3.5);
      }
      if (this.intensityPct > 0) {
        const beamAlpha = 0.07 + this.intensityPct / 100 * 0.24;
        gC.fillStyle(specColor.hex, beamAlpha);
        gC.beginPath();
        gC.moveTo(L.nozzleX, L.nozzleY - 6);
        gC.lineTo(L.emitterX - 10, L.plateTopY + 8);
        gC.lineTo(L.emitterX - 10, L.plateTopY + L.plateH - 8);
        gC.lineTo(L.nozzleX, L.nozzleY + 6);
        gC.closePath();
        gC.fillPath();
        gC.lineStyle(2, specColor.hex, Math.min(0.85, beamAlpha * 2.2));
        gC.lineBetween(L.nozzleX, L.nozzleY, L.emitterX - 10, L.chamberMidY);
      }
      const plateW = 20;
      const heatNorm = import_phaser.default.Math.Clamp((this.plateTempPct - 45) / 55, 0, 1);
      if (heatNorm > 0.05) {
        gC.fillStyle(16729943, heatNorm * 0.42);
        gC.fillRoundedRect(
          L.emitterX - plateW * 0.5 - 6,
          L.plateTopY - 6,
          plateW + 12,
          L.plateH + 12,
          6
        );
      }
      gC.fillStyle(metal.plateColor, 1);
      gC.fillRoundedRect(L.emitterX - plateW * 0.5, L.plateTopY, plateW, L.plateH, 4);
      gC.lineStyle(2, this.overheated ? 16729943 : metal.plateAccent, 0.95);
      gC.strokeRoundedRect(L.emitterX - plateW * 0.5, L.plateTopY, plateW, L.plateH, 4);
      const colW = 16;
      gC.fillStyle(1583940, 1);
      gC.fillRoundedRect(L.collectorX - colW * 0.5, L.plateTopY, colW, L.plateH, 4);
      const fillH = (L.plateH - 4) * (this.chargePct / 100);
      if (fillH > 1) {
        gC.fillStyle(this.chargePct >= 100 ? 3076767 : 3729663, 0.88);
        gC.fillRoundedRect(
          L.collectorX - colW * 0.5 + 2,
          L.plateTopY + L.plateH - 2 - fillH,
          colW - 4,
          fillH,
          2
        );
      }
      gC.lineStyle(2, this.chargePct >= 100 ? 3076767 : 5558527, 0.9);
      gC.strokeRoundedRect(L.collectorX - colW * 0.5, L.plateTopY, colW, L.plateH, 4);
      gC.lineStyle(1.5, 3729663, 0.42);
      gC.strokeRoundedRect(L.chamberLeft, L.chamberTop, chW, chH, 10);
      this.txtEmitterLabel.setText(metal.id);
      this.txtEmitterPhi.setText(`\u03C6=${metal.workFunctionEv.toFixed(2)}eV`);
      if (this.overheated) {
        this.txtChamberStatus.setText("THERMAL OVERLOAD \u2014 VENTING HEAT");
        this.txtChamberStatus.setColor("#ff6b7a");
      } else if (this.intensityPct <= 0) {
        this.txtChamberStatus.setText("BEAM OFF \u2014 RAISE INTENSITY");
        this.txtChamberStatus.setColor("#9ab4cc");
      } else if (!above) {
        this.txtChamberStatus.setText(`BELOW THRESHOLD (hf < \u03C6) \u2014 0 e\u207B`);
        this.txtChamberStatus.setColor("#ffb84d");
      } else {
        this.txtChamberStatus.setText(`EMITTING \xB7 KE = ${keEv.toFixed(2)} eV`);
        this.txtChamberStatus.setColor("#2ef29f");
      }
      const gF = this.gfxFx;
      gF.clear();
      for (const p of this.photons) {
        const px = import_phaser.default.Math.Linear(L.nozzleX, L.emitterX - 10, p.t);
        const py = import_phaser.default.Math.Linear(
          L.nozzleY,
          L.chamberMidY + p.laneOffset * (L.plateH * 0.36),
          p.t
        );
        const freqFactor = 1.6 + (MAX_WAVELENGTH_NM - p.wavelengthNm) / (MAX_WAVELENGTH_NM - MIN_WAVELENGTH_NM) * 3;
        const packetLen = 18;
        gF.lineStyle(2, p.colorHex, 0.95);
        gF.beginPath();
        for (let s = -4; s <= 4; s++) {
          const sx = px + s / 4 * (packetLen * 0.5);
          const sy = py + Math.sin(s * freqFactor + this.elapsed * 16 + p.phase) * 4.2;
          if (s === -4) gF.moveTo(sx, sy);
          else gF.lineTo(sx, sy);
        }
        gF.strokePath();
        gF.fillStyle(16777215, 0.9);
        gF.fillCircle(px, py, 2.2);
      }
      for (const e of this.electrons) {
        const ex = import_phaser.default.Math.Linear(L.emitterX + 12, L.collectorX - 10, e.x);
        const ey = L.chamberMidY + e.yNorm * (L.plateH * 0.42);
        gF.lineStyle(3, 1485055, 0.45);
        gF.lineBetween(Math.max(L.emitterX + 10, ex - e.trail), ey, ex, ey);
        gF.lineStyle(1.6, 9502719, 0.9);
        gF.lineBetween(Math.max(L.emitterX + 10, ex - e.trail * 0.55), ey, ex, ey);
        gF.fillStyle(3729663, 0.4);
        gF.fillCircle(ex, ey, 6.5);
        gF.fillStyle(15269887, 1);
        gF.fillCircle(ex, ey, 3);
      }
      for (const s of this.sparks) {
        const alpha = Math.max(0, s.life / s.maxLife);
        gF.fillStyle(s.color, alpha);
        gF.fillCircle(s.x, s.y, s.radius * alpha);
      }
      for (const beam of this.lasers) {
        const alpha = Math.max(0, beam.life / beam.maxLife);
        gF.lineStyle(14 * alpha, 3729663, alpha * 0.35);
        gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);
        gF.lineStyle(6 * alpha, 3076767, alpha * 0.8);
        gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);
        gF.lineStyle(2.5 * alpha, 16777215, alpha);
        gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);
        gF.fillStyle(16777215, alpha * 0.9);
        gF.fillCircle(beam.targetX, beam.targetY, 16 * alpha);
      }
      const gG = this.gfxGlitch;
      gG.clear();
      if (this.flareState !== "calm" && this.screen === "playing") {
        const intense = this.flareState === "active";
        const borderColor = intense ? 16729943 : 16756768;
        const pulse = 0.22 + 0.14 * Math.sin(this.elapsed * (intense ? 14 : 7));
        gG.lineStyle(intense ? 4 : 2, borderColor, pulse);
        gG.strokeRect(2, 2, L.width - 4, L.height - L.dockH - 6);
        const barCount = intense ? 9 : 3;
        for (let i = 0; i < barCount; i++) {
          const seed = Math.sin(this.elapsed * 37.3 + i * 19.7);
          if (seed > (intense ? -0.35 : 0.35)) {
            const gy = Math.abs(Math.sin(this.elapsed * 13.1 + i * 7.3)) * (L.height - L.dockH);
            const gw = 50 + Math.abs(Math.cos(i * 11.4 + this.elapsed * 19)) * (L.width * 0.45);
            const gx = Math.abs(Math.sin(i * 5.2 + this.elapsed * 23)) * (L.width - gw);
            gG.fillStyle(intense ? 16758892 : 5826815, intense ? 0.16 : 0.1);
            gG.fillRect(gx, gy, gw, intense ? 2.5 : 1.5);
          }
        }
      }
    }
    emitState() {
      if (this.onStateChange) {
        this.onStateChange(this.getSnapshot());
      }
    }
  };

  // src/ui.ts
  var LabUI = class {
    elOverlay = document.getElementById("ui-overlay");
    elScore = document.getElementById("hud-score");
    elCleared = document.getElementById("hud-cleared");
    elShields = document.getElementById("hud-shields");
    elFlareBadge = document.getElementById("flare-badge");
    elFlareText = document.getElementById("flare-badge-text");
    btnMute = document.getElementById("btn-mute");
    elMuteLabel = document.getElementById("mute-label");
    elThresholdLabel = document.getElementById("plate-threshold-label");
    elThresholdMarker = document.getElementById("threshold-marker");
    metalBtns = Array.from(
      document.querySelectorAll(".metal-btn")
    );
    sliderWave = document.getElementById("wavelength-slider");
    sliderIntensity = document.getElementById("intensity-slider");
    elReadoutNm = document.getElementById("readout-nm");
    elReadoutEv = document.getElementById("readout-ev");
    elReadoutIntensity = document.getElementById("readout-intensity");
    elReadoutCurrent = document.getElementById("readout-current");
    elPhysicsStatus = document.getElementById("physics-status");
    elPhysicsBand = document.getElementById("physics-band");
    elReadoutCharge = document.getElementById("readout-charge");
    elChargeFill = document.getElementById("charge-fill");
    elReadoutTemp = document.getElementById("readout-temp");
    elTempFill = document.getElementById("temp-fill");
    btnFire = document.getElementById("btn-fire");
    elFireLabel = document.getElementById("fire-label");
    modalTitle = document.getElementById("title-modal");
    modalGameOver = document.getElementById("gameover-modal");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    elGoScore = document.getElementById("go-score");
    elGoBest = document.getElementById("go-best");
    elGoCleared = document.getElementById("go-cleared");
    elControlsHint = document.getElementById("controls-hint");
    scene;
    keysHeld = /* @__PURE__ */ new Set();
    keyTickId = 0;
    constructor(scene) {
      this.scene = scene;
      this.bindEvents();
      this.updateDeviceCopy();
      this.startKeyRepeatLoop();
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.elControlsHint.textContent = "Touch Sliders to tune \u03BB & Intensity \xB7 Tap Metal Plates \xB7 Tap FIRE LASER";
      }
    }
    bindEvents() {
      const unlock = () => labAudio.unlockAndStartBgm();
      window.addEventListener("pointerdown", unlock, { once: true });
      window.addEventListener("keydown", unlock, { once: true });
      this.btnStart.addEventListener("click", () => {
        this.scene.startGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.scene.restartGame();
      });
      this.btnMute.addEventListener("click", () => {
        labAudio.unlockAndStartBgm();
        const muted = labAudio.toggleMute();
        this.elMuteLabel.textContent = muted ? "MUTED" : "AUDIO ON";
      });
      this.btnFire.addEventListener("click", () => {
        labAudio.unlockAndStartBgm();
        this.scene.fireLaser();
      });
      for (const btn of this.metalBtns) {
        btn.addEventListener("click", () => {
          labAudio.unlockAndStartBgm();
          const id = btn.dataset.metal;
          this.scene.setMetal(id);
        });
      }
      this.sliderWave.addEventListener("input", () => {
        labAudio.unlockAndStartBgm();
        this.scene.setWavelength(Number(this.sliderWave.value));
      });
      this.sliderIntensity.addEventListener("input", () => {
        labAudio.unlockAndStartBgm();
        this.scene.setIntensity(Number(this.sliderIntensity.value));
      });
      window.addEventListener("keydown", (e) => {
        const code = e.code;
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(code)) {
          e.preventDefault();
        }
        if (code === "Digit1") this.scene.setMetal("Na");
        else if (code === "Digit2") this.scene.setMetal("Zn");
        else if (code === "Digit3") this.scene.setMetal("Cu");
        else if (code === "Digit4") this.scene.setMetal("Pt");
        else if (code === "KeyM") {
          const muted = labAudio.toggleMute();
          this.elMuteLabel.textContent = muted ? "MUTED" : "AUDIO ON";
        } else if (code === "Space" || code === "Enter") {
          const snap = this.scene.getSnapshot();
          if (snap.screen === "title") {
            this.scene.startGame();
          } else if (snap.screen === "gameover") {
            this.scene.restartGame();
          } else if (code === "Space") {
            this.scene.fireLaser();
          }
        }
        this.keysHeld.add(code);
      });
      window.addEventListener("keyup", (e) => {
        this.keysHeld.delete(e.code);
      });
      window.addEventListener("blur", () => {
        this.keysHeld.clear();
      });
    }
    startKeyRepeatLoop() {
      const tick = () => {
        if (this.keysHeld.size > 0) {
          const snap = this.scene.getSnapshot();
          if (snap.screen === "playing") {
            if (this.keysHeld.has("ArrowLeft") || this.keysHeld.has("KeyA")) {
              this.scene.setWavelength(snap.wavelengthNm - 4);
            }
            if (this.keysHeld.has("ArrowRight") || this.keysHeld.has("KeyD")) {
              this.scene.setWavelength(snap.wavelengthNm + 4);
            }
            if (this.keysHeld.has("ArrowUp") || this.keysHeld.has("KeyW")) {
              this.scene.setIntensity(snap.intensityPct + 2);
            }
            if (this.keysHeld.has("ArrowDown") || this.keysHeld.has("KeyS")) {
              this.scene.setIntensity(snap.intensityPct - 2);
            }
          }
        }
        this.keyTickId = window.requestAnimationFrame(tick);
      };
      this.keyTickId = window.requestAnimationFrame(tick);
    }
    destroy() {
      window.cancelAnimationFrame(this.keyTickId);
    }
    lastScreen = "";
    sync(snap) {
      const isPlaying = snap.screen === "playing";
      this.elOverlay.classList.toggle("hidden", !isPlaying);
      this.modalTitle.classList.toggle("hidden", snap.screen !== "title");
      this.modalGameOver.classList.toggle("hidden", snap.screen !== "gameover");
      if (this.lastScreen !== snap.screen) {
        this.lastScreen = snap.screen;
        if (isPlaying) {
          window.requestAnimationFrame(() => this.scene.refreshLayout());
        }
      }
      if (snap.screen === "gameover") {
        this.elGoScore.textContent = String(snap.score);
        this.elGoBest.textContent = String(snap.bestScore);
        this.elGoCleared.textContent = String(snap.cleared);
      }
      this.elScore.textContent = String(snap.score);
      this.elCleared.textContent = String(snap.cleared);
      this.elMuteLabel.textContent = snap.muted ? "MUTED" : "AUDIO ON";
      const pips = this.elShields.children;
      for (let i = 0; i < pips.length; i++) {
        pips[i].classList.toggle("lost", i >= snap.lives);
      }
      this.elFlareBadge.classList.remove("warning", "active");
      if (snap.screen === "playing" && snap.flareState === "warning") {
        this.elFlareBadge.classList.add("warning");
        this.elFlareText.textContent = `SOLAR FLARE IN ${Math.ceil(snap.flareTimer)}s \u2014 LOWER INTENSITY`;
      } else if (snap.screen === "playing" && snap.flareState === "active") {
        this.elFlareBadge.classList.add("active");
        this.elFlareText.textContent = `SOLAR FLARE ACTIVE (${Math.ceil(snap.flareTimer)}s) \u2014 VENT HEAT!`;
      }
      this.sliderIntensity.classList.toggle("flare-hot", snap.flareState === "active");
      const metal = METAL_MAP[snap.metal];
      this.elThresholdLabel.textContent = `\u03BB\u2080 = ${metal.thresholdNm} nm`;
      for (const btn of this.metalBtns) {
        btn.classList.toggle("selected", btn.dataset.metal === snap.metal);
      }
      const markerPct = (metal.thresholdNm - MIN_WAVELENGTH_NM) / (MAX_WAVELENGTH_NM - MIN_WAVELENGTH_NM) * 100;
      this.elThresholdMarker.style.left = `${Math.max(2, Math.min(98, markerPct))}%`;
      if (Number(this.sliderWave.value) !== snap.wavelengthNm) {
        this.sliderWave.value = String(snap.wavelengthNm);
      }
      if (Number(this.sliderIntensity.value) !== snap.intensityPct) {
        this.sliderIntensity.value = String(snap.intensityPct);
      }
      const spec = wavelengthToColor(snap.wavelengthNm);
      const lr = Math.min(255, Math.round(spec.r * 0.72 + 72));
      const lg = Math.min(255, Math.round(spec.g * 0.72 + 72));
      const lb = Math.min(255, Math.round(spec.b * 0.72 + 72));
      this.elReadoutNm.textContent = `${snap.wavelengthNm} nm`;
      this.elReadoutNm.style.color = `rgb(${lr}, ${lg}, ${lb})`;
      this.elReadoutEv.textContent = `${snap.photonEnergyEv.toFixed(2)} eV`;
      this.elReadoutIntensity.textContent = `${snap.intensityPct}%`;
      this.elReadoutCurrent.textContent = `${snap.photocurrentUa} \u03BCA`;
      this.elReadoutCurrent.className = snap.photocurrentUa > 0 ? "ok" : "warn";
      const fPhz = frequencyPhz(snap.wavelengthNm).toFixed(2);
      this.elPhysicsBand.textContent = `${spec.band} \xB7 ${fPhz} PHz`;
      if (snap.overheated) {
        this.elPhysicsStatus.textContent = "OVERHEATED \u2014 COOLING VENTS OPEN";
        this.elPhysicsStatus.className = "status-hot";
      } else if (snap.intensityPct <= 0) {
        this.elPhysicsStatus.textContent = "BEAM OFF \u2014 0 e\u207B";
        this.elPhysicsStatus.className = "status-block";
      } else if (!snap.aboveThreshold) {
        this.elPhysicsStatus.textContent = `BELOW THRESHOLD (hf < \u03C6) \xB7 0 e\u207B`;
        this.elPhysicsStatus.className = "status-block";
      } else {
        this.elPhysicsStatus.textContent = `EMITTING \xB7 KE = ${snap.kineticEnergyEv.toFixed(2)} eV`;
        this.elPhysicsStatus.className = "status-ok";
      }
      this.elReadoutCharge.textContent = `${snap.chargePct}%`;
      this.elChargeFill.style.width = `${snap.chargePct}%`;
      this.elReadoutTemp.textContent = `${snap.plateTempPct}%`;
      this.elTempFill.style.width = `${snap.plateTempPct}%`;
      const ready = snap.chargePct >= 100 && snap.screen === "playing";
      this.btnFire.classList.toggle("ready", ready);
      this.elFireLabel.textContent = ready ? "FIRE LASER" : `CHARGING ${snap.chargePct}%`;
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (typeof document === "undefined" || !document.fonts) return;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 500))
      ]);
    } catch {
    }
  }
  async function boot() {
    await waitForFonts();
    const labScene = new LabScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      backgroundColor: "#050a14",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [labScene]
    };
    const game = new import_phaser2.default.Game(config);
    const ui = new LabUI(labScene);
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        return labScene.getSnapshot();
      },
      sim(seconds) {
        labScene.sim(seconds);
      },
      pause() {
        labScene.setPaused(true);
      },
      resume() {
        labScene.setPaused(false);
      },
      startGame() {
        labScene.startGame();
      },
      restartGame() {
        labScene.restartGame();
      },
      setMetal(id) {
        labScene.setMetal(id);
      },
      setWavelength(nm) {
        labScene.setWavelength(nm);
      },
      setIntensity(pct) {
        labScene.setIntensity(pct);
      },
      fireLaser() {
        return labScene.fireLaser();
      }
    };
    window.game = handle;
    labScene.setStateListener((snap) => {
      ui.sync(snap);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5YTEJrcC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgTGFiVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IExhYlNuYXBzaG90LCBNZXRhbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIHdhaXRGb3JGb250cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKHR5cGVvZiBkb2N1bWVudCA9PT0gJ3VuZGVmaW5lZCcgfHwgIWRvY3VtZW50LmZvbnRzKSByZXR1cm47XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNTAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBldmVuIGlmIGZvbnQgQVBJIGVycm9yc1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHdhaXRGb3JGb250cygpO1xuXG4gIGNvbnN0IGxhYlNjZW5lID0gbmV3IExhYlNjZW5lKCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BoYXNlci1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNTBhMTQnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbGFiU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiAgY29uc3QgdWkgPSBuZXcgTGFiVUkobGFiU2NlbmUpO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBjbGVhbmx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgY29uc3QgaGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpOiBMYWJTbmFwc2hvdCB7XG4gICAgICByZXR1cm4gbGFiU2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGxhYlNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgbGFiU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgbGFiU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgIGxhYlNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBsYWJTY2VuZS5yZXN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc2V0TWV0YWwoaWQ6IE1ldGFsSWQpOiB2b2lkIHtcbiAgICAgIGxhYlNjZW5lLnNldE1ldGFsKGlkKTtcbiAgICB9LFxuICAgIHNldFdhdmVsZW5ndGgobm06IG51bWJlcik6IHZvaWQge1xuICAgICAgbGFiU2NlbmUuc2V0V2F2ZWxlbmd0aChubSk7XG4gICAgfSxcbiAgICBzZXRJbnRlbnNpdHkocGN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGxhYlNjZW5lLnNldEludGVuc2l0eShwY3QpO1xuICAgIH0sXG4gICAgZmlyZUxhc2VyKCk6IGJvb2xlYW4ge1xuICAgICAgcmV0dXJuIGxhYlNjZW5lLmZpcmVMYXNlcigpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG5cbiAgbGFiU2NlbmUuc2V0U3RhdGVMaXN0ZW5lcigoc25hcCkgPT4ge1xuICAgIHVpLnN5bmMoc25hcCk7XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBNQVhfV0FWRUxFTkdUSF9OTSxcbiAgTUVUQUxfTUFQLFxuICBNRVRBTFMsXG4gIE1JTl9XQVZFTEVOR1RIX05NLFxuICBpc0Fib3ZlVGhyZXNob2xkLFxuICBraW5ldGljRW5lcmd5RXYsXG4gIHBob3RvbkVuZXJneUV2LFxuICB3YXZlbGVuZ3RoVG9Db2xvcixcbn0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQgeyBsYWJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRCZXN0U2NvcmUsIHNhdmVCZXN0U2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBGbGFyZVN0YXRlLCBHYW1lU2NyZWVuLCBMYWJTbmFwc2hvdCwgTWV0YWxJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFBob3RvblBhY2tldCB7XG4gIHQ6IG51bWJlcjsgLy8gMCAocHJpc20gbm96emxlKSAtPiAxIChlbWl0dGVyIHBsYXRlKVxuICBsYW5lT2Zmc2V0OiBudW1iZXI7IC8vIC0xLi4xIHZlcnRpY2FsIHNwcmVhZCBvbiBwbGF0ZVxuICB3YXZlbGVuZ3RoTm06IG51bWJlcjtcbiAgY29sb3JIZXg6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEVsZWN0cm9uU3Bhcmsge1xuICB4OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMCAoZW1pdHRlcikgLT4gMSAoY29sbGVjdG9yKVxuICB5Tm9ybTogbnVtYmVyOyAvLyAtMS4uMSB2ZXJ0aWNhbCBvZmZzZXQgd2l0aGluIHBsYXRlXG4gIHZ5Tm9ybTogbnVtYmVyO1xuICBzcGVlZE5vcm06IG51bWJlcjsgLy8gbm9ybWFsaXplZCBnYXAgdW5pdHMgcGVyIHNlY29uZFxuICBrZUV2OiBudW1iZXI7XG4gIHRyYWlsOiBudW1iZXI7IC8vIHRyYWlsIGxlbmd0aCBpbiBweFxufVxuXG5pbnRlcmZhY2UgSW1wYWN0QnVyc3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRGVicmlzSXRlbSB7XG4gIGlkOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4Tm9ybTogbnVtYmVyOyAvLyAxLjA4IChyaWdodCBlbnRyeSkgLT4gMC4wNiAoaW1wYWN0IHpvbmUpXG4gIHlOb3JtOiBudW1iZXI7IC8vIDAuMTYuLjAuNzggd2l0aGluIG9yYml0YWwgdmlld3BvcnRcbiAgc3BlZWROb3JtOiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIHNjYWxlQmFzZTogbnVtYmVyO1xuICBwb2ludHM6IG51bWJlcjtcbiAgdGV4dHVyZUtleTogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgTGFzZXJCZWFtRngge1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1Njb3JlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dFJlY3RzIHtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHRvcEh1ZEg6IG51bWJlcjtcbiAgZG9ja0g6IG51bWJlcjtcbiAgb3JiaXRhbFRvcDogbnVtYmVyO1xuICBvcmJpdGFsSDogbnVtYmVyO1xuICBjaGFtYmVyVG9wOiBudW1iZXI7XG4gIGNoYW1iZXJCb3R0b206IG51bWJlcjtcbiAgY2hhbWJlckxlZnQ6IG51bWJlcjtcbiAgY2hhbWJlclJpZ2h0OiBudW1iZXI7XG4gIGNoYW1iZXJNaWRZOiBudW1iZXI7XG4gIHByaXNtWDogbnVtYmVyO1xuICBwcmlzbVk6IG51bWJlcjtcbiAgbm96emxlWDogbnVtYmVyO1xuICBub3p6bGVZOiBudW1iZXI7XG4gIGVtaXR0ZXJYOiBudW1iZXI7XG4gIGNvbGxlY3Rvclg6IG51bWJlcjtcbiAgcGxhdGVUb3BZOiBudW1iZXI7XG4gIHBsYXRlSDogbnVtYmVyO1xuICB0dXJyZXRYOiBudW1iZXI7XG4gIHR1cnJldFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhYlNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBjbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUGxheWVyIGNvbnRyb2xzXG4gIHByaXZhdGUgbWV0YWxJZDogTWV0YWxJZCA9ICdOYSc7XG4gIHByaXZhdGUgd2F2ZWxlbmd0aE5tID0gNDUwO1xuICBwcml2YXRlIGludGVuc2l0eVBjdCA9IDY1O1xuXG4gIC8vIExhYiBwaHlzaWNzIHN0YXRlXG4gIHByaXZhdGUgY2hhcmdlUGN0ID0gMDtcbiAgcHJpdmF0ZSB3YXNDaGFyZ2VSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHBsYXRlVGVtcFBjdCA9IDE4O1xuICBwcml2YXRlIG92ZXJoZWF0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBvdmVyaGVhdENvb2xkb3duID0gMDtcblxuICAvLyBTb2xhciBmbGFyZSBzdGF0ZSBtYWNoaW5lXG4gIHByaXZhdGUgZmxhcmVTdGF0ZTogRmxhcmVTdGF0ZSA9ICdjYWxtJztcbiAgcHJpdmF0ZSBmbGFyZVRpbWVyID0gMTc7XG5cbiAgLy8gU2ltdWxhdGlvbiBlbnRpdGllc1xuICBwcml2YXRlIHBob3RvbnM6IFBob3RvblBhY2tldFtdID0gW107XG4gIHByaXZhdGUgZWxlY3Ryb25zOiBFbGVjdHJvblNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IEltcGFjdEJ1cnN0W10gPSBbXTtcbiAgcHJpdmF0ZSBkZWJyaXM6IERlYnJpc0l0ZW1bXSA9IFtdO1xuICBwcml2YXRlIGxhc2VyczogTGFzZXJCZWFtRnhbXSA9IFtdO1xuICBwcml2YXRlIHBvcHVwczogRmxvYXRpbmdTY29yZVtdID0gW107XG5cbiAgcHJpdmF0ZSBwaG90b25TcGF3bkFjYyA9IDA7XG4gIHByaXZhdGUgZGVicmlzU3Bhd25UaW1lciA9IDEuMjtcbiAgcHJpdmF0ZSBuZXh0RGVicmlzSWQgPSAxO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGNoYXJnZUFsZXJ0Rmxhc2ggPSAwO1xuICBwcml2YXRlIHNoaWVsZEhpdEZsYXNoID0gMDtcblxuICAvLyBQaGFzZXIgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdFYXJ0aCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmlzbVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZnhPcmJpdGFsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdmeENoYW1iZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2Z4RnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2Z4R2xpdGNoITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgdHh0RW1pdHRlckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0RW1pdHRlclBoaSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dENvbGxlY3RvckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0Q2hhbWJlclN0YXR1cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dE9yYml0YWxMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0UmVjdHM7XG4gIHByaXZhdGUgb25TdGF0ZUNoYW5nZT86IChzbmFwOiBMYWJTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBsYXN0VWlFbWl0ID0gMDtcbiAgcHJpdmF0ZSBncENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTdGF0ZUxpc3RlbmVyKGNiOiAoc25hcDogTGFiU25hcHNob3QpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2UgPSBjYjtcbiAgICBjYih0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvcmJpdGFsX2VhcnRoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vcmJpdGFsX2VhcnRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJpc21fZW1pdHRlcicsICdhc3NldHMvc3ByaXRlcy9wcmlzbV9lbWl0dGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVicmlzX3NhdCcsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfc2F0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVicmlzX3BhbmVsJywgJ2Fzc2V0cy9zcHJpdGVzL2RlYnJpc19wYW5lbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpc190YW5rJywgJ2Fzc2V0cy9zcHJpdGVzL2RlYnJpc190YW5rLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuY2xlYXJlZCA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLm1ldGFsSWQgPSAnTmEnO1xuICAgIHRoaXMud2F2ZWxlbmd0aE5tID0gNDUwO1xuICAgIHRoaXMuaW50ZW5zaXR5UGN0ID0gNjU7XG4gICAgdGhpcy5jaGFyZ2VQY3QgPSAwO1xuICAgIHRoaXMud2FzQ2hhcmdlUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLnBsYXRlVGVtcFBjdCA9IDE4O1xuICAgIHRoaXMub3ZlcmhlYXRlZCA9IGZhbHNlO1xuICAgIHRoaXMub3ZlcmhlYXRDb29sZG93biA9IDA7XG4gICAgdGhpcy5mbGFyZVN0YXRlID0gJ2NhbG0nO1xuICAgIHRoaXMuZmxhcmVUaW1lciA9IDE3O1xuICAgIHRoaXMucGhvdG9ucyA9IFtdO1xuICAgIHRoaXMuZWxlY3Ryb25zID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmRlYnJpcyA9IFtdO1xuICAgIHRoaXMubGFzZXJzID0gW107XG4gICAgdGhpcy5wb3B1cHMgPSBbXTtcbiAgICB0aGlzLnBob3RvblNwYXduQWNjID0gMDtcbiAgICB0aGlzLmRlYnJpc1NwYXduVGltZXIgPSAxLjA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmNoYXJnZUFsZXJ0Rmxhc2ggPSAwO1xuICAgIHRoaXMuc2hpZWxkSGl0Rmxhc2ggPSAwO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB2b2lkIGxvYWRCZXN0U2NvcmUoKS50aGVuKCh2YWwpID0+IHtcbiAgICAgIGlmICh2YWwgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHZhbDtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYmdFYXJ0aCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdvcmJpdGFsX2VhcnRoJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmdmeE9yYml0YWwgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuZ2Z4Q2hhbWJlciA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLnByaXNtU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ByaXNtX2VtaXR0ZXInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5nZnhGeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5nZnhHbGl0Y2ggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMudHh0T3JiaXRhbExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPUkJJVEFMIENPUlJJRE9SIFx1MDBCNyBMRU8tNDIwS00nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM4OWM0ZTgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDUsIDEyLCAyNCwgMC42NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLnR4dEVtaXR0ZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTmEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MGExNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudHh0RW1pdHRlclBoaSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUwM0M2ID0gMi4yOCBlVicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzhlZWVmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNCwgMTAsIDIyLCAwLjc4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudHh0Q29sbGVjdG9yTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FOT0RFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjOGVlZWZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg0LCAxMCwgMjIsIDAuNzgpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdFTUlUVElORyBcdTAwQjcgS0UgPSAwLjQ4IGVWJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJlZjI5ZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNCwgMTIsIDI0LCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy5oYW5kbGVSZXNpemUodGhpcy5zY2FsZS5nYW1lU2l6ZSk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuY2xlYXJEZWJyaXMoKTtcbiAgICAgIHRoaXMuY2xlYXJQb3B1cHMoKTtcbiAgICB9KTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCBvcmJpdGFsIGRlYnJpcyBmb3IgaW1tZWRpYXRlIHZpc3VhbCBsaWZlXG4gICAgdGhpcy5zcGF3bkRlYnJpcygwLjc2LCAwLjQyKTtcbiAgICB0aGlzLnNwYXduRGVicmlzKDAuOTUsIDAuNjIpO1xuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZWZyZXNoTGF5b3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjYWxlICYmIHRoaXMuc2NhbGUuZ2FtZVNpemUpIHtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKHRoaXMuc2NhbGUuZ2FtZVNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgZ2FtZVNpemUud2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPD0gOTIwIHx8IGggPD0gNDYwO1xuXG4gICAgY29uc3QgdG9wSHVkSCA9IGNvbXBhY3QgPyA0MCA6IDU0O1xuICAgIGNvbnN0IGRvY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLWRvY2snKTtcbiAgICBjb25zdCBtZWFzdXJlZERvY2sgPSBkb2NrRWwgPyBkb2NrRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCkuaGVpZ2h0IDogMDtcbiAgICBjb25zdCBmYWxsYmFja0RvY2sgPVxuICAgICAgdyA8PSA2NDAgPyBNYXRoLm1pbigyNTAsIGggKiAwLjQ0KSA6IGNvbXBhY3QgPyBNYXRoLm1pbigxNTYsIGggKiAwLjQwKSA6IE1hdGgubWluKDE3NiwgaCAqIDAuMjcpO1xuICAgIGNvbnN0IGRvY2tIID0gbWVhc3VyZWREb2NrID4gNDAgPyBtZWFzdXJlZERvY2sgKyAoY29tcGFjdCA/IDE0IDogMjApIDogZmFsbGJhY2tEb2NrO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTUwLCBoIC0gZG9ja0gpO1xuXG4gICAgY29uc3Qgb3JiaXRhbFRvcCA9IDA7XG4gICAgY29uc3Qgb3JiaXRhbEggPSBNYXRoLm1heCg4MiwgcGxheUggKiAoY29tcGFjdCA/IDAuNDQgOiAwLjQ3KSk7XG4gICAgY29uc3QgYnVsa2hlYWRIID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBjaGFtYmVyVG9wID0gb3JiaXRhbEggKyBidWxraGVhZEg7XG4gICAgY29uc3QgY2hhbWJlckJvdHRvbSA9IHBsYXlIIC0gKGNvbXBhY3QgPyA0IDogMTApO1xuICAgIGNvbnN0IGNoYW1iZXJIID0gTWF0aC5tYXgoNzYsIGNoYW1iZXJCb3R0b20gLSBjaGFtYmVyVG9wKTtcbiAgICBjb25zdCBjaGFtYmVyTWlkWSA9IGNoYW1iZXJUb3AgKyBjaGFtYmVySCAqIDAuNTtcblxuICAgIGNvbnN0IHNpZGVNYXJnaW4gPSBNYXRoLm1heCgxNCwgTWF0aC5taW4oNDgsIHcgKiAwLjA0KSk7XG4gICAgY29uc3QgY2hhbWJlckxlZnQgPSBzaWRlTWFyZ2luO1xuICAgIGNvbnN0IGNoYW1iZXJSaWdodCA9IHcgLSBzaWRlTWFyZ2luO1xuICAgIGNvbnN0IGNoYW1iZXJXID0gY2hhbWJlclJpZ2h0IC0gY2hhbWJlckxlZnQ7XG5cbiAgICBjb25zdCBwcmlzbVggPSBjaGFtYmVyTGVmdCArIGNoYW1iZXJXICogMC4xMTtcbiAgICBjb25zdCBwcmlzbVkgPSBjaGFtYmVyTWlkWTtcbiAgICBjb25zdCBwcmlzbVNjYWxlID0gTWF0aC5taW4oMC42MiwgTWF0aC5tYXgoMC4yOCwgKGNoYW1iZXJIICogMC41NSkgLyAxMjgpKTtcbiAgICBjb25zdCBub3p6bGVYID0gcHJpc21YICsgOTQgKiBwcmlzbVNjYWxlO1xuICAgIGNvbnN0IG5venpsZVkgPSBwcmlzbVk7XG5cbiAgICBjb25zdCBlbWl0dGVyWCA9IGNoYW1iZXJMZWZ0ICsgY2hhbWJlclcgKiAwLjM0O1xuICAgIGNvbnN0IGNvbGxlY3RvclggPSBjaGFtYmVyTGVmdCArIGNoYW1iZXJXICogMC44NDtcbiAgICBjb25zdCBwbGF0ZUggPSBNYXRoLm1heCg1NCwgY2hhbWJlckggKiAwLjYyKTtcbiAgICBjb25zdCBwbGF0ZVRvcFkgPSBjaGFtYmVyTWlkWSAtIHBsYXRlSCAqIDAuNTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgd2lkdGg6IHcsXG4gICAgICBoZWlnaHQ6IGgsXG4gICAgICB0b3BIdWRILFxuICAgICAgZG9ja0gsXG4gICAgICBvcmJpdGFsVG9wLFxuICAgICAgb3JiaXRhbEgsXG4gICAgICBjaGFtYmVyVG9wLFxuICAgICAgY2hhbWJlckJvdHRvbSxcbiAgICAgIGNoYW1iZXJMZWZ0LFxuICAgICAgY2hhbWJlclJpZ2h0LFxuICAgICAgY2hhbWJlck1pZFksXG4gICAgICBwcmlzbVgsXG4gICAgICBwcmlzbVksXG4gICAgICBub3p6bGVYLFxuICAgICAgbm96emxlWSxcbiAgICAgIGVtaXR0ZXJYLFxuICAgICAgY29sbGVjdG9yWCxcbiAgICAgIHBsYXRlVG9wWSxcbiAgICAgIHBsYXRlSCxcbiAgICAgIHR1cnJldFg6IGNoYW1iZXJMZWZ0ICsgY2hhbWJlclcgKiAwLjEyLFxuICAgICAgdHVycmV0WTogb3JiaXRhbEggLSA2LFxuICAgIH07XG5cbiAgICAvLyBGaXQgb3JiaXRhbCBFYXJ0aCBiYWNrZHJvcCBpbnRvIHRoZSB1cHBlciBvcmJpdGFsIHZpZXdwb3J0XG4gICAgaWYgKHRoaXMuYmdFYXJ0aCkge1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIDIwNDg7XG4gICAgICBjb25zdCBzY2FsZVkgPSAob3JiaXRhbEggKyAyNCkgLyAxMDI0O1xuICAgICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICAgIHRoaXMuYmdFYXJ0aC5zZXRTY2FsZShiZ1NjYWxlKS5zZXRQb3NpdGlvbih3ICogMC41LCBvcmJpdGFsSCAqIDAuNTgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnByaXNtU3ByaXRlKSB7XG4gICAgICB0aGlzLnByaXNtU3ByaXRlLnNldFBvc2l0aW9uKHByaXNtWCwgcHJpc21ZKS5zZXRTY2FsZShwcmlzbVNjYWxlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50eHRPcmJpdGFsTGFiZWwpIHtcbiAgICAgIHRoaXMudHh0T3JiaXRhbExhYmVsLnNldFBvc2l0aW9uKGNvbXBhY3QgPyA1NCA6IDE2LCBvcmJpdGFsSCAtIDIyKTtcbiAgICAgIHRoaXMudHh0T3JiaXRhbExhYmVsLnNldFZpc2libGUob3JiaXRhbEggPiA5NSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHh0RW1pdHRlckxhYmVsKSB7XG4gICAgICB0aGlzLnR4dEVtaXR0ZXJMYWJlbC5zZXRQb3NpdGlvbihlbWl0dGVyWCwgY2hhbWJlck1pZFkpO1xuICAgICAgdGhpcy50eHRFbWl0dGVyTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4Jyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHh0RW1pdHRlclBoaSkge1xuICAgICAgdGhpcy50eHRFbWl0dGVyUGhpLnNldFBvc2l0aW9uKGVtaXR0ZXJYLCBwbGF0ZVRvcFkgKyBwbGF0ZUggKyA0KTtcbiAgICAgIHRoaXMudHh0RW1pdHRlclBoaS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50eHRDb2xsZWN0b3JMYWJlbCkge1xuICAgICAgdGhpcy50eHRDb2xsZWN0b3JMYWJlbC5zZXRQb3NpdGlvbihjb2xsZWN0b3JYLCBwbGF0ZVRvcFkgKyBwbGF0ZUggKyA0KTtcbiAgICAgIHRoaXMudHh0Q29sbGVjdG9yTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4Jyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudHh0Q2hhbWJlclN0YXR1cykge1xuICAgICAgY29uc3QgZ2FwQ2VudGVyWCA9IChlbWl0dGVyWCArIGNvbGxlY3RvclgpICogMC41O1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldFBvc2l0aW9uKGdhcENlbnRlclgsIGNoYW1iZXJUb3AgKyAoY29tcGFjdCA/IDE0IDogMTgpKTtcbiAgICAgIHRoaXMudHh0Q2hhbWJlclN0YXR1cy5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBkZWJyaXMgc3ByaXRlc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRlYnJpcykge1xuICAgICAgY29uc3QgdGFyZ2V0U2l6ZSA9IE1hdGgubWluKDU4LCBNYXRoLm1heCgzMCwgb3JiaXRhbEggKiAwLjI0KSk7XG4gICAgICBkLnNjYWxlQmFzZSA9IHRhcmdldFNpemUgLyAyNTY7XG4gICAgICBkLnNwcml0ZS5zZXRTY2FsZShkLnNjYWxlQmFzZSk7XG4gICAgICBkLnNwcml0ZS5zZXRQb3NpdGlvbihkLnhOb3JtICogdywgdG9wSHVkSCArIGQueU5vcm0gKiBNYXRoLm1heCg0MCwgb3JiaXRhbEggLSB0b3BIdWRIIC0gMTgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgbGFiQXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmNsZWFyZWQgPSAwO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuY2hhcmdlUGN0ID0gMDtcbiAgICB0aGlzLndhc0NoYXJnZVJlYWR5ID0gZmFsc2U7XG4gICAgdGhpcy5wbGF0ZVRlbXBQY3QgPSAxODtcbiAgICB0aGlzLm92ZXJoZWF0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJoZWF0Q29vbGRvd24gPSAwO1xuICAgIHRoaXMuZmxhcmVTdGF0ZSA9ICdjYWxtJztcbiAgICB0aGlzLmZsYXJlVGltZXIgPSAxNztcbiAgICB0aGlzLnBob3RvbnMgPSBbXTtcbiAgICB0aGlzLmVsZWN0cm9ucyA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5sYXNlcnMgPSBbXTtcbiAgICB0aGlzLmNsZWFyRGVicmlzKCk7XG4gICAgdGhpcy5jbGVhclBvcHVwcygpO1xuICAgIHRoaXMuc3Bhd25EZWJyaXMoMC44NCwgMC4zOCk7XG4gICAgdGhpcy5zcGF3bkRlYnJpcygxLjA0LCAwLjY2KTtcbiAgICB0aGlzLmRlYnJpc1NwYXduVGltZXIgPSA0LjI7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHNldE1ldGFsKGlkOiBNZXRhbElkKTogdm9pZCB7XG4gICAgaWYgKCFNRVRBTF9NQVBbaWRdKSByZXR1cm47XG4gICAgaWYgKHRoaXMubWV0YWxJZCAhPT0gaWQpIHtcbiAgICAgIHRoaXMubWV0YWxJZCA9IGlkO1xuICAgICAgbGFiQXVkaW8ucGxheSgndWlfY2xpY2snLCAxLjA4KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFdhdmVsZW5ndGgobm06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLnJvdW5kKE1hdGgubWF4KE1JTl9XQVZFTEVOR1RIX05NLCBNYXRoLm1pbihNQVhfV0FWRUxFTkdUSF9OTSwgbm0pKSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IHRoaXMud2F2ZWxlbmd0aE5tKSB7XG4gICAgICB0aGlzLndhdmVsZW5ndGhObSA9IGNsYW1wZWQ7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRJbnRlbnNpdHkocGN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHBjdCkpKTtcbiAgICBpZiAoY2xhbXBlZCAhPT0gdGhpcy5pbnRlbnNpdHlQY3QpIHtcbiAgICAgIHRoaXMuaW50ZW5zaXR5UGN0ID0gY2xhbXBlZDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGZpcmVMYXNlcigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNoYXJnZVBjdCA8IDEwMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5jaGFyZ2VQY3QgPSAwO1xuICAgIHRoaXMud2FzQ2hhcmdlUmVhZHkgPSBmYWxzZTtcbiAgICBsYWJBdWRpby5wbGF5KCdsYXNlcicpO1xuXG4gICAgLy8gUGljayB1cCB0byAyIGNsb3Nlc3QgZGVicmlzIHBpZWNlcyAob3IgZmlyZSBhIGNsZWFyaW5nIGJlYW0gaW50byBzcGFjZSBpZiBlbXB0eSlcbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4udGhpcy5kZWJyaXNdLnNvcnQoKGEsIGIpID0+IGEueE5vcm0gLSBiLnhOb3JtKTtcbiAgICBjb25zdCB0YXJnZXRzID0gc29ydGVkLnNsaWNlKDAsIE1hdGgubWluKDIsIHNvcnRlZC5sZW5ndGgpKTtcblxuICAgIGlmICh0YXJnZXRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgdHggPSB0aGlzLmxheW91dC53aWR0aCAqIDAuNzI7XG4gICAgICBjb25zdCB0eSA9IHRoaXMubGF5b3V0Lm9yYml0YWxIICogMC40NTtcbiAgICAgIHRoaXMubGFzZXJzLnB1c2goeyB0YXJnZXRYOiB0eCwgdGFyZ2V0WTogdHksIGxpZmU6IDAuNDIsIG1heExpZmU6IDAuNDIgfSk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QodHgsIHR5LCAweDM4ZThmZiwgMTIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IHRhcmdldCBvZiB0YXJnZXRzKSB7XG4gICAgICAgIGNvbnN0IHR4ID0gdGFyZ2V0LnNwcml0ZS54O1xuICAgICAgICBjb25zdCB0eSA9IHRhcmdldC5zcHJpdGUueTtcbiAgICAgICAgdGhpcy5sYXNlcnMucHVzaCh7IHRhcmdldFg6IHR4LCB0YXJnZXRZOiB0eSwgbGlmZTogMC40OCwgbWF4TGlmZTogMC40OCB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHR4LCB0eSwgMHgzOGU4ZmYsIDE4KTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHR4LCB0eSwgMHhmZmIwMjAsIDEwKTtcblxuICAgICAgICB0aGlzLmNsZWFyZWQgKz0gMTtcbiAgICAgICAgdGhpcy5jb21ibyArPSAxO1xuICAgICAgICBjb25zdCBtZXRhbEJvbnVzID0gTUVUQUxfTUFQW3RoaXMubWV0YWxJZF0uY2hhcmdlTXVsdGlwbGllcjtcbiAgICAgICAgY29uc3QgcHRzID0gTWF0aC5yb3VuZCh0YXJnZXQucG9pbnRzICogbWV0YWxCb251cyArIE1hdGgubWluKDE1MCwgdGhpcy5jb21ibyAqIDE1KSk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICAgIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5zcGF3blNjb3JlUG9wdXAodHgsIHR5IC0gMTAsIGArJHtwdHN9YCk7XG4gICAgICAgIHRhcmdldC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmRlYnJpcyA9IHRoaXMuZGVicmlzLmZpbHRlcigoZCkgPT4gZC5pZCAhPT0gdGFyZ2V0LmlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgY2FtZXJhIHB1bmNoXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTYwLCAwLjAwNCk7XG4gICAgdHJ5IHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHVuc3VwcG9ydGVkIHZpYnJhdGlvblxuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogTGFiU25hcHNob3Qge1xuICAgIGNvbnN0IG1ldGFsID0gTUVUQUxfTUFQW3RoaXMubWV0YWxJZF07XG4gICAgY29uc3QgZUV2ID0gcGhvdG9uRW5lcmd5RXYodGhpcy53YXZlbGVuZ3RoTm0pO1xuICAgIGNvbnN0IGFib3ZlID0gaXNBYm92ZVRocmVzaG9sZCh0aGlzLndhdmVsZW5ndGhObSwgbWV0YWwud29ya0Z1bmN0aW9uRXYpO1xuICAgIGNvbnN0IGtlRXYgPSBraW5ldGljRW5lcmd5RXYodGhpcy53YXZlbGVuZ3RoTm0sIG1ldGFsLndvcmtGdW5jdGlvbkV2KTtcbiAgICBjb25zdCBhY3RpdmVFbWlzc2lvbiA9IGFib3ZlICYmIHRoaXMuaW50ZW5zaXR5UGN0ID4gMCAmJiAhdGhpcy5vdmVyaGVhdGVkO1xuICAgIGNvbnN0IGN1cnJlbnRVYSA9IGFjdGl2ZUVtaXNzaW9uXG4gICAgICA/IE1hdGgucm91bmQodGhpcy5pbnRlbnNpdHlQY3QgKiAwLjg1ICogbWV0YWwuY2hhcmdlTXVsdGlwbGllcilcbiAgICAgIDogMDtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBjbGVhcmVkOiB0aGlzLmNsZWFyZWQsXG4gICAgICBjb21ibzogdGhpcy5jb21ibyxcbiAgICAgIG1ldGFsOiB0aGlzLm1ldGFsSWQsXG4gICAgICB3YXZlbGVuZ3RoTm06IHRoaXMud2F2ZWxlbmd0aE5tLFxuICAgICAgaW50ZW5zaXR5UGN0OiB0aGlzLmludGVuc2l0eVBjdCxcbiAgICAgIHBob3RvbkVuZXJneUV2OiBOdW1iZXIoZUV2LnRvRml4ZWQoMikpLFxuICAgICAgd29ya0Z1bmN0aW9uRXY6IG1ldGFsLndvcmtGdW5jdGlvbkV2LFxuICAgICAga2luZXRpY0VuZXJneUV2OiBOdW1iZXIoa2VFdi50b0ZpeGVkKDIpKSxcbiAgICAgIGFib3ZlVGhyZXNob2xkOiBhYm92ZSxcbiAgICAgIHBob3RvY3VycmVudFVhOiBjdXJyZW50VWEsXG4gICAgICBjaGFyZ2VQY3Q6IE1hdGgucm91bmQodGhpcy5jaGFyZ2VQY3QpLFxuICAgICAgcGxhdGVUZW1wUGN0OiBNYXRoLnJvdW5kKHRoaXMucGxhdGVUZW1wUGN0KSxcbiAgICAgIG92ZXJoZWF0ZWQ6IHRoaXMub3ZlcmhlYXRlZCxcbiAgICAgIGZsYXJlU3RhdGU6IHRoaXMuZmxhcmVTdGF0ZSxcbiAgICAgIGZsYXJlVGltZXI6IE51bWJlcih0aGlzLmZsYXJlVGltZXIudG9GaXhlZCgxKSksXG4gICAgICBkZWJyaXNDb3VudDogdGhpcy5kZWJyaXMubGVuZ3RoLFxuICAgICAgbXV0ZWQ6IGxhYkF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBtZXRhbDogdGhpcy5tZXRhbElkLFxuICAgICAgICB3YXZlbGVuZ3RoTm06IHRoaXMud2F2ZWxlbmd0aE5tLFxuICAgICAgICBpbnRlbnNpdHlQY3Q6IHRoaXMuaW50ZW5zaXR5UGN0LFxuICAgICAgICBjaGFyZ2VQY3Q6IE1hdGgucm91bmQodGhpcy5jaGFyZ2VQY3QpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICB0aGlzLmxhc3RVaUVtaXQgKz0gZHQ7XG4gICAgaWYgKHRoaXMubGFzdFVpRW1pdCA+PSAwLjA4KSB7XG4gICAgICB0aGlzLmxhc3RVaUVtaXQgPSAwO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgdGhpcy5ncENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5ncENvb2xkb3duIC0gZHQpO1xuICAgIGNvbnN0IGF4WCA9IGdwLmF4ZXNbMF0gPz8gMDtcbiAgICBjb25zdCBheFkgPSBncC5heGVzWzFdID8/IDA7XG5cbiAgICBpZiAoTWF0aC5hYnMoYXhYKSA+IDAuMjUpIHtcbiAgICAgIHRoaXMuc2V0V2F2ZWxlbmd0aCh0aGlzLndhdmVsZW5ndGhObSArIGF4WCAqIDE4MCAqIGR0KTtcbiAgICB9XG4gICAgaWYgKE1hdGguYWJzKGF4WSkgPiAwLjI1KSB7XG4gICAgICB0aGlzLnNldEludGVuc2l0eSh0aGlzLmludGVuc2l0eVBjdCAtIGF4WSAqIDc1ICogZHQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPD0gMCkge1xuICAgICAgaWYgKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmZpcmVMYXNlcigpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZ3BDb29sZG93biA9IDAuMjU7XG4gICAgICB9IGVsc2UgaWYgKGdwLmJ1dHRvbnNbNF0/LnByZXNzZWQgfHwgZ3AuYnV0dG9uc1s1XT8ucHJlc3NlZCkge1xuICAgICAgICBjb25zdCBpZHggPSBNRVRBTFMuZmluZEluZGV4KChtKSA9PiBtLmlkID09PSB0aGlzLm1ldGFsSWQpO1xuICAgICAgICBjb25zdCBkaXIgPSBncC5idXR0b25zWzVdPy5wcmVzc2VkID8gMSA6IC0xO1xuICAgICAgICBjb25zdCBuZXh0ID0gTUVUQUxTWyhpZHggKyBkaXIgKyBNRVRBTFMubGVuZ3RoKSAlIE1FVEFMUy5sZW5ndGhdO1xuICAgICAgICB0aGlzLnNldE1ldGFsKG5leHQuaWQpO1xuICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjI1O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLmNoYXJnZUFsZXJ0Rmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLmNoYXJnZUFsZXJ0Rmxhc2ggLSBkdCk7XG4gICAgdGhpcy5zaGllbGRIaXRGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZWxkSGl0Rmxhc2ggLSBkdCk7XG5cbiAgICBjb25zdCBtZXRhbCA9IE1FVEFMX01BUFt0aGlzLm1ldGFsSWRdO1xuICAgIGNvbnN0IGFib3ZlID0gaXNBYm92ZVRocmVzaG9sZCh0aGlzLndhdmVsZW5ndGhObSwgbWV0YWwud29ya0Z1bmN0aW9uRXYpO1xuICAgIGNvbnN0IGtlRXYgPSBraW5ldGljRW5lcmd5RXYodGhpcy53YXZlbGVuZ3RoTm0sIG1ldGFsLndvcmtGdW5jdGlvbkV2KTtcbiAgICBjb25zdCBzcGVjQ29sb3IgPSB3YXZlbGVuZ3RoVG9Db2xvcih0aGlzLndhdmVsZW5ndGhObSk7XG5cbiAgICAvLyAxLiBTb2xhciBmbGFyZSBjeWNsZSAmIHBsYXRlIHRoZXJtYWwgZHluYW1pY3MgKG9ubHkgZHVyaW5nIGFjdGl2ZSBnYW1lcGxheSlcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5mbGFyZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmxhcmVTdGF0ZSA9PT0gJ2NhbG0nICYmIHRoaXMuZmxhcmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxhcmVTdGF0ZSA9ICd3YXJuaW5nJztcbiAgICAgICAgdGhpcy5mbGFyZVRpbWVyID0gMy4yO1xuICAgICAgICBsYWJBdWRpby5wbGF5KCdmbGFyZV93YXJuJyk7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmVTdGF0ZSA9PT0gJ3dhcm5pbmcnICYmIHRoaXMuZmxhcmVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmxhcmVTdGF0ZSA9ICdhY3RpdmUnO1xuICAgICAgICB0aGlzLmZsYXJlVGltZXIgPSA2LjI7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZmxhcmVTdGF0ZSA9PT0gJ2FjdGl2ZScgJiYgdGhpcy5mbGFyZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5mbGFyZVN0YXRlID0gJ2NhbG0nO1xuICAgICAgICB0aGlzLmZsYXJlVGltZXIgPSAxOCArIE1hdGgucmFuZG9tKCkgKiA2O1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5vdmVyaGVhdGVkKSB7XG4gICAgICAgIHRoaXMub3ZlcmhlYXRDb29sZG93biAtPSBkdDtcbiAgICAgICAgdGhpcy5wbGF0ZVRlbXBQY3QgPSBNYXRoLm1heCgyNCwgdGhpcy5wbGF0ZVRlbXBQY3QgLSAyNCAqIGR0KTtcbiAgICAgICAgaWYgKHRoaXMub3ZlcmhlYXRDb29sZG93biA8PSAwICYmIHRoaXMucGxhdGVUZW1wUGN0IDw9IDMwKSB7XG4gICAgICAgICAgdGhpcy5vdmVyaGVhdGVkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaW50ZW5zaXR5RnJhYyA9IHRoaXMuaW50ZW5zaXR5UGN0IC8gMTAwO1xuICAgICAgICBpZiAodGhpcy5mbGFyZVN0YXRlID09PSAnYWN0aXZlJykge1xuICAgICAgICAgIC8vIERpYWxpbmcgaW50ZW5zaXR5IGJlbG93IH4yNSUgdmVudHMgaGVhdCBzYWZlbHkgZHVyaW5nIGEgZmxhcmUhXG4gICAgICAgICAgY29uc3QgZmxhcmVIZWF0ID0gKGludGVuc2l0eUZyYWMgKiAzNCAtIDcuNSkgKiBtZXRhbC5oZWF0UmF0ZTtcbiAgICAgICAgICB0aGlzLnBsYXRlVGVtcFBjdCA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigxMDAsIHRoaXMucGxhdGVUZW1wUGN0ICsgZmxhcmVIZWF0ICogZHQpKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmZsYXJlU3RhdGUgPT09ICd3YXJuaW5nJykge1xuICAgICAgICAgIGNvbnN0IHdhcm0gPSAoaW50ZW5zaXR5RnJhYyAqIDEwIC0gMykgKiBtZXRhbC5oZWF0UmF0ZTtcbiAgICAgICAgICB0aGlzLnBsYXRlVGVtcFBjdCA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbig5MiwgdGhpcy5wbGF0ZVRlbXBQY3QgKyB3YXJtICogZHQpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBDYWxtIGNvb2xpbmcgdG93YXJkIGJhc2VsaW5lIH4yMC0zNSVcbiAgICAgICAgICBjb25zdCBiYXNlbGluZSA9IDE2ICsgaW50ZW5zaXR5RnJhYyAqIDE4O1xuICAgICAgICAgIHRoaXMucGxhdGVUZW1wUGN0ICs9IChiYXNlbGluZSAtIHRoaXMucGxhdGVUZW1wUGN0KSAqIE1hdGgubWluKDEsIGR0ICogMS42KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLnBsYXRlVGVtcFBjdCA+PSAxMDApIHtcbiAgICAgICAgICB0aGlzLm92ZXJoZWF0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMub3ZlcmhlYXRDb29sZG93biA9IDMuNDtcbiAgICAgICAgICBsYWJBdWRpby5wbGF5KCdvdmVyaGVhdCcpO1xuICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBTcGF3biBwaG90b24gcGFja2V0cyBwcm9wb3J0aW9uYWwgdG8gaW50ZW5zaXR5XG4gICAgaWYgKHRoaXMuaW50ZW5zaXR5UGN0ID4gMCkge1xuICAgICAgY29uc3QgcmF0ZSA9IDIuNSArICh0aGlzLmludGVuc2l0eVBjdCAvIDEwMCkgKiAxNjsgLy8gcGhvdG9ucyBwZXIgc2Vjb25kXG4gICAgICB0aGlzLnBob3RvblNwYXduQWNjICs9IHJhdGUgKiBkdDtcbiAgICAgIHdoaWxlICh0aGlzLnBob3RvblNwYXduQWNjID49IDEpIHtcbiAgICAgICAgdGhpcy5waG90b25TcGF3bkFjYyAtPSAxO1xuICAgICAgICBpZiAodGhpcy5waG90b25zLmxlbmd0aCA8IDQ4KSB7XG4gICAgICAgICAgdGhpcy5waG90b25zLnB1c2goe1xuICAgICAgICAgICAgdDogMCxcbiAgICAgICAgICAgIGxhbmVPZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEuMzUsXG4gICAgICAgICAgICB3YXZlbGVuZ3RoTm06IHRoaXMud2F2ZWxlbmd0aE5tLFxuICAgICAgICAgICAgY29sb3JIZXg6IHNwZWNDb2xvci5oZXgsXG4gICAgICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQWR2YW5jZSBwaG90b25zIC0+IGltcGFjdCBlbWl0dGVyIHBsYXRlIC0+IGVqZWN0IHBob3RvZWxlY3Ryb25zIGlmIGhmID49IHBoaVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBob3RvbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBob3RvbnNbaV07XG4gICAgICBwLnQgKz0gZHQgKiAxLjk7XG4gICAgICBpZiAocC50ID49IDEpIHtcbiAgICAgICAgdGhpcy5waG90b25zLnNwbGljZShpLCAxKTtcblxuICAgICAgICBjb25zdCBpbXBhY3RZID0gdGhpcy5sYXlvdXQuY2hhbWJlck1pZFkgKyBwLmxhbmVPZmZzZXQgKiAodGhpcy5sYXlvdXQucGxhdGVIICogMC4zOCk7XG5cbiAgICAgICAgaWYgKGFib3ZlICYmICF0aGlzLm92ZXJoZWF0ZWQpIHtcbiAgICAgICAgICAvLyBFamVjdCBwaG90b2VsZWN0cm9uIHdpdGggc3BlZWQgc2NhbGluZyB3aXRoIHNxcnQoS0UpXG4gICAgICAgICAgY29uc3Qgc3BlZWROb3JtID0gMC40MiArIDAuNDYgKiBNYXRoLnNxcnQoTWF0aC5tYXgoMC4wNSwga2VFdikpO1xuICAgICAgICAgIGlmICh0aGlzLmVsZWN0cm9ucy5sZW5ndGggPCA3MCkge1xuICAgICAgICAgICAgdGhpcy5lbGVjdHJvbnMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IDAsXG4gICAgICAgICAgICAgIHlOb3JtOiBQaGFzZXIuTWF0aC5DbGFtcChwLmxhbmVPZmZzZXQgKiAwLjcyLCAtMC44MiwgMC44MiksXG4gICAgICAgICAgICAgIHZ5Tm9ybTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4xNCxcbiAgICAgICAgICAgICAgc3BlZWROb3JtLFxuICAgICAgICAgICAgICBrZUV2LFxuICAgICAgICAgICAgICB0cmFpbDogMTAgKyBNYXRoLm1pbigyOCwga2VFdiAqIDYuNSksXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMubGF5b3V0LmVtaXR0ZXJYICsgNiwgaW1wYWN0WSwgMHgzOGU4ZmYsIDIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEJlbG93IHRocmVzaG9sZCBvciBvdmVyaGVhdGVkOiBwaG90b24gYWJzb3JiZWQvYm91bmNlZCB3aXRoIFpFUk8gZWxlY3Ryb24gZW1pc3Npb25cbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoXG4gICAgICAgICAgICB0aGlzLmxheW91dC5lbWl0dGVyWCAtIDQsXG4gICAgICAgICAgICBpbXBhY3RZLFxuICAgICAgICAgICAgdGhpcy5vdmVyaGVhdGVkID8gMHhmZjQ3NTcgOiBwLmNvbG9ySGV4LFxuICAgICAgICAgICAgMlxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBBZHZhbmNlIHBob3RvZWxlY3Ryb25zIGFjcm9zcyB2YWN1dW0gZ2FwIC0+IGNoYXJnZSBjb2xsZWN0b3JcbiAgICBmb3IgKGxldCBpID0gdGhpcy5lbGVjdHJvbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVsZWN0cm9uc1tpXTtcbiAgICAgIGUueCArPSBlLnNwZWVkTm9ybSAqIGR0O1xuICAgICAgZS55Tm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKGUueU5vcm0gKyBlLnZ5Tm9ybSAqIGR0LCAtMC44NiwgMC44Nik7XG5cbiAgICAgIGlmIChlLnggPj0gMSkge1xuICAgICAgICB0aGlzLmVsZWN0cm9ucy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnN0IGhpdFkgPSB0aGlzLmxheW91dC5jaGFtYmVyTWlkWSArIGUueU5vcm0gKiAodGhpcy5sYXlvdXQucGxhdGVIICogMC40Mik7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLmxheW91dC5jb2xsZWN0b3JYIC0gNiwgaGl0WSwgMHg2MGY4ZmYsIDMpO1xuXG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgY29uc3QgY2hhcmdlR2FpbiA9IDIuNCAqIG1ldGFsLmNoYXJnZU11bHRpcGxpZXI7XG4gICAgICAgICAgdGhpcy5jaGFyZ2VQY3QgPSBNYXRoLm1pbigxMDAsIHRoaXMuY2hhcmdlUGN0ICsgY2hhcmdlR2Fpbik7XG4gICAgICAgICAgbGFiQXVkaW8ucGxheSgnc3BhcmsnLCAwLjkyICsgTWF0aC5taW4oMC40NSwgZS5rZUV2ICogMC4wOCkpO1xuXG4gICAgICAgICAgaWYgKHRoaXMuY2hhcmdlUGN0ID49IDEwMCAmJiAhdGhpcy53YXNDaGFyZ2VSZWFkeSkge1xuICAgICAgICAgICAgdGhpcy53YXNDaGFyZ2VSZWFkeSA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNoYXJnZUFsZXJ0Rmxhc2ggPSAwLjY7XG4gICAgICAgICAgICBsYWJBdWRpby5wbGF5KCdjaGFyZ2VfcmVhZHknKTtcbiAgICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gVXBkYXRlIGltcGFjdCBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy5saWZlIC09IGR0O1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBVcGRhdGUgbGFzZXIgRlhcbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYXNlcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMubGFzZXJzW2ldLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5sYXNlcnNbaV0ubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMubGFzZXJzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA3LiBVcGRhdGUgZmxvYXRpbmcgc2NvcmUgcG9wdXBzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwb3AgPSB0aGlzLnBvcHVwc1tpXTtcbiAgICAgIHBvcC50ZXh0LnkgKz0gcG9wLnZ5ICogZHQ7XG4gICAgICBwb3AubGlmZSAtPSBkdDtcbiAgICAgIHBvcC50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIE1hdGgubWluKDEsIHBvcC5saWZlICogMS42KSkpO1xuICAgICAgaWYgKHBvcC5saWZlIDw9IDApIHtcbiAgICAgICAgcG9wLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBvcHVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gOC4gVXBkYXRlIG9yYml0YWwgZGVicmlzXG4gICAgdGhpcy5kZWJyaXNTcGF3blRpbWVyIC09IGR0O1xuICAgIGNvbnN0IG1heERlYnJpcyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgPyA1IDogMztcbiAgICBpZiAodGhpcy5kZWJyaXNTcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5kZWJyaXMubGVuZ3RoIDwgbWF4RGVicmlzKSB7XG4gICAgICB0aGlzLnNwYXduRGVicmlzKDEuMDcsIDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC41Nik7XG4gICAgICBjb25zdCBzcGVlZFVwID0gTWF0aC5taW4oMi4wLCB0aGlzLmNsZWFyZWQgKiAwLjA4KTtcbiAgICAgIHRoaXMuZGVicmlzU3Bhd25UaW1lciA9IE1hdGgubWF4KDMuMCwgNS44IC0gc3BlZWRVcCk7XG4gICAgfVxuXG4gICAgY29uc3QgeyB3aWR0aCwgdG9wSHVkSCwgb3JiaXRhbEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZGVicmlzW2ldO1xuICAgICAgZC54Tm9ybSAtPSBkLnNwZWVkTm9ybSAqIGR0O1xuICAgICAgZC5zcHJpdGUucm90YXRpb24gKz0gZC5yb3RTcGVlZCAqIGR0O1xuICAgICAgZC5zcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICAgIGQueE5vcm0gKiB3aWR0aCxcbiAgICAgICAgdG9wSHVkSCArIGQueU5vcm0gKiBNYXRoLm1heCg0MCwgb3JiaXRhbEggLSB0b3BIdWRIIC0gMTgpXG4gICAgICApO1xuXG4gICAgICBpZiAoZC54Tm9ybSA8PSAwLjA2KSB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgLy8gRGVicmlzIGJyZWFjaGVzIG9yYml0YWwgc2hpZWxkXG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KGQuc3ByaXRlLngsIGQuc3ByaXRlLnksIDB4ZmY0NzU3LCAxNik7XG4gICAgICAgICAgZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuZGVicmlzLnNwbGljZShpLCAxKTtcblxuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICAgICAgdGhpcy5zaGllbGRIaXRGbGFzaCA9IDAuNTtcbiAgICAgICAgICBsYWJBdWRpby5wbGF5KCdpbXBhY3QnKTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcblxuICAgICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIHdyYXAgZGVicmlzIHNtb290aGx5XG4gICAgICAgICAgZC54Tm9ybSA9IDEuMDY7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRGVicmlzKHhOb3JtOiBudW1iZXIsIHlOb3JtOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBrZXlzID0gWydkZWJyaXNfc2F0JywgJ2RlYnJpc19wYW5lbCcsICdkZWJyaXNfdGFuayddO1xuICAgIGNvbnN0IHBvaW50c01hcCA9IFsxNTAsIDEyMCwgMTgwXTtcbiAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBrZXlzLmxlbmd0aCk7XG4gICAgY29uc3Qga2V5ID0ga2V5c1tpZHhdO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgdG9wSHVkSCwgb3JiaXRhbEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHRhcmdldFNpemUgPSBNYXRoLm1pbig1OCwgTWF0aC5tYXgoMzAsIG9yYml0YWxIICogMC4yNCkpO1xuICAgIGNvbnN0IHNjYWxlQmFzZSA9IHRhcmdldFNpemUgLyAyNTY7XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHhOb3JtICogd2lkdGgsIHRvcEh1ZEggKyB5Tm9ybSAqIE1hdGgubWF4KDQwLCBvcmJpdGFsSCAtIHRvcEh1ZEggLSAxOCksIGtleSlcbiAgICAgIC5zZXRTY2FsZShzY2FsZUJhc2UpXG4gICAgICAuc2V0RGVwdGgoNCk7XG5cbiAgICBjb25zdCBiYXNlU3BlZWQgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gMC4wMjIgKyBNYXRoLm1pbigwLjAxOCwgdGhpcy5jbGVhcmVkICogMC4wMDEyKSA6IDAuMDE1O1xuICAgIHRoaXMuZGVicmlzLnB1c2goe1xuICAgICAgaWQ6IHRoaXMubmV4dERlYnJpc0lkKyssXG4gICAgICBzcHJpdGUsXG4gICAgICB4Tm9ybSxcbiAgICAgIHlOb3JtLFxuICAgICAgc3BlZWROb3JtOiBiYXNlU3BlZWQgKyBNYXRoLnJhbmRvbSgpICogMC4wMSxcbiAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjY1LFxuICAgICAgc2NhbGVCYXNlLFxuICAgICAgcG9pbnRzOiBwb2ludHNNYXBbaWR4XSxcbiAgICAgIHRleHR1cmVLZXk6IGtleSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc3BhcmtzLmxlbmd0aCA+IDE0MCkgYnJlYWs7XG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDM1ICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IG1heExpZmUgPSAwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjg7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZCxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHJhZGl1czogMS44ICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TY29yZVBvcHVwKHg6IG51bWJlciwgeTogbnVtYmVyLCBsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJlZjI5ZicsXG4gICAgICAgIHN0cm9rZTogJyMwMzEyMWUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICB0aGlzLnBvcHVwcy5wdXNoKHsgdGV4dCwgdnk6IC0zOCwgbGlmZTogMC45IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckRlYnJpcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kZWJyaXMpIHtcbiAgICAgIGQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJQb3B1cHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucG9wdXBzKSB7XG4gICAgICBwLnRleHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnBvcHVwcyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IG1ldGFsID0gTUVUQUxfTUFQW3RoaXMubWV0YWxJZF07XG4gICAgY29uc3QgYWJvdmUgPSBpc0Fib3ZlVGhyZXNob2xkKHRoaXMud2F2ZWxlbmd0aE5tLCBtZXRhbC53b3JrRnVuY3Rpb25Fdik7XG4gICAgY29uc3Qga2VFdiA9IGtpbmV0aWNFbmVyZ3lFdih0aGlzLndhdmVsZW5ndGhObSwgbWV0YWwud29ya0Z1bmN0aW9uRXYpO1xuICAgIGNvbnN0IHNwZWNDb2xvciA9IHdhdmVsZW5ndGhUb0NvbG9yKHRoaXMud2F2ZWxlbmd0aE5tKTtcblxuICAgIC8vIC0tLSAxLiBPcmJpdGFsIFZpZXdwb3J0IEZyYW1lLCBHcmlkICYgVGFyZ2V0aW5nIC0tLVxuICAgIGNvbnN0IGdPID0gdGhpcy5nZnhPcmJpdGFsO1xuICAgIGdPLmNsZWFyKCk7XG5cbiAgICAvLyBTdWJ0bGUgb3JiaXRhbCBsYW5lIGd1aWRlICYgZGFuZ2VyIHpvbmUgbGluZSBvbiBsZWZ0XG4gICAgY29uc3QgZGFuZ2VyWCA9IEwud2lkdGggKiAwLjA4O1xuICAgIGdPLmxpbmVTdHlsZSgxLCAweDM4ZThmZiwgMC4xNCk7XG4gICAgZ08ubGluZUJldHdlZW4oMCwgTC5vcmJpdGFsSCAqIDAuNDUsIEwud2lkdGgsIEwub3JiaXRhbEggKiAwLjQ1KTtcbiAgICBnTy5saW5lQmV0d2VlbigwLCBMLm9yYml0YWxIICogMC43MiwgTC53aWR0aCwgTC5vcmJpdGFsSCAqIDAuNzIpO1xuXG4gICAgZ08ubGluZVN0eWxlKDIsIHRoaXMuc2hpZWxkSGl0Rmxhc2ggPiAwID8gMHhmZjQ3NTcgOiAweDM4ZThmZiwgMC4zNSk7XG4gICAgZ08ubGluZUJldHdlZW4oZGFuZ2VyWCwgTC50b3BIdWRILCBkYW5nZXJYLCBMLm9yYml0YWxIKTtcblxuICAgIC8vIFNoaWVsZCBoaXQgcmVkIGZsYXNoIHZpZ25ldHRlXG4gICAgaWYgKHRoaXMuc2hpZWxkSGl0Rmxhc2ggPiAwKSB7XG4gICAgICBnTy5maWxsU3R5bGUoMHhmZjQ3NTcsIHRoaXMuc2hpZWxkSGl0Rmxhc2ggKiAwLjMyKTtcbiAgICAgIGdPLmZpbGxSZWN0KDAsIDAsIEwud2lkdGgsIEwub3JiaXRhbEgpO1xuICAgIH1cblxuICAgIC8vIFRhcmdldCBsb2NrIHJldGljbGUgb24gbmVhcmVzdCBkZWJyaXMgd2hlbiBsYXNlciBpcyByZWFkeSAob3IgY2hhcmdpbmcgPiA4MCUpXG4gICAgaWYgKHRoaXMuZGVicmlzLmxlbmd0aCA+IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgbmVhcmVzdCA9IFsuLi50aGlzLmRlYnJpc10uc29ydCgoYSwgYikgPT4gYS54Tm9ybSAtIGIueE5vcm0pWzBdO1xuICAgICAgY29uc3QgdHggPSBuZWFyZXN0LnNwcml0ZS54O1xuICAgICAgY29uc3QgdHkgPSBuZWFyZXN0LnNwcml0ZS55O1xuICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLmNoYXJnZVBjdCA+PSAxMDA7XG4gICAgICBjb25zdCByID0gcmVhZHkgPyAyNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDkpICogMyA6IDIyO1xuICAgICAgZ08ubGluZVN0eWxlKHJlYWR5ID8gMi41IDogMS4yLCByZWFkeSA/IDB4MmVmMjlmIDogMHgzOGU4ZmYsIHJlYWR5ID8gMC45MiA6IDAuMzUpO1xuICAgICAgZ08uc3Ryb2tlQ2lyY2xlKHR4LCB0eSwgcik7XG4gICAgICBnTy5saW5lQmV0d2Vlbih0eCAtIHIgLSA2LCB0eSwgdHggLSByICsgNCwgdHkpO1xuICAgICAgZ08ubGluZUJldHdlZW4odHggKyByIC0gNCwgdHksIHR4ICsgciArIDYsIHR5KTtcbiAgICAgIGdPLmxpbmVCZXR3ZWVuKHR4LCB0eSAtIHIgLSA2LCB0eCwgdHkgLSByICsgNCk7XG4gICAgICBnTy5saW5lQmV0d2Vlbih0eCwgdHkgKyByIC0gNCwgdHgsIHR5ICsgciArIDYpO1xuICAgIH1cblxuICAgIC8vIEJ1bGtoZWFkIG1ldGFsbGljIGRpdmlkZXIgYmV0d2VlbiBPcmJpdGFsIFZpZXdwb3J0IGFuZCBWYWN1dW0gQ2hhbWJlclxuICAgIGdPLmZpbGxTdHlsZSgweDA3MTAxZiwgMSk7XG4gICAgZ08uZmlsbFJlY3QoMCwgTC5vcmJpdGFsSCwgTC53aWR0aCwgTC5oZWlnaHQgLSBMLm9yYml0YWxIKTtcblxuICAgIGdPLmZpbGxTdHlsZSgweDEyMjIzOCwgMSk7XG4gICAgZ08uZmlsbFJlY3QoMCwgTC5vcmJpdGFsSCAtIDQsIEwud2lkdGgsIDEwKTtcbiAgICBnTy5saW5lU3R5bGUoMiwgMHgzOGU4ZmYsIDAuNTUpO1xuICAgIGdPLmxpbmVCZXR3ZWVuKDAsIEwub3JiaXRhbEggLSA0LCBMLndpZHRoLCBMLm9yYml0YWxIIC0gNCk7XG4gICAgZ08ubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjI1KTtcbiAgICBnTy5saW5lQmV0d2VlbigwLCBMLm9yYml0YWxIICsgNiwgTC53aWR0aCwgTC5vcmJpdGFsSCArIDYpO1xuXG4gICAgLy8gT3JiaXRhbCBsYXNlciBlbWl0dGVyIHR1cnJldCBub2RlIG9uIGJ1bGtoZWFkXG4gICAgZ08uZmlsbFN0eWxlKDB4MWIzMzUyLCAxKTtcbiAgICBnTy5maWxsUm91bmRlZFJlY3QoTC50dXJyZXRYIC0gMTgsIEwudHVycmV0WSAtIDEyLCAzNiwgMTYsIDQpO1xuICAgIGdPLmZpbGxTdHlsZSh0aGlzLmNoYXJnZVBjdCA+PSAxMDAgPyAweDJlZjI5ZiA6IDB4MzhlOGZmLCAwLjk1KTtcbiAgICBnTy5maWxsQ2lyY2xlKEwudHVycmV0WCwgTC50dXJyZXRZIC0gNiwgNSk7XG5cbiAgICAvLyAtLS0gMi4gUGhvdG9lbGVjdHJpYyBWYWN1dW0gQ2hhbWJlciAtLS1cbiAgICBjb25zdCBnQyA9IHRoaXMuZ2Z4Q2hhbWJlcjtcbiAgICBnQy5jbGVhcigpO1xuXG4gICAgY29uc3QgY2hXID0gTC5jaGFtYmVyUmlnaHQgLSBMLmNoYW1iZXJMZWZ0O1xuICAgIGNvbnN0IGNoSCA9IEwuY2hhbWJlckJvdHRvbSAtIEwuY2hhbWJlclRvcDtcblxuICAgIC8vIENoYW1iZXIgZGFyayBpbnRlcmlvciBwYW5lbFxuICAgIGdDLmZpbGxTdHlsZSgweDA2MGYxZSwgMC45Nik7XG4gICAgZ0MuZmlsbFJvdW5kZWRSZWN0KEwuY2hhbWJlckxlZnQsIEwuY2hhbWJlclRvcCwgY2hXLCBjaEgsIDEwKTtcblxuICAgIC8vIFN1YnRsZSBzY2llbnRpZmljIGNhbGlicmF0aW9uIGdyaWQgaW5zaWRlIHZhY3V1bSBnYXBcbiAgICBnQy5saW5lU3R5bGUoMSwgMHgyNDU2ODAsIDAuMTgpO1xuICAgIGNvbnN0IGdyaWRTdGVwID0gMjg7XG4gICAgZm9yIChsZXQgZ3ggPSBMLmVtaXR0ZXJYICsgZ3JpZFN0ZXA7IGd4IDwgTC5jb2xsZWN0b3JYOyBneCArPSBncmlkU3RlcCkge1xuICAgICAgZ0MubGluZUJldHdlZW4oZ3gsIEwuY2hhbWJlclRvcCArIDgsIGd4LCBMLmNoYW1iZXJCb3R0b20gLSA4KTtcbiAgICB9XG4gICAgZm9yIChsZXQgZ3kgPSBMLmNoYW1iZXJUb3AgKyBncmlkU3RlcDsgZ3kgPCBMLmNoYW1iZXJCb3R0b207IGd5ICs9IGdyaWRTdGVwKSB7XG4gICAgICBnQy5saW5lQmV0d2VlbihMLmVtaXR0ZXJYLCBneSwgTC5jb2xsZWN0b3JYLCBneSk7XG4gICAgfVxuXG4gICAgLy8gVmFjdXVtIHF1YXJ0eiB0dWJlIGlubmVyIGJlemVsIGFyb3VuZCBlbWl0dGVyLWNvbGxlY3RvciBnYXBcbiAgICBjb25zdCB0dWJlUGFkWCA9IDI0O1xuICAgIGNvbnN0IHR1YmVMZWZ0ID0gTC5lbWl0dGVyWCAtIHR1YmVQYWRYO1xuICAgIGNvbnN0IHR1YmVSaWdodCA9IEwuY29sbGVjdG9yWCArIHR1YmVQYWRYO1xuICAgIGdDLmxpbmVTdHlsZSgyLCAweDU2YzhmZiwgMC4zMik7XG4gICAgZ0Muc3Ryb2tlUm91bmRlZFJlY3QodHViZUxlZnQsIEwuY2hhbWJlclRvcCArIDYsIHR1YmVSaWdodCAtIHR1YmVMZWZ0LCBjaEggLSAxMiwgMTQpO1xuXG4gICAgLy8gR2xhc3MgcmVmbGVjdGlvbiBoaWdobGlnaHQgc3RyZWFrXG4gICAgZ0MubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjA4KTtcbiAgICBnQy5saW5lQmV0d2Vlbih0dWJlTGVmdCArIDE2LCBMLmNoYW1iZXJUb3AgKyAxMiwgdHViZVJpZ2h0IC0gMTYsIEwuY2hhbWJlclRvcCArIDEyKTtcblxuICAgIC8vIENpcmN1aXQgdHJhY2UgY29ubmVjdGluZyBjb2xsZWN0b3IgYW5vZGUgdXAgdG8gdGhlIG9yYml0YWwgbGFzZXIgdHVycmV0XG4gICAgY29uc3QgYWN0aXZlRmxvdyA9IGFib3ZlICYmIHRoaXMuaW50ZW5zaXR5UGN0ID4gMCAmJiAhdGhpcy5vdmVyaGVhdGVkO1xuICAgIGdDLmxpbmVTdHlsZSgyLjUsIGFjdGl2ZUZsb3cgPyAweDM4ZThmZiA6IDB4MjI0NDY2LCBhY3RpdmVGbG93ID8gMC43IDogMC40NSk7XG4gICAgZ0MubGluZUJldHdlZW4oTC5jb2xsZWN0b3JYICsgMTAsIEwuY2hhbWJlck1pZFksIEwuY2hhbWJlclJpZ2h0IC0gMTAsIEwuY2hhbWJlck1pZFkpO1xuICAgIGdDLmxpbmVCZXR3ZWVuKEwuY2hhbWJlclJpZ2h0IC0gMTAsIEwuY2hhbWJlck1pZFksIEwuY2hhbWJlclJpZ2h0IC0gMTAsIEwub3JiaXRhbEggKyAyKTtcbiAgICBnQy5saW5lQmV0d2VlbihMLmNoYW1iZXJSaWdodCAtIDEwLCBMLm9yYml0YWxIICsgMiwgTC50dXJyZXRYLCBMLm9yYml0YWxIICsgMik7XG5cbiAgICAvLyBBbmltYXRlZCBjdXJyZW50IHB1bHNlIGRvdCB0cmF2ZWxsaW5nIGFsb25nIGNpcmN1aXQgd2lyZSB3aGVuIGVtaXR0aW5nXG4gICAgaWYgKGFjdGl2ZUZsb3cpIHtcbiAgICAgIGNvbnN0IHB1bHNlVCA9ICh0aGlzLmVsYXBzZWQgKiAwLjkpICUgMTtcbiAgICAgIGNvbnN0IHB4ID0gTC5jaGFtYmVyUmlnaHQgLSAxMCAtIHB1bHNlVCAqIChMLmNoYW1iZXJSaWdodCAtIDEwIC0gTC50dXJyZXRYKTtcbiAgICAgIGdDLmZpbGxTdHlsZSgweDcwZmZmZiwgMC45NSk7XG4gICAgICBnQy5maWxsQ2lyY2xlKHB4LCBMLm9yYml0YWxIICsgMiwgMy41KTtcbiAgICB9XG5cbiAgICAvLyBTcGVjdHJhbCBMaWdodCBCZWFtIENvbmUgZnJvbSBQcmlzbSBOb3p6bGUgLT4gTWV0YWwgRW1pdHRlciBQbGF0ZVxuICAgIGlmICh0aGlzLmludGVuc2l0eVBjdCA+IDApIHtcbiAgICAgIGNvbnN0IGJlYW1BbHBoYSA9IDAuMDcgKyAodGhpcy5pbnRlbnNpdHlQY3QgLyAxMDApICogMC4yNDtcbiAgICAgIGdDLmZpbGxTdHlsZShzcGVjQ29sb3IuaGV4LCBiZWFtQWxwaGEpO1xuICAgICAgZ0MuYmVnaW5QYXRoKCk7XG4gICAgICBnQy5tb3ZlVG8oTC5ub3p6bGVYLCBMLm5venpsZVkgLSA2KTtcbiAgICAgIGdDLmxpbmVUbyhMLmVtaXR0ZXJYIC0gMTAsIEwucGxhdGVUb3BZICsgOCk7XG4gICAgICBnQy5saW5lVG8oTC5lbWl0dGVyWCAtIDEwLCBMLnBsYXRlVG9wWSArIEwucGxhdGVIIC0gOCk7XG4gICAgICBnQy5saW5lVG8oTC5ub3p6bGVYLCBMLm5venpsZVkgKyA2KTtcbiAgICAgIGdDLmNsb3NlUGF0aCgpO1xuICAgICAgZ0MuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gQnJpZ2h0IGNvcmUgcmF5XG4gICAgICBnQy5saW5lU3R5bGUoMiwgc3BlY0NvbG9yLmhleCwgTWF0aC5taW4oMC44NSwgYmVhbUFscGhhICogMi4yKSk7XG4gICAgICBnQy5saW5lQmV0d2VlbihMLm5venpsZVgsIEwubm96emxlWSwgTC5lbWl0dGVyWCAtIDEwLCBMLmNoYW1iZXJNaWRZKTtcbiAgICB9XG5cbiAgICAvLyBFbWl0dGVyIFBsYXRlIChDYXRob2RlKSBcdTIwMTQgY29sb3JlZCBieSBtZXRhbCArIHRoZXJtYWwgaGVhdCBnbG93XG4gICAgY29uc3QgcGxhdGVXID0gMjA7XG4gICAgY29uc3QgaGVhdE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5wbGF0ZVRlbXBQY3QgLSA0NSkgLyA1NSwgMCwgMSk7XG4gICAgaWYgKGhlYXROb3JtID4gMC4wNSkge1xuICAgICAgZ0MuZmlsbFN0eWxlKDB4ZmY0NzU3LCBoZWF0Tm9ybSAqIDAuNDIpO1xuICAgICAgZ0MuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICBMLmVtaXR0ZXJYIC0gcGxhdGVXICogMC41IC0gNixcbiAgICAgICAgTC5wbGF0ZVRvcFkgLSA2LFxuICAgICAgICBwbGF0ZVcgKyAxMixcbiAgICAgICAgTC5wbGF0ZUggKyAxMixcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICB9XG4gICAgZ0MuZmlsbFN0eWxlKG1ldGFsLnBsYXRlQ29sb3IsIDEpO1xuICAgIGdDLmZpbGxSb3VuZGVkUmVjdChMLmVtaXR0ZXJYIC0gcGxhdGVXICogMC41LCBMLnBsYXRlVG9wWSwgcGxhdGVXLCBMLnBsYXRlSCwgNCk7XG4gICAgZ0MubGluZVN0eWxlKDIsIHRoaXMub3ZlcmhlYXRlZCA/IDB4ZmY0NzU3IDogbWV0YWwucGxhdGVBY2NlbnQsIDAuOTUpO1xuICAgIGdDLnN0cm9rZVJvdW5kZWRSZWN0KEwuZW1pdHRlclggLSBwbGF0ZVcgKiAwLjUsIEwucGxhdGVUb3BZLCBwbGF0ZVcsIEwucGxhdGVILCA0KTtcblxuICAgIC8vIENvbGxlY3RvciBQbGF0ZSAoQW5vZGUpIFx1MjAxNCBmaWxscyB2ZXJ0aWNhbGx5IHdpdGggY3lhbiBjaGFyZ2UgZ2xvd1xuICAgIGNvbnN0IGNvbFcgPSAxNjtcbiAgICBnQy5maWxsU3R5bGUoMHgxODJiNDQsIDEpO1xuICAgIGdDLmZpbGxSb3VuZGVkUmVjdChMLmNvbGxlY3RvclggLSBjb2xXICogMC41LCBMLnBsYXRlVG9wWSwgY29sVywgTC5wbGF0ZUgsIDQpO1xuXG4gICAgY29uc3QgZmlsbEggPSAoTC5wbGF0ZUggLSA0KSAqICh0aGlzLmNoYXJnZVBjdCAvIDEwMCk7XG4gICAgaWYgKGZpbGxIID4gMSkge1xuICAgICAgZ0MuZmlsbFN0eWxlKHRoaXMuY2hhcmdlUGN0ID49IDEwMCA/IDB4MmVmMjlmIDogMHgzOGU4ZmYsIDAuODgpO1xuICAgICAgZ0MuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICBMLmNvbGxlY3RvclggLSBjb2xXICogMC41ICsgMixcbiAgICAgICAgTC5wbGF0ZVRvcFkgKyBMLnBsYXRlSCAtIDIgLSBmaWxsSCxcbiAgICAgICAgY29sVyAtIDQsXG4gICAgICAgIGZpbGxILFxuICAgICAgICAyXG4gICAgICApO1xuICAgIH1cbiAgICBnQy5saW5lU3R5bGUoMiwgdGhpcy5jaGFyZ2VQY3QgPj0gMTAwID8gMHgyZWYyOWYgOiAweDU0ZDBmZiwgMC45KTtcbiAgICBnQy5zdHJva2VSb3VuZGVkUmVjdChMLmNvbGxlY3RvclggLSBjb2xXICogMC41LCBMLnBsYXRlVG9wWSwgY29sVywgTC5wbGF0ZUgsIDQpO1xuXG4gICAgLy8gQ2hhbWJlciBvdXRlciByaW1cbiAgICBnQy5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC40Mik7XG4gICAgZ0Muc3Ryb2tlUm91bmRlZFJlY3QoTC5jaGFtYmVyTGVmdCwgTC5jaGFtYmVyVG9wLCBjaFcsIGNoSCwgMTApO1xuXG4gICAgLy8gVXBkYXRlIGNoYW1iZXIgdGV4dCBsYWJlbHNcbiAgICB0aGlzLnR4dEVtaXR0ZXJMYWJlbC5zZXRUZXh0KG1ldGFsLmlkKTtcbiAgICB0aGlzLnR4dEVtaXR0ZXJQaGkuc2V0VGV4dChgXHUwM0M2PSR7bWV0YWwud29ya0Z1bmN0aW9uRXYudG9GaXhlZCgyKX1lVmApO1xuXG4gICAgaWYgKHRoaXMub3ZlcmhlYXRlZCkge1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldFRleHQoJ1RIRVJNQUwgT1ZFUkxPQUQgXHUyMDE0IFZFTlRJTkcgSEVBVCcpO1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldENvbG9yKCcjZmY2YjdhJyk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmludGVuc2l0eVBjdCA8PSAwKSB7XG4gICAgICB0aGlzLnR4dENoYW1iZXJTdGF0dXMuc2V0VGV4dCgnQkVBTSBPRkYgXHUyMDE0IFJBSVNFIElOVEVOU0lUWScpO1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldENvbG9yKCcjOWFiNGNjJyk7XG4gICAgfSBlbHNlIGlmICghYWJvdmUpIHtcbiAgICAgIHRoaXMudHh0Q2hhbWJlclN0YXR1cy5zZXRUZXh0KGBCRUxPVyBUSFJFU0hPTEQgKGhmIDwgXHUwM0M2KSBcdTIwMTQgMCBlXHUyMDdCYCk7XG4gICAgICB0aGlzLnR4dENoYW1iZXJTdGF0dXMuc2V0Q29sb3IoJyNmZmI4NGQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldFRleHQoYEVNSVRUSU5HIFx1MDBCNyBLRSA9ICR7a2VFdi50b0ZpeGVkKDIpfSBlVmApO1xuICAgICAgdGhpcy50eHRDaGFtYmVyU3RhdHVzLnNldENvbG9yKCcjMmVmMjlmJyk7XG4gICAgfVxuXG4gICAgLy8gLS0tIDMuIEFuaW1hdGVkIFBob3RvbnMsIFBob3RvZWxlY3Ryb25zLCBTcGFya3MgJiBDbGVhcmluZyBMYXNlciAtLS1cbiAgICBjb25zdCBnRiA9IHRoaXMuZ2Z4Rng7XG4gICAgZ0YuY2xlYXIoKTtcblxuICAgIC8vIERyYXcgc3BlY3RyYWwgcGhvdG9uIHdhdmUtcGFja2V0c1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBob3RvbnMpIHtcbiAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguTGluZWFyKEwubm96emxlWCwgTC5lbWl0dGVyWCAtIDEwLCBwLnQpO1xuICAgICAgY29uc3QgcHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICAgIEwubm96emxlWSxcbiAgICAgICAgTC5jaGFtYmVyTWlkWSArIHAubGFuZU9mZnNldCAqIChMLnBsYXRlSCAqIDAuMzYpLFxuICAgICAgICBwLnRcbiAgICAgICk7XG5cbiAgICAgIC8vIFZpc3VhbCB3YXZlIG9zY2lsbGF0aW9uIGZyZXF1ZW5jeSBzY2FsZXMgaW52ZXJzZWx5IHdpdGggd2F2ZWxlbmd0aFxuICAgICAgY29uc3QgZnJlcUZhY3RvciA9IDEuNiArICgoTUFYX1dBVkVMRU5HVEhfTk0gLSBwLndhdmVsZW5ndGhObSkgLyAoTUFYX1dBVkVMRU5HVEhfTk0gLSBNSU5fV0FWRUxFTkdUSF9OTSkpICogMy4wO1xuICAgICAgY29uc3QgcGFja2V0TGVuID0gMTg7XG4gICAgICBnRi5saW5lU3R5bGUoMiwgcC5jb2xvckhleCwgMC45NSk7XG4gICAgICBnRi5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHMgPSAtNDsgcyA8PSA0OyBzKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSBweCArIChzIC8gNCkgKiAocGFja2V0TGVuICogMC41KTtcbiAgICAgICAgY29uc3Qgc3kgPSBweSArIE1hdGguc2luKHMgKiBmcmVxRmFjdG9yICsgdGhpcy5lbGFwc2VkICogMTYgKyBwLnBoYXNlKSAqIDQuMjtcbiAgICAgICAgaWYgKHMgPT09IC00KSBnRi5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgZWxzZSBnRi5saW5lVG8oc3gsIHN5KTtcbiAgICAgIH1cbiAgICAgIGdGLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQnJpZ2h0IHBob3RvbiBjb3JlXG4gICAgICBnRi5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgICBnRi5maWxsQ2lyY2xlKHB4LCBweSwgMi4yKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGVqZWN0ZWQgZ2xvd2luZyBwaG90b2VsZWN0cm9ucyBjcm9zc2luZyB2YWN1dW0gZ2FwXG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZWxlY3Ryb25zKSB7XG4gICAgICBjb25zdCBleCA9IFBoYXNlci5NYXRoLkxpbmVhcihMLmVtaXR0ZXJYICsgMTIsIEwuY29sbGVjdG9yWCAtIDEwLCBlLngpO1xuICAgICAgY29uc3QgZXkgPSBMLmNoYW1iZXJNaWRZICsgZS55Tm9ybSAqIChMLnBsYXRlSCAqIDAuNDIpO1xuXG4gICAgICAvLyBHbG93aW5nIHRyYWlsIHNjYWxlZCBieSBLRVxuICAgICAgZ0YubGluZVN0eWxlKDMsIDB4MTZhOGZmLCAwLjQ1KTtcbiAgICAgIGdGLmxpbmVCZXR3ZWVuKE1hdGgubWF4KEwuZW1pdHRlclggKyAxMCwgZXggLSBlLnRyYWlsKSwgZXksIGV4LCBleSk7XG4gICAgICBnRi5saW5lU3R5bGUoMS42LCAweDkwZmZmZiwgMC45KTtcbiAgICAgIGdGLmxpbmVCZXR3ZWVuKE1hdGgubWF4KEwuZW1pdHRlclggKyAxMCwgZXggLSBlLnRyYWlsICogMC41NSksIGV5LCBleCwgZXkpO1xuXG4gICAgICAvLyBFbGVjdHJvbiBzcGFyayBvcmJcbiAgICAgIGdGLmZpbGxTdHlsZSgweDM4ZThmZiwgMC40KTtcbiAgICAgIGdGLmZpbGxDaXJjbGUoZXgsIGV5LCA2LjUpO1xuICAgICAgZ0YuZmlsbFN0eWxlKDB4ZThmZmZmLCAxKTtcbiAgICAgIGdGLmZpbGxDaXJjbGUoZXgsIGV5LCAzLjApO1xuICAgIH1cblxuICAgIC8vIERyYXcgc3BhcmtzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHMubGlmZSAvIHMubWF4TGlmZSk7XG4gICAgICBnRi5maWxsU3R5bGUocy5jb2xvciwgYWxwaGEpO1xuICAgICAgZ0YuZmlsbENpcmNsZShzLngsIHMueSwgcy5yYWRpdXMgKiBhbHBoYSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBPcmJpdGFsIENsZWFyaW5nIExhc2VyIEJlYW1zXG4gICAgZm9yIChjb25zdCBiZWFtIG9mIHRoaXMubGFzZXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIGJlYW0ubGlmZSAvIGJlYW0ubWF4TGlmZSk7XG4gICAgICBnRi5saW5lU3R5bGUoMTQgKiBhbHBoYSwgMHgzOGU4ZmYsIGFscGhhICogMC4zNSk7XG4gICAgICBnRi5saW5lQmV0d2VlbihMLnR1cnJldFgsIEwudHVycmV0WSAtIDYsIGJlYW0udGFyZ2V0WCwgYmVhbS50YXJnZXRZKTtcbiAgICAgIGdGLmxpbmVTdHlsZSg2ICogYWxwaGEsIDB4MmVmMjlmLCBhbHBoYSAqIDAuOCk7XG4gICAgICBnRi5saW5lQmV0d2VlbihMLnR1cnJldFgsIEwudHVycmV0WSAtIDYsIGJlYW0udGFyZ2V0WCwgYmVhbS50YXJnZXRZKTtcbiAgICAgIGdGLmxpbmVTdHlsZSgyLjUgKiBhbHBoYSwgMHhmZmZmZmYsIGFscGhhKTtcbiAgICAgIGdGLmxpbmVCZXR3ZWVuKEwudHVycmV0WCwgTC50dXJyZXRZIC0gNiwgYmVhbS50YXJnZXRYLCBiZWFtLnRhcmdldFkpO1xuXG4gICAgICBnRi5maWxsU3R5bGUoMHhmZmZmZmYsIGFscGhhICogMC45KTtcbiAgICAgIGdGLmZpbGxDaXJjbGUoYmVhbS50YXJnZXRYLCBiZWFtLnRhcmdldFksIDE2ICogYWxwaGEpO1xuICAgIH1cblxuICAgIC8vIC0tLSA0LiBTb2xhciBGbGFyZSBTdGF0aWMgU2NhbmxpbmUgR2xpdGNoZXMgLS0tXG4gICAgY29uc3QgZ0cgPSB0aGlzLmdmeEdsaXRjaDtcbiAgICBnRy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmZsYXJlU3RhdGUgIT09ICdjYWxtJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBpbnRlbnNlID0gdGhpcy5mbGFyZVN0YXRlID09PSAnYWN0aXZlJztcbiAgICAgIGNvbnN0IGJvcmRlckNvbG9yID0gaW50ZW5zZSA/IDB4ZmY0NzU3IDogMHhmZmIwMjA7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMjIgKyAwLjE0ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogKGludGVuc2UgPyAxNCA6IDcpKTtcblxuICAgICAgZ0cubGluZVN0eWxlKGludGVuc2UgPyA0IDogMiwgYm9yZGVyQ29sb3IsIHB1bHNlKTtcbiAgICAgIGdHLnN0cm9rZVJlY3QoMiwgMiwgTC53aWR0aCAtIDQsIEwuaGVpZ2h0IC0gTC5kb2NrSCAtIDYpO1xuXG4gICAgICAvLyBIb3Jpem9udGFsIHN0YXRpYyBnbGl0Y2ggYmFyc1xuICAgICAgY29uc3QgYmFyQ291bnQgPSBpbnRlbnNlID8gOSA6IDM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhckNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc2VlZCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDM3LjMgKyBpICogMTkuNyk7XG4gICAgICAgIGlmIChzZWVkID4gKGludGVuc2UgPyAtMC4zNSA6IDAuMzUpKSB7XG4gICAgICAgICAgY29uc3QgZ3kgPSAoKE1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEzLjEgKyBpICogNy4zKSkgKiAoTC5oZWlnaHQgLSBMLmRvY2tIKSkpO1xuICAgICAgICAgIGNvbnN0IGd3ID0gNTAgKyBNYXRoLmFicyhNYXRoLmNvcyhpICogMTEuNCArIHRoaXMuZWxhcHNlZCAqIDE5KSkgKiAoTC53aWR0aCAqIDAuNDUpO1xuICAgICAgICAgIGNvbnN0IGd4ID0gTWF0aC5hYnMoTWF0aC5zaW4oaSAqIDUuMiArIHRoaXMuZWxhcHNlZCAqIDIzKSkgKiAoTC53aWR0aCAtIGd3KTtcbiAgICAgICAgICBnRy5maWxsU3R5bGUoaW50ZW5zZSA/IDB4ZmZiODZjIDogMHg1OGU4ZmYsIGludGVuc2UgPyAwLjE2IDogMC4xKTtcbiAgICAgICAgICBnRy5maWxsUmVjdChneCwgZ3ksIGd3LCBpbnRlbnNlID8gMi41IDogMS41KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm9uU3RhdGVDaGFuZ2UpIHtcbiAgICAgIHRoaXMub25TdGF0ZUNoYW5nZSh0aGlzLmdldFNuYXBzaG90KCkpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IE1ldGFsSWQsIE1ldGFsU3BlYyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgSENfRVZfTk0gPSAxMjQwO1xuZXhwb3J0IGNvbnN0IE1JTl9XQVZFTEVOR1RIX05NID0gMTUwO1xuZXhwb3J0IGNvbnN0IE1BWF9XQVZFTEVOR1RIX05NID0gNzAwO1xuXG5leHBvcnQgY29uc3QgTUVUQUxTOiByZWFkb25seSBNZXRhbFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnTmEnLFxuICAgIG5hbWU6ICdTb2RpdW0nLFxuICAgIHdvcmtGdW5jdGlvbkV2OiAyLjI4LFxuICAgIHRocmVzaG9sZE5tOiBNYXRoLnJvdW5kKEhDX0VWX05NIC8gMi4yOCksIC8vIDU0NCBubVxuICAgIHBsYXRlQ29sb3I6IDB4YzhkNGUwLFxuICAgIHBsYXRlQWNjZW50OiAweGVjZjRmZixcbiAgICBjaGFyZ2VNdWx0aXBsaWVyOiAxLjAsXG4gICAgaGVhdFJhdGU6IDEuMjUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ1puJyxcbiAgICBuYW1lOiAnWmluYycsXG4gICAgd29ya0Z1bmN0aW9uRXY6IDQuMzAsXG4gICAgdGhyZXNob2xkTm06IE1hdGgucm91bmQoSENfRVZfTk0gLyA0LjMwKSwgLy8gMjg4IG5tXG4gICAgcGxhdGVDb2xvcjogMHg3ZTk2YWQsXG4gICAgcGxhdGVBY2NlbnQ6IDB4YjZjZGUzLFxuICAgIGNoYXJnZU11bHRpcGxpZXI6IDEuMjUsXG4gICAgaGVhdFJhdGU6IDEuMDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ0N1JyxcbiAgICBuYW1lOiAnQ29wcGVyJyxcbiAgICB3b3JrRnVuY3Rpb25FdjogNC43MCxcbiAgICB0aHJlc2hvbGRObTogTWF0aC5yb3VuZChIQ19FVl9OTSAvIDQuNzApLCAvLyAyNjQgbm1cbiAgICBwbGF0ZUNvbG9yOiAweGM5NzM0MyxcbiAgICBwbGF0ZUFjY2VudDogMHhmN2E4NzUsXG4gICAgY2hhcmdlTXVsdGlwbGllcjogMS40NSxcbiAgICBoZWF0UmF0ZTogMC44OCxcbiAgfSxcbiAge1xuICAgIGlkOiAnUHQnLFxuICAgIG5hbWU6ICdQbGF0aW51bScsXG4gICAgd29ya0Z1bmN0aW9uRXY6IDYuMzUsXG4gICAgdGhyZXNob2xkTm06IE1hdGgucm91bmQoSENfRVZfTk0gLyA2LjM1KSwgLy8gMTk1IG5tXG4gICAgcGxhdGVDb2xvcjogMHhhNmIyYmYsXG4gICAgcGxhdGVBY2NlbnQ6IDB4ZTZmMmZmLFxuICAgIGNoYXJnZU11bHRpcGxpZXI6IDEuNzUsXG4gICAgaGVhdFJhdGU6IDAuNzIsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUVUQUxfTUFQOiBSZWNvcmQ8TWV0YWxJZCwgTWV0YWxTcGVjPiA9IHtcbiAgTmE6IE1FVEFMU1swXSxcbiAgWm46IE1FVEFMU1sxXSxcbiAgQ3U6IE1FVEFMU1syXSxcbiAgUHQ6IE1FVEFMU1szXSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBwaG90b25FbmVyZ3lFdih3YXZlbGVuZ3RoTm06IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heChNSU5fV0FWRUxFTkdUSF9OTSwgTWF0aC5taW4oTUFYX1dBVkVMRU5HVEhfTk0sIHdhdmVsZW5ndGhObSkpO1xuICByZXR1cm4gSENfRVZfTk0gLyBjbGFtcGVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZnJlcXVlbmN5UGh6KHdhdmVsZW5ndGhObTogbnVtYmVyKTogbnVtYmVyIHtcbiAgLy8gYyA9IDNlOCBtL3MgPSAzZTE3IG5tL3MgLT4gaW4gUEh6ICgxMF4xNSBIeik6IDMwMCAvIHdhdmVsZW5ndGhfbm1cbiAgcmV0dXJuIDMwMCAvIE1hdGgubWF4KE1JTl9XQVZFTEVOR1RIX05NLCB3YXZlbGVuZ3RoTm0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24ga2luZXRpY0VuZXJneUV2KHdhdmVsZW5ndGhObTogbnVtYmVyLCB3b3JrRnVuY3Rpb25FdjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIHBob3RvbkVuZXJneUV2KHdhdmVsZW5ndGhObSkgLSB3b3JrRnVuY3Rpb25Fdik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0Fib3ZlVGhyZXNob2xkKHdhdmVsZW5ndGhObTogbnVtYmVyLCB3b3JrRnVuY3Rpb25FdjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBwaG90b25FbmVyZ3lFdih3YXZlbGVuZ3RoTm0pID49IHdvcmtGdW5jdGlvbkV2O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNwZWN0cmFsQ29sb3Ige1xuICByOiBudW1iZXI7XG4gIGc6IG51bWJlcjtcbiAgYjogbnVtYmVyO1xuICBoZXg6IG51bWJlcjtcbiAgY3NzOiBzdHJpbmc7XG4gIGJhbmQ6IHN0cmluZztcbn1cblxuLyoqXG4gKiBNYXBzIHdhdmVsZW5ndGggKDE1MCBubSBkZWVwIFVWIC0+IDcwMCBubSByZWQpIHRvIGEgdml2aWQgaGlnaC1jb250cmFzdCBzcGVjdHJhbCBSR0IgY29sb3IuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXZlbGVuZ3RoVG9Db2xvcihubTogbnVtYmVyKTogU3BlY3RyYWxDb2xvciB7XG4gIGxldCByID0gMDtcbiAgbGV0IGcgPSAwO1xuICBsZXQgYiA9IDA7XG4gIGxldCBiYW5kID0gJ1ZJU0lCTEUnO1xuXG4gIGlmIChubSA8IDIyMCkge1xuICAgIC8vIERlZXAgVVY6IGx1bWlub3VzIHdoaXRlLWxhdmVuZGVyIC8gZWxlY3RyaWMgbWFnZW50YVxuICAgIGNvbnN0IHQgPSAobm0gLSAxNTApIC8gNzA7XG4gICAgciA9IDAuOTIgLSB0ICogMC4xNDtcbiAgICBnID0gMC43OCAtIHQgKiAwLjQ4O1xuICAgIGIgPSAxLjA7XG4gICAgYmFuZCA9ICdERUVQIFVWJztcbiAgfSBlbHNlIGlmIChubSA8IDM4MCkge1xuICAgIC8vIE5lYXIvTWlkIFVWOiBnbG93aW5nIGVsZWN0cmljIHVsdHJhdmlvbGV0IHZpb2xldC1tYWdlbnRhXG4gICAgY29uc3QgdCA9IChubSAtIDIyMCkgLyAxNjA7XG4gICAgciA9IDAuNzggLSB0ICogMC4yODtcbiAgICBnID0gMC4zMCAtIHQgKiAwLjIyO1xuICAgIGIgPSAxLjA7XG4gICAgYmFuZCA9ICdVTFRSQVZJT0xFVCc7XG4gIH0gZWxzZSBpZiAobm0gPCA0NDApIHtcbiAgICByID0gKDQ0MCAtIG5tKSAvICg0NDAgLSAzODApO1xuICAgIGcgPSAwLjA4O1xuICAgIGIgPSAxLjA7XG4gICAgYmFuZCA9ICdWSU9MRVQnO1xuICB9IGVsc2UgaWYgKG5tIDwgNDkwKSB7XG4gICAgciA9IDAuMDtcbiAgICBnID0gKG5tIC0gNDQwKSAvICg0OTAgLSA0NDApO1xuICAgIGIgPSAxLjA7XG4gICAgYmFuZCA9IG5tIDwgNDcwID8gJ0JMVUUnIDogJ0NZQU4nO1xuICB9IGVsc2UgaWYgKG5tIDwgNTEwKSB7XG4gICAgciA9IDAuMDtcbiAgICBnID0gMS4wO1xuICAgIGIgPSAoNTEwIC0gbm0pIC8gKDUxMCAtIDQ5MCk7XG4gICAgYmFuZCA9ICdDWUFOLUdSRUVOJztcbiAgfSBlbHNlIGlmIChubSA8IDU4MCkge1xuICAgIHIgPSAobm0gLSA1MTApIC8gKDU4MCAtIDUxMCk7XG4gICAgZyA9IDEuMDtcbiAgICBiID0gMC4wO1xuICAgIGJhbmQgPSBubSA8IDU2MCA/ICdHUkVFTicgOiAnWUVMTE9XLUdSRUVOJztcbiAgfSBlbHNlIGlmIChubSA8IDY0NSkge1xuICAgIHIgPSAxLjA7XG4gICAgZyA9ICg2NDUgLSBubSkgLyAoNjQ1IC0gNTgwKTtcbiAgICBiID0gMC4wO1xuICAgIGJhbmQgPSBubSA8IDYwNSA/ICdZRUxMT1cnIDogJ09SQU5HRSc7XG4gIH0gZWxzZSB7XG4gICAgciA9IDEuMDtcbiAgICBnID0gMC4wODtcbiAgICBiID0gMC4wNjtcbiAgICBiYW5kID0gJ1JFRCc7XG4gIH1cblxuICBjb25zdCByaSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcikpICogMjU1KTtcbiAgY29uc3QgZ2kgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGcpKSAqIDI1NSk7XG4gIGNvbnN0IGJpID0gTWF0aC5yb3VuZChNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBiKSkgKiAyNTUpO1xuICBjb25zdCBoZXggPSAocmkgPDwgMTYpIHwgKGdpIDw8IDgpIHwgYmk7XG4gIGNvbnN0IGNzcyA9IGByZ2IoJHtyaX0sICR7Z2l9LCAke2JpfSlgO1xuXG4gIHJldHVybiB7IHI6IHJpLCBnOiBnaSwgYjogYmksIGhleCwgY3NzLCBiYW5kIH07XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxudHlwZSBTZnhLZXkgPSAnc3BhcmsnIHwgJ2xhc2VyJyB8ICdmbGFyZV93YXJuJyB8ICdvdmVyaGVhdCcgfCAndWlfY2xpY2snIHwgJ2NoYXJnZV9yZWFkeScgfCAnaW1wYWN0JztcblxuY2xhc3MgTGFiQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeEtleSwgSG93bD4+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTcGFya01zID0gMDtcblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fb3JiaXRhbF9sYWIubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHNmeERlZnM6IFJlY29yZDxTZnhLZXksIHsgc3JjOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0+ID0ge1xuICAgICAgc3Bhcms6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NwYXJrLndhdicsIHZvbDogMC4yMiB9LFxuICAgICAgbGFzZXI6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL2xhc2VyLndhdicsIHZvbDogMC41NSB9LFxuICAgICAgZmxhcmVfd2FybjogeyBzcmM6ICdhc3NldHMvYXVkaW8vZmxhcmVfd2Fybi53YXYnLCB2b2w6IDAuNDUgfSxcbiAgICAgIG92ZXJoZWF0OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9vdmVyaGVhdC53YXYnLCB2b2w6IDAuNDggfSxcbiAgICAgIHVpX2NsaWNrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLCB2b2w6IDAuMzIgfSxcbiAgICAgIGNoYXJnZV9yZWFkeTogeyBzcmM6ICdhc3NldHMvYXVkaW8vY2hhcmdlX3JlYWR5LndhdicsIHZvbDogMC40NSB9LFxuICAgICAgaW1wYWN0OiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9pbXBhY3Qud2F2Jywgdm9sOiAwLjUgfSxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKHNmeERlZnMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW3NmeERlZnNba2V5XS5zcmNdLFxuICAgICAgICB2b2x1bWU6IHNmeERlZnNba2V5XS52b2wsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB2b2lkIEhvd2xlci5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgYnJvd3NlciBhdWRpbyBjb250ZXh0IHJlc3RyaWN0aW9uc1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmICghc291bmQpIHJldHVybjtcblxuICAgIGlmIChrZXkgPT09ICdzcGFyaycpIHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdFNwYXJrTXMgPCA4NSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0U3BhcmtNcyA9IG5vdztcbiAgICB9XG5cbiAgICBjb25zdCBpZCA9IHNvdW5kLnBsYXkoKTtcbiAgICBpZiAocmF0ZSAhPT0gMS4wKSB7XG4gICAgICBzb3VuZC5yYXRlKHJhdGUsIGlkKTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGxhYkF1ZGlvID0gbmV3IExhYkF1ZGlvTWFuYWdlcigpO1xuIiwgImNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcbmNvbnN0IEJFU1RfU0NPUkVfS0VZID0gJ3F1YW50dW1fc29sYXJfbGFiX2Jlc3RfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEJlc3RTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGZTdG9yYWdlLmdldChCRVNUX1NDT1JFX0tFWSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIodmFsKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPiAwKSByZXR1cm4gTWF0aC5mbG9vcihwYXJzZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoIHRvIHNhZmUgbG9jYWwgZmFsbGJhY2tcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKEJFU1RfU0NPUkVfS0VZKTtcbiAgICBpZiAocmF3ICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIocmF3KTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPiAwKSByZXR1cm4gTWF0aC5mbG9vcihwYXJzZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5U3RvcmUuZ2V0KEJFU1RfU0NPUkVfS0VZKTtcbiAgICBpZiAobWVtKSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIobWVtKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPiAwKSByZXR1cm4gTWF0aC5mbG9vcihwYXJzZWQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVCZXN0U2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgbWVtb3J5U3RvcmUuc2V0KEJFU1RfU0NPUkVfS0VZLCBTdHJpbmcoY2xlYW4pKTtcblxuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/LnNldCkge1xuICAgICAgdm9pZCBwZlN0b3JhZ2Uuc2V0KEJFU1RfU0NPUkVfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBiZWxvd1xuICB9XG5cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oQkVTVF9TQ09SRV9LRVksIFN0cmluZyhjbGVhbikpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJbi1tZW1vcnkgc3RvcmUgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBNQVhfV0FWRUxFTkdUSF9OTSxcbiAgTUVUQUxfTUFQLFxuICBNSU5fV0FWRUxFTkdUSF9OTSxcbiAgZnJlcXVlbmN5UGh6LFxuICB3YXZlbGVuZ3RoVG9Db2xvcixcbn0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IGxhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMYWJTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7IExhYlNuYXBzaG90LCBNZXRhbElkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBMYWJVSSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxDbGVhcmVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jbGVhcmVkJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsU2hpZWxkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZWxkcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbEZsYXJlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhcmUtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxGbGFyZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhcmUtYmFkZ2UtdGV4dCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsTXV0ZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtbGFiZWwnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBlbFRocmVzaG9sZExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXRlLXRocmVzaG9sZC1sYWJlbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFRocmVzaG9sZE1hcmtlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aHJlc2hvbGQtbWFya2VyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG1ldGFsQnRucyA9IEFycmF5LmZyb20oXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tZXRhbC1idG4nKVxuICApO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVyV2F2ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3YXZlbGVuZ3RoLXNsaWRlcicpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2xpZGVySW50ZW5zaXR5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ludGVuc2l0eS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGVsUmVhZG91dE5tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtbm0nKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxSZWFkb3V0RXYgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1ldicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFJlYWRvdXRJbnRlbnNpdHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1pbnRlbnNpdHknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxSZWFkb3V0Q3VycmVudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LWN1cnJlbnQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxQaHlzaWNzU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoeXNpY3Mtc3RhdHVzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsUGh5c2ljc0JhbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGh5c2ljcy1iYW5kJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZWxSZWFkb3V0Q2hhcmdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtY2hhcmdlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsQ2hhcmdlRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFyZ2UtZmlsbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFJlYWRvdXRUZW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtdGVtcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbFRlbXBGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbXAtZmlsbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5GaXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1maXJlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxGaXJlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmlyZS1sYWJlbCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IG1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgbW9kYWxHYW1lT3ZlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxHb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVsR29CZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZWxHb0NsZWFyZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tY2xlYXJlZCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBlbENvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykhO1xuXG4gIHByaXZhdGUgc2NlbmU6IExhYlNjZW5lO1xuICBwcml2YXRlIGtleXNIZWxkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUga2V5VGlja0lkID0gMDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogTGFiU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5zdGFydEtleVJlcGVhdExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmVsQ29udHJvbHNIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RvdWNoIFNsaWRlcnMgdG8gdHVuZSBcdTAzQkIgJiBJbnRlbnNpdHkgXHUwMEI3IFRhcCBNZXRhbCBQbGF0ZXMgXHUwMEI3IFRhcCBGSVJFIExBU0VSJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrID0gKCkgPT4gbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2ssIHsgb25jZTogdHJ1ZSB9KTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgeyBvbmNlOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBsYWJBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmVsTXV0ZUxhYmVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURUQnIDogJ0FVRElPIE9OJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRmlyZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLmZpcmVMYXNlcigpO1xuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5tZXRhbEJ0bnMpIHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgbGFiQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgaWQgPSBidG4uZGF0YXNldC5tZXRhbCBhcyBNZXRhbElkO1xuICAgICAgICB0aGlzLnNjZW5lLnNldE1ldGFsKGlkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc2xpZGVyV2F2ZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGxhYkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldFdhdmVsZW5ndGgoTnVtYmVyKHRoaXMuc2xpZGVyV2F2ZS52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJJbnRlbnNpdHkuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBsYWJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRJbnRlbnNpdHkoTnVtYmVyKHRoaXMuc2xpZGVySW50ZW5zaXR5LnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBjb2RlID0gZS5jb2RlO1xuICAgICAgaWYgKFsnQXJyb3dMZWZ0JywgJ0Fycm93UmlnaHQnLCAnQXJyb3dVcCcsICdBcnJvd0Rvd24nLCAnU3BhY2UnXS5pbmNsdWRlcyhjb2RlKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChjb2RlID09PSAnRGlnaXQxJykgdGhpcy5zY2VuZS5zZXRNZXRhbCgnTmEnKTtcbiAgICAgIGVsc2UgaWYgKGNvZGUgPT09ICdEaWdpdDInKSB0aGlzLnNjZW5lLnNldE1ldGFsKCdabicpO1xuICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MycpIHRoaXMuc2NlbmUuc2V0TWV0YWwoJ0N1Jyk7XG4gICAgICBlbHNlIGlmIChjb2RlID09PSAnRGlnaXQ0JykgdGhpcy5zY2VuZS5zZXRNZXRhbCgnUHQnKTtcbiAgICAgIGVsc2UgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IGxhYkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5lbE11dGVMYWJlbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdTcGFjZScgfHwgY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBjb25zdCBzbmFwID0gdGhpcy5zY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLmZpcmVMYXNlcigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMua2V5c0hlbGQuYWRkKGNvZGUpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIHRoaXMua2V5c0hlbGQuZGVsZXRlKGUuY29kZSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmx1cicsICgpID0+IHtcbiAgICAgIHRoaXMua2V5c0hlbGQuY2xlYXIoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRLZXlSZXBlYXRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5rZXlzSGVsZC5zaXplID4gMCkge1xuICAgICAgICBjb25zdCBzbmFwID0gdGhpcy5zY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dMZWZ0JykgfHwgdGhpcy5rZXlzSGVsZC5oYXMoJ0tleUEnKSkge1xuICAgICAgICAgICAgdGhpcy5zY2VuZS5zZXRXYXZlbGVuZ3RoKHNuYXAud2F2ZWxlbmd0aE5tIC0gNCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0aGlzLmtleXNIZWxkLmhhcygnQXJyb3dSaWdodCcpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdLZXlEJykpIHtcbiAgICAgICAgICAgIHRoaXMuc2NlbmUuc2V0V2F2ZWxlbmd0aChzbmFwLndhdmVsZW5ndGhObSArIDQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0Fycm93VXAnKSB8fCB0aGlzLmtleXNIZWxkLmhhcygnS2V5VycpKSB7XG4gICAgICAgICAgICB0aGlzLnNjZW5lLnNldEludGVuc2l0eShzbmFwLmludGVuc2l0eVBjdCArIDIpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodGhpcy5rZXlzSGVsZC5oYXMoJ0Fycm93RG93bicpIHx8IHRoaXMua2V5c0hlbGQuaGFzKCdLZXlTJykpIHtcbiAgICAgICAgICAgIHRoaXMuc2NlbmUuc2V0SW50ZW5zaXR5KHNuYXAuaW50ZW5zaXR5UGN0IC0gMik7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmtleVRpY2tJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLmtleVRpY2tJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5rZXlUaWNrSWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXN0U2NyZWVuOiBzdHJpbmcgPSAnJztcblxuICBwdWJsaWMgc3luYyhzbmFwOiBMYWJTbmFwc2hvdCk6IHZvaWQge1xuICAgIC8vIE1vZGFscyAmIEhVRCBvdmVybGF5IHZpc2liaWxpdHlcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZWxPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5tb2RhbEdhbWVPdmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIGlmICh0aGlzLmxhc3RTY3JlZW4gIT09IHNuYXAuc2NyZWVuKSB7XG4gICAgICB0aGlzLmxhc3RTY3JlZW4gPSBzbmFwLnNjcmVlbjtcbiAgICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgICAgd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnNjZW5lLnJlZnJlc2hMYXlvdXQoKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmVsR29TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICAgIHRoaXMuZWxHb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy5lbEdvQ2xlYXJlZC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmNsZWFyZWQpO1xuICAgIH1cblxuICAgIC8vIFRvcCBIVURcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgdGhpcy5lbENsZWFyZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5jbGVhcmVkKTtcbiAgICB0aGlzLmVsTXV0ZUxhYmVsLnRleHRDb250ZW50ID0gc25hcC5tdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8gT04nO1xuXG4gICAgY29uc3QgcGlwcyA9IHRoaXMuZWxTaGllbGRzLmNoaWxkcmVuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGlwcy5sZW5ndGg7IGkrKykge1xuICAgICAgcGlwc1tpXS5jbGFzc0xpc3QudG9nZ2xlKCdsb3N0JywgaSA+PSBzbmFwLmxpdmVzKTtcbiAgICB9XG5cbiAgICAvLyBTb2xhciBGbGFyZSBCYWRnZVxuICAgIHRoaXMuZWxGbGFyZUJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm5pbmcnLCAnYWN0aXZlJyk7XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycgJiYgc25hcC5mbGFyZVN0YXRlID09PSAnd2FybmluZycpIHtcbiAgICAgIHRoaXMuZWxGbGFyZUJhZGdlLmNsYXNzTGlzdC5hZGQoJ3dhcm5pbmcnKTtcbiAgICAgIHRoaXMuZWxGbGFyZVRleHQudGV4dENvbnRlbnQgPSBgU09MQVIgRkxBUkUgSU4gJHtNYXRoLmNlaWwoc25hcC5mbGFyZVRpbWVyKX1zIFx1MjAxNCBMT1dFUiBJTlRFTlNJVFlgO1xuICAgIH0gZWxzZSBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLmZsYXJlU3RhdGUgPT09ICdhY3RpdmUnKSB7XG4gICAgICB0aGlzLmVsRmxhcmVCYWRnZS5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIHRoaXMuZWxGbGFyZVRleHQudGV4dENvbnRlbnQgPSBgU09MQVIgRkxBUkUgQUNUSVZFICgke01hdGguY2VpbChzbmFwLmZsYXJlVGltZXIpfXMpIFx1MjAxNCBWRU5UIEhFQVQhYDtcbiAgICB9XG4gICAgdGhpcy5zbGlkZXJJbnRlbnNpdHkuY2xhc3NMaXN0LnRvZ2dsZSgnZmxhcmUtaG90Jywgc25hcC5mbGFyZVN0YXRlID09PSAnYWN0aXZlJyk7XG5cbiAgICAvLyBNZXRhbCBzZWxlY3Rpb24gJiB0aHJlc2hvbGQgbWFya2VyXG4gICAgY29uc3QgbWV0YWwgPSBNRVRBTF9NQVBbc25hcC5tZXRhbF07XG4gICAgdGhpcy5lbFRocmVzaG9sZExhYmVsLnRleHRDb250ZW50ID0gYFx1MDNCQlx1MjA4MCA9ICR7bWV0YWwudGhyZXNob2xkTm19IG5tYDtcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLm1ldGFsQnRucykge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgYnRuLmRhdGFzZXQubWV0YWwgPT09IHNuYXAubWV0YWwpO1xuICAgIH1cbiAgICBjb25zdCBtYXJrZXJQY3QgPVxuICAgICAgKChtZXRhbC50aHJlc2hvbGRObSAtIE1JTl9XQVZFTEVOR1RIX05NKSAvIChNQVhfV0FWRUxFTkdUSF9OTSAtIE1JTl9XQVZFTEVOR1RIX05NKSkgKiAxMDA7XG4gICAgdGhpcy5lbFRocmVzaG9sZE1hcmtlci5zdHlsZS5sZWZ0ID0gYCR7TWF0aC5tYXgoMiwgTWF0aC5taW4oOTgsIG1hcmtlclBjdCkpfSVgO1xuXG4gICAgLy8gU2xpZGVycyAmIFBoeXNpY3MgUmVhZG91dHNcbiAgICBpZiAoTnVtYmVyKHRoaXMuc2xpZGVyV2F2ZS52YWx1ZSkgIT09IHNuYXAud2F2ZWxlbmd0aE5tKSB7XG4gICAgICB0aGlzLnNsaWRlcldhdmUudmFsdWUgPSBTdHJpbmcoc25hcC53YXZlbGVuZ3RoTm0pO1xuICAgIH1cbiAgICBpZiAoTnVtYmVyKHRoaXMuc2xpZGVySW50ZW5zaXR5LnZhbHVlKSAhPT0gc25hcC5pbnRlbnNpdHlQY3QpIHtcbiAgICAgIHRoaXMuc2xpZGVySW50ZW5zaXR5LnZhbHVlID0gU3RyaW5nKHNuYXAuaW50ZW5zaXR5UGN0KTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGVjID0gd2F2ZWxlbmd0aFRvQ29sb3Ioc25hcC53YXZlbGVuZ3RoTm0pO1xuICAgIGNvbnN0IGxyID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKHNwZWMuciAqIDAuNzIgKyA3MikpO1xuICAgIGNvbnN0IGxnID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKHNwZWMuZyAqIDAuNzIgKyA3MikpO1xuICAgIGNvbnN0IGxiID0gTWF0aC5taW4oMjU1LCBNYXRoLnJvdW5kKHNwZWMuYiAqIDAuNzIgKyA3MikpO1xuICAgIHRoaXMuZWxSZWFkb3V0Tm0udGV4dENvbnRlbnQgPSBgJHtzbmFwLndhdmVsZW5ndGhObX0gbm1gO1xuICAgIHRoaXMuZWxSZWFkb3V0Tm0uc3R5bGUuY29sb3IgPSBgcmdiKCR7bHJ9LCAke2xnfSwgJHtsYn0pYDtcbiAgICB0aGlzLmVsUmVhZG91dEV2LnRleHRDb250ZW50ID0gYCR7c25hcC5waG90b25FbmVyZ3lFdi50b0ZpeGVkKDIpfSBlVmA7XG4gICAgdGhpcy5lbFJlYWRvdXRJbnRlbnNpdHkudGV4dENvbnRlbnQgPSBgJHtzbmFwLmludGVuc2l0eVBjdH0lYDtcbiAgICB0aGlzLmVsUmVhZG91dEN1cnJlbnQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBob3RvY3VycmVudFVhfSBcdTAzQkNBYDtcbiAgICB0aGlzLmVsUmVhZG91dEN1cnJlbnQuY2xhc3NOYW1lID0gc25hcC5waG90b2N1cnJlbnRVYSA+IDAgPyAnb2snIDogJ3dhcm4nO1xuXG4gICAgY29uc3QgZlBoeiA9IGZyZXF1ZW5jeVBoeihzbmFwLndhdmVsZW5ndGhObSkudG9GaXhlZCgyKTtcbiAgICB0aGlzLmVsUGh5c2ljc0JhbmQudGV4dENvbnRlbnQgPSBgJHtzcGVjLmJhbmR9IFx1MDBCNyAke2ZQaHp9IFBIemA7XG5cbiAgICBpZiAoc25hcC5vdmVyaGVhdGVkKSB7XG4gICAgICB0aGlzLmVsUGh5c2ljc1N0YXR1cy50ZXh0Q29udGVudCA9ICdPVkVSSEVBVEVEIFx1MjAxNCBDT09MSU5HIFZFTlRTIE9QRU4nO1xuICAgICAgdGhpcy5lbFBoeXNpY3NTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy1ob3QnO1xuICAgIH0gZWxzZSBpZiAoc25hcC5pbnRlbnNpdHlQY3QgPD0gMCkge1xuICAgICAgdGhpcy5lbFBoeXNpY3NTdGF0dXMudGV4dENvbnRlbnQgPSAnQkVBTSBPRkYgXHUyMDE0IDAgZVx1MjA3Qic7XG4gICAgICB0aGlzLmVsUGh5c2ljc1N0YXR1cy5jbGFzc05hbWUgPSAnc3RhdHVzLWJsb2NrJztcbiAgICB9IGVsc2UgaWYgKCFzbmFwLmFib3ZlVGhyZXNob2xkKSB7XG4gICAgICB0aGlzLmVsUGh5c2ljc1N0YXR1cy50ZXh0Q29udGVudCA9IGBCRUxPVyBUSFJFU0hPTEQgKGhmIDwgXHUwM0M2KSBcdTAwQjcgMCBlXHUyMDdCYDtcbiAgICAgIHRoaXMuZWxQaHlzaWNzU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtYmxvY2snO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsUGh5c2ljc1N0YXR1cy50ZXh0Q29udGVudCA9IGBFTUlUVElORyBcdTAwQjcgS0UgPSAke3NuYXAua2luZXRpY0VuZXJneUV2LnRvRml4ZWQoMil9IGVWYDtcbiAgICAgIHRoaXMuZWxQaHlzaWNzU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtb2snO1xuICAgIH1cblxuICAgIC8vIENoYXJnZSwgVGVtcCwgRmlyZSBCdXR0b25cbiAgICB0aGlzLmVsUmVhZG91dENoYXJnZS50ZXh0Q29udGVudCA9IGAke3NuYXAuY2hhcmdlUGN0fSVgO1xuICAgIHRoaXMuZWxDaGFyZ2VGaWxsLnN0eWxlLndpZHRoID0gYCR7c25hcC5jaGFyZ2VQY3R9JWA7XG5cbiAgICB0aGlzLmVsUmVhZG91dFRlbXAudGV4dENvbnRlbnQgPSBgJHtzbmFwLnBsYXRlVGVtcFBjdH0lYDtcbiAgICB0aGlzLmVsVGVtcEZpbGwuc3R5bGUud2lkdGggPSBgJHtzbmFwLnBsYXRlVGVtcFBjdH0lYDtcblxuICAgIGNvbnN0IHJlYWR5ID0gc25hcC5jaGFyZ2VQY3QgPj0gMTAwICYmIHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5idG5GaXJlLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcmVhZHkpO1xuICAgIHRoaXMuZWxGaXJlTGFiZWwudGV4dENvbnRlbnQgPSByZWFkeSA/ICdGSVJFIExBU0VSJyA6IGBDSEFSR0lORyAke3NuYXAuY2hhcmdlUGN0fSVgO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsZ0JBQUksT0FBTyxRQUFRQTtBQUNuQixrQkFBTSxXQUFXLEdBQUc7QUFHcEIsZ0JBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixnQ0FBa0I7QUFBQSxZQUNwQjtBQUVBLGdCQUFJLE9BQU8sUUFBUSxlQUFlLE9BQU8sS0FBSyxPQUFPLEdBQUc7QUFDdEQsbUJBQUssVUFBVTtBQUdmLGtCQUFJLEtBQUssUUFBUTtBQUNmLHVCQUFPO0FBQUEsY0FDVDtBQUdBLGtCQUFJLEtBQUssZUFBZTtBQUN0QixxQkFBSyxXQUFXLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUFBLGNBQ2pFO0FBR0EsdUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxvQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVztBQUU3QixzQkFBSSxNQUFNLEtBQUssT0FBTyxDQUFDLEVBQUUsYUFBYTtBQUd0QywyQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQix3QkFBSSxRQUFRLEtBQUssT0FBTyxDQUFDLEVBQUUsV0FBVyxJQUFJLENBQUMsQ0FBQztBQUU1Qyx3QkFBSSxTQUFTLE1BQU0sT0FBTztBQUN4Qiw0QkFBTSxNQUFNLFNBQVMsTUFBTSxVQUFVO0FBQUEsb0JBQ3ZDO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFFQSxxQkFBTztBQUFBLFlBQ1Q7QUFFQSxtQkFBTyxLQUFLO0FBQUEsVUFDZDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxNQUFNLFNBQVMsT0FBTztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBR25CLGdCQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsZ0NBQWtCO0FBQUEsWUFDcEI7QUFFQSxpQkFBSyxTQUFTO0FBR2QsZ0JBQUksS0FBSyxlQUFlO0FBQ3RCLG1CQUFLLFdBQVcsS0FBSyxlQUFlLFFBQVEsSUFBSSxLQUFLLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQUEsWUFDdEY7QUFHQSxxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLGtCQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXO0FBRTdCLG9CQUFJLE1BQU0sS0FBSyxPQUFPLENBQUMsRUFBRSxhQUFhO0FBR3RDLHlCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBQy9CLHNCQUFJLFFBQVEsS0FBSyxPQUFPLENBQUMsRUFBRSxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRTVDLHNCQUFJLFNBQVMsTUFBTSxPQUFPO0FBQ3hCLDBCQUFNLE1BQU0sUUFBUyxRQUFTLE9BQU8sTUFBTTtBQUFBLGtCQUM3QztBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxtQkFBSyxPQUFPLENBQUMsRUFBRSxLQUFLO0FBQUEsWUFDdEI7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU8sUUFBUUE7QUFFbkIscUJBQVMsSUFBRSxLQUFLLE9BQU8sU0FBTyxHQUFHLEtBQUcsR0FBRyxLQUFLO0FBQzFDLG1CQUFLLE9BQU8sQ0FBQyxFQUFFLE9BQU87QUFBQSxZQUN4QjtBQUdBLGdCQUFJLEtBQUssaUJBQWlCLEtBQUssT0FBTyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDM0UsbUJBQUssSUFBSSxNQUFNO0FBQ2YsbUJBQUssTUFBTTtBQUNYLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsb0JBQVEsUUFBUUEsU0FBUSxRQUFRLElBQUksUUFBUSxPQUFPLEVBQUUsQ0FBQztBQUFBLFVBQ3hEO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLFFBQVEsV0FBVztBQUNqQixnQkFBSSxPQUFPLFFBQVFBO0FBR25CLGlCQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxTQUFTLGNBQWM7QUFHeEQsaUJBQUssYUFBYTtBQUdsQixnQkFBSSxDQUFDLEtBQUssZUFBZTtBQUV2QixrQkFBSSxPQUFPLFVBQVUsYUFBYTtBQUNoQyxvQkFBSTtBQUNGLHNCQUFJLE9BQU8sSUFBSSxNQUFNO0FBR3JCLHNCQUFJLE9BQU8sS0FBSyxxQkFBcUIsYUFBYTtBQUNoRCx5QkFBSyxnQkFBZ0I7QUFBQSxrQkFDdkI7QUFBQSxnQkFDRixTQUFRLEdBQUc7QUFDVCx1QkFBSyxVQUFVO0FBQUEsZ0JBQ2pCO0FBQUEsY0FDRixPQUFPO0FBQ0wscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBQUEsWUFDRjtBQUdBLGdCQUFJO0FBQ0Ysa0JBQUksT0FBTyxJQUFJLE1BQU07QUFDckIsa0JBQUksS0FBSyxPQUFPO0FBQ2QscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBQUEsWUFDRixTQUFTLEdBQUc7QUFBQSxZQUFDO0FBR2IsZ0JBQUksQ0FBQyxLQUFLLFNBQVM7QUFDakIsbUJBQUssYUFBYTtBQUFBLFlBQ3BCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGdCQUFJLFlBQVk7QUFHaEIsZ0JBQUk7QUFDRiwwQkFBYSxPQUFPLFVBQVUsY0FBZSxJQUFJLE1BQU0sSUFBSTtBQUFBLFlBQzdELFNBQVMsS0FBSztBQUNaLHFCQUFPO0FBQUEsWUFDVDtBQUVBLGdCQUFJLENBQUMsYUFBYSxPQUFPLFVBQVUsZ0JBQWdCLFlBQVk7QUFDN0QscUJBQU87QUFBQSxZQUNUO0FBRUEsZ0JBQUksV0FBVyxVQUFVLFlBQVksYUFBYSxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBR3RFLGdCQUFJLEtBQUssS0FBSyxhQUFhLEtBQUssV0FBVyxZQUFZO0FBQ3ZELGdCQUFJLGFBQWEsR0FBRyxNQUFNLGFBQWE7QUFDdkMsZ0JBQUksYUFBYyxjQUFjLFNBQVMsV0FBVyxDQUFDLEVBQUUsTUFBTSxHQUFHLEVBQUUsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUM1RSxnQkFBSSxjQUFjLEdBQUcsUUFBUSxRQUFRLE1BQU0sTUFBTSxHQUFHLFFBQVEsUUFBUSxNQUFNO0FBQzFFLGdCQUFJLGdCQUFnQixHQUFHLE1BQU0saUJBQWlCO0FBQzlDLGdCQUFJLGNBQWUsZUFBZSxpQkFBaUIsU0FBUyxjQUFjLENBQUMsR0FBRyxFQUFFLElBQUk7QUFFcEYsaUJBQUssVUFBVTtBQUFBLGNBQ2IsS0FBSyxDQUFDLEVBQUUsQ0FBQyxlQUFlLFlBQVksVUFBVSxZQUFZLFlBQVksRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQzFGLE1BQU0sQ0FBQyxDQUFDO0FBQUEsY0FDUixNQUFNLENBQUMsQ0FBQyxVQUFVLFlBQVksMEJBQTBCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM1RSxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksNEJBQTRCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksNEJBQTRCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksdUJBQXVCLEtBQUssVUFBVSxZQUFZLFdBQVcsR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hILEtBQUssQ0FBQyxDQUFDLFVBQVUsWUFBWSxZQUFZLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RCxLQUFLLENBQUMsQ0FBQyxVQUFVLFlBQVksY0FBYyxFQUFFLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0QsS0FBSyxDQUFDLEVBQUUsVUFBVSxZQUFZLGNBQWMsS0FBSyxVQUFVLFlBQVksWUFBWSxLQUFLLFVBQVUsWUFBWSxZQUFZLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUMvSSxLQUFLLENBQUMsRUFBRSxVQUFVLFlBQVksY0FBYyxLQUFLLFVBQVUsWUFBWSxZQUFZLEtBQUssVUFBVSxZQUFZLFlBQVksR0FBRyxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQy9JLEtBQUssQ0FBQyxFQUFFLFVBQVUsWUFBWSxjQUFjLEtBQUssVUFBVSxZQUFZLFlBQVksS0FBSyxVQUFVLFlBQVksWUFBWSxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQUEsY0FDL0ksTUFBTSxDQUFDLEVBQUUsQ0FBQyxlQUFlLFVBQVUsWUFBWSw2QkFBNkIsRUFBRSxRQUFRLFFBQVEsRUFBRTtBQUFBLGNBQ2hHLE1BQU0sQ0FBQyxFQUFFLENBQUMsZUFBZSxVQUFVLFlBQVksNkJBQTZCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUNoRyxPQUFPLENBQUMsQ0FBQyxVQUFVLFlBQVksMEJBQTBCLEVBQUUsUUFBUSxRQUFRLEVBQUU7QUFBQSxjQUM3RSxNQUFNLENBQUMsRUFBRSxVQUFVLFlBQVksZUFBZSxLQUFLLFVBQVUsWUFBWSxhQUFhLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFBQSxZQUM3RztBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsY0FBYyxXQUFXO0FBQ3ZCLGdCQUFJLE9BQU8sUUFBUUE7QUFHbkIsZ0JBQUksS0FBSyxrQkFBa0IsQ0FBQyxLQUFLLEtBQUs7QUFDcEM7QUFBQSxZQUNGO0FBRUEsaUJBQUssaUJBQWlCO0FBQ3RCLGlCQUFLLGFBQWE7QUFLbEIsZ0JBQUksQ0FBQyxLQUFLLG1CQUFtQixLQUFLLElBQUksZUFBZSxPQUFPO0FBQzFELG1CQUFLLGtCQUFrQjtBQUN2QixtQkFBSyxPQUFPO0FBQUEsWUFDZDtBQUlBLGlCQUFLLGlCQUFpQixLQUFLLElBQUksYUFBYSxHQUFHLEdBQUcsS0FBSztBQUt2RCxnQkFBSSxTQUFTLFNBQVMsR0FBRztBQU92QixxQkFBTyxLQUFLLGdCQUFnQixTQUFTLEtBQUssZUFBZTtBQUN2RCxvQkFBSTtBQUNGLHNCQUFJLFlBQVksSUFBSSxNQUFNO0FBSTFCLDRCQUFVLFlBQVk7QUFHdEIsdUJBQUssbUJBQW1CLFNBQVM7QUFBQSxnQkFDbkMsU0FBU0MsSUFBRztBQUNWLHVCQUFLLFVBQVU7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLHVCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDdkMsb0JBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFFN0Isc0JBQUksTUFBTSxLQUFLLE9BQU8sQ0FBQyxFQUFFLGFBQWE7QUFHdEMsMkJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFDL0Isd0JBQUksUUFBUSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFNUMsd0JBQUksU0FBUyxNQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sV0FBVztBQUNsRCw0QkFBTSxNQUFNLFlBQVk7QUFDeEIsNEJBQU0sTUFBTSxLQUFLO0FBQUEsb0JBQ25CO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFHQSxtQkFBSyxZQUFZO0FBR2pCLGtCQUFJLFNBQVMsS0FBSyxJQUFJLG1CQUFtQjtBQUN6QyxxQkFBTyxTQUFTLEtBQUs7QUFDckIscUJBQU8sUUFBUSxLQUFLLElBQUksV0FBVztBQUduQyxrQkFBSSxPQUFPLE9BQU8sVUFBVSxhQUFhO0FBQ3ZDLHVCQUFPLE9BQU8sQ0FBQztBQUFBLGNBQ2pCLE9BQU87QUFDTCx1QkFBTyxNQUFNLENBQUM7QUFBQSxjQUNoQjtBQUdBLGtCQUFJLE9BQU8sS0FBSyxJQUFJLFdBQVcsWUFBWTtBQUN6QyxxQkFBSyxJQUFJLE9BQU87QUFBQSxjQUNsQjtBQUdBLHFCQUFPLFVBQVUsV0FBVztBQUMxQix1QkFBTyxXQUFXLENBQUM7QUFHbkIscUJBQUssaUJBQWlCO0FBR3RCLHlCQUFTLG9CQUFvQixjQUFjLFFBQVEsSUFBSTtBQUN2RCx5QkFBUyxvQkFBb0IsWUFBWSxRQUFRLElBQUk7QUFDckQseUJBQVMsb0JBQW9CLFNBQVMsUUFBUSxJQUFJO0FBQ2xELHlCQUFTLG9CQUFvQixXQUFXLFFBQVEsSUFBSTtBQUdwRCx5QkFBU0MsS0FBRSxHQUFHQSxLQUFFLEtBQUssT0FBTyxRQUFRQSxNQUFLO0FBQ3ZDLHVCQUFLLE9BQU9BLEVBQUMsRUFBRSxNQUFNLFFBQVE7QUFBQSxnQkFDL0I7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLHFCQUFTLGlCQUFpQixjQUFjLFFBQVEsSUFBSTtBQUNwRCxxQkFBUyxpQkFBaUIsWUFBWSxRQUFRLElBQUk7QUFDbEQscUJBQVMsaUJBQWlCLFNBQVMsUUFBUSxJQUFJO0FBQy9DLHFCQUFTLGlCQUFpQixXQUFXLFFBQVEsSUFBSTtBQUVqRCxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxtQkFBbUIsV0FBVztBQUM1QixnQkFBSSxPQUFPLFFBQVFGO0FBR25CLGdCQUFJLEtBQUssZ0JBQWdCLFFBQVE7QUFDL0IscUJBQU8sS0FBSyxnQkFBZ0IsSUFBSTtBQUFBLFlBQ2xDO0FBR0EsZ0JBQUksV0FBVyxJQUFJLE1BQU0sRUFBRSxLQUFLO0FBQ2hDLGdCQUFJLFlBQVksT0FBTyxZQUFZLGdCQUFnQixvQkFBb0IsV0FBVyxPQUFPLFNBQVMsU0FBUyxhQUFhO0FBQ3RILHVCQUFTLE1BQU0sV0FBVztBQUN4Qix3QkFBUSxLQUFLLHdFQUF3RTtBQUFBLGNBQ3ZGLENBQUM7QUFBQSxZQUNIO0FBRUEsbUJBQU8sSUFBSSxNQUFNO0FBQUEsVUFDbkI7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsb0JBQW9CLFNBQVMsT0FBTztBQUNsQyxnQkFBSSxPQUFPLFFBQVFBO0FBR25CLGdCQUFJLE1BQU0sV0FBVztBQUNuQixtQkFBSyxnQkFBZ0IsS0FBSyxLQUFLO0FBQUEsWUFDakM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxjQUFjLFdBQVc7QUFDdkIsZ0JBQUksT0FBTztBQUVYLGdCQUFJLENBQUMsS0FBSyxlQUFlLENBQUMsS0FBSyxPQUFPLE9BQU8sS0FBSyxJQUFJLFlBQVksZUFBZSxDQUFDQSxRQUFPLGVBQWU7QUFDdEc7QUFBQSxZQUNGO0FBR0EscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLFFBQVEsS0FBSztBQUN2QyxrQkFBSSxLQUFLLE9BQU8sQ0FBQyxFQUFFLFdBQVc7QUFDNUIseUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxPQUFPLENBQUMsRUFBRSxRQUFRLFFBQVEsS0FBSztBQUNsRCxzQkFBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEVBQUUsUUFBUSxDQUFDLEVBQUUsU0FBUztBQUN0QywyQkFBTztBQUFBLGtCQUNUO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLEtBQUssZUFBZTtBQUN0QiwyQkFBYSxLQUFLLGFBQWE7QUFBQSxZQUNqQztBQUdBLGlCQUFLLGdCQUFnQixXQUFXLFdBQVc7QUFDekMsa0JBQUksQ0FBQyxLQUFLLGFBQWE7QUFDckI7QUFBQSxjQUNGO0FBRUEsbUJBQUssZ0JBQWdCO0FBQ3JCLG1CQUFLLFFBQVE7QUFHYixrQkFBSSxtQkFBbUIsV0FBVztBQUNoQyxxQkFBSyxRQUFRO0FBRWIsb0JBQUksS0FBSyxxQkFBcUI7QUFDNUIseUJBQU8sS0FBSztBQUNaLHVCQUFLLFlBQVk7QUFBQSxnQkFDbkI7QUFBQSxjQUNGO0FBSUEsbUJBQUssSUFBSSxRQUFRLEVBQUUsS0FBSyxrQkFBa0IsZ0JBQWdCO0FBQUEsWUFDNUQsR0FBRyxHQUFLO0FBRVIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLGFBQWEsV0FBVztBQUN0QixnQkFBSSxPQUFPO0FBRVgsZ0JBQUksQ0FBQyxLQUFLLE9BQU8sT0FBTyxLQUFLLElBQUksV0FBVyxlQUFlLENBQUNBLFFBQU8sZUFBZTtBQUNoRjtBQUFBLFlBQ0Y7QUFFQSxnQkFBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLElBQUksVUFBVSxpQkFBaUIsS0FBSyxlQUFlO0FBQ3RGLDJCQUFhLEtBQUssYUFBYTtBQUMvQixtQkFBSyxnQkFBZ0I7QUFBQSxZQUN2QixXQUFXLEtBQUssVUFBVSxlQUFlLEtBQUssVUFBVSxhQUFhLEtBQUssSUFBSSxVQUFVLGVBQWU7QUFDckcsbUJBQUssSUFBSSxPQUFPLEVBQUUsS0FBSyxXQUFXO0FBQ2hDLHFCQUFLLFFBQVE7QUFHYix5QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQ3ZDLHVCQUFLLE9BQU8sQ0FBQyxFQUFFLE1BQU0sUUFBUTtBQUFBLGdCQUMvQjtBQUFBLGNBQ0YsQ0FBQztBQUVELGtCQUFJLEtBQUssZUFBZTtBQUN0Qiw2QkFBYSxLQUFLLGFBQWE7QUFDL0IscUJBQUssZ0JBQWdCO0FBQUEsY0FDdkI7QUFBQSxZQUNGLFdBQVcsS0FBSyxVQUFVLGNBQWM7QUFDdEMsbUJBQUssc0JBQXNCO0FBQUEsWUFDN0I7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBR0EsWUFBSUEsVUFBUyxJQUFJRCxjQUFhO0FBUzlCLFlBQUlJLFFBQU8sU0FBUyxHQUFHO0FBQ3JCLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxFQUFFLE9BQU8sRUFBRSxJQUFJLFdBQVcsR0FBRztBQUNoQyxvQkFBUSxNQUFNLDREQUE0RDtBQUMxRTtBQUFBLFVBQ0Y7QUFFQSxlQUFLLEtBQUssQ0FBQztBQUFBLFFBQ2I7QUFDQSxRQUFBQSxNQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNZixNQUFNLFNBQVMsR0FBRztBQUNoQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksQ0FBQ0gsUUFBTyxLQUFLO0FBQ2YsZ0NBQWtCO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxZQUFZLEVBQUUsWUFBWTtBQUMvQixpQkFBSyxVQUFXLE9BQU8sRUFBRSxXQUFXLFdBQVksRUFBRSxTQUFTLENBQUMsRUFBRSxNQUFNO0FBQ3BFLGlCQUFLLFNBQVMsRUFBRSxTQUFTO0FBQ3pCLGlCQUFLLFNBQVMsRUFBRSxRQUFRO0FBQ3hCLGlCQUFLLFFBQVEsRUFBRSxRQUFRO0FBQ3ZCLGlCQUFLLFFBQVEsRUFBRSxRQUFRO0FBQ3ZCLGlCQUFLLFdBQVksT0FBTyxFQUFFLFlBQVksYUFBYSxFQUFFLFlBQVksYUFBYyxFQUFFLFVBQVU7QUFDM0YsaUJBQUssUUFBUSxFQUFFLFFBQVE7QUFDdkIsaUJBQUssVUFBVSxFQUFFLFVBQVUsQ0FBQztBQUM1QixpQkFBSyxPQUFRLE9BQU8sRUFBRSxRQUFRLFdBQVksRUFBRSxNQUFNLENBQUMsRUFBRSxHQUFHO0FBQ3hELGlCQUFLLFVBQVUsRUFBRSxXQUFXLFNBQVksRUFBRSxTQUFTO0FBQ25ELGlCQUFLLE9BQU87QUFBQSxjQUNWLFFBQVEsRUFBRSxPQUFPLEVBQUUsSUFBSSxTQUFTLEVBQUUsSUFBSSxTQUFTO0FBQUEsY0FDL0MsU0FBUyxFQUFFLE9BQU8sRUFBRSxJQUFJLFVBQVUsRUFBRSxJQUFJLFVBQVU7QUFBQSxjQUNsRCxpQkFBaUIsRUFBRSxPQUFPLEVBQUUsSUFBSSxrQkFBa0IsRUFBRSxJQUFJLGtCQUFrQjtBQUFBLFlBQzVFO0FBR0EsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxTQUFTO0FBQ2QsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLGFBQWEsQ0FBQztBQUNuQixpQkFBSyxTQUFTLENBQUM7QUFDZixpQkFBSyxZQUFZO0FBR2pCLGlCQUFLLFNBQVMsRUFBRSxRQUFRLENBQUMsRUFBQyxJQUFJLEVBQUUsTUFBSyxDQUFDLElBQUksQ0FBQztBQUMzQyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLGVBQWUsRUFBRSxjQUFjLENBQUMsRUFBQyxJQUFJLEVBQUUsWUFBVyxDQUFDLElBQUksQ0FBQztBQUM3RCxpQkFBSyxlQUFlLEVBQUUsY0FBYyxDQUFDLEVBQUMsSUFBSSxFQUFFLFlBQVcsQ0FBQyxJQUFJLENBQUM7QUFDN0QsaUJBQUssV0FBVyxFQUFFLFVBQVUsQ0FBQyxFQUFDLElBQUksRUFBRSxRQUFPLENBQUMsSUFBSSxDQUFDO0FBQ2pELGlCQUFLLFVBQVUsRUFBRSxTQUFTLENBQUMsRUFBQyxJQUFJLEVBQUUsT0FBTSxDQUFDLElBQUksQ0FBQztBQUM5QyxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFlBQVksRUFBRSxXQUFXLENBQUMsRUFBQyxJQUFJLEVBQUUsU0FBUSxDQUFDLElBQUksQ0FBQztBQUNwRCxpQkFBSyxVQUFVLEVBQUUsU0FBUyxDQUFDLEVBQUMsSUFBSSxFQUFFLE9BQU0sQ0FBQyxJQUFJLENBQUM7QUFDOUMsaUJBQUssVUFBVSxFQUFFLFNBQVMsQ0FBQyxFQUFDLElBQUksRUFBRSxPQUFNLENBQUMsSUFBSSxDQUFDO0FBQzlDLGlCQUFLLFlBQVksRUFBRSxXQUFXLENBQUMsRUFBQyxJQUFJLEVBQUUsU0FBUSxDQUFDLElBQUksQ0FBQztBQUNwRCxpQkFBSyxZQUFZLENBQUM7QUFHbEIsaUJBQUssWUFBWUEsUUFBTyxpQkFBaUIsQ0FBQyxLQUFLO0FBRy9DLGdCQUFJLE9BQU9BLFFBQU8sUUFBUSxlQUFlQSxRQUFPLE9BQU9BLFFBQU8sWUFBWTtBQUN4RSxjQUFBQSxRQUFPLGFBQWE7QUFBQSxZQUN0QjtBQUdBLFlBQUFBLFFBQU8sT0FBTyxLQUFLLElBQUk7QUFHdkIsZ0JBQUksS0FBSyxXQUFXO0FBQ2xCLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSztBQUFBLGdCQUNaO0FBQUEsY0FDRixDQUFDO0FBQUEsWUFDSDtBQUdBLGdCQUFJLEtBQUssWUFBWSxLQUFLLGFBQWEsUUFBUTtBQUM3QyxtQkFBSyxLQUFLO0FBQUEsWUFDWjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUdWLGdCQUFJQSxRQUFPLFNBQVM7QUFDbEIsbUJBQUssTUFBTSxhQUFhLE1BQU0sbUJBQW1CO0FBQ2pEO0FBQUEsWUFDRjtBQUdBLGdCQUFJLE9BQU8sS0FBSyxTQUFTLFVBQVU7QUFDakMsbUJBQUssT0FBTyxDQUFDLEtBQUssSUFBSTtBQUFBLFlBQ3hCO0FBR0EscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxLQUFLLFFBQVEsS0FBSztBQUNyQyxrQkFBSSxLQUFLO0FBRVQsa0JBQUksS0FBSyxXQUFXLEtBQUssUUFBUSxDQUFDLEdBQUc7QUFFbkMsc0JBQU0sS0FBSyxRQUFRLENBQUM7QUFBQSxjQUN0QixPQUFPO0FBRUwsc0JBQU0sS0FBSyxLQUFLLENBQUM7QUFDakIsb0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0IsdUJBQUssTUFBTSxhQUFhLE1BQU0sd0RBQXdEO0FBQ3RGO0FBQUEsZ0JBQ0Y7QUFHQSxzQkFBTSwwQkFBMEIsS0FBSyxHQUFHO0FBQ3hDLG9CQUFJLENBQUMsS0FBSztBQUNSLHdCQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDO0FBQUEsZ0JBQzlDO0FBRUEsb0JBQUksS0FBSztBQUNQLHdCQUFNLElBQUksQ0FBQyxFQUFFLFlBQVk7QUFBQSxnQkFDM0I7QUFBQSxjQUNGO0FBR0Esa0JBQUksQ0FBQyxLQUFLO0FBQ1Isd0JBQVEsS0FBSyw0RkFBNEY7QUFBQSxjQUMzRztBQUdBLGtCQUFJLE9BQU9BLFFBQU8sT0FBTyxHQUFHLEdBQUc7QUFDN0Isc0JBQU0sS0FBSyxLQUFLLENBQUM7QUFDakI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLENBQUMsS0FBSztBQUNSLG1CQUFLLE1BQU0sYUFBYSxNQUFNLDhDQUE4QztBQUM1RTtBQUFBLFlBQ0Y7QUFFQSxpQkFBSyxPQUFPO0FBQ1osaUJBQUssU0FBUztBQUlkLGdCQUFJLE9BQU8sU0FBUyxhQUFhLFlBQVksSUFBSSxNQUFNLEdBQUcsQ0FBQyxNQUFNLFNBQVM7QUFDeEUsbUJBQUssU0FBUztBQUNkLG1CQUFLLFlBQVk7QUFBQSxZQUNuQjtBQUdBLGdCQUFJSSxPQUFNLElBQUk7QUFHZCxnQkFBSSxLQUFLLFdBQVc7QUFDbEIseUJBQVcsSUFBSTtBQUFBLFlBQ2pCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFRQSxNQUFNLFNBQVMsUUFBUSxVQUFVO0FBQy9CLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxLQUFLO0FBR1QsZ0JBQUksT0FBTyxXQUFXLFVBQVU7QUFDOUIsbUJBQUs7QUFDTCx1QkFBUztBQUFBLFlBQ1gsV0FBVyxPQUFPLFdBQVcsWUFBWSxLQUFLLFdBQVcsWUFBWSxDQUFDLEtBQUssUUFBUSxNQUFNLEdBQUc7QUFFMUYscUJBQU87QUFBQSxZQUNULFdBQVcsT0FBTyxXQUFXLGFBQWE7QUFFeEMsdUJBQVM7QUFJVCxrQkFBSSxDQUFDLEtBQUssV0FBVztBQUNuQixvQkFBSSxNQUFNO0FBQ1YseUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUN4QyxzQkFBSSxLQUFLLFFBQVEsQ0FBQyxFQUFFLFdBQVcsQ0FBQyxLQUFLLFFBQVEsQ0FBQyxFQUFFLFFBQVE7QUFDdEQ7QUFDQSx5QkFBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFO0FBQUEsa0JBQ3ZCO0FBQUEsZ0JBQ0Y7QUFFQSxvQkFBSSxRQUFRLEdBQUc7QUFDYiwyQkFBUztBQUFBLGdCQUNYLE9BQU87QUFDTCx1QkFBSztBQUFBLGdCQUNQO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFHQSxnQkFBSSxRQUFRLEtBQUssS0FBSyxXQUFXLEVBQUUsSUFBSSxLQUFLLGVBQWU7QUFHM0QsZ0JBQUksQ0FBQyxPQUFPO0FBQ1YscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxDQUFDLFFBQVE7QUFDakIsdUJBQVMsTUFBTSxXQUFXO0FBQUEsWUFDNUI7QUFLQSxnQkFBSSxLQUFLLFdBQVcsVUFBVTtBQUU1QixvQkFBTSxVQUFVO0FBR2hCLG9CQUFNLFNBQVM7QUFHZixrQkFBSSxVQUFVLE1BQU07QUFDcEIsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxLQUFLLE9BQU87QUFBQSxnQkFDbkI7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxNQUFNLENBQUMsTUFBTSxTQUFTO0FBRXhCLGtCQUFJLENBQUMsVUFBVTtBQUNiLHFCQUFLLFdBQVcsTUFBTTtBQUFBLGNBQ3hCO0FBRUEscUJBQU8sTUFBTTtBQUFBLFlBQ2Y7QUFHQSxnQkFBSSxLQUFLLFdBQVc7QUFDbEIsY0FBQUosUUFBTyxZQUFZO0FBQUEsWUFDckI7QUFHQSxnQkFBSSxPQUFPLEtBQUssSUFBSSxHQUFHLE1BQU0sUUFBUSxJQUFJLE1BQU0sUUFBUSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSSxHQUFJO0FBQ3JGLGdCQUFJLFdBQVcsS0FBSyxJQUFJLElBQUssS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLElBQUksS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDLEtBQUssTUFBUSxJQUFJO0FBQzlGLGdCQUFJLFVBQVcsV0FBVyxNQUFRLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFDdEQsZ0JBQUksUUFBUSxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUMsSUFBSTtBQUN0QyxnQkFBSSxRQUFRLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxJQUFJLEtBQUssUUFBUSxNQUFNLEVBQUUsQ0FBQyxLQUFLO0FBQ2pFLGtCQUFNLFVBQVU7QUFJaEIsa0JBQU0sU0FBUztBQUdmLGdCQUFJLFlBQVksV0FBVztBQUN6QixvQkFBTSxVQUFVO0FBQ2hCLG9CQUFNLFFBQVE7QUFDZCxvQkFBTSxTQUFTO0FBQ2Ysb0JBQU0sUUFBUTtBQUNkLG9CQUFNLFFBQVEsQ0FBQyxFQUFFLE1BQU0sU0FBUyxLQUFLLFFBQVEsTUFBTSxFQUFFLENBQUM7QUFBQSxZQUN4RDtBQUdBLGdCQUFJLFFBQVEsTUFBTTtBQUNoQixtQkFBSyxPQUFPLEtBQUs7QUFDakI7QUFBQSxZQUNGO0FBR0EsZ0JBQUksT0FBTyxNQUFNO0FBQ2pCLGdCQUFJLEtBQUssV0FBVztBQUVsQixrQkFBSSxlQUFlLFdBQVc7QUFDNUIscUJBQUssWUFBWTtBQUNqQiwwQkFBVTtBQUNWLHFCQUFLLGVBQWUsS0FBSztBQUd6QixvQkFBSSxNQUFPLE1BQU0sVUFBVSxLQUFLLFNBQVUsSUFBSSxNQUFNO0FBQ3BELHFCQUFLLEtBQUssZUFBZSxLQUFLQSxRQUFPLElBQUksV0FBVztBQUNwRCxzQkFBTSxhQUFhQSxRQUFPLElBQUk7QUFHOUIsb0JBQUksT0FBTyxLQUFLLGFBQWEsVUFBVSxhQUFhO0FBQ2xELHdCQUFNLFFBQVEsS0FBSyxhQUFhLFlBQVksR0FBRyxNQUFNLEtBQUssSUFBSSxLQUFLLGFBQWEsWUFBWSxHQUFHLE1BQU0sUUFBUTtBQUFBLGdCQUMvRyxPQUFPO0FBQ0wsd0JBQU0sUUFBUSxLQUFLLGFBQWEsTUFBTSxHQUFHLE1BQU0sS0FBSyxJQUFJLEtBQUssYUFBYSxNQUFNLEdBQUcsTUFBTSxRQUFRO0FBQUEsZ0JBQ25HO0FBR0Esb0JBQUksWUFBWSxVQUFVO0FBQ3hCLHVCQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxPQUFPO0FBQUEsZ0JBQ2hGO0FBRUEsb0JBQUksQ0FBQyxVQUFVO0FBQ2IsNkJBQVcsV0FBVztBQUNwQix5QkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQzVCLHlCQUFLLFdBQVc7QUFBQSxrQkFDbEIsR0FBRyxDQUFDO0FBQUEsZ0JBQ047QUFBQSxjQUNGO0FBRUEsa0JBQUlBLFFBQU8sVUFBVSxhQUFhQSxRQUFPLElBQUksVUFBVSxlQUFlO0FBQ3BFLDZCQUFhO0FBQUEsY0FDZixPQUFPO0FBQ0wscUJBQUssWUFBWTtBQUdqQixxQkFBSyxLQUFLLFVBQVUsWUFBWTtBQUdoQyxxQkFBSyxZQUFZLE1BQU0sR0FBRztBQUFBLGNBQzVCO0FBQUEsWUFDRixPQUFPO0FBRUwsa0JBQUksWUFBWSxXQUFXO0FBQ3pCLHFCQUFLLGNBQWM7QUFDbkIscUJBQUssUUFBUSxNQUFNLFVBQVUsS0FBSyxVQUFVQSxRQUFPLFVBQVUsS0FBSztBQUNsRSxxQkFBSyxTQUFTLE1BQU0sVUFBVUEsUUFBTyxPQUFPO0FBQzVDLHFCQUFLLGVBQWUsTUFBTTtBQUcxQixvQkFBSTtBQUNGLHNCQUFJLE9BQU8sS0FBSyxLQUFLO0FBR3JCLHNCQUFJLFFBQVEsT0FBTyxZQUFZLGdCQUFnQixnQkFBZ0IsV0FBVyxPQUFPLEtBQUssU0FBUyxhQUFhO0FBRTFHLHlCQUFLLFlBQVk7QUFHakIsOEJBQVU7QUFHVix5QkFDRyxLQUFLLFdBQVc7QUFDZiwyQkFBSyxZQUFZO0FBQ2pCLDJCQUFLLFlBQVk7QUFDakIsMEJBQUksQ0FBQyxVQUFVO0FBQ2IsNkJBQUssTUFBTSxRQUFRLE1BQU0sR0FBRztBQUFBLHNCQUM5QixPQUFPO0FBQ0wsNkJBQUssV0FBVztBQUFBLHNCQUNsQjtBQUFBLG9CQUNGLENBQUMsRUFDQSxNQUFNLFdBQVc7QUFDaEIsMkJBQUssWUFBWTtBQUNqQiwyQkFBSyxNQUFNLGFBQWEsTUFBTSxLQUFLLDZJQUMrQztBQUdsRiw0QkFBTSxTQUFTO0FBQ2YsNEJBQU0sVUFBVTtBQUFBLG9CQUNsQixDQUFDO0FBQUEsa0JBQ0wsV0FBVyxDQUFDLFVBQVU7QUFDcEIseUJBQUssWUFBWTtBQUNqQiw4QkFBVTtBQUNWLHlCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxrQkFDOUI7QUFHQSx1QkFBSyxlQUFlLE1BQU07QUFHMUIsc0JBQUksS0FBSyxRQUFRO0FBQ2YseUJBQUssTUFBTSxhQUFhLE1BQU0sS0FBSyw2SUFDK0M7QUFDbEY7QUFBQSxrQkFDRjtBQUdBLHNCQUFJLFdBQVcsZUFBZSxNQUFNLE9BQU87QUFDekMseUJBQUssV0FBVyxNQUFNLEdBQUcsSUFBSSxXQUFXLEtBQUssT0FBTyxLQUFLLE1BQU0sS0FBSyxHQUFHLE9BQU87QUFBQSxrQkFDaEYsT0FBTztBQUNMLHlCQUFLLFdBQVcsTUFBTSxHQUFHLElBQUksV0FBVztBQUV0QywyQkFBSyxPQUFPLEtBQUs7QUFHakIsMkJBQUssb0JBQW9CLFNBQVMsS0FBSyxXQUFXLE1BQU0sR0FBRyxHQUFHLEtBQUs7QUFBQSxvQkFDckU7QUFDQSx5QkFBSyxpQkFBaUIsU0FBUyxLQUFLLFdBQVcsTUFBTSxHQUFHLEdBQUcsS0FBSztBQUFBLGtCQUNsRTtBQUFBLGdCQUNGLFNBQVMsS0FBSztBQUNaLHVCQUFLLE1BQU0sYUFBYSxNQUFNLEtBQUssR0FBRztBQUFBLGdCQUN4QztBQUFBLGNBQ0Y7QUFHQSxrQkFBSSxLQUFLLFFBQVEsMEZBQTBGO0FBQ3pHLHFCQUFLLE1BQU0sS0FBSztBQUNoQixxQkFBSyxLQUFLO0FBQUEsY0FDWjtBQUdBLGtCQUFJLHFCQUFzQixVQUFVLE9BQU8sVUFBWSxDQUFDLEtBQUssY0FBY0EsUUFBTyxXQUFXO0FBQzdGLGtCQUFJLEtBQUssY0FBYyxLQUFLLG9CQUFvQjtBQUM5QywwQkFBVTtBQUFBLGNBQ1osT0FBTztBQUNMLHFCQUFLLFlBQVk7QUFDakIscUJBQUssU0FBUztBQUVkLG9CQUFJLFdBQVcsV0FBVztBQUN4Qix1QkFBSyxTQUFTO0FBR2QsNEJBQVU7QUFHVix1QkFBSyxvQkFBb0JBLFFBQU8sZUFBZSxVQUFVLEtBQUs7QUFBQSxnQkFDaEU7QUFDQSxxQkFBSyxpQkFBaUJBLFFBQU8sZUFBZSxVQUFVLEtBQUs7QUFHM0QscUJBQUssWUFBWSxNQUFNLEdBQUc7QUFBQSxjQUM1QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTyxNQUFNO0FBQUEsVUFDZjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLE9BQU8sU0FBUyxJQUFJO0FBQ2xCLGdCQUFJLE9BQU87QUFHWCxnQkFBSSxLQUFLLFdBQVcsWUFBWSxLQUFLLFdBQVc7QUFDOUMsbUJBQUssT0FBTyxLQUFLO0FBQUEsZ0JBQ2YsT0FBTztBQUFBLGdCQUNQLFFBQVEsV0FBVztBQUNqQix1QkFBSyxNQUFNLEVBQUU7QUFBQSxnQkFDZjtBQUFBLGNBQ0YsQ0FBQztBQUVELHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFFOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsbUJBQUssWUFBWSxJQUFJLENBQUMsQ0FBQztBQUd2QixrQkFBSSxRQUFRLEtBQUssV0FBVyxJQUFJLENBQUMsQ0FBQztBQUVsQyxrQkFBSSxTQUFTLENBQUMsTUFBTSxTQUFTO0FBRTNCLHNCQUFNLFFBQVEsS0FBSyxLQUFLLElBQUksQ0FBQyxDQUFDO0FBQzlCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUdoQixxQkFBSyxVQUFVLElBQUksQ0FBQyxDQUFDO0FBRXJCLG9CQUFJLE1BQU0sT0FBTztBQUNmLHNCQUFJLEtBQUssV0FBVztBQUVsQix3QkFBSSxDQUFDLE1BQU0sTUFBTSxjQUFjO0FBQzdCO0FBQUEsb0JBQ0Y7QUFFQSx3QkFBSSxPQUFPLE1BQU0sTUFBTSxhQUFhLFNBQVMsYUFBYTtBQUN4RCw0QkFBTSxNQUFNLGFBQWEsUUFBUSxDQUFDO0FBQUEsb0JBQ3BDLE9BQU87QUFDTCw0QkFBTSxNQUFNLGFBQWEsS0FBSyxDQUFDO0FBQUEsb0JBQ2pDO0FBR0EseUJBQUssYUFBYSxNQUFNLEtBQUs7QUFBQSxrQkFDL0IsV0FBVyxDQUFDLE1BQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQzVFLDBCQUFNLE1BQU0sTUFBTTtBQUFBLGtCQUNwQjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUdBLGtCQUFJLENBQUMsVUFBVSxDQUFDLEdBQUc7QUFDakIscUJBQUssTUFBTSxTQUFTLFFBQVEsTUFBTSxNQUFNLElBQUk7QUFBQSxjQUM5QztBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVFBLE1BQU0sU0FBUyxJQUFJLFVBQVU7QUFDM0IsZ0JBQUksT0FBTztBQUdYLGdCQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssV0FBVztBQUM5QyxtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLEtBQUssRUFBRTtBQUFBLGdCQUNkO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUU5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUUvQixtQkFBSyxZQUFZLElBQUksQ0FBQyxDQUFDO0FBR3ZCLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGtCQUFJLE9BQU87QUFFVCxzQkFBTSxRQUFRLE1BQU0sVUFBVTtBQUM5QixzQkFBTSxZQUFZO0FBQ2xCLHNCQUFNLFVBQVU7QUFDaEIsc0JBQU0sU0FBUztBQUdmLHFCQUFLLFVBQVUsSUFBSSxDQUFDLENBQUM7QUFFckIsb0JBQUksTUFBTSxPQUFPO0FBQ2Ysc0JBQUksS0FBSyxXQUFXO0FBRWxCLHdCQUFJLE1BQU0sTUFBTSxjQUFjO0FBQzVCLDBCQUFJLE9BQU8sTUFBTSxNQUFNLGFBQWEsU0FBUyxhQUFhO0FBQ3hELDhCQUFNLE1BQU0sYUFBYSxRQUFRLENBQUM7QUFBQSxzQkFDcEMsT0FBTztBQUNMLDhCQUFNLE1BQU0sYUFBYSxLQUFLLENBQUM7QUFBQSxzQkFDakM7QUFHQSwyQkFBSyxhQUFhLE1BQU0sS0FBSztBQUFBLG9CQUMvQjtBQUFBLGtCQUNGLFdBQVcsQ0FBQyxNQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUssTUFBTSxNQUFNLGFBQWEsVUFBVTtBQUM1RSwwQkFBTSxNQUFNLGNBQWMsTUFBTSxVQUFVO0FBQzFDLDBCQUFNLE1BQU0sTUFBTTtBQUdsQix3QkFBSSxNQUFNLE1BQU0sYUFBYSxVQUFVO0FBQ3JDLDJCQUFLLFlBQVksTUFBTSxLQUFLO0FBQUEsb0JBQzlCO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUVBLG9CQUFJLENBQUMsVUFBVTtBQUNiLHVCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxnQkFDOUI7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsTUFBTSxTQUFTLE9BQU8sSUFBSTtBQUN4QixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVcsS0FBSyxXQUFXO0FBQzdDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxPQUFPLEVBQUU7QUFBQSxnQkFDckI7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixrQkFBSSxPQUFPLFVBQVUsV0FBVztBQUM5QixxQkFBSyxTQUFTO0FBQUEsY0FDaEIsT0FBTztBQUNMLHVCQUFPLEtBQUs7QUFBQSxjQUNkO0FBQUEsWUFDRjtBQUdBLGdCQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFFOUIscUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0Isa0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsa0JBQUksT0FBTztBQUNULHNCQUFNLFNBQVM7QUFHZixvQkFBSSxNQUFNLFdBQVc7QUFDbkIsdUJBQUssVUFBVSxNQUFNLEdBQUc7QUFBQSxnQkFDMUI7QUFFQSxvQkFBSSxLQUFLLGFBQWEsTUFBTSxPQUFPO0FBQ2pDLHdCQUFNLE1BQU0sS0FBSyxlQUFlLFFBQVEsSUFBSSxNQUFNLFNBQVNBLFFBQU8sSUFBSSxXQUFXO0FBQUEsZ0JBQ25GLFdBQVcsTUFBTSxPQUFPO0FBQ3RCLHdCQUFNLE1BQU0sUUFBUUEsUUFBTyxTQUFTLE9BQU87QUFBQSxnQkFDN0M7QUFFQSxxQkFBSyxNQUFNLFFBQVEsTUFBTSxHQUFHO0FBQUEsY0FDOUI7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksS0FBSztBQUdULGdCQUFJLEtBQUssV0FBVyxHQUFHO0FBRXJCLHFCQUFPLEtBQUs7QUFBQSxZQUNkLFdBQVcsS0FBSyxXQUFXLEtBQUssS0FBSyxXQUFXLEtBQUssT0FBTyxLQUFLLENBQUMsTUFBTSxhQUFhO0FBRW5GLGtCQUFJLE1BQU0sS0FBSyxhQUFhO0FBQzVCLGtCQUFJLFFBQVEsSUFBSSxRQUFRLEtBQUssQ0FBQyxDQUFDO0FBQy9CLGtCQUFJLFNBQVMsR0FBRztBQUNkLHFCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLGNBQzNCLE9BQU87QUFDTCxzQkFBTSxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQUEsY0FDMUI7QUFBQSxZQUNGLFdBQVcsS0FBSyxVQUFVLEdBQUc7QUFDM0Isb0JBQU0sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUN4QixtQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxZQUMzQjtBQUdBLGdCQUFJO0FBQ0osZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUV0RCxrQkFBSSxLQUFLLFdBQVcsWUFBVyxLQUFLLFdBQVc7QUFDN0MscUJBQUssT0FBTyxLQUFLO0FBQUEsa0JBQ2YsT0FBTztBQUFBLGtCQUNQLFFBQVEsV0FBVztBQUNqQix5QkFBSyxPQUFPLE1BQU0sTUFBTSxJQUFJO0FBQUEsa0JBQzlCO0FBQUEsZ0JBQ0YsQ0FBQztBQUVELHVCQUFPO0FBQUEsY0FDVDtBQUdBLGtCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLHFCQUFLLFVBQVU7QUFBQSxjQUNqQjtBQUdBLG1CQUFLLEtBQUssYUFBYSxFQUFFO0FBQ3pCLHVCQUFTLElBQUUsR0FBRyxJQUFFLEdBQUcsUUFBUSxLQUFLO0FBRTlCLHdCQUFRLEtBQUssV0FBVyxHQUFHLENBQUMsQ0FBQztBQUU3QixvQkFBSSxPQUFPO0FBQ1Qsd0JBQU0sVUFBVTtBQUdoQixzQkFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHO0FBQ1oseUJBQUssVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLGtCQUN0QjtBQUVBLHNCQUFJLEtBQUssYUFBYSxNQUFNLFNBQVMsQ0FBQyxNQUFNLFFBQVE7QUFDbEQsMEJBQU0sTUFBTSxLQUFLLGVBQWUsS0FBS0EsUUFBTyxJQUFJLFdBQVc7QUFBQSxrQkFDN0QsV0FBVyxNQUFNLFNBQVMsQ0FBQyxNQUFNLFFBQVE7QUFDdkMsMEJBQU0sTUFBTSxTQUFTLE1BQU1BLFFBQU8sT0FBTztBQUFBLGtCQUMzQztBQUVBLHVCQUFLLE1BQU0sVUFBVSxNQUFNLEdBQUc7QUFBQSxnQkFDaEM7QUFBQSxjQUNGO0FBQUEsWUFDRixPQUFPO0FBQ0wsc0JBQVEsS0FBSyxLQUFLLFdBQVcsRUFBRSxJQUFJLEtBQUssUUFBUSxDQUFDO0FBQ2pELHFCQUFPLFFBQVEsTUFBTSxVQUFVO0FBQUEsWUFDakM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxNQUFNLFNBQVMsTUFBTSxJQUFJLEtBQUssSUFBSTtBQUNoQyxnQkFBSSxPQUFPO0FBR1gsZ0JBQUksS0FBSyxXQUFXLFlBQVksS0FBSyxXQUFXO0FBQzlDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLE9BQU87QUFBQSxnQkFDUCxRQUFRLFdBQVc7QUFDakIsdUJBQUssS0FBSyxNQUFNLElBQUksS0FBSyxFQUFFO0FBQUEsZ0JBQzdCO0FBQUEsY0FDRixDQUFDO0FBRUQscUJBQU87QUFBQSxZQUNUO0FBR0EsbUJBQU8sS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHLFdBQVcsSUFBSSxDQUFDLEdBQUcsQ0FBQztBQUNoRCxpQkFBSyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsV0FBVyxFQUFFLENBQUMsR0FBRyxDQUFDO0FBQzVDLGtCQUFNLFdBQVcsR0FBRztBQUdwQixpQkFBSyxPQUFPLE1BQU0sRUFBRTtBQUdwQixnQkFBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLHFCQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLGtCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBR2xDLGtCQUFJLE9BQU87QUFFVCxvQkFBSSxDQUFDLElBQUk7QUFDUCx1QkFBSyxVQUFVLElBQUksQ0FBQyxDQUFDO0FBQUEsZ0JBQ3ZCO0FBR0Esb0JBQUksS0FBSyxhQUFhLENBQUMsTUFBTSxRQUFRO0FBQ25DLHNCQUFJLGNBQWNBLFFBQU8sSUFBSTtBQUM3QixzQkFBSSxNQUFNLGNBQWUsTUFBTTtBQUMvQix3QkFBTSxVQUFVO0FBQ2hCLHdCQUFNLE1BQU0sS0FBSyxlQUFlLE1BQU0sV0FBVztBQUNqRCx3QkFBTSxNQUFNLEtBQUssd0JBQXdCLElBQUksR0FBRztBQUFBLGdCQUNsRDtBQUVBLHFCQUFLLG1CQUFtQixPQUFPLE1BQU0sSUFBSSxLQUFLLElBQUksQ0FBQyxHQUFHLE9BQU8sT0FBTyxXQUFXO0FBQUEsY0FDakY7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFXQSxvQkFBb0IsU0FBUyxPQUFPLE1BQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM5RCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTTtBQUNWLGdCQUFJLE9BQU8sS0FBSztBQUNoQixnQkFBSSxRQUFRLEtBQUssSUFBSSxPQUFPLElBQUk7QUFDaEMsZ0JBQUksVUFBVSxLQUFLLElBQUksR0FBSSxRQUFRLElBQUssTUFBTSxRQUFRLEdBQUc7QUFDekQsZ0JBQUksV0FBVyxLQUFLLElBQUk7QUFHeEIsa0JBQU0sVUFBVTtBQUdoQixrQkFBTSxZQUFZLFlBQVksV0FBVztBQUV2QyxrQkFBSSxRQUFRLEtBQUssSUFBSSxJQUFJLFlBQVk7QUFDckMseUJBQVcsS0FBSyxJQUFJO0FBQ3BCLHFCQUFPLE9BQU87QUFHZCxvQkFBTSxLQUFLLE1BQU0sTUFBTSxHQUFHLElBQUk7QUFHOUIsa0JBQUksT0FBTyxHQUFHO0FBQ1osc0JBQU0sS0FBSyxJQUFJLElBQUksR0FBRztBQUFBLGNBQ3hCLE9BQU87QUFDTCxzQkFBTSxLQUFLLElBQUksSUFBSSxHQUFHO0FBQUEsY0FDeEI7QUFHQSxrQkFBSSxLQUFLLFdBQVc7QUFDbEIsc0JBQU0sVUFBVTtBQUFBLGNBQ2xCLE9BQU87QUFDTCxxQkFBSyxPQUFPLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxjQUNsQztBQUdBLGtCQUFJLFNBQVM7QUFDWCxxQkFBSyxVQUFVO0FBQUEsY0FDakI7QUFHQSxrQkFBSyxLQUFLLFFBQVEsT0FBTyxNQUFRLEtBQUssUUFBUSxPQUFPLElBQUs7QUFDeEQsOEJBQWMsTUFBTSxTQUFTO0FBQzdCLHNCQUFNLFlBQVk7QUFDbEIsc0JBQU0sVUFBVTtBQUNoQixxQkFBSyxPQUFPLElBQUksTUFBTSxHQUFHO0FBQ3pCLHFCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxjQUM5QjtBQUFBLFlBQ0YsR0FBRyxPQUFPO0FBQUEsVUFDWjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBUUEsV0FBVyxTQUFTLElBQUk7QUFDdEIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFFOUIsZ0JBQUksU0FBUyxNQUFNLFdBQVc7QUFDNUIsa0JBQUksS0FBSyxXQUFXO0FBQ2xCLHNCQUFNLE1BQU0sS0FBSyxzQkFBc0JBLFFBQU8sSUFBSSxXQUFXO0FBQUEsY0FDL0Q7QUFFQSw0QkFBYyxNQUFNLFNBQVM7QUFDN0Isb0JBQU0sWUFBWTtBQUNsQixtQkFBSyxPQUFPLE1BQU0sU0FBUyxFQUFFO0FBQzdCLG9CQUFNLFVBQVU7QUFDaEIsbUJBQUssTUFBTSxRQUFRLEVBQUU7QUFBQSxZQUN2QjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVVBLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksTUFBTSxJQUFJO0FBR2QsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIscUJBQU8sS0FBSztBQUFBLFlBQ2QsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixrQkFBSSxPQUFPLEtBQUssQ0FBQyxNQUFNLFdBQVc7QUFDaEMsdUJBQU8sS0FBSyxDQUFDO0FBQ2IscUJBQUssUUFBUTtBQUFBLGNBQ2YsT0FBTztBQUVMLHdCQUFRLEtBQUssV0FBVyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUUsQ0FBQztBQUM3Qyx1QkFBTyxRQUFRLE1BQU0sUUFBUTtBQUFBLGNBQy9CO0FBQUEsWUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBQzVCLHFCQUFPLEtBQUssQ0FBQztBQUNiLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixxQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQixzQkFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFOUIsa0JBQUksT0FBTztBQUNULHNCQUFNLFFBQVE7QUFDZCxvQkFBSSxLQUFLLGFBQWEsTUFBTSxTQUFTLE1BQU0sTUFBTSxjQUFjO0FBQzdELHdCQUFNLE1BQU0sYUFBYSxPQUFPO0FBQ2hDLHNCQUFJLE1BQU07QUFDUiwwQkFBTSxNQUFNLGFBQWEsWUFBWSxNQUFNLFVBQVU7QUFDckQsMEJBQU0sTUFBTSxhQUFhLFVBQVUsTUFBTTtBQUd6Qyx3QkFBSSxLQUFLLFFBQVEsSUFBSSxDQUFDLENBQUMsR0FBRztBQUN4QiwyQkFBSyxNQUFNLElBQUksQ0FBQyxHQUFHLElBQUk7QUFDdkIsMkJBQUssS0FBSyxJQUFJLENBQUMsR0FBRyxJQUFJO0FBQUEsb0JBQ3hCO0FBQUEsa0JBQ0Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBR1YsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIsbUJBQUssS0FBSyxRQUFRLENBQUMsRUFBRTtBQUFBLFlBQ3ZCLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFFNUIsa0JBQUksTUFBTSxLQUFLLGFBQWE7QUFDNUIsa0JBQUksUUFBUSxJQUFJLFFBQVEsS0FBSyxDQUFDLENBQUM7QUFDL0Isa0JBQUksU0FBUyxHQUFHO0FBQ2QscUJBQUssU0FBUyxLQUFLLENBQUMsR0FBRyxFQUFFO0FBQUEsY0FDM0IsT0FBTztBQUNMLHVCQUFPLFdBQVcsS0FBSyxDQUFDLENBQUM7QUFBQSxjQUMzQjtBQUFBLFlBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixxQkFBTyxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQ3pCLG1CQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLFlBQzNCO0FBR0EsZ0JBQUk7QUFDSixnQkFBSSxPQUFPLFNBQVMsVUFBVTtBQUU1QixrQkFBSSxLQUFLLFdBQVcsWUFBWSxLQUFLLFdBQVc7QUFDOUMscUJBQUssT0FBTyxLQUFLO0FBQUEsa0JBQ2YsT0FBTztBQUFBLGtCQUNQLFFBQVEsV0FBVztBQUNqQix5QkFBSyxLQUFLLE1BQU0sTUFBTSxJQUFJO0FBQUEsa0JBQzVCO0FBQUEsZ0JBQ0YsQ0FBQztBQUVELHVCQUFPO0FBQUEsY0FDVDtBQUdBLGtCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLHFCQUFLLFFBQVE7QUFBQSxjQUNmO0FBR0EsbUJBQUssS0FBSyxhQUFhLEVBQUU7QUFDekIsdUJBQVMsSUFBRSxHQUFHLElBQUUsR0FBRyxRQUFRLEtBQUs7QUFFOUIsd0JBQVEsS0FBSyxXQUFXLEdBQUcsQ0FBQyxDQUFDO0FBRTdCLG9CQUFJLE9BQU87QUFHVCxzQkFBSSxLQUFLLFFBQVEsR0FBRyxDQUFDLENBQUMsR0FBRztBQUN2QiwwQkFBTSxZQUFZLEtBQUssS0FBSyxHQUFHLENBQUMsQ0FBQztBQUNqQywwQkFBTSxhQUFhLEtBQUssWUFBWUEsUUFBTyxJQUFJLGNBQWMsTUFBTTtBQUFBLGtCQUNyRTtBQUNBLHdCQUFNLFFBQVE7QUFHZCxzQkFBSSxLQUFLLGFBQWEsTUFBTSxTQUFTLE1BQU0sTUFBTSxjQUFjO0FBQzdELDBCQUFNLE1BQU0sYUFBYSxhQUFhLGVBQWUsTUFBTUEsUUFBTyxJQUFJLFdBQVc7QUFBQSxrQkFDbkYsV0FBVyxNQUFNLE9BQU87QUFDdEIsMEJBQU0sTUFBTSxlQUFlO0FBQUEsa0JBQzdCO0FBR0Esc0JBQUksT0FBTyxLQUFLLEtBQUssR0FBRyxDQUFDLENBQUM7QUFDMUIsc0JBQUksWUFBYSxLQUFLLFFBQVEsTUFBTSxPQUFPLEVBQUUsQ0FBQyxJQUFJLEtBQUssUUFBUSxNQUFNLE9BQU8sRUFBRSxDQUFDLEtBQUssTUFBUTtBQUM1RixzQkFBSSxVQUFXLFdBQVcsTUFBUSxLQUFLLElBQUksTUFBTSxLQUFLO0FBR3RELHNCQUFJLEtBQUssV0FBVyxHQUFHLENBQUMsQ0FBQyxLQUFLLENBQUMsTUFBTSxTQUFTO0FBQzVDLHlCQUFLLFlBQVksR0FBRyxDQUFDLENBQUM7QUFDdEIseUJBQUssV0FBVyxHQUFHLENBQUMsQ0FBQyxJQUFJLFdBQVcsS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLEdBQUcsT0FBTztBQUFBLGtCQUM1RTtBQUVBLHVCQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFBQSxnQkFDOUI7QUFBQSxjQUNGO0FBQUEsWUFDRixPQUFPO0FBQ0wsc0JBQVEsS0FBSyxXQUFXLEVBQUU7QUFDMUIscUJBQU8sUUFBUSxNQUFNLFFBQVEsS0FBSztBQUFBLFlBQ3BDO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBVUEsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTztBQUNYLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxNQUFNO0FBR1YsZ0JBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIsa0JBQUksS0FBSyxRQUFRLFFBQVE7QUFDdkIscUJBQUssS0FBSyxRQUFRLENBQUMsRUFBRTtBQUFBLGNBQ3ZCO0FBQUEsWUFDRixXQUFXLEtBQUssV0FBVyxHQUFHO0FBRTVCLGtCQUFJLE1BQU0sS0FBSyxhQUFhO0FBQzVCLGtCQUFJLFFBQVEsSUFBSSxRQUFRLEtBQUssQ0FBQyxDQUFDO0FBQy9CLGtCQUFJLFNBQVMsR0FBRztBQUNkLHFCQUFLLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRTtBQUFBLGNBQzNCLFdBQVcsS0FBSyxRQUFRLFFBQVE7QUFDOUIscUJBQUssS0FBSyxRQUFRLENBQUMsRUFBRTtBQUNyQix1QkFBTyxXQUFXLEtBQUssQ0FBQyxDQUFDO0FBQUEsY0FDM0I7QUFBQSxZQUNGLFdBQVcsS0FBSyxXQUFXLEdBQUc7QUFDNUIscUJBQU8sV0FBVyxLQUFLLENBQUMsQ0FBQztBQUN6QixtQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxZQUMzQjtBQUdBLGdCQUFJLE9BQU8sT0FBTyxhQUFhO0FBQzdCLHFCQUFPO0FBQUEsWUFDVDtBQUdBLGdCQUFJLE9BQU8sU0FBUyxhQUFhLEtBQUssV0FBVyxZQUFZLEtBQUssWUFBWTtBQUM1RSxtQkFBSyxPQUFPLEtBQUs7QUFBQSxnQkFDZixPQUFPO0FBQUEsZ0JBQ1AsUUFBUSxXQUFXO0FBQ2pCLHVCQUFLLEtBQUssTUFBTSxNQUFNLElBQUk7QUFBQSxnQkFDNUI7QUFBQSxjQUNGLENBQUM7QUFFRCxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBRTlCLGdCQUFJLE9BQU87QUFDVCxrQkFBSSxPQUFPLFNBQVMsWUFBWSxRQUFRLEdBQUc7QUFFekMsb0JBQUksVUFBVSxLQUFLLFFBQVEsRUFBRTtBQUM3QixvQkFBSSxTQUFTO0FBQ1gsdUJBQUssTUFBTSxJQUFJLElBQUk7QUFBQSxnQkFDckI7QUFHQSxzQkFBTSxRQUFRO0FBQ2Qsc0JBQU0sU0FBUztBQUNmLHFCQUFLLFlBQVksRUFBRTtBQUduQixvQkFBSSxDQUFDLEtBQUssYUFBYSxNQUFNLFNBQVMsQ0FBQyxNQUFNLE1BQU0sTUFBTSxRQUFRLEdBQUc7QUFDbEUsd0JBQU0sTUFBTSxjQUFjO0FBQUEsZ0JBQzVCO0FBR0Esb0JBQUksY0FBYyxXQUFXO0FBRTNCLHNCQUFJLFNBQVM7QUFDWCx5QkFBSyxLQUFLLElBQUksSUFBSTtBQUFBLGtCQUNwQjtBQUVBLHVCQUFLLE1BQU0sUUFBUSxFQUFFO0FBQUEsZ0JBQ3ZCO0FBR0Esb0JBQUksV0FBVyxDQUFDLEtBQUssV0FBVztBQUM5QixzQkFBSSxXQUFXLFdBQVc7QUFDeEIsd0JBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsa0NBQVk7QUFBQSxvQkFDZCxPQUFPO0FBQ0wsaUNBQVcsVUFBVSxDQUFDO0FBQUEsb0JBQ3hCO0FBQUEsa0JBQ0Y7QUFDQSw2QkFBVyxVQUFVLENBQUM7QUFBQSxnQkFDeEIsT0FBTztBQUNMLDhCQUFZO0FBQUEsZ0JBQ2Q7QUFBQSxjQUNGLE9BQU87QUFDTCxvQkFBSSxLQUFLLFdBQVc7QUFDbEIsc0JBQUksV0FBVyxLQUFLLFFBQVEsRUFBRSxJQUFJQSxRQUFPLElBQUksY0FBYyxNQUFNLGFBQWE7QUFDOUUsc0JBQUksV0FBVyxNQUFNLFlBQVksTUFBTSxZQUFZLE1BQU0sUUFBUTtBQUNqRSx5QkFBTyxNQUFNLFNBQVMsV0FBVyxXQUFXLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFBQSxnQkFDbEUsT0FBTztBQUNMLHlCQUFPLE1BQU0sTUFBTTtBQUFBLGdCQUNyQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsU0FBUyxTQUFTLElBQUk7QUFDcEIsZ0JBQUksT0FBTztBQUdYLGdCQUFJLE9BQU8sT0FBTyxVQUFVO0FBQzFCLGtCQUFJLFFBQVEsS0FBSyxXQUFXLEVBQUU7QUFDOUIscUJBQU8sUUFBUSxDQUFDLE1BQU0sVUFBVTtBQUFBLFlBQ2xDO0FBR0EscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLFFBQVEsS0FBSztBQUN4QyxrQkFBSSxDQUFDLEtBQUssUUFBUSxDQUFDLEVBQUUsU0FBUztBQUM1Qix1QkFBTztBQUFBLGNBQ1Q7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsVUFBVSxTQUFTLElBQUk7QUFDckIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFdBQVcsS0FBSztBQUdwQixnQkFBSSxRQUFRLEtBQUssV0FBVyxFQUFFO0FBQzlCLGdCQUFJLE9BQU87QUFDVCx5QkFBVyxLQUFLLFFBQVEsTUFBTSxPQUFPLEVBQUUsQ0FBQyxJQUFJO0FBQUEsWUFDOUM7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsT0FBTyxXQUFXO0FBQ2hCLG1CQUFPLEtBQUs7QUFBQSxVQUNkO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLFFBQVEsV0FBVztBQUNqQixnQkFBSSxPQUFPO0FBR1gsZ0JBQUksU0FBUyxLQUFLO0FBQ2xCLHFCQUFTLElBQUUsR0FBRyxJQUFFLE9BQU8sUUFBUSxLQUFLO0FBRWxDLGtCQUFJLENBQUMsT0FBTyxDQUFDLEVBQUUsU0FBUztBQUN0QixxQkFBSyxLQUFLLE9BQU8sQ0FBQyxFQUFFLEdBQUc7QUFBQSxjQUN6QjtBQUdBLGtCQUFJLENBQUMsS0FBSyxXQUFXO0FBRW5CLHFCQUFLLFlBQVksT0FBTyxDQUFDLEVBQUUsS0FBSztBQUdoQyx1QkFBTyxDQUFDLEVBQUUsTUFBTSxvQkFBb0IsU0FBUyxPQUFPLENBQUMsRUFBRSxVQUFVLEtBQUs7QUFDdEUsdUJBQU8sQ0FBQyxFQUFFLE1BQU0sb0JBQW9CQSxRQUFPLGVBQWUsT0FBTyxDQUFDLEVBQUUsU0FBUyxLQUFLO0FBQ2xGLHVCQUFPLENBQUMsRUFBRSxNQUFNLG9CQUFvQixTQUFTLE9BQU8sQ0FBQyxFQUFFLFFBQVEsS0FBSztBQUdwRSxnQkFBQUEsUUFBTyxtQkFBbUIsT0FBTyxDQUFDLEVBQUUsS0FBSztBQUFBLGNBQzNDO0FBR0EscUJBQU8sT0FBTyxDQUFDLEVBQUU7QUFHakIsbUJBQUssWUFBWSxPQUFPLENBQUMsRUFBRSxHQUFHO0FBQUEsWUFDaEM7QUFHQSxnQkFBSSxRQUFRQSxRQUFPLE9BQU8sUUFBUSxJQUFJO0FBQ3RDLGdCQUFJLFNBQVMsR0FBRztBQUNkLGNBQUFBLFFBQU8sT0FBTyxPQUFPLE9BQU8sQ0FBQztBQUFBLFlBQy9CO0FBR0EsZ0JBQUksV0FBVztBQUNmLGlCQUFLLElBQUUsR0FBRyxJQUFFQSxRQUFPLE9BQU8sUUFBUSxLQUFLO0FBQ3JDLGtCQUFJQSxRQUFPLE9BQU8sQ0FBQyxFQUFFLFNBQVMsS0FBSyxRQUFRLEtBQUssS0FBSyxRQUFRQSxRQUFPLE9BQU8sQ0FBQyxFQUFFLElBQUksS0FBSyxHQUFHO0FBQ3hGLDJCQUFXO0FBQ1g7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUVBLGdCQUFJLFNBQVMsVUFBVTtBQUNyQixxQkFBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFlBQ3hCO0FBR0EsWUFBQUEsUUFBTyxVQUFVO0FBR2pCLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVLENBQUM7QUFDaEIsbUJBQU87QUFFUCxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFVQSxJQUFJLFNBQVMsT0FBTyxJQUFJLElBQUksTUFBTTtBQUNoQyxnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLLFFBQVEsS0FBSztBQUUvQixnQkFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixxQkFBTyxLQUFLLE9BQU8sRUFBQyxJQUFRLElBQVEsS0FBVSxJQUFJLEVBQUMsSUFBUSxHQUFNLENBQUM7QUFBQSxZQUNwRTtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFTQSxLQUFLLFNBQVMsT0FBTyxJQUFJLElBQUk7QUFDM0IsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFDL0IsZ0JBQUksSUFBSTtBQUdSLGdCQUFJLE9BQU8sT0FBTyxVQUFVO0FBQzFCLG1CQUFLO0FBQ0wsbUJBQUs7QUFBQSxZQUNQO0FBRUEsZ0JBQUksTUFBTSxJQUFJO0FBRVosbUJBQUssSUFBRSxHQUFHLElBQUUsT0FBTyxRQUFRLEtBQUs7QUFDOUIsb0JBQUksT0FBUSxPQUFPLE9BQU8sQ0FBQyxFQUFFO0FBQzdCLG9CQUFJLE9BQU8sT0FBTyxDQUFDLEVBQUUsTUFBTSxRQUFRLENBQUMsTUFBTSxNQUFNO0FBQzlDLHlCQUFPLE9BQU8sR0FBRyxDQUFDO0FBQ2xCO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQUEsWUFDRixXQUFXLE9BQU87QUFFaEIsbUJBQUssUUFBUSxLQUFLLElBQUksQ0FBQztBQUFBLFlBQ3pCLE9BQU87QUFFTCxrQkFBSSxPQUFPLE9BQU8sS0FBSyxJQUFJO0FBQzNCLG1CQUFLLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxLQUFLO0FBQzVCLG9CQUFLLEtBQUssQ0FBQyxFQUFFLFFBQVEsS0FBSyxNQUFNLEtBQU0sTUFBTSxRQUFRLEtBQUssS0FBSyxDQUFDLENBQUMsQ0FBQyxHQUFHO0FBQ2xFLHVCQUFLLEtBQUssQ0FBQyxDQUFDLElBQUksQ0FBQztBQUFBLGdCQUNuQjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVNBLE1BQU0sU0FBUyxPQUFPLElBQUksSUFBSTtBQUM1QixnQkFBSSxPQUFPO0FBR1gsaUJBQUssR0FBRyxPQUFPLElBQUksSUFBSSxDQUFDO0FBRXhCLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFTQSxPQUFPLFNBQVMsT0FBTyxJQUFJLEtBQUs7QUFDOUIsZ0JBQUksT0FBTztBQUNYLGdCQUFJLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFHL0IscUJBQVMsSUFBRSxPQUFPLFNBQU8sR0FBRyxLQUFHLEdBQUcsS0FBSztBQUVyQyxrQkFBSSxDQUFDLE9BQU8sQ0FBQyxFQUFFLE1BQU0sT0FBTyxDQUFDLEVBQUUsT0FBTyxNQUFNLFVBQVUsUUFBUTtBQUM1RCwyQkFBVyxTQUFTLElBQUk7QUFDdEIscUJBQUcsS0FBSyxNQUFNLElBQUksR0FBRztBQUFBLGdCQUN2QixFQUFFLEtBQUssTUFBTSxPQUFPLENBQUMsRUFBRSxFQUFFLEdBQUcsQ0FBQztBQUc3QixvQkFBSSxPQUFPLENBQUMsRUFBRSxNQUFNO0FBQ2xCLHVCQUFLLElBQUksT0FBTyxPQUFPLENBQUMsRUFBRSxJQUFJLE9BQU8sQ0FBQyxFQUFFLEVBQUU7QUFBQSxnQkFDNUM7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUdBLGlCQUFLLFdBQVcsS0FBSztBQUVyQixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQVFBLFlBQVksU0FBUyxPQUFPO0FBQzFCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxLQUFLLE9BQU8sU0FBUyxHQUFHO0FBQzFCLGtCQUFJLE9BQU8sS0FBSyxPQUFPLENBQUM7QUFHeEIsa0JBQUksS0FBSyxVQUFVLE9BQU87QUFDeEIscUJBQUssT0FBTyxNQUFNO0FBQ2xCLHFCQUFLLFdBQVc7QUFBQSxjQUNsQjtBQUdBLGtCQUFJLENBQUMsT0FBTztBQUNWLHFCQUFLLE9BQU87QUFBQSxjQUNkO0FBQUEsWUFDRjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLFFBQVEsU0FBUyxPQUFPO0FBQ3RCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLE1BQU07QUFLbkIsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsTUFBTSxTQUFTLENBQUMsTUFBTSxNQUFNLFVBQVUsQ0FBQyxNQUFNLE1BQU0sU0FBUyxNQUFNLE1BQU0sY0FBYyxNQUFNLE9BQU87QUFDeEgseUJBQVcsS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLEdBQUcsR0FBRztBQUM3QyxxQkFBTztBQUFBLFlBQ1Q7QUFHQSxnQkFBSSxPQUFPLENBQUMsRUFBRSxNQUFNLFNBQVMsS0FBSyxRQUFRLE1BQU0sRUFBRSxDQUFDO0FBR25ELGlCQUFLLE1BQU0sT0FBTyxNQUFNLEdBQUc7QUFHM0IsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsTUFBTTtBQUMzQixtQkFBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUUsS0FBSyxNQUFNLEdBQUc7QUFBQSxZQUMzQztBQUdBLGdCQUFJLEtBQUssYUFBYSxNQUFNO0FBQzFCLG1CQUFLLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFDNUIsb0JBQU0sUUFBUSxNQUFNLFVBQVU7QUFDOUIsb0JBQU0sWUFBWTtBQUNsQixvQkFBTSxhQUFhQSxRQUFPLElBQUk7QUFFOUIsa0JBQUksV0FBWSxNQUFNLFFBQVEsTUFBTSxVQUFVLE1BQVEsS0FBSyxJQUFJLE1BQU0sS0FBSztBQUMxRSxtQkFBSyxXQUFXLE1BQU0sR0FBRyxJQUFJLFdBQVcsS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLEdBQUcsT0FBTztBQUFBLFlBQ2hGO0FBR0EsZ0JBQUksS0FBSyxhQUFhLENBQUMsTUFBTTtBQUMzQixvQkFBTSxVQUFVO0FBQ2hCLG9CQUFNLFNBQVM7QUFDZixvQkFBTSxRQUFRLE1BQU0sVUFBVTtBQUM5QixvQkFBTSxZQUFZO0FBQ2xCLG1CQUFLLFlBQVksTUFBTSxHQUFHO0FBRzFCLG1CQUFLLGFBQWEsTUFBTSxLQUFLO0FBRzdCLGNBQUFBLFFBQU8sYUFBYTtBQUFBLFlBQ3RCO0FBR0EsZ0JBQUksQ0FBQyxLQUFLLGFBQWEsQ0FBQyxNQUFNO0FBQzVCLG1CQUFLLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxZQUMzQjtBQUVBLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGFBQWEsU0FBUyxJQUFJO0FBQ3hCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxLQUFLLFdBQVcsRUFBRSxHQUFHO0FBRXZCLGtCQUFJLE9BQU8sS0FBSyxXQUFXLEVBQUUsTUFBTSxZQUFZO0FBQzdDLDZCQUFhLEtBQUssV0FBVyxFQUFFLENBQUM7QUFBQSxjQUNsQyxPQUFPO0FBQ0wsb0JBQUksUUFBUSxLQUFLLFdBQVcsRUFBRTtBQUM5QixvQkFBSSxTQUFTLE1BQU0sT0FBTztBQUN4Qix3QkFBTSxNQUFNLG9CQUFvQixTQUFTLEtBQUssV0FBVyxFQUFFLEdBQUcsS0FBSztBQUFBLGdCQUNyRTtBQUFBLGNBQ0Y7QUFFQSxxQkFBTyxLQUFLLFdBQVcsRUFBRTtBQUFBLFlBQzNCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsWUFBWSxTQUFTLElBQUk7QUFDdkIsZ0JBQUksT0FBTztBQUdYLHFCQUFTLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDeEMsa0JBQUksT0FBTyxLQUFLLFFBQVEsQ0FBQyxFQUFFLEtBQUs7QUFDOUIsdUJBQU8sS0FBSyxRQUFRLENBQUM7QUFBQSxjQUN2QjtBQUFBLFlBQ0Y7QUFFQSxtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsZ0JBQWdCLFdBQVc7QUFDekIsZ0JBQUksT0FBTztBQUVYLGlCQUFLLE9BQU87QUFHWixxQkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLGtCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUMxQix1QkFBTyxLQUFLLFFBQVEsQ0FBQyxFQUFFLE1BQU07QUFBQSxjQUMvQjtBQUFBLFlBQ0Y7QUFHQSxtQkFBTyxJQUFJSSxPQUFNLElBQUk7QUFBQSxVQUN2QjtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS0EsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxRQUFRLEtBQUs7QUFDakIsZ0JBQUksTUFBTTtBQUNWLGdCQUFJLElBQUk7QUFHUixnQkFBSSxLQUFLLFFBQVEsU0FBUyxPQUFPO0FBQy9CO0FBQUEsWUFDRjtBQUdBLGlCQUFLLElBQUUsR0FBRyxJQUFFLEtBQUssUUFBUSxRQUFRLEtBQUs7QUFDcEMsa0JBQUksS0FBSyxRQUFRLENBQUMsRUFBRSxRQUFRO0FBQzFCO0FBQUEsY0FDRjtBQUFBLFlBQ0Y7QUFHQSxpQkFBSyxJQUFFLEtBQUssUUFBUSxTQUFTLEdBQUcsS0FBRyxHQUFHLEtBQUs7QUFDekMsa0JBQUksT0FBTyxPQUFPO0FBQ2hCO0FBQUEsY0FDRjtBQUVBLGtCQUFJLEtBQUssUUFBUSxDQUFDLEVBQUUsUUFBUTtBQUUxQixvQkFBSSxLQUFLLGFBQWEsS0FBSyxRQUFRLENBQUMsRUFBRSxPQUFPO0FBQzNDLHVCQUFLLFFBQVEsQ0FBQyxFQUFFLE1BQU0sV0FBVyxDQUFDO0FBQUEsZ0JBQ3BDO0FBR0EscUJBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUN4QjtBQUFBLGNBQ0Y7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU9BLGNBQWMsU0FBUyxJQUFJO0FBQ3pCLGdCQUFJLE9BQU87QUFFWCxnQkFBSSxPQUFPLE9BQU8sYUFBYTtBQUM3QixrQkFBSSxNQUFNLENBQUM7QUFDWCx1QkFBUyxJQUFFLEdBQUcsSUFBRSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQ3hDLG9CQUFJLEtBQUssS0FBSyxRQUFRLENBQUMsRUFBRSxHQUFHO0FBQUEsY0FDOUI7QUFFQSxxQkFBTztBQUFBLFlBQ1QsT0FBTztBQUNMLHFCQUFPLENBQUMsRUFBRTtBQUFBLFlBQ1o7QUFBQSxVQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsZ0JBQWdCLFNBQVMsT0FBTztBQUM5QixnQkFBSSxPQUFPO0FBR1gsa0JBQU0sTUFBTSxlQUFlSixRQUFPLElBQUksbUJBQW1CO0FBQ3pELGtCQUFNLE1BQU0sYUFBYSxTQUFTLE1BQU0sS0FBSyxJQUFJO0FBR2pELGdCQUFJLE1BQU0sU0FBUztBQUNqQixvQkFBTSxNQUFNLGFBQWEsUUFBUSxNQUFNLE9BQU87QUFBQSxZQUNoRCxPQUFPO0FBQ0wsb0JBQU0sTUFBTSxhQUFhLFFBQVEsTUFBTSxLQUFLO0FBQUEsWUFDOUM7QUFHQSxrQkFBTSxNQUFNLGFBQWEsT0FBTyxNQUFNO0FBQ3RDLGdCQUFJLE1BQU0sT0FBTztBQUNmLG9CQUFNLE1BQU0sYUFBYSxZQUFZLE1BQU0sVUFBVTtBQUNyRCxvQkFBTSxNQUFNLGFBQWEsVUFBVSxNQUFNLFNBQVM7QUFBQSxZQUNwRDtBQUNBLGtCQUFNLE1BQU0sYUFBYSxhQUFhLGVBQWUsTUFBTSxPQUFPQSxRQUFPLElBQUksV0FBVztBQUV4RixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxjQUFjLFNBQVMsTUFBTTtBQUMzQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksUUFBUUEsUUFBTyxjQUFjQSxRQUFPLFdBQVcsT0FBTyxRQUFRLE9BQU8sS0FBSztBQUU5RSxnQkFBSSxDQUFDLEtBQUssY0FBYztBQUN0QixxQkFBTztBQUFBLFlBQ1Q7QUFFQSxnQkFBSUEsUUFBTyxrQkFBa0IsS0FBSyxjQUFjO0FBQzlDLG1CQUFLLGFBQWEsVUFBVTtBQUM1QixtQkFBSyxhQUFhLFdBQVcsQ0FBQztBQUM5QixrQkFBSSxPQUFPO0FBQ1Qsb0JBQUk7QUFBRSx1QkFBSyxhQUFhLFNBQVNBLFFBQU87QUFBQSxnQkFBZ0IsU0FBUSxHQUFHO0FBQUEsZ0JBQUM7QUFBQSxjQUN0RTtBQUFBLFlBQ0Y7QUFDQSxpQkFBSyxlQUFlO0FBRXBCLG1CQUFPO0FBQUEsVUFDVDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFNQSxhQUFhLFNBQVMsTUFBTTtBQUMxQixnQkFBSSxVQUFVLGtCQUFrQixLQUFLQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxTQUFTO0FBQ3JGLGdCQUFJLENBQUMsU0FBUztBQUNaLG1CQUFLLE1BQU07QUFBQSxZQUNiO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFTQSxZQUFJSSxTQUFRLFNBQVMsTUFBTTtBQUN6QixlQUFLLFVBQVU7QUFDZixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0EsUUFBQUEsT0FBTSxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtoQixNQUFNLFdBQVc7QUFDZixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLFNBQVMsT0FBTztBQUNyQixpQkFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxRQUFRO0FBQ2IsaUJBQUssVUFBVTtBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBR2YsaUJBQUssTUFBTSxFQUFFSixRQUFPO0FBR3BCLG1CQUFPLFFBQVEsS0FBSyxJQUFJO0FBR3hCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBTUEsUUFBUSxXQUFXO0FBQ2pCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFDbEIsZ0JBQUksU0FBVUEsUUFBTyxVQUFVLEtBQUssVUFBVSxLQUFLLFFBQVEsU0FBVSxJQUFJLEtBQUs7QUFFOUUsZ0JBQUksT0FBTyxXQUFXO0FBRXBCLG1CQUFLLFFBQVMsT0FBT0EsUUFBTyxJQUFJLGVBQWUsY0FBZUEsUUFBTyxJQUFJLGVBQWUsSUFBSUEsUUFBTyxJQUFJLFdBQVc7QUFDbEgsbUJBQUssTUFBTSxLQUFLLGVBQWUsUUFBUUEsUUFBTyxJQUFJLFdBQVc7QUFDN0QsbUJBQUssTUFBTSxTQUFTO0FBQ3BCLG1CQUFLLE1BQU0sUUFBUUEsUUFBTyxVQUFVO0FBQUEsWUFDdEMsV0FBVyxDQUFDQSxRQUFPLFNBQVM7QUFFMUIsbUJBQUssUUFBUUEsUUFBTyxrQkFBa0I7QUFHdEMsbUJBQUssV0FBVyxLQUFLLGVBQWUsS0FBSyxJQUFJO0FBQzdDLG1CQUFLLE1BQU0saUJBQWlCLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFHekQsbUJBQUssVUFBVSxLQUFLLGNBQWMsS0FBSyxJQUFJO0FBQzNDLG1CQUFLLE1BQU0saUJBQWlCQSxRQUFPLGVBQWUsS0FBSyxTQUFTLEtBQUs7QUFJckUsbUJBQUssU0FBUyxLQUFLLGFBQWEsS0FBSyxJQUFJO0FBQ3pDLG1CQUFLLE1BQU0saUJBQWlCLFNBQVMsS0FBSyxRQUFRLEtBQUs7QUFHdkQsbUJBQUssTUFBTSxNQUFNLE9BQU87QUFDeEIsbUJBQUssTUFBTSxVQUFVLE9BQU8sYUFBYSxPQUFPLFNBQVMsT0FBTztBQUNoRSxtQkFBSyxNQUFNLFNBQVMsU0FBU0EsUUFBTyxPQUFPO0FBRzNDLG1CQUFLLE1BQU0sS0FBSztBQUFBLFlBQ2xCO0FBRUEsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQU1BLE9BQU8sV0FBVztBQUNoQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLFNBQVMsT0FBTztBQUNyQixpQkFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQUssVUFBVSxPQUFPO0FBQ3RCLGlCQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBSyxRQUFRO0FBQ2IsaUJBQUssWUFBWTtBQUNqQixpQkFBSyxVQUFVO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFHZixpQkFBSyxNQUFNLEVBQUVBLFFBQU87QUFFcEIsbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLQSxnQkFBZ0IsV0FBVztBQUN6QixnQkFBSSxPQUFPO0FBR1gsaUJBQUssUUFBUSxNQUFNLGFBQWEsS0FBSyxLQUFLLEtBQUssTUFBTSxRQUFRLEtBQUssTUFBTSxNQUFNLE9BQU8sQ0FBQztBQUd0RixpQkFBSyxNQUFNLG9CQUFvQixTQUFTLEtBQUssVUFBVSxLQUFLO0FBQUEsVUFDOUQ7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGVBQWUsV0FBVztBQUN4QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLG1CQUFPLFlBQVksS0FBSyxLQUFLLEtBQUssTUFBTSxXQUFXLEVBQUUsSUFBSTtBQUd6RCxnQkFBSSxPQUFPLEtBQUssT0FBTyxPQUFPLEVBQUUsV0FBVyxHQUFHO0FBQzVDLHFCQUFPLFVBQVUsRUFBQyxXQUFXLENBQUMsR0FBRyxPQUFPLFlBQVksR0FBSSxFQUFDO0FBQUEsWUFDM0Q7QUFFQSxnQkFBSSxPQUFPLFdBQVcsVUFBVTtBQUM5QixxQkFBTyxTQUFTO0FBQ2hCLHFCQUFPLE1BQU0sTUFBTTtBQUNuQixxQkFBTyxXQUFXO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxNQUFNLG9CQUFvQkEsUUFBTyxlQUFlLEtBQUssU0FBUyxLQUFLO0FBQUEsVUFDMUU7QUFBQTtBQUFBO0FBQUE7QUFBQSxVQUtBLGNBQWMsV0FBVztBQUN2QixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGdCQUFJLE9BQU8sY0FBYyxVQUFVO0FBR2pDLHFCQUFPLFlBQVksS0FBSyxLQUFLLEtBQUssTUFBTSxXQUFXLEVBQUUsSUFBSTtBQUd6RCxrQkFBSSxPQUFPLFFBQVEsVUFBVSxDQUFDLE1BQU0sVUFBVTtBQUM1Qyx1QkFBTyxRQUFRLFVBQVUsQ0FBQyxJQUFJLE9BQU8sWUFBWTtBQUFBLGNBQ25EO0FBR0EscUJBQU8sT0FBTyxJQUFJO0FBQUEsWUFDcEI7QUFHQSxpQkFBSyxNQUFNLG9CQUFvQixTQUFTLEtBQUssUUFBUSxLQUFLO0FBQUEsVUFDNUQ7QUFBQSxRQUNGO0FBS0EsWUFBSSxRQUFRLENBQUM7QUFNYixZQUFJLGFBQWEsU0FBUyxNQUFNO0FBQzlCLGNBQUksTUFBTSxLQUFLO0FBR2YsY0FBSSxNQUFNLEdBQUcsR0FBRztBQUVkLGlCQUFLLFlBQVksTUFBTSxHQUFHLEVBQUU7QUFHNUIsc0JBQVUsSUFBSTtBQUVkO0FBQUEsVUFDRjtBQUVBLGNBQUksc0JBQXNCLEtBQUssR0FBRyxHQUFHO0FBRW5DLGdCQUFJLE9BQU8sS0FBSyxJQUFJLE1BQU0sR0FBRyxFQUFFLENBQUMsQ0FBQztBQUNqQyxnQkFBSSxXQUFXLElBQUksV0FBVyxLQUFLLE1BQU07QUFDekMscUJBQVMsSUFBRSxHQUFHLElBQUUsS0FBSyxRQUFRLEVBQUUsR0FBRztBQUNoQyx1QkFBUyxDQUFDLElBQUksS0FBSyxXQUFXLENBQUM7QUFBQSxZQUNqQztBQUVBLDRCQUFnQixTQUFTLFFBQVEsSUFBSTtBQUFBLFVBQ3ZDLE9BQU87QUFFTCxnQkFBSSxNQUFNLElBQUksZUFBZTtBQUM3QixnQkFBSSxLQUFLLEtBQUssS0FBSyxRQUFRLEtBQUssSUFBSTtBQUNwQyxnQkFBSSxrQkFBa0IsS0FBSyxLQUFLO0FBQ2hDLGdCQUFJLGVBQWU7QUFHbkIsZ0JBQUksS0FBSyxLQUFLLFNBQVM7QUFDckIscUJBQU8sS0FBSyxLQUFLLEtBQUssT0FBTyxFQUFFLFFBQVEsU0FBUyxLQUFLO0FBQ25ELG9CQUFJLGlCQUFpQixLQUFLLEtBQUssS0FBSyxRQUFRLEdBQUcsQ0FBQztBQUFBLGNBQ2xELENBQUM7QUFBQSxZQUNIO0FBRUEsZ0JBQUksU0FBUyxXQUFXO0FBRXRCLGtCQUFJLFFBQVEsSUFBSSxTQUFTLElBQUksQ0FBQztBQUM5QixrQkFBSSxTQUFTLE9BQU8sU0FBUyxPQUFPLFNBQVMsS0FBSztBQUNoRCxxQkFBSyxNQUFNLGFBQWEsTUFBTSw0Q0FBNEMsSUFBSSxTQUFTLEdBQUc7QUFDMUY7QUFBQSxjQUNGO0FBRUEsOEJBQWdCLElBQUksVUFBVSxJQUFJO0FBQUEsWUFDcEM7QUFDQSxnQkFBSSxVQUFVLFdBQVc7QUFFdkIsa0JBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFLLFNBQVM7QUFDZCxxQkFBSyxZQUFZO0FBQ2pCLHFCQUFLLFVBQVUsQ0FBQztBQUNoQix1QkFBTyxNQUFNLEdBQUc7QUFDaEIscUJBQUssS0FBSztBQUFBLGNBQ1o7QUFBQSxZQUNGO0FBQ0Esd0JBQVksR0FBRztBQUFBLFVBQ2pCO0FBQUEsUUFDRjtBQU1BLFlBQUksY0FBYyxTQUFTLEtBQUs7QUFDOUIsY0FBSTtBQUNGLGdCQUFJLEtBQUs7QUFBQSxVQUNYLFNBQVMsR0FBRztBQUNWLGdCQUFJLFFBQVE7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQU9BLFlBQUksa0JBQWtCLFNBQVMsYUFBYSxNQUFNO0FBRWhELGNBQUksUUFBUSxXQUFXO0FBQ3JCLGlCQUFLLE1BQU0sYUFBYSxNQUFNLDZCQUE2QjtBQUFBLFVBQzdEO0FBR0EsY0FBSSxVQUFVLFNBQVMsUUFBUTtBQUM3QixnQkFBSSxVQUFVLEtBQUssUUFBUSxTQUFTLEdBQUc7QUFDckMsb0JBQU0sS0FBSyxJQUFJLElBQUk7QUFDbkIsd0JBQVUsTUFBTSxNQUFNO0FBQUEsWUFDeEIsT0FBTztBQUNMLG9CQUFNO0FBQUEsWUFDUjtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE9BQU8sWUFBWSxlQUFlQSxRQUFPLElBQUksZ0JBQWdCLFdBQVcsR0FBRztBQUM3RSxZQUFBQSxRQUFPLElBQUksZ0JBQWdCLFdBQVcsRUFBRSxLQUFLLE9BQU8sRUFBRSxNQUFNLEtBQUs7QUFBQSxVQUNuRSxPQUFPO0FBQ0wsWUFBQUEsUUFBTyxJQUFJLGdCQUFnQixhQUFhLFNBQVMsS0FBSztBQUFBLFVBQ3hEO0FBQUEsUUFDRjtBQU9BLFlBQUksWUFBWSxTQUFTLE1BQU0sUUFBUTtBQUVyQyxjQUFJLFVBQVUsQ0FBQyxLQUFLLFdBQVc7QUFDN0IsaUJBQUssWUFBWSxPQUFPO0FBQUEsVUFDMUI7QUFHQSxjQUFJLE9BQU8sS0FBSyxLQUFLLE9BQU8sRUFBRSxXQUFXLEdBQUc7QUFDMUMsaUJBQUssVUFBVSxFQUFDLFdBQVcsQ0FBQyxHQUFHLEtBQUssWUFBWSxHQUFJLEVBQUM7QUFBQSxVQUN2RDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssU0FBUztBQUNkLGlCQUFLLE1BQU0sTUFBTTtBQUNqQixpQkFBSyxXQUFXO0FBQUEsVUFDbEI7QUFBQSxRQUNGO0FBS0EsWUFBSSxvQkFBb0IsV0FBVztBQUVqQyxjQUFJLENBQUNBLFFBQU8sZUFBZTtBQUN6QjtBQUFBLFVBQ0Y7QUFHQSxjQUFJO0FBQ0YsZ0JBQUksT0FBTyxpQkFBaUIsYUFBYTtBQUN2QyxjQUFBQSxRQUFPLE1BQU0sSUFBSSxhQUFhO0FBQUEsWUFDaEMsV0FBVyxPQUFPLHVCQUF1QixhQUFhO0FBQ3BELGNBQUFBLFFBQU8sTUFBTSxJQUFJLG1CQUFtQjtBQUFBLFlBQ3RDLE9BQU87QUFDTCxjQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFlBQ3pCO0FBQUEsVUFDRixTQUFRLEdBQUc7QUFDVCxZQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFVBQ3pCO0FBR0EsY0FBSSxDQUFDQSxRQUFPLEtBQUs7QUFDZixZQUFBQSxRQUFPLGdCQUFnQjtBQUFBLFVBQ3pCO0FBSUEsY0FBSSxNQUFPLGlCQUFpQixLQUFLQSxRQUFPLGNBQWNBLFFBQU8sV0FBVyxRQUFRO0FBQ2hGLGNBQUksYUFBYUEsUUFBTyxjQUFjQSxRQUFPLFdBQVcsV0FBVyxNQUFNLHdCQUF3QjtBQUNqRyxjQUFJLFVBQVUsYUFBYSxTQUFTLFdBQVcsQ0FBQyxHQUFHLEVBQUUsSUFBSTtBQUN6RCxjQUFJLE9BQU8sV0FBVyxVQUFVLEdBQUc7QUFDakMsZ0JBQUksU0FBUyxTQUFTLEtBQUtBLFFBQU8sY0FBY0EsUUFBTyxXQUFXLFVBQVUsWUFBWSxDQUFDO0FBQ3pGLGdCQUFJQSxRQUFPLGNBQWMsQ0FBQyxRQUFRO0FBQ2hDLGNBQUFBLFFBQU8sZ0JBQWdCO0FBQUEsWUFDekI7QUFBQSxVQUNGO0FBR0EsY0FBSUEsUUFBTyxlQUFlO0FBQ3hCLFlBQUFBLFFBQU8sYUFBYyxPQUFPQSxRQUFPLElBQUksZUFBZSxjQUFlQSxRQUFPLElBQUksZUFBZSxJQUFJQSxRQUFPLElBQUksV0FBVztBQUN6SCxZQUFBQSxRQUFPLFdBQVcsS0FBSyxlQUFlQSxRQUFPLFNBQVMsSUFBSUEsUUFBTyxTQUFTQSxRQUFPLElBQUksV0FBVztBQUNoRyxZQUFBQSxRQUFPLFdBQVcsUUFBUUEsUUFBTyxJQUFJLFdBQVc7QUFBQSxVQUNsRDtBQUdBLFVBQUFBLFFBQU8sT0FBTztBQUFBLFFBQ2hCO0FBR0EsWUFBSSxPQUFPLFdBQVcsY0FBYyxPQUFPLEtBQUs7QUFDOUMsaUJBQU8sQ0FBQyxHQUFHLFdBQVc7QUFDcEIsbUJBQU87QUFBQSxjQUNMLFFBQVFBO0FBQUEsY0FDUixNQUFNRztBQUFBLFlBQ1I7QUFBQSxVQUNGLENBQUM7QUFBQSxRQUNIO0FBR0EsWUFBSSxPQUFPLFlBQVksYUFBYTtBQUNsQyxrQkFBUSxTQUFTSDtBQUNqQixrQkFBUSxPQUFPRztBQUFBLFFBQ2pCO0FBR0EsWUFBSSxPQUFPLFdBQVcsYUFBYTtBQUNqQyxpQkFBTyxlQUFlSjtBQUN0QixpQkFBTyxTQUFTQztBQUNoQixpQkFBTyxPQUFPRztBQUNkLGlCQUFPLFFBQVFDO0FBQUEsUUFDakIsV0FBVyxPQUFPLFdBQVcsYUFBYTtBQUN4QyxpQkFBTyxlQUFlTDtBQUN0QixpQkFBTyxTQUFTQztBQUNoQixpQkFBTyxPQUFPRztBQUNkLGlCQUFPLFFBQVFDO0FBQUEsUUFDakI7QUFBQSxNQUNGLEdBQUc7QUFlSCxPQUFDLFdBQVc7QUFFVjtBQUdBLHFCQUFhLFVBQVUsT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQ3RDLHFCQUFhLFVBQVUsZUFBZSxDQUFDLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBV3hELHFCQUFhLFVBQVUsU0FBUyxTQUFTLEtBQUs7QUFDNUMsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssT0FBTyxDQUFDLEtBQUssSUFBSSxVQUFVO0FBQ25DLG1CQUFPO0FBQUEsVUFDVDtBQUdBLG1CQUFTLElBQUUsS0FBSyxPQUFPLFNBQU8sR0FBRyxLQUFHLEdBQUcsS0FBSztBQUMxQyxpQkFBSyxPQUFPLENBQUMsRUFBRSxPQUFPLEdBQUc7QUFBQSxVQUMzQjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLHFCQUFhLFVBQVUsTUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHO0FBQzdDLGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksVUFBVTtBQUNuQyxtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssS0FBSyxDQUFDLElBQUk7QUFDN0MsY0FBSyxPQUFPLE1BQU0sV0FBWSxLQUFLLEtBQUssQ0FBQyxJQUFJO0FBRTdDLGNBQUksT0FBTyxNQUFNLFVBQVU7QUFDekIsaUJBQUssT0FBTyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBRXBCLGdCQUFJLE9BQU8sS0FBSyxJQUFJLFNBQVMsY0FBYyxhQUFhO0FBQ3RELG1CQUFLLElBQUksU0FBUyxVQUFVLGdCQUFnQixLQUFLLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDckYsbUJBQUssSUFBSSxTQUFTLFVBQVUsZ0JBQWdCLEtBQUssS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUNyRixtQkFBSyxJQUFJLFNBQVMsVUFBVSxnQkFBZ0IsS0FBSyxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQUEsWUFDdkYsT0FBTztBQUNMLG1CQUFLLElBQUksU0FBUyxZQUFZLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxDQUFDO0FBQUEsWUFDeEU7QUFBQSxVQUNGLE9BQU87QUFDTCxtQkFBTyxLQUFLO0FBQUEsVUFDZDtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQWdCQSxxQkFBYSxVQUFVLGNBQWMsU0FBUyxHQUFHLEdBQUcsR0FBRyxLQUFLLEtBQUssS0FBSztBQUNwRSxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFVBQVU7QUFDbkMsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLEtBQUs7QUFDZCxjQUFLLE9BQU8sTUFBTSxXQUFZLEdBQUcsQ0FBQyxJQUFJO0FBQ3RDLGNBQUssT0FBTyxNQUFNLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDdEMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDMUMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFDMUMsZ0JBQU8sT0FBTyxRQUFRLFdBQVksR0FBRyxDQUFDLElBQUk7QUFFMUMsY0FBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixpQkFBSyxlQUFlLENBQUMsR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUc7QUFFM0MsZ0JBQUksT0FBTyxLQUFLLElBQUksU0FBUyxhQUFhLGFBQWE7QUFDckQsbUJBQUssSUFBSSxTQUFTLFNBQVMsZ0JBQWdCLEdBQUcsT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN6RSxtQkFBSyxJQUFJLFNBQVMsU0FBUyxnQkFBZ0IsR0FBRyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3pFLG1CQUFLLElBQUksU0FBUyxTQUFTLGdCQUFnQixHQUFHLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFDekUsbUJBQUssSUFBSSxTQUFTLElBQUksZ0JBQWdCLEtBQUssT0FBTyxJQUFJLGFBQWEsR0FBRztBQUN0RSxtQkFBSyxJQUFJLFNBQVMsSUFBSSxnQkFBZ0IsS0FBSyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQ3RFLG1CQUFLLElBQUksU0FBUyxJQUFJLGdCQUFnQixLQUFLLE9BQU8sSUFBSSxhQUFhLEdBQUc7QUFBQSxZQUN4RSxPQUFPO0FBQ0wsbUJBQUssSUFBSSxTQUFTLGVBQWUsR0FBRyxHQUFHLEdBQUcsS0FBSyxLQUFLLEdBQUc7QUFBQSxZQUN6RDtBQUFBLFVBQ0YsT0FBTztBQUNMLG1CQUFPO0FBQUEsVUFDVDtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGFBQUssVUFBVSxPQUFRLDBCQUFTLFFBQVE7QUFDdEMsaUJBQU8sU0FBUyxHQUFHO0FBQ2pCLGdCQUFJLE9BQU87QUFHWCxpQkFBSyxlQUFlLEVBQUUsZUFBZSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQzdDLGlCQUFLLFVBQVUsRUFBRSxVQUFVO0FBQzNCLGlCQUFLLE9BQU8sRUFBRSxPQUFPO0FBQ3JCLGlCQUFLLGNBQWM7QUFBQSxjQUNqQixnQkFBZ0IsT0FBTyxFQUFFLG1CQUFtQixjQUFjLEVBQUUsaUJBQWlCO0FBQUEsY0FDN0UsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQjtBQUFBLGNBQzdFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCO0FBQUEsY0FDMUUsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0I7QUFBQSxjQUMxRSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWM7QUFBQSxjQUNwRSxjQUFjLE9BQU8sRUFBRSxpQkFBaUIsY0FBYyxFQUFFLGVBQWU7QUFBQSxjQUN2RSxhQUFhLE9BQU8sRUFBRSxnQkFBZ0IsY0FBYyxFQUFFLGNBQWM7QUFBQSxjQUNwRSxlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQjtBQUFBLFlBQzVFO0FBR0EsaUJBQUssWUFBWSxFQUFFLFdBQVcsQ0FBQyxFQUFDLElBQUksRUFBRSxTQUFRLENBQUMsSUFBSSxDQUFDO0FBQ3BELGlCQUFLLFNBQVMsRUFBRSxRQUFRLENBQUMsRUFBQyxJQUFJLEVBQUUsTUFBSyxDQUFDLElBQUksQ0FBQztBQUMzQyxpQkFBSyxpQkFBaUIsRUFBRSxnQkFBZ0IsQ0FBQyxFQUFDLElBQUksRUFBRSxjQUFhLENBQUMsSUFBSSxDQUFDO0FBR25FLG1CQUFPLE9BQU8sS0FBSyxNQUFNLENBQUM7QUFBQSxVQUM1QjtBQUFBLFFBQ0YsR0FBRyxLQUFLLFVBQVUsSUFBSTtBQVF0QixhQUFLLFVBQVUsU0FBUyxTQUFTLEtBQUssSUFBSTtBQUN4QyxjQUFJLE9BQU87QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLFVBQVU7QUFDNUIsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixPQUFPO0FBQUEsY0FDUCxRQUFRLFdBQVc7QUFDakIscUJBQUssT0FBTyxLQUFLLEVBQUU7QUFBQSxjQUNyQjtBQUFBLFlBQ0YsQ0FBQztBQUVELG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksYUFBYyxPQUFPLE9BQU8sSUFBSSx1QkFBdUIsY0FBZSxZQUFZO0FBR3RGLGNBQUksT0FBTyxPQUFPLGFBQWE7QUFFN0IsZ0JBQUksT0FBTyxRQUFRLFVBQVU7QUFDM0IsbUJBQUssVUFBVTtBQUNmLG1CQUFLLE9BQU8sQ0FBQyxLQUFLLEdBQUcsQ0FBQztBQUFBLFlBQ3hCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sUUFBUSxVQUFVO0FBQzNCLHNCQUFNLFVBQVU7QUFDaEIsc0JBQU0sT0FBTyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBRXZCLG9CQUFJLE1BQU0sT0FBTztBQUVmLHdCQUFNLFlBQVksZUFBZTtBQUdqQyxzQkFBSSxDQUFDLE1BQU0sV0FBVyxDQUFDLE1BQU0sUUFBUSxLQUFLO0FBQ3hDLGdDQUFZLE9BQU8sVUFBVTtBQUFBLGtCQUMvQjtBQUVBLHNCQUFJLGVBQWUsV0FBVztBQUM1Qix3QkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsNEJBQU0sUUFBUSxVQUFVLGVBQWUsS0FBSyxPQUFPLElBQUksV0FBVztBQUNsRSw0QkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDRCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxvQkFDbEUsT0FBTztBQUNMLDRCQUFNLFFBQVEsWUFBWSxLQUFLLEdBQUcsQ0FBQztBQUFBLG9CQUNyQztBQUFBLGtCQUNGLE9BQU87QUFDTCwwQkFBTSxRQUFRLElBQUksZUFBZSxLQUFLLE9BQU8sSUFBSSxXQUFXO0FBQUEsa0JBQzlEO0FBQUEsZ0JBQ0Y7QUFFQSxxQkFBSyxNQUFNLFVBQVUsTUFBTSxHQUFHO0FBQUEsY0FDaEMsT0FBTztBQUNMLHVCQUFPLE1BQU07QUFBQSxjQUNmO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxpQkFBTztBQUFBLFFBQ1Q7QUFVQSxhQUFLLFVBQVUsTUFBTSxTQUFTLEdBQUcsR0FBRyxHQUFHLElBQUk7QUFDekMsY0FBSSxPQUFPO0FBR1gsY0FBSSxDQUFDLEtBQUssV0FBVztBQUNuQixtQkFBTztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsT0FBTztBQUFBLGNBQ1AsUUFBUSxXQUFXO0FBQ2pCLHFCQUFLLElBQUksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLGNBQ3RCO0FBQUEsWUFDRixDQUFDO0FBRUQsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSyxPQUFPLE1BQU0sV0FBWSxJQUFJO0FBQ2xDLGNBQUssT0FBTyxNQUFNLFdBQVksT0FBTztBQUdyQyxjQUFJLE9BQU8sT0FBTyxhQUFhO0FBRTdCLGdCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLG1CQUFLLE9BQU8sQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLFlBQ3RCLE9BQU87QUFDTCxxQkFBTyxLQUFLO0FBQUEsWUFDZDtBQUFBLFVBQ0Y7QUFHQSxjQUFJLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDOUIsbUJBQVMsSUFBRSxHQUFHLElBQUUsSUFBSSxRQUFRLEtBQUs7QUFFL0IsZ0JBQUksUUFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFbEMsZ0JBQUksT0FBTztBQUNULGtCQUFJLE9BQU8sTUFBTSxVQUFVO0FBQ3pCLHNCQUFNLE9BQU8sQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUVyQixvQkFBSSxNQUFNLE9BQU87QUFFZixzQkFBSSxDQUFDLE1BQU0sV0FBVyxNQUFNLFFBQVEsS0FBSztBQUN2QyxnQ0FBWSxPQUFPLFNBQVM7QUFBQSxrQkFDOUI7QUFFQSxzQkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsMEJBQU0sUUFBUSxVQUFVLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUNoRSwwQkFBTSxRQUFRLFVBQVUsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ2hFLDBCQUFNLFFBQVEsVUFBVSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDbEUsT0FBTztBQUNMLDBCQUFNLFFBQVEsWUFBWSxHQUFHLEdBQUcsQ0FBQztBQUFBLGtCQUNuQztBQUFBLGdCQUNGO0FBRUEscUJBQUssTUFBTSxPQUFPLE1BQU0sR0FBRztBQUFBLGNBQzdCLE9BQU87QUFDTCx1QkFBTyxNQUFNO0FBQUEsY0FDZjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBWUEsYUFBSyxVQUFVLGNBQWMsU0FBUyxHQUFHLEdBQUcsR0FBRyxJQUFJO0FBQ2pELGNBQUksT0FBTztBQUdYLGNBQUksQ0FBQyxLQUFLLFdBQVc7QUFDbkIsbUJBQU87QUFBQSxVQUNUO0FBR0EsY0FBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixpQkFBSyxPQUFPLEtBQUs7QUFBQSxjQUNmLE9BQU87QUFBQSxjQUNQLFFBQVEsV0FBVztBQUNqQixxQkFBSyxZQUFZLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxjQUM5QjtBQUFBLFlBQ0YsQ0FBQztBQUVELG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUssT0FBTyxNQUFNLFdBQVksS0FBSyxhQUFhLENBQUMsSUFBSTtBQUNyRCxjQUFLLE9BQU8sTUFBTSxXQUFZLEtBQUssYUFBYSxDQUFDLElBQUk7QUFHckQsY0FBSSxPQUFPLE9BQU8sYUFBYTtBQUU3QixnQkFBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixtQkFBSyxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxZQUM5QixPQUFPO0FBQ0wscUJBQU8sS0FBSztBQUFBLFlBQ2Q7QUFBQSxVQUNGO0FBR0EsY0FBSSxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzlCLG1CQUFTLElBQUUsR0FBRyxJQUFFLElBQUksUUFBUSxLQUFLO0FBRS9CLGdCQUFJLFFBQVEsS0FBSyxXQUFXLElBQUksQ0FBQyxDQUFDO0FBRWxDLGdCQUFJLE9BQU87QUFDVCxrQkFBSSxPQUFPLE1BQU0sVUFBVTtBQUN6QixzQkFBTSxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFFN0Isb0JBQUksTUFBTSxPQUFPO0FBRWYsc0JBQUksQ0FBQyxNQUFNLFNBQVM7QUFFbEIsd0JBQUksQ0FBQyxNQUFNLE1BQU07QUFDZiw0QkFBTSxPQUFPLEtBQUssUUFBUSxDQUFDLEdBQUcsR0FBRyxJQUFJO0FBQUEsb0JBQ3ZDO0FBRUEsZ0NBQVksT0FBTyxTQUFTO0FBQUEsa0JBQzlCO0FBRUEsc0JBQUksT0FBTyxNQUFNLFFBQVEsaUJBQWlCLGFBQWE7QUFDckQsMEJBQU0sUUFBUSxhQUFhLGVBQWUsR0FBRyxPQUFPLElBQUksV0FBVztBQUNuRSwwQkFBTSxRQUFRLGFBQWEsZUFBZSxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ25FLDBCQUFNLFFBQVEsYUFBYSxlQUFlLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxrQkFDckUsT0FBTztBQUNMLDBCQUFNLFFBQVEsZUFBZSxHQUFHLEdBQUcsQ0FBQztBQUFBLGtCQUN0QztBQUFBLGdCQUNGO0FBRUEscUJBQUssTUFBTSxlQUFlLE1BQU0sR0FBRztBQUFBLGNBQ3JDLE9BQU87QUFDTCx1QkFBTyxNQUFNO0FBQUEsY0FDZjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBRUEsaUJBQU87QUFBQSxRQUNUO0FBZ0NBLGFBQUssVUFBVSxhQUFhLFdBQVc7QUFDckMsY0FBSSxPQUFPO0FBQ1gsY0FBSSxPQUFPO0FBQ1gsY0FBSSxHQUFHLElBQUk7QUFHWCxjQUFJLENBQUMsS0FBSyxXQUFXO0FBQ25CLG1CQUFPO0FBQUEsVUFDVDtBQUdBLGNBQUksS0FBSyxXQUFXLEdBQUc7QUFFckIsbUJBQU8sS0FBSztBQUFBLFVBQ2QsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixnQkFBSSxPQUFPLEtBQUssQ0FBQyxNQUFNLFVBQVU7QUFDL0Isa0JBQUksS0FBSyxDQUFDO0FBR1Ysa0JBQUksT0FBTyxPQUFPLGFBQWE7QUFDN0Isb0JBQUksQ0FBQyxFQUFFLFlBQVk7QUFDakIsb0JBQUUsYUFBYTtBQUFBLG9CQUNiLGdCQUFnQixFQUFFO0FBQUEsb0JBQ2xCLGdCQUFnQixFQUFFO0FBQUEsb0JBQ2xCLGVBQWUsRUFBRTtBQUFBLG9CQUNqQixlQUFlLEVBQUU7QUFBQSxvQkFDakIsYUFBYSxFQUFFO0FBQUEsb0JBQ2YsYUFBYSxFQUFFO0FBQUEsb0JBQ2YsZUFBZSxFQUFFO0FBQUEsb0JBQ2pCLGNBQWMsRUFBRTtBQUFBLGtCQUNsQjtBQUFBLGdCQUNGO0FBRUEscUJBQUssY0FBYztBQUFBLGtCQUNqQixnQkFBZ0IsT0FBTyxFQUFFLFdBQVcsbUJBQW1CLGNBQWMsRUFBRSxXQUFXLGlCQUFpQixLQUFLO0FBQUEsa0JBQ3hHLGdCQUFnQixPQUFPLEVBQUUsV0FBVyxtQkFBbUIsY0FBYyxFQUFFLFdBQVcsaUJBQWlCLEtBQUs7QUFBQSxrQkFDeEcsZUFBZSxPQUFPLEVBQUUsV0FBVyxrQkFBa0IsY0FBYyxFQUFFLFdBQVcsZ0JBQWdCLEtBQUs7QUFBQSxrQkFDckcsZUFBZSxPQUFPLEVBQUUsV0FBVyxrQkFBa0IsY0FBYyxFQUFFLFdBQVcsZ0JBQWdCLEtBQUs7QUFBQSxrQkFDckcsYUFBYSxPQUFPLEVBQUUsV0FBVyxnQkFBZ0IsY0FBYyxFQUFFLFdBQVcsY0FBYyxLQUFLO0FBQUEsa0JBQy9GLGFBQWEsT0FBTyxFQUFFLFdBQVcsZ0JBQWdCLGNBQWMsRUFBRSxXQUFXLGNBQWMsS0FBSztBQUFBLGtCQUMvRixlQUFlLE9BQU8sRUFBRSxXQUFXLGtCQUFrQixjQUFjLEVBQUUsV0FBVyxnQkFBZ0IsS0FBSztBQUFBLGtCQUNyRyxjQUFjLE9BQU8sRUFBRSxXQUFXLGlCQUFpQixjQUFjLEVBQUUsV0FBVyxlQUFlLEtBQUs7QUFBQSxnQkFDcEc7QUFBQSxjQUNGO0FBQUEsWUFDRixPQUFPO0FBRUwsc0JBQVEsS0FBSyxXQUFXLFNBQVMsS0FBSyxDQUFDLEdBQUcsRUFBRSxDQUFDO0FBQzdDLHFCQUFPLFFBQVEsTUFBTSxjQUFjLEtBQUs7QUFBQSxZQUMxQztBQUFBLFVBQ0YsV0FBVyxLQUFLLFdBQVcsR0FBRztBQUM1QixnQkFBSSxLQUFLLENBQUM7QUFDVixpQkFBSyxTQUFTLEtBQUssQ0FBQyxHQUFHLEVBQUU7QUFBQSxVQUMzQjtBQUdBLGNBQUksTUFBTSxLQUFLLGFBQWEsRUFBRTtBQUM5QixtQkFBUyxJQUFFLEdBQUcsSUFBRSxJQUFJLFFBQVEsS0FBSztBQUMvQixvQkFBUSxLQUFLLFdBQVcsSUFBSSxDQUFDLENBQUM7QUFFOUIsZ0JBQUksT0FBTztBQUVULGtCQUFJLEtBQUssTUFBTTtBQUNmLG1CQUFLO0FBQUEsZ0JBQ0gsZ0JBQWdCLE9BQU8sRUFBRSxtQkFBbUIsY0FBYyxFQUFFLGlCQUFpQixHQUFHO0FBQUEsZ0JBQ2hGLGdCQUFnQixPQUFPLEVBQUUsbUJBQW1CLGNBQWMsRUFBRSxpQkFBaUIsR0FBRztBQUFBLGdCQUNoRixlQUFlLE9BQU8sRUFBRSxrQkFBa0IsY0FBYyxFQUFFLGdCQUFnQixHQUFHO0FBQUEsZ0JBQzdFLGVBQWUsT0FBTyxFQUFFLGtCQUFrQixjQUFjLEVBQUUsZ0JBQWdCLEdBQUc7QUFBQSxnQkFDN0UsYUFBYSxPQUFPLEVBQUUsZ0JBQWdCLGNBQWMsRUFBRSxjQUFjLEdBQUc7QUFBQSxnQkFDdkUsYUFBYSxPQUFPLEVBQUUsZ0JBQWdCLGNBQWMsRUFBRSxjQUFjLEdBQUc7QUFBQSxnQkFDdkUsZUFBZSxPQUFPLEVBQUUsa0JBQWtCLGNBQWMsRUFBRSxnQkFBZ0IsR0FBRztBQUFBLGdCQUM3RSxjQUFjLE9BQU8sRUFBRSxpQkFBaUIsY0FBYyxFQUFFLGVBQWUsR0FBRztBQUFBLGNBQzVFO0FBR0Esa0JBQUksU0FBUyxNQUFNO0FBQ25CLGtCQUFJLENBQUMsUUFBUTtBQUVYLG9CQUFJLENBQUMsTUFBTSxNQUFNO0FBQ2Ysd0JBQU0sT0FBTyxLQUFLLFFBQVEsQ0FBQyxHQUFHLEdBQUcsSUFBSTtBQUFBLGdCQUN2QztBQUdBLDRCQUFZLE9BQU8sU0FBUztBQUM1Qix5QkFBUyxNQUFNO0FBQUEsY0FDakI7QUFHQSxxQkFBTyxpQkFBaUIsR0FBRztBQUMzQixxQkFBTyxpQkFBaUIsR0FBRztBQUMzQixxQkFBTyxnQkFBZ0IsR0FBRztBQUMxQixxQkFBTyxnQkFBZ0IsR0FBRztBQUMxQixxQkFBTyxjQUFjLEdBQUc7QUFDeEIscUJBQU8sY0FBYyxHQUFHO0FBQ3hCLHFCQUFPLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFPLGVBQWUsR0FBRztBQUFBLFlBQzNCO0FBQUEsVUFDRjtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQVVBLGNBQU0sVUFBVSxPQUFRLDBCQUFTLFFBQVE7QUFDdkMsaUJBQU8sV0FBVztBQUNoQixnQkFBSSxPQUFPO0FBQ1gsZ0JBQUksU0FBUyxLQUFLO0FBR2xCLGlCQUFLLGVBQWUsT0FBTztBQUMzQixpQkFBSyxVQUFVLE9BQU87QUFDdEIsaUJBQUssT0FBTyxPQUFPO0FBQ25CLGlCQUFLLGNBQWMsT0FBTztBQUcxQixtQkFBTyxLQUFLLElBQUk7QUFHaEIsZ0JBQUksS0FBSyxTQUFTO0FBQ2hCLHFCQUFPLE9BQU8sS0FBSyxPQUFPO0FBQUEsWUFDNUIsV0FBVyxLQUFLLE1BQU07QUFDcEIscUJBQU8sSUFBSSxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEdBQUc7QUFBQSxZQUMvRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGLEdBQUcsTUFBTSxVQUFVLElBQUk7QUFPdkIsY0FBTSxVQUFVLFFBQVMsMEJBQVMsUUFBUTtBQUN4QyxpQkFBTyxXQUFXO0FBQ2hCLGdCQUFJLE9BQU87QUFDWCxnQkFBSSxTQUFTLEtBQUs7QUFHbEIsaUJBQUssZUFBZSxPQUFPO0FBQzNCLGlCQUFLLFVBQVUsT0FBTztBQUN0QixpQkFBSyxPQUFPLE9BQU87QUFDbkIsaUJBQUssY0FBYyxPQUFPO0FBRzFCLGdCQUFJLEtBQUssU0FBUztBQUNoQixxQkFBTyxPQUFPLEtBQUssT0FBTztBQUFBLFlBQzVCLFdBQVcsS0FBSyxNQUFNO0FBQ3BCLHFCQUFPLElBQUksS0FBSyxLQUFLLENBQUMsR0FBRyxLQUFLLEtBQUssQ0FBQyxHQUFHLEtBQUssS0FBSyxDQUFDLEdBQUcsS0FBSyxHQUFHO0FBQUEsWUFDL0QsV0FBVyxLQUFLLFNBQVM7QUFFdkIsbUJBQUssUUFBUSxXQUFXLENBQUM7QUFDekIsbUJBQUssVUFBVTtBQUNmLHFCQUFPLGVBQWUsSUFBSTtBQUFBLFlBQzVCO0FBR0EsbUJBQU8sT0FBTyxLQUFLLElBQUk7QUFBQSxVQUN6QjtBQUFBLFFBQ0YsR0FBRyxNQUFNLFVBQVUsS0FBSztBQVV4QixZQUFJLGNBQWMsU0FBUyxPQUFPLE1BQU07QUFDdEMsaUJBQU8sUUFBUTtBQUdmLGNBQUksU0FBUyxXQUFXO0FBQ3RCLGtCQUFNLFVBQVUsT0FBTyxJQUFJLGFBQWE7QUFDeEMsa0JBQU0sUUFBUSxpQkFBaUIsTUFBTSxZQUFZO0FBQ2pELGtCQUFNLFFBQVEsaUJBQWlCLE1BQU0sWUFBWTtBQUNqRCxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxnQkFBZ0IsTUFBTSxZQUFZO0FBQ2hELGtCQUFNLFFBQVEsY0FBYyxNQUFNLFlBQVk7QUFDOUMsa0JBQU0sUUFBUSxjQUFjLE1BQU0sWUFBWTtBQUM5QyxrQkFBTSxRQUFRLGdCQUFnQixNQUFNLFlBQVk7QUFDaEQsa0JBQU0sUUFBUSxlQUFlLE1BQU0sWUFBWTtBQUUvQyxnQkFBSSxPQUFPLE1BQU0sUUFBUSxjQUFjLGFBQWE7QUFDbEQsb0JBQU0sUUFBUSxVQUFVLGVBQWUsTUFBTSxLQUFLLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUM1RSxvQkFBTSxRQUFRLFVBQVUsZUFBZSxNQUFNLEtBQUssQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQzVFLG9CQUFNLFFBQVEsVUFBVSxlQUFlLE1BQU0sS0FBSyxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFBQSxZQUM5RSxPQUFPO0FBQ0wsb0JBQU0sUUFBUSxZQUFZLE1BQU0sS0FBSyxDQUFDLEdBQUcsTUFBTSxLQUFLLENBQUMsR0FBRyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBQUEsWUFDdkU7QUFFQSxnQkFBSSxPQUFPLE1BQU0sUUFBUSxpQkFBaUIsYUFBYTtBQUNyRCxvQkFBTSxRQUFRLGFBQWEsZUFBZSxNQUFNLGFBQWEsQ0FBQyxHQUFHLE9BQU8sSUFBSSxXQUFXO0FBQ3ZGLG9CQUFNLFFBQVEsYUFBYSxlQUFlLE1BQU0sYUFBYSxDQUFDLEdBQUcsT0FBTyxJQUFJLFdBQVc7QUFDdkYsb0JBQU0sUUFBUSxhQUFhLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxPQUFPLElBQUksV0FBVztBQUFBLFlBQ3pGLE9BQU87QUFDTCxvQkFBTSxRQUFRLGVBQWUsTUFBTSxhQUFhLENBQUMsR0FBRyxNQUFNLGFBQWEsQ0FBQyxHQUFHLE1BQU0sYUFBYSxDQUFDLENBQUM7QUFBQSxZQUNsRztBQUFBLFVBQ0YsT0FBTztBQUNMLGtCQUFNLFVBQVUsT0FBTyxJQUFJLG1CQUFtQjtBQUM5QyxrQkFBTSxRQUFRLElBQUksZUFBZSxNQUFNLFNBQVMsT0FBTyxJQUFJLFdBQVc7QUFBQSxVQUN4RTtBQUVBLGdCQUFNLFFBQVEsUUFBUSxNQUFNLEtBQUs7QUFHakMsY0FBSSxDQUFDLE1BQU0sU0FBUztBQUNsQixrQkFBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLLE1BQU0sS0FBSyxJQUFJO0FBQUEsVUFDM0Q7QUFBQSxRQUNGO0FBQUEsTUFDRixHQUFHO0FBQUE7QUFBQTs7O0FDL3FHSCxNQUFBQyxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sV0FBVztBQUNqQixNQUFNLG9CQUFvQjtBQUMxQixNQUFNLG9CQUFvQjtBQUUxQixNQUFNLFNBQStCO0FBQUEsSUFDMUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQWEsS0FBSyxNQUFNLFdBQVcsSUFBSTtBQUFBO0FBQUEsTUFDdkMsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixnQkFBZ0I7QUFBQSxNQUNoQixhQUFhLEtBQUssTUFBTSxXQUFXLEdBQUk7QUFBQTtBQUFBLE1BQ3ZDLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGtCQUFrQjtBQUFBLE1BQ2xCLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sZ0JBQWdCO0FBQUEsTUFDaEIsYUFBYSxLQUFLLE1BQU0sV0FBVyxHQUFJO0FBQUE7QUFBQSxNQUN2QyxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixrQkFBa0I7QUFBQSxNQUNsQixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGdCQUFnQjtBQUFBLE1BQ2hCLGFBQWEsS0FBSyxNQUFNLFdBQVcsSUFBSTtBQUFBO0FBQUEsTUFDdkMsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2Isa0JBQWtCO0FBQUEsTUFDbEIsVUFBVTtBQUFBLElBQ1o7QUFBQSxFQUNGO0FBRU8sTUFBTSxZQUF3QztBQUFBLElBQ25ELElBQUksT0FBTyxDQUFDO0FBQUEsSUFDWixJQUFJLE9BQU8sQ0FBQztBQUFBLElBQ1osSUFBSSxPQUFPLENBQUM7QUFBQSxJQUNaLElBQUksT0FBTyxDQUFDO0FBQUEsRUFDZDtBQUVPLFdBQVMsZUFBZSxjQUE4QjtBQUMzRCxVQUFNLFVBQVUsS0FBSyxJQUFJLG1CQUFtQixLQUFLLElBQUksbUJBQW1CLFlBQVksQ0FBQztBQUNyRixXQUFPLFdBQVc7QUFBQSxFQUNwQjtBQUVPLFdBQVMsYUFBYSxjQUE4QjtBQUV6RCxXQUFPLE1BQU0sS0FBSyxJQUFJLG1CQUFtQixZQUFZO0FBQUEsRUFDdkQ7QUFFTyxXQUFTLGdCQUFnQixjQUFzQixnQkFBZ0M7QUFDcEYsV0FBTyxLQUFLLElBQUksR0FBRyxlQUFlLFlBQVksSUFBSSxjQUFjO0FBQUEsRUFDbEU7QUFFTyxXQUFTLGlCQUFpQixjQUFzQixnQkFBaUM7QUFDdEYsV0FBTyxlQUFlLFlBQVksS0FBSztBQUFBLEVBQ3pDO0FBY08sV0FBUyxrQkFBa0IsSUFBMkI7QUFDM0QsUUFBSSxJQUFJO0FBQ1IsUUFBSSxJQUFJO0FBQ1IsUUFBSSxJQUFJO0FBQ1IsUUFBSSxPQUFPO0FBRVgsUUFBSSxLQUFLLEtBQUs7QUFFWixZQUFNLEtBQUssS0FBSyxPQUFPO0FBQ3ZCLFVBQUksT0FBTyxJQUFJO0FBQ2YsVUFBSSxPQUFPLElBQUk7QUFDZixVQUFJO0FBQ0osYUFBTztBQUFBLElBQ1QsV0FBVyxLQUFLLEtBQUs7QUFFbkIsWUFBTSxLQUFLLEtBQUssT0FBTztBQUN2QixVQUFJLE9BQU8sSUFBSTtBQUNmLFVBQUksTUFBTyxJQUFJO0FBQ2YsVUFBSTtBQUNKLGFBQU87QUFBQSxJQUNULFdBQVcsS0FBSyxLQUFLO0FBQ25CLFdBQUssTUFBTSxPQUFPLE1BQU07QUFDeEIsVUFBSTtBQUNKLFVBQUk7QUFDSixhQUFPO0FBQUEsSUFDVCxXQUFXLEtBQUssS0FBSztBQUNuQixVQUFJO0FBQ0osV0FBSyxLQUFLLFFBQVEsTUFBTTtBQUN4QixVQUFJO0FBQ0osYUFBTyxLQUFLLE1BQU0sU0FBUztBQUFBLElBQzdCLFdBQVcsS0FBSyxLQUFLO0FBQ25CLFVBQUk7QUFDSixVQUFJO0FBQ0osV0FBSyxNQUFNLE9BQU8sTUFBTTtBQUN4QixhQUFPO0FBQUEsSUFDVCxXQUFXLEtBQUssS0FBSztBQUNuQixXQUFLLEtBQUssUUFBUSxNQUFNO0FBQ3hCLFVBQUk7QUFDSixVQUFJO0FBQ0osYUFBTyxLQUFLLE1BQU0sVUFBVTtBQUFBLElBQzlCLFdBQVcsS0FBSyxLQUFLO0FBQ25CLFVBQUk7QUFDSixXQUFLLE1BQU0sT0FBTyxNQUFNO0FBQ3hCLFVBQUk7QUFDSixhQUFPLEtBQUssTUFBTSxXQUFXO0FBQUEsSUFDL0IsT0FBTztBQUNMLFVBQUk7QUFDSixVQUFJO0FBQ0osVUFBSTtBQUNKLGFBQU87QUFBQSxJQUNUO0FBRUEsVUFBTSxLQUFLLEtBQUssTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSSxHQUFHO0FBQ3ZELFVBQU0sS0FBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUksR0FBRztBQUN2RCxVQUFNLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJLEdBQUc7QUFDdkQsVUFBTSxNQUFPLE1BQU0sS0FBTyxNQUFNLElBQUs7QUFDckMsVUFBTSxNQUFNLE9BQU8sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFO0FBRW5DLFdBQU8sRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxLQUFLLEtBQUssS0FBSztBQUFBLEVBQy9DOzs7QUNqSkEsc0JBQTZCO0FBSTdCLE1BQU0sa0JBQU4sTUFBc0I7QUFBQSxJQUNaLE1BQW1CO0FBQUEsSUFDbkIsTUFBcUMsQ0FBQztBQUFBLElBQ3RDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxJQUVmLE9BQWE7QUFDbEIsVUFBSSxLQUFLLElBQUs7QUFFZCxXQUFLLE1BQU0sSUFBSSxtQkFBSztBQUFBLFFBQ2xCLEtBQUssQ0FBQyxrQ0FBa0M7QUFBQSxRQUN4QyxNQUFNO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBRUQsWUFBTSxVQUF3RDtBQUFBLFFBQzVELE9BQU8sRUFBRSxLQUFLLDBCQUEwQixLQUFLLEtBQUs7QUFBQSxRQUNsRCxPQUFPLEVBQUUsS0FBSywwQkFBMEIsS0FBSyxLQUFLO0FBQUEsUUFDbEQsWUFBWSxFQUFFLEtBQUssK0JBQStCLEtBQUssS0FBSztBQUFBLFFBQzVELFVBQVUsRUFBRSxLQUFLLDZCQUE2QixLQUFLLEtBQUs7QUFBQSxRQUN4RCxVQUFVLEVBQUUsS0FBSyw2QkFBNkIsS0FBSyxLQUFLO0FBQUEsUUFDeEQsY0FBYyxFQUFFLEtBQUssaUNBQWlDLEtBQUssS0FBSztBQUFBLFFBQ2hFLFFBQVEsRUFBRSxLQUFLLDJCQUEyQixLQUFLLElBQUk7QUFBQSxNQUNyRDtBQUVBLE1BQUMsT0FBTyxLQUFLLE9BQU8sRUFBZSxRQUFRLENBQUMsUUFBUTtBQUNsRCxhQUFLLElBQUksR0FBRyxJQUFJLElBQUksbUJBQUs7QUFBQSxVQUN2QixLQUFLLENBQUMsUUFBUSxHQUFHLEVBQUUsR0FBRztBQUFBLFVBQ3RCLFFBQVEsUUFBUSxHQUFHLEVBQUU7QUFBQSxVQUNyQixTQUFTO0FBQUEsUUFDWCxDQUFDO0FBQUEsTUFDSCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFdBQUssS0FBSztBQUNWLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsYUFBSyxXQUFXO0FBQ2hCLFlBQUk7QUFDRixjQUFJLHFCQUFPLE9BQU8scUJBQU8sSUFBSSxVQUFVLGFBQWE7QUFDbEQsaUJBQUsscUJBQU8sSUFBSSxPQUFPO0FBQUEsVUFDekI7QUFBQSxRQUNGLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUNBLFVBQUksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLFFBQVEsS0FBSyxDQUFDLEtBQUssT0FBTztBQUNsRCxhQUFLLElBQUksS0FBSztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxRQUFRLENBQUMsS0FBSztBQUNuQiwyQkFBTyxLQUFLLEtBQUssS0FBSztBQUN0QixVQUFJLENBQUMsS0FBSyxTQUFTLEtBQUssWUFBWSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksUUFBUSxHQUFHO0FBQ25FLGFBQUssSUFBSSxLQUFLO0FBQUEsTUFDaEI7QUFDQSxhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxLQUFLLEtBQWEsT0FBTyxHQUFXO0FBQ3pDLFVBQUksS0FBSyxTQUFTLENBQUMsS0FBSyxTQUFVO0FBQ2xDLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRztBQUMxQixVQUFJLENBQUMsTUFBTztBQUVaLFVBQUksUUFBUSxTQUFTO0FBQ25CLGNBQU0sTUFBTSxZQUFZLElBQUk7QUFDNUIsWUFBSSxNQUFNLEtBQUssY0FBYyxHQUFJO0FBQ2pDLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBRUEsWUFBTSxLQUFLLE1BQU0sS0FBSztBQUN0QixVQUFJLFNBQVMsR0FBSztBQUNoQixjQUFNLEtBQUssTUFBTSxFQUFFO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLE1BQU0sV0FBVyxJQUFJLGdCQUFnQjs7O0FDeEY1QyxNQUFNLGNBQWMsb0JBQUksSUFBb0I7QUFDNUMsTUFBTSxpQkFBaUI7QUFFdkIsaUJBQXNCLGdCQUFpQztBQUNyRCxRQUFJO0FBQ0YsWUFBTSxZQUFZLE9BQU8sWUFBWTtBQUNyQyxVQUFJLFdBQVcsS0FBSztBQUNsQixjQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUM3QixVQUFVLElBQUksY0FBYztBQUFBLFVBQzVCLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxjQUFNLFNBQVMsT0FBTyxHQUFHO0FBQ3pCLFlBQUksT0FBTyxTQUFTLE1BQU0sS0FBSyxTQUFTLEVBQUcsUUFBTyxLQUFLLE1BQU0sTUFBTTtBQUFBLE1BQ3JFO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUVBLFFBQUk7QUFDRixZQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsY0FBYztBQUN0RCxVQUFJLFFBQVEsTUFBTTtBQUNoQixjQUFNLFNBQVMsT0FBTyxHQUFHO0FBQ3pCLFlBQUksT0FBTyxTQUFTLE1BQU0sS0FBSyxTQUFTLEVBQUcsUUFBTyxLQUFLLE1BQU0sTUFBTTtBQUFBLE1BQ3JFO0FBQUEsSUFDRixRQUFRO0FBQ04sWUFBTSxNQUFNLFlBQVksSUFBSSxjQUFjO0FBQzFDLFVBQUksS0FBSztBQUNQLGNBQU0sU0FBUyxPQUFPLEdBQUc7QUFDekIsWUFBSSxPQUFPLFNBQVMsTUFBTSxLQUFLLFNBQVMsRUFBRyxRQUFPLEtBQUssTUFBTSxNQUFNO0FBQUEsTUFDckU7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLGNBQWMsT0FBcUI7QUFDakQsVUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDM0MsZ0JBQVksSUFBSSxnQkFBZ0IsT0FBTyxLQUFLLENBQUM7QUFFN0MsUUFBSTtBQUNGLFlBQU0sWUFBWSxPQUFPLFlBQVk7QUFDckMsVUFBSSxXQUFXLEtBQUs7QUFDbEIsYUFBSyxVQUFVLElBQUksZ0JBQWdCLEtBQUs7QUFDeEM7QUFBQSxNQUNGO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUVBLFFBQUk7QUFDRixhQUFPLGFBQWEsUUFBUSxnQkFBZ0IsT0FBTyxLQUFLLENBQUM7QUFBQSxJQUMzRCxRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7OztBSHVDTyxNQUFNLFdBQU4sY0FBdUIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDakMsU0FBcUI7QUFBQSxJQUNyQixRQUFRO0FBQUEsSUFDUixZQUFZO0FBQUEsSUFDWixRQUFRO0FBQUEsSUFDUixVQUFVO0FBQUEsSUFDVixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUE7QUFBQSxJQUdULFVBQW1CO0FBQUEsSUFDbkIsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBO0FBQUEsSUFHZixZQUFZO0FBQUEsSUFDWixpQkFBaUI7QUFBQSxJQUNqQixlQUFlO0FBQUEsSUFDZixhQUFhO0FBQUEsSUFDYixtQkFBbUI7QUFBQTtBQUFBLElBR25CLGFBQXlCO0FBQUEsSUFDekIsYUFBYTtBQUFBO0FBQUEsSUFHYixVQUEwQixDQUFDO0FBQUEsSUFDM0IsWUFBNkIsQ0FBQztBQUFBLElBQzlCLFNBQXdCLENBQUM7QUFBQSxJQUN6QixTQUF1QixDQUFDO0FBQUEsSUFDeEIsU0FBd0IsQ0FBQztBQUFBLElBQ3pCLFNBQTBCLENBQUM7QUFBQSxJQUUzQixpQkFBaUI7QUFBQSxJQUNqQixtQkFBbUI7QUFBQSxJQUNuQixlQUFlO0FBQUEsSUFDZixVQUFVO0FBQUEsSUFDVixtQkFBbUI7QUFBQSxJQUNuQixpQkFBaUI7QUFBQTtBQUFBLElBR2pCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQSxhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFdBQVcsQ0FBQztBQUFBLElBQzNCO0FBQUEsSUFFTyxpQkFBaUIsSUFBdUM7QUFDN0QsV0FBSyxnQkFBZ0I7QUFDckIsU0FBRyxLQUFLLFlBQVksQ0FBQztBQUFBLElBQ3ZCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLEtBQUssTUFBTSxpQkFBaUIsc0NBQXNDO0FBQ3ZFLFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUFBLElBQ2pFO0FBQUEsSUFFTyxPQUFhO0FBQ2xCLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssVUFBVTtBQUNmLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssVUFBVTtBQUNmLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUNwQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVUsQ0FBQztBQUNoQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxTQUFTLENBQUM7QUFDZixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssVUFBVTtBQUNmLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxjQUFjLEVBQUUsS0FBSyxDQUFDLFFBQVE7QUFDakMsWUFBSSxNQUFNLEtBQUssV0FBVztBQUN4QixlQUFLLFlBQVk7QUFDakIsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGVBQWUsRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsQ0FBQztBQUNuRixXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFDaEQsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBRWhELFdBQUssY0FBYyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsZUFBZSxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxDQUFDO0FBRXZGLFdBQUssUUFBUSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQztBQUMzQyxXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFFaEQsV0FBSyxrQkFBa0IsS0FBSyxJQUN6QixLQUFLLEdBQUcsR0FBRyxtQ0FBZ0M7QUFBQSxRQUMxQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxpQkFBaUI7QUFBQSxRQUNqQixTQUFTLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3hCLENBQUMsRUFDQSxTQUFTLENBQUM7QUFFYixXQUFLLGtCQUFrQixLQUFLLElBQ3pCLEtBQUssR0FBRyxHQUFHLE1BQU07QUFBQSxRQUNoQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxnQkFBZ0IsS0FBSyxJQUN2QixLQUFLLEdBQUcsR0FBRyxvQkFBZTtBQUFBLFFBQ3pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxDQUFDLEVBQ2hCLFNBQVMsRUFBRTtBQUVkLFdBQUssb0JBQW9CLEtBQUssSUFDM0IsS0FBSyxHQUFHLEdBQUcsU0FBUztBQUFBLFFBQ25CLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxDQUFDLEVBQ2hCLFNBQVMsRUFBRTtBQUVkLFdBQUssbUJBQW1CLEtBQUssSUFDMUIsS0FBSyxHQUFHLEdBQUcsOEJBQTJCO0FBQUEsUUFDckMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxhQUFhLEtBQUssTUFBTSxRQUFRO0FBQ3JDLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFFL0MsV0FBSyxPQUFPLEtBQUssY0FBQUEsUUFBTyxPQUFPLE9BQU8sVUFBVSxNQUFNO0FBQ3BELGFBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFDaEQsYUFBSyxZQUFZO0FBQ2pCLGFBQUssWUFBWTtBQUFBLE1BQ25CLENBQUM7QUFHRCxXQUFLLFlBQVksTUFBTSxJQUFJO0FBQzNCLFdBQUssWUFBWSxNQUFNLElBQUk7QUFFM0IsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixVQUFJLEtBQUssU0FBUyxLQUFLLE1BQU0sVUFBVTtBQUNyQyxhQUFLLGFBQWEsS0FBSyxNQUFNLFFBQVE7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGFBQWEsVUFBcUM7QUFDeEQsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsS0FBSztBQUN0QyxZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssU0FBUyxNQUFNO0FBQ3ZDLFlBQU0sVUFBVSxLQUFLLE9BQU8sS0FBSztBQUVqQyxZQUFNLFVBQVUsVUFBVSxLQUFLO0FBQy9CLFlBQU0sU0FBUyxTQUFTLGVBQWUsY0FBYztBQUNyRCxZQUFNLGVBQWUsU0FBUyxPQUFPLHNCQUFzQixFQUFFLFNBQVM7QUFDdEUsWUFBTSxlQUNKLEtBQUssTUFBTSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLEtBQUssSUFBSSxLQUFLLElBQUksR0FBSSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSTtBQUNqRyxZQUFNLFFBQVEsZUFBZSxLQUFLLGdCQUFnQixVQUFVLEtBQUssTUFBTTtBQUN2RSxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLO0FBRXJDLFlBQU0sYUFBYTtBQUNuQixZQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksU0FBUyxVQUFVLE9BQU8sS0FBSztBQUM3RCxZQUFNLFlBQVksVUFBVSxJQUFJO0FBQ2hDLFlBQU0sYUFBYSxXQUFXO0FBQzlCLFlBQU0sZ0JBQWdCLFNBQVMsVUFBVSxJQUFJO0FBQzdDLFlBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxnQkFBZ0IsVUFBVTtBQUN4RCxZQUFNLGNBQWMsYUFBYSxXQUFXO0FBRTVDLFlBQU0sYUFBYSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksQ0FBQztBQUN0RCxZQUFNLGNBQWM7QUFDcEIsWUFBTSxlQUFlLElBQUk7QUFDekIsWUFBTSxXQUFXLGVBQWU7QUFFaEMsWUFBTSxTQUFTLGNBQWMsV0FBVztBQUN4QyxZQUFNLFNBQVM7QUFDZixZQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU8sV0FBVyxPQUFRLEdBQUcsQ0FBQztBQUN6RSxZQUFNLFVBQVUsU0FBUyxLQUFLO0FBQzlCLFlBQU0sVUFBVTtBQUVoQixZQUFNLFdBQVcsY0FBYyxXQUFXO0FBQzFDLFlBQU0sYUFBYSxjQUFjLFdBQVc7QUFDNUMsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLFdBQVcsSUFBSTtBQUMzQyxZQUFNLFlBQVksY0FBYyxTQUFTO0FBRXpDLFdBQUssU0FBUztBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxTQUFTLGNBQWMsV0FBVztBQUFBLFFBQ2xDLFNBQVMsV0FBVztBQUFBLE1BQ3RCO0FBR0EsVUFBSSxLQUFLLFNBQVM7QUFDaEIsY0FBTSxTQUFTLElBQUk7QUFDbkIsY0FBTSxVQUFVLFdBQVcsTUFBTTtBQUNqQyxjQUFNLFVBQVUsS0FBSyxJQUFJLFFBQVEsTUFBTTtBQUN2QyxhQUFLLFFBQVEsU0FBUyxPQUFPLEVBQUUsWUFBWSxJQUFJLEtBQUssV0FBVyxJQUFJO0FBQUEsTUFDckU7QUFFQSxVQUFJLEtBQUssYUFBYTtBQUNwQixhQUFLLFlBQVksWUFBWSxRQUFRLE1BQU0sRUFBRSxTQUFTLFVBQVU7QUFBQSxNQUNsRTtBQUVBLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxnQkFBZ0IsWUFBWSxVQUFVLEtBQUssSUFBSSxXQUFXLEVBQUU7QUFDakUsYUFBSyxnQkFBZ0IsV0FBVyxXQUFXLEVBQUU7QUFBQSxNQUMvQztBQUVBLFVBQUksS0FBSyxpQkFBaUI7QUFDeEIsYUFBSyxnQkFBZ0IsWUFBWSxVQUFVLFdBQVc7QUFDdEQsYUFBSyxnQkFBZ0IsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUFBLE1BQzVEO0FBRUEsVUFBSSxLQUFLLGVBQWU7QUFDdEIsYUFBSyxjQUFjLFlBQVksVUFBVSxZQUFZLFNBQVMsQ0FBQztBQUMvRCxhQUFLLGNBQWMsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUFBLE1BQzFEO0FBRUEsVUFBSSxLQUFLLG1CQUFtQjtBQUMxQixhQUFLLGtCQUFrQixZQUFZLFlBQVksWUFBWSxTQUFTLENBQUM7QUFDckUsYUFBSyxrQkFBa0IsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUFBLE1BQzlEO0FBRUEsVUFBSSxLQUFLLGtCQUFrQjtBQUN6QixjQUFNLGNBQWMsV0FBVyxjQUFjO0FBQzdDLGFBQUssaUJBQWlCLFlBQVksWUFBWSxjQUFjLFVBQVUsS0FBSyxHQUFHO0FBQzlFLGFBQUssaUJBQWlCLFlBQVksVUFBVSxTQUFTLE1BQU07QUFBQSxNQUM3RDtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sYUFBYSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxXQUFXLElBQUksQ0FBQztBQUM3RCxVQUFFLFlBQVksYUFBYTtBQUMzQixVQUFFLE9BQU8sU0FBUyxFQUFFLFNBQVM7QUFDN0IsVUFBRSxPQUFPLFlBQVksRUFBRSxRQUFRLEdBQUcsVUFBVSxFQUFFLFFBQVEsS0FBSyxJQUFJLElBQUksV0FBVyxVQUFVLEVBQUUsQ0FBQztBQUFBLE1BQzdGO0FBQUEsSUFDRjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsZUFBUyxrQkFBa0I7QUFDM0IsZUFBUyxLQUFLLFVBQVU7QUFDeEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxVQUFVO0FBQ2YsV0FBSyxRQUFRO0FBQ2IsV0FBSyxZQUFZO0FBQ2pCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUNwQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssYUFBYTtBQUNsQixXQUFLLFVBQVUsQ0FBQztBQUNoQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxZQUFZO0FBQ2pCLFdBQUssWUFBWTtBQUNqQixXQUFLLFlBQVksTUFBTSxJQUFJO0FBQzNCLFdBQUssWUFBWSxNQUFNLElBQUk7QUFDM0IsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLGNBQW9CO0FBQ3pCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxTQUFTLElBQW1CO0FBQ2pDLFVBQUksQ0FBQyxVQUFVLEVBQUUsRUFBRztBQUNwQixVQUFJLEtBQUssWUFBWSxJQUFJO0FBQ3ZCLGFBQUssVUFBVTtBQUNmLGlCQUFTLEtBQUssWUFBWSxJQUFJO0FBQzlCLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBRU8sY0FBYyxJQUFrQjtBQUNyQyxZQUFNLFVBQVUsS0FBSyxNQUFNLEtBQUssSUFBSSxtQkFBbUIsS0FBSyxJQUFJLG1CQUFtQixFQUFFLENBQUMsQ0FBQztBQUN2RixVQUFJLFlBQVksS0FBSyxjQUFjO0FBQ2pDLGFBQUssZUFBZTtBQUNwQixhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQWEsS0FBbUI7QUFDckMsWUFBTSxVQUFVLEtBQUssTUFBTSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxHQUFHLENBQUMsQ0FBQztBQUMxRCxVQUFJLFlBQVksS0FBSyxjQUFjO0FBQ2pDLGFBQUssZUFBZTtBQUNwQixhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFlBQXFCO0FBQzFCLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxZQUFZLElBQUssUUFBTztBQUU5RCxXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFDdEIsZUFBUyxLQUFLLE9BQU87QUFHckIsWUFBTSxTQUFTLENBQUMsR0FBRyxLQUFLLE1BQU0sRUFBRSxLQUFLLENBQUMsR0FBRyxNQUFNLEVBQUUsUUFBUSxFQUFFLEtBQUs7QUFDaEUsWUFBTSxVQUFVLE9BQU8sTUFBTSxHQUFHLEtBQUssSUFBSSxHQUFHLE9BQU8sTUFBTSxDQUFDO0FBRTFELFVBQUksUUFBUSxXQUFXLEdBQUc7QUFDeEIsY0FBTSxLQUFLLEtBQUssT0FBTyxRQUFRO0FBQy9CLGNBQU0sS0FBSyxLQUFLLE9BQU8sV0FBVztBQUNsQyxhQUFLLE9BQU8sS0FBSyxFQUFFLFNBQVMsSUFBSSxTQUFTLElBQUksTUFBTSxNQUFNLFNBQVMsS0FBSyxDQUFDO0FBQ3hFLGFBQUssV0FBVyxJQUFJLElBQUksU0FBVSxFQUFFO0FBQUEsTUFDdEMsT0FBTztBQUNMLG1CQUFXLFVBQVUsU0FBUztBQUM1QixnQkFBTSxLQUFLLE9BQU8sT0FBTztBQUN6QixnQkFBTSxLQUFLLE9BQU8sT0FBTztBQUN6QixlQUFLLE9BQU8sS0FBSyxFQUFFLFNBQVMsSUFBSSxTQUFTLElBQUksTUFBTSxNQUFNLFNBQVMsS0FBSyxDQUFDO0FBQ3hFLGVBQUssV0FBVyxJQUFJLElBQUksU0FBVSxFQUFFO0FBQ3BDLGVBQUssV0FBVyxJQUFJLElBQUksVUFBVSxFQUFFO0FBRXBDLGVBQUssV0FBVztBQUNoQixlQUFLLFNBQVM7QUFDZCxnQkFBTSxhQUFhLFVBQVUsS0FBSyxPQUFPLEVBQUU7QUFDM0MsZ0JBQU0sTUFBTSxLQUFLLE1BQU0sT0FBTyxTQUFTLGFBQWEsS0FBSyxJQUFJLEtBQUssS0FBSyxRQUFRLEVBQUUsQ0FBQztBQUNsRixlQUFLLFNBQVM7QUFDZCxjQUFJLEtBQUssUUFBUSxLQUFLLFdBQVc7QUFDL0IsaUJBQUssWUFBWSxLQUFLO0FBQ3RCLDBCQUFjLEtBQUssU0FBUztBQUFBLFVBQzlCO0FBRUEsZUFBSyxnQkFBZ0IsSUFBSSxLQUFLLElBQUksSUFBSSxHQUFHLEVBQUU7QUFDM0MsaUJBQU8sT0FBTyxRQUFRO0FBQ3RCLGVBQUssU0FBUyxLQUFLLE9BQU8sT0FBTyxDQUFDLE1BQU0sRUFBRSxPQUFPLE9BQU8sRUFBRTtBQUFBLFFBQzVEO0FBQUEsTUFDRjtBQUdBLFdBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBQ2xDLFVBQUk7QUFDRixrQkFBVSxVQUFVLEVBQUU7QUFBQSxNQUN4QixRQUFRO0FBQUEsTUFFUjtBQUVBLFdBQUssVUFBVTtBQUNmLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxjQUEyQjtBQUNoQyxZQUFNLFFBQVEsVUFBVSxLQUFLLE9BQU87QUFDcEMsWUFBTSxNQUFNLGVBQWUsS0FBSyxZQUFZO0FBQzVDLFlBQU0sUUFBUSxpQkFBaUIsS0FBSyxjQUFjLE1BQU0sY0FBYztBQUN0RSxZQUFNLE9BQU8sZ0JBQWdCLEtBQUssY0FBYyxNQUFNLGNBQWM7QUFDcEUsWUFBTSxpQkFBaUIsU0FBUyxLQUFLLGVBQWUsS0FBSyxDQUFDLEtBQUs7QUFDL0QsWUFBTSxZQUFZLGlCQUNkLEtBQUssTUFBTSxLQUFLLGVBQWUsT0FBTyxNQUFNLGdCQUFnQixJQUM1RDtBQUVKLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUs7QUFBQSxRQUNoQixPQUFPLEtBQUs7QUFBQSxRQUNaLFNBQVMsS0FBSztBQUFBLFFBQ2QsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLGNBQWMsS0FBSztBQUFBLFFBQ25CLGNBQWMsS0FBSztBQUFBLFFBQ25CLGdCQUFnQixPQUFPLElBQUksUUFBUSxDQUFDLENBQUM7QUFBQSxRQUNyQyxnQkFBZ0IsTUFBTTtBQUFBLFFBQ3RCLGlCQUFpQixPQUFPLEtBQUssUUFBUSxDQUFDLENBQUM7QUFBQSxRQUN2QyxnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxRQUNoQixXQUFXLEtBQUssTUFBTSxLQUFLLFNBQVM7QUFBQSxRQUNwQyxjQUFjLEtBQUssTUFBTSxLQUFLLFlBQVk7QUFBQSxRQUMxQyxZQUFZLEtBQUs7QUFBQSxRQUNqQixZQUFZLEtBQUs7QUFBQSxRQUNqQixZQUFZLE9BQU8sS0FBSyxXQUFXLFFBQVEsQ0FBQyxDQUFDO0FBQUEsUUFDN0MsYUFBYSxLQUFLLE9BQU87QUFBQSxRQUN6QixPQUFPLFNBQVMsUUFBUTtBQUFBLFFBQ3hCLFFBQVE7QUFBQSxVQUNOLE9BQU8sS0FBSztBQUFBLFVBQ1osY0FBYyxLQUFLO0FBQUEsVUFDbkIsY0FBYyxLQUFLO0FBQUEsVUFDbkIsV0FBVyxLQUFLLE1BQU0sS0FBSyxTQUFTO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFVBQUksS0FBSyxPQUFRO0FBQ2pCLFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxRQUFRLEdBQUk7QUFDdEMsV0FBSyxZQUFZLEVBQUU7QUFDbkIsV0FBSyxlQUFlLEVBQUU7QUFDdEIsV0FBSyxVQUFVO0FBRWYsV0FBSyxjQUFjO0FBQ25CLFVBQUksS0FBSyxjQUFjLE1BQU07QUFDM0IsYUFBSyxhQUFhO0FBQ2xCLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQUEsSUFDRjtBQUFBLElBRU8sSUFBSSxTQUF1QjtBQUNoQyxZQUFNLE9BQU8sSUFBSTtBQUNqQixVQUFJLFlBQVksS0FBSyxJQUFJLEdBQUcsT0FBTztBQUNuQyxhQUFPLFlBQVksR0FBRztBQUNwQixjQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUztBQUNuQyxhQUFLLGVBQWUsRUFBRTtBQUN0QixxQkFBYTtBQUFBLE1BQ2Y7QUFDQSxXQUFLLFVBQVU7QUFDZixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsWUFBWSxJQUFrQjtBQUNwQyxVQUFJLE9BQU8sY0FBYyxlQUFlLENBQUMsVUFBVSxZQUFhO0FBQ2hFLFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxLQUFLLE9BQU8sQ0FBQztBQUNuQixVQUFJLENBQUMsR0FBSTtBQUVULFdBQUssYUFBYSxLQUFLLElBQUksR0FBRyxLQUFLLGFBQWEsRUFBRTtBQUNsRCxZQUFNLE1BQU0sR0FBRyxLQUFLLENBQUMsS0FBSztBQUMxQixZQUFNLE1BQU0sR0FBRyxLQUFLLENBQUMsS0FBSztBQUUxQixVQUFJLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUN4QixhQUFLLGNBQWMsS0FBSyxlQUFlLE1BQU0sTUFBTSxFQUFFO0FBQUEsTUFDdkQ7QUFDQSxVQUFJLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUN4QixhQUFLLGFBQWEsS0FBSyxlQUFlLE1BQU0sS0FBSyxFQUFFO0FBQUEsTUFDckQ7QUFFQSxVQUFJLEtBQUssY0FBYyxHQUFHO0FBQ3hCLFlBQUksR0FBRyxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQzFCLGNBQUksS0FBSyxXQUFXLFdBQVcsS0FBSyxXQUFXLFlBQVk7QUFDekQsaUJBQUssVUFBVTtBQUFBLFVBQ2pCLE9BQU87QUFDTCxpQkFBSyxVQUFVO0FBQUEsVUFDakI7QUFDQSxlQUFLLGFBQWE7QUFBQSxRQUNwQixXQUFXLEdBQUcsUUFBUSxDQUFDLEdBQUcsV0FBVyxHQUFHLFFBQVEsQ0FBQyxHQUFHLFNBQVM7QUFDM0QsZ0JBQU0sTUFBTSxPQUFPLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLE9BQU87QUFDekQsZ0JBQU0sTUFBTSxHQUFHLFFBQVEsQ0FBQyxHQUFHLFVBQVUsSUFBSTtBQUN6QyxnQkFBTSxPQUFPLFFBQVEsTUFBTSxNQUFNLE9BQU8sVUFBVSxPQUFPLE1BQU07QUFDL0QsZUFBSyxTQUFTLEtBQUssRUFBRTtBQUNyQixlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFlLElBQWtCO0FBQ3ZDLFdBQUssV0FBVztBQUNoQixXQUFLLG1CQUFtQixLQUFLLElBQUksR0FBRyxLQUFLLG1CQUFtQixFQUFFO0FBQzlELFdBQUssaUJBQWlCLEtBQUssSUFBSSxHQUFHLEtBQUssaUJBQWlCLEVBQUU7QUFFMUQsWUFBTSxRQUFRLFVBQVUsS0FBSyxPQUFPO0FBQ3BDLFlBQU0sUUFBUSxpQkFBaUIsS0FBSyxjQUFjLE1BQU0sY0FBYztBQUN0RSxZQUFNLE9BQU8sZ0JBQWdCLEtBQUssY0FBYyxNQUFNLGNBQWM7QUFDcEUsWUFBTSxZQUFZLGtCQUFrQixLQUFLLFlBQVk7QUFHckQsVUFBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGVBQWUsVUFBVSxLQUFLLGNBQWMsR0FBRztBQUN0RCxlQUFLLGFBQWE7QUFDbEIsZUFBSyxhQUFhO0FBQ2xCLG1CQUFTLEtBQUssWUFBWTtBQUMxQixlQUFLLFVBQVU7QUFBQSxRQUNqQixXQUFXLEtBQUssZUFBZSxhQUFhLEtBQUssY0FBYyxHQUFHO0FBQ2hFLGVBQUssYUFBYTtBQUNsQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxVQUFVO0FBQUEsUUFDakIsV0FBVyxLQUFLLGVBQWUsWUFBWSxLQUFLLGNBQWMsR0FBRztBQUMvRCxlQUFLLGFBQWE7QUFDbEIsZUFBSyxhQUFhLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDdkMsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFFQSxZQUFJLEtBQUssWUFBWTtBQUNuQixlQUFLLG9CQUFvQjtBQUN6QixlQUFLLGVBQWUsS0FBSyxJQUFJLElBQUksS0FBSyxlQUFlLEtBQUssRUFBRTtBQUM1RCxjQUFJLEtBQUssb0JBQW9CLEtBQUssS0FBSyxnQkFBZ0IsSUFBSTtBQUN6RCxpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFBQSxVQUNqQjtBQUFBLFFBQ0YsT0FBTztBQUNMLGdCQUFNLGdCQUFnQixLQUFLLGVBQWU7QUFDMUMsY0FBSSxLQUFLLGVBQWUsVUFBVTtBQUVoQyxrQkFBTSxhQUFhLGdCQUFnQixLQUFLLE9BQU8sTUFBTTtBQUNyRCxpQkFBSyxlQUFlLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssZUFBZSxZQUFZLEVBQUUsQ0FBQztBQUFBLFVBQ3BGLFdBQVcsS0FBSyxlQUFlLFdBQVc7QUFDeEMsa0JBQU0sUUFBUSxnQkFBZ0IsS0FBSyxLQUFLLE1BQU07QUFDOUMsaUJBQUssZUFBZSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLGVBQWUsT0FBTyxFQUFFLENBQUM7QUFBQSxVQUM5RSxPQUFPO0FBRUwsa0JBQU0sV0FBVyxLQUFLLGdCQUFnQjtBQUN0QyxpQkFBSyxpQkFBaUIsV0FBVyxLQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFBQSxVQUM1RTtBQUVBLGNBQUksS0FBSyxnQkFBZ0IsS0FBSztBQUM1QixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLG1CQUFtQjtBQUN4QixxQkFBUyxLQUFLLFVBQVU7QUFDeEIsaUJBQUssVUFBVTtBQUFBLFVBQ2pCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssZUFBZSxHQUFHO0FBQ3pCLGNBQU0sT0FBTyxNQUFPLEtBQUssZUFBZSxNQUFPO0FBQy9DLGFBQUssa0JBQWtCLE9BQU87QUFDOUIsZUFBTyxLQUFLLGtCQUFrQixHQUFHO0FBQy9CLGVBQUssa0JBQWtCO0FBQ3ZCLGNBQUksS0FBSyxRQUFRLFNBQVMsSUFBSTtBQUM1QixpQkFBSyxRQUFRLEtBQUs7QUFBQSxjQUNoQixHQUFHO0FBQUEsY0FDSCxhQUFhLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxjQUNwQyxjQUFjLEtBQUs7QUFBQSxjQUNuQixVQUFVLFVBQVU7QUFBQSxjQUNwQixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFlBQ25DLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNqRCxjQUFNLElBQUksS0FBSyxRQUFRLENBQUM7QUFDeEIsVUFBRSxLQUFLLEtBQUs7QUFDWixZQUFJLEVBQUUsS0FBSyxHQUFHO0FBQ1osZUFBSyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBRXhCLGdCQUFNLFVBQVUsS0FBSyxPQUFPLGNBQWMsRUFBRSxjQUFjLEtBQUssT0FBTyxTQUFTO0FBRS9FLGNBQUksU0FBUyxDQUFDLEtBQUssWUFBWTtBQUU3QixrQkFBTSxZQUFZLE9BQU8sT0FBTyxLQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sSUFBSSxDQUFDO0FBQzlELGdCQUFJLEtBQUssVUFBVSxTQUFTLElBQUk7QUFDOUIsbUJBQUssVUFBVSxLQUFLO0FBQUEsZ0JBQ2xCLEdBQUc7QUFBQSxnQkFDSCxPQUFPLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEVBQUUsYUFBYSxNQUFNLE9BQU8sSUFBSTtBQUFBLGdCQUN6RCxTQUFTLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxnQkFDaEM7QUFBQSxnQkFDQTtBQUFBLGdCQUNBLE9BQU8sS0FBSyxLQUFLLElBQUksSUFBSSxPQUFPLEdBQUc7QUFBQSxjQUNyQyxDQUFDO0FBQUEsWUFDSDtBQUNBLGlCQUFLLFdBQVcsS0FBSyxPQUFPLFdBQVcsR0FBRyxTQUFTLFNBQVUsQ0FBQztBQUFBLFVBQ2hFLE9BQU87QUFFTCxpQkFBSztBQUFBLGNBQ0gsS0FBSyxPQUFPLFdBQVc7QUFBQSxjQUN2QjtBQUFBLGNBQ0EsS0FBSyxhQUFhLFdBQVcsRUFBRTtBQUFBLGNBQy9CO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUMxQixVQUFFLEtBQUssRUFBRSxZQUFZO0FBQ3JCLFVBQUUsUUFBUSxjQUFBQSxRQUFPLEtBQUssTUFBTSxFQUFFLFFBQVEsRUFBRSxTQUFTLElBQUksT0FBTyxJQUFJO0FBRWhFLFlBQUksRUFBRSxLQUFLLEdBQUc7QUFDWixlQUFLLFVBQVUsT0FBTyxHQUFHLENBQUM7QUFDMUIsZ0JBQU0sT0FBTyxLQUFLLE9BQU8sY0FBYyxFQUFFLFNBQVMsS0FBSyxPQUFPLFNBQVM7QUFDdkUsZUFBSyxXQUFXLEtBQUssT0FBTyxhQUFhLEdBQUcsTUFBTSxTQUFVLENBQUM7QUFFN0QsY0FBSSxLQUFLLFdBQVcsV0FBVztBQUM3QixrQkFBTSxhQUFhLE1BQU0sTUFBTTtBQUMvQixpQkFBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssWUFBWSxVQUFVO0FBQzFELHFCQUFTLEtBQUssU0FBUyxPQUFPLEtBQUssSUFBSSxNQUFNLEVBQUUsT0FBTyxJQUFJLENBQUM7QUFFM0QsZ0JBQUksS0FBSyxhQUFhLE9BQU8sQ0FBQyxLQUFLLGdCQUFnQjtBQUNqRCxtQkFBSyxpQkFBaUI7QUFDdEIsbUJBQUssbUJBQW1CO0FBQ3hCLHVCQUFTLEtBQUssY0FBYztBQUM1QixtQkFBSyxVQUFVO0FBQUEsWUFDakI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxHQUFHO0FBQ2YsZUFBSyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsYUFBSyxPQUFPLENBQUMsRUFBRSxRQUFRO0FBQ3ZCLFlBQUksS0FBSyxPQUFPLENBQUMsRUFBRSxRQUFRLEdBQUc7QUFDNUIsZUFBSyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBR0EsZUFBUyxJQUFJLEtBQUssT0FBTyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEQsY0FBTSxNQUFNLEtBQUssT0FBTyxDQUFDO0FBQ3pCLFlBQUksS0FBSyxLQUFLLElBQUksS0FBSztBQUN2QixZQUFJLFFBQVE7QUFDWixZQUFJLEtBQUssU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxJQUFJLE9BQU8sR0FBRyxDQUFDLENBQUM7QUFDMUQsWUFBSSxJQUFJLFFBQVEsR0FBRztBQUNqQixjQUFJLEtBQUssUUFBUTtBQUNqQixlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLG9CQUFvQjtBQUN6QixZQUFNLFlBQVksS0FBSyxXQUFXLFlBQVksSUFBSTtBQUNsRCxVQUFJLEtBQUssb0JBQW9CLEtBQUssS0FBSyxPQUFPLFNBQVMsV0FBVztBQUNoRSxhQUFLLFlBQVksTUFBTSxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUk7QUFDbEQsY0FBTSxVQUFVLEtBQUssSUFBSSxHQUFLLEtBQUssVUFBVSxJQUFJO0FBQ2pELGFBQUssbUJBQW1CLEtBQUssSUFBSSxHQUFLLE1BQU0sT0FBTztBQUFBLE1BQ3JEO0FBRUEsWUFBTSxFQUFFLE9BQU8sU0FBUyxTQUFTLElBQUksS0FBSztBQUMxQyxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxTQUFTLEVBQUUsWUFBWTtBQUN6QixVQUFFLE9BQU8sWUFBWSxFQUFFLFdBQVc7QUFDbEMsVUFBRSxPQUFPO0FBQUEsVUFDUCxFQUFFLFFBQVE7QUFBQSxVQUNWLFVBQVUsRUFBRSxRQUFRLEtBQUssSUFBSSxJQUFJLFdBQVcsVUFBVSxFQUFFO0FBQUEsUUFDMUQ7QUFFQSxZQUFJLEVBQUUsU0FBUyxNQUFNO0FBQ25CLGNBQUksS0FBSyxXQUFXLFdBQVc7QUFFN0IsaUJBQUssV0FBVyxFQUFFLE9BQU8sR0FBRyxFQUFFLE9BQU8sR0FBRyxVQUFVLEVBQUU7QUFDcEQsY0FBRSxPQUFPLFFBQVE7QUFDakIsaUJBQUssT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUV2QixpQkFBSyxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBQ3ZDLGlCQUFLLFFBQVE7QUFDYixpQkFBSyxpQkFBaUI7QUFDdEIscUJBQVMsS0FBSyxRQUFRO0FBQ3RCLGlCQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUVsQyxnQkFBSSxLQUFLLFNBQVMsR0FBRztBQUNuQixtQkFBSyxTQUFTO0FBQUEsWUFDaEI7QUFDQSxpQkFBSyxVQUFVO0FBQUEsVUFDakIsT0FBTztBQUVMLGNBQUUsUUFBUTtBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksT0FBZSxPQUFxQjtBQUN0RCxZQUFNLE9BQU8sQ0FBQyxjQUFjLGdCQUFnQixhQUFhO0FBQ3pELFlBQU0sWUFBWSxDQUFDLEtBQUssS0FBSyxHQUFHO0FBQ2hDLFlBQU0sTUFBTSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxNQUFNO0FBQ2xELFlBQU0sTUFBTSxLQUFLLEdBQUc7QUFFcEIsWUFBTSxFQUFFLE9BQU8sU0FBUyxTQUFTLElBQUksS0FBSztBQUMxQyxZQUFNLGFBQWEsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksV0FBVyxJQUFJLENBQUM7QUFDN0QsWUFBTSxZQUFZLGFBQWE7QUFFL0IsWUFBTSxTQUFTLEtBQUssSUFDakIsTUFBTSxRQUFRLE9BQU8sVUFBVSxRQUFRLEtBQUssSUFBSSxJQUFJLFdBQVcsVUFBVSxFQUFFLEdBQUcsR0FBRyxFQUNqRixTQUFTLFNBQVMsRUFDbEIsU0FBUyxDQUFDO0FBRWIsWUFBTSxZQUFZLEtBQUssV0FBVyxZQUFZLFFBQVEsS0FBSyxJQUFJLE9BQU8sS0FBSyxVQUFVLEtBQU0sSUFBSTtBQUMvRixXQUFLLE9BQU8sS0FBSztBQUFBLFFBQ2YsSUFBSSxLQUFLO0FBQUEsUUFDVDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxXQUFXLFlBQVksS0FBSyxPQUFPLElBQUk7QUFBQSxRQUN2QyxXQUFXLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUNsQztBQUFBLFFBQ0EsUUFBUSxVQUFVLEdBQUc7QUFBQSxRQUNyQixZQUFZO0FBQUEsTUFDZCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsV0FBVyxHQUFXLEdBQVcsT0FBZSxPQUFxQjtBQUMzRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixZQUFJLEtBQUssT0FBTyxTQUFTLElBQUs7QUFDOUIsY0FBTSxRQUFRLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN4QyxjQUFNLE1BQU0sS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUNqQyxjQUFNLFVBQVUsT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUN2QyxhQUFLLE9BQU8sS0FBSztBQUFBLFVBQ2Y7QUFBQSxVQUNBO0FBQUEsVUFDQSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxVQUN0QixJQUFJLEtBQUssSUFBSSxLQUFLLElBQUk7QUFBQSxVQUN0QixNQUFNO0FBQUEsVUFDTjtBQUFBLFVBQ0E7QUFBQSxVQUNBLFFBQVEsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2hDLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLEdBQVcsR0FBVyxPQUFxQjtBQUNqRSxZQUFNLE9BQU8sS0FBSyxJQUNmLEtBQUssR0FBRyxHQUFHLE9BQU87QUFBQSxRQUNqQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxLQUFLLEdBQUcsRUFDbEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxPQUFPLEtBQUssRUFBRSxNQUFNLElBQUksS0FBSyxNQUFNLElBQUksQ0FBQztBQUFBLElBQy9DO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixpQkFBVyxLQUFLLEtBQUssUUFBUTtBQUMzQixVQUFFLE9BQU8sUUFBUTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxTQUFTLENBQUM7QUFBQSxJQUNqQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsaUJBQVcsS0FBSyxLQUFLLFFBQVE7QUFDM0IsVUFBRSxLQUFLLFFBQVE7QUFBQSxNQUNqQjtBQUNBLFdBQUssU0FBUyxDQUFDO0FBQUEsSUFDakI7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLFVBQVUsS0FBSyxPQUFPO0FBQ3BDLFlBQU0sUUFBUSxpQkFBaUIsS0FBSyxjQUFjLE1BQU0sY0FBYztBQUN0RSxZQUFNLE9BQU8sZ0JBQWdCLEtBQUssY0FBYyxNQUFNLGNBQWM7QUFDcEUsWUFBTSxZQUFZLGtCQUFrQixLQUFLLFlBQVk7QUFHckQsWUFBTSxLQUFLLEtBQUs7QUFDaEIsU0FBRyxNQUFNO0FBR1QsWUFBTSxVQUFVLEVBQUUsUUFBUTtBQUMxQixTQUFHLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDOUIsU0FBRyxZQUFZLEdBQUcsRUFBRSxXQUFXLE1BQU0sRUFBRSxPQUFPLEVBQUUsV0FBVyxJQUFJO0FBQy9ELFNBQUcsWUFBWSxHQUFHLEVBQUUsV0FBVyxNQUFNLEVBQUUsT0FBTyxFQUFFLFdBQVcsSUFBSTtBQUUvRCxTQUFHLFVBQVUsR0FBRyxLQUFLLGlCQUFpQixJQUFJLFdBQVcsU0FBVSxJQUFJO0FBQ25FLFNBQUcsWUFBWSxTQUFTLEVBQUUsU0FBUyxTQUFTLEVBQUUsUUFBUTtBQUd0RCxVQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsV0FBRyxVQUFVLFVBQVUsS0FBSyxpQkFBaUIsSUFBSTtBQUNqRCxXQUFHLFNBQVMsR0FBRyxHQUFHLEVBQUUsT0FBTyxFQUFFLFFBQVE7QUFBQSxNQUN2QztBQUdBLFVBQUksS0FBSyxPQUFPLFNBQVMsS0FBSyxLQUFLLFdBQVcsV0FBVztBQUN2RCxjQUFNLFVBQVUsQ0FBQyxHQUFHLEtBQUssTUFBTSxFQUFFLEtBQUssQ0FBQyxHQUFHLE1BQU0sRUFBRSxRQUFRLEVBQUUsS0FBSyxFQUFFLENBQUM7QUFDcEUsY0FBTSxLQUFLLFFBQVEsT0FBTztBQUMxQixjQUFNLEtBQUssUUFBUSxPQUFPO0FBQzFCLGNBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsY0FBTSxJQUFJLFFBQVEsS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLENBQUMsSUFBSSxJQUFJO0FBQ3hELFdBQUcsVUFBVSxRQUFRLE1BQU0sS0FBSyxRQUFRLFVBQVcsU0FBVSxRQUFRLE9BQU8sSUFBSTtBQUNoRixXQUFHLGFBQWEsSUFBSSxJQUFJLENBQUM7QUFDekIsV0FBRyxZQUFZLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSyxJQUFJLEdBQUcsRUFBRTtBQUM3QyxXQUFHLFlBQVksS0FBSyxJQUFJLEdBQUcsSUFBSSxLQUFLLElBQUksR0FBRyxFQUFFO0FBQzdDLFdBQUcsWUFBWSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSyxJQUFJLENBQUM7QUFDN0MsV0FBRyxZQUFZLElBQUksS0FBSyxJQUFJLEdBQUcsSUFBSSxLQUFLLElBQUksQ0FBQztBQUFBLE1BQy9DO0FBR0EsU0FBRyxVQUFVLFFBQVUsQ0FBQztBQUN4QixTQUFHLFNBQVMsR0FBRyxFQUFFLFVBQVUsRUFBRSxPQUFPLEVBQUUsU0FBUyxFQUFFLFFBQVE7QUFFekQsU0FBRyxVQUFVLFNBQVUsQ0FBQztBQUN4QixTQUFHLFNBQVMsR0FBRyxFQUFFLFdBQVcsR0FBRyxFQUFFLE9BQU8sRUFBRTtBQUMxQyxTQUFHLFVBQVUsR0FBRyxTQUFVLElBQUk7QUFDOUIsU0FBRyxZQUFZLEdBQUcsRUFBRSxXQUFXLEdBQUcsRUFBRSxPQUFPLEVBQUUsV0FBVyxDQUFDO0FBQ3pELFNBQUcsVUFBVSxHQUFHLFNBQVUsSUFBSTtBQUM5QixTQUFHLFlBQVksR0FBRyxFQUFFLFdBQVcsR0FBRyxFQUFFLE9BQU8sRUFBRSxXQUFXLENBQUM7QUFHekQsU0FBRyxVQUFVLFNBQVUsQ0FBQztBQUN4QixTQUFHLGdCQUFnQixFQUFFLFVBQVUsSUFBSSxFQUFFLFVBQVUsSUFBSSxJQUFJLElBQUksQ0FBQztBQUM1RCxTQUFHLFVBQVUsS0FBSyxhQUFhLE1BQU0sVUFBVyxTQUFVLElBQUk7QUFDOUQsU0FBRyxXQUFXLEVBQUUsU0FBUyxFQUFFLFVBQVUsR0FBRyxDQUFDO0FBR3pDLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUVULFlBQU0sTUFBTSxFQUFFLGVBQWUsRUFBRTtBQUMvQixZQUFNLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRTtBQUdoQyxTQUFHLFVBQVUsUUFBVSxJQUFJO0FBQzNCLFNBQUcsZ0JBQWdCLEVBQUUsYUFBYSxFQUFFLFlBQVksS0FBSyxLQUFLLEVBQUU7QUFHNUQsU0FBRyxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzlCLFlBQU0sV0FBVztBQUNqQixlQUFTLEtBQUssRUFBRSxXQUFXLFVBQVUsS0FBSyxFQUFFLFlBQVksTUFBTSxVQUFVO0FBQ3RFLFdBQUcsWUFBWSxJQUFJLEVBQUUsYUFBYSxHQUFHLElBQUksRUFBRSxnQkFBZ0IsQ0FBQztBQUFBLE1BQzlEO0FBQ0EsZUFBUyxLQUFLLEVBQUUsYUFBYSxVQUFVLEtBQUssRUFBRSxlQUFlLE1BQU0sVUFBVTtBQUMzRSxXQUFHLFlBQVksRUFBRSxVQUFVLElBQUksRUFBRSxZQUFZLEVBQUU7QUFBQSxNQUNqRDtBQUdBLFlBQU0sV0FBVztBQUNqQixZQUFNLFdBQVcsRUFBRSxXQUFXO0FBQzlCLFlBQU0sWUFBWSxFQUFFLGFBQWE7QUFDakMsU0FBRyxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzlCLFNBQUcsa0JBQWtCLFVBQVUsRUFBRSxhQUFhLEdBQUcsWUFBWSxVQUFVLE1BQU0sSUFBSSxFQUFFO0FBR25GLFNBQUcsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUM5QixTQUFHLFlBQVksV0FBVyxJQUFJLEVBQUUsYUFBYSxJQUFJLFlBQVksSUFBSSxFQUFFLGFBQWEsRUFBRTtBQUdsRixZQUFNLGFBQWEsU0FBUyxLQUFLLGVBQWUsS0FBSyxDQUFDLEtBQUs7QUFDM0QsU0FBRyxVQUFVLEtBQUssYUFBYSxVQUFXLFNBQVUsYUFBYSxNQUFNLElBQUk7QUFDM0UsU0FBRyxZQUFZLEVBQUUsYUFBYSxJQUFJLEVBQUUsYUFBYSxFQUFFLGVBQWUsSUFBSSxFQUFFLFdBQVc7QUFDbkYsU0FBRyxZQUFZLEVBQUUsZUFBZSxJQUFJLEVBQUUsYUFBYSxFQUFFLGVBQWUsSUFBSSxFQUFFLFdBQVcsQ0FBQztBQUN0RixTQUFHLFlBQVksRUFBRSxlQUFlLElBQUksRUFBRSxXQUFXLEdBQUcsRUFBRSxTQUFTLEVBQUUsV0FBVyxDQUFDO0FBRzdFLFVBQUksWUFBWTtBQUNkLGNBQU0sU0FBVSxLQUFLLFVBQVUsTUFBTztBQUN0QyxjQUFNLEtBQUssRUFBRSxlQUFlLEtBQUssVUFBVSxFQUFFLGVBQWUsS0FBSyxFQUFFO0FBQ25FLFdBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsV0FBRyxXQUFXLElBQUksRUFBRSxXQUFXLEdBQUcsR0FBRztBQUFBLE1BQ3ZDO0FBR0EsVUFBSSxLQUFLLGVBQWUsR0FBRztBQUN6QixjQUFNLFlBQVksT0FBUSxLQUFLLGVBQWUsTUFBTztBQUNyRCxXQUFHLFVBQVUsVUFBVSxLQUFLLFNBQVM7QUFDckMsV0FBRyxVQUFVO0FBQ2IsV0FBRyxPQUFPLEVBQUUsU0FBUyxFQUFFLFVBQVUsQ0FBQztBQUNsQyxXQUFHLE9BQU8sRUFBRSxXQUFXLElBQUksRUFBRSxZQUFZLENBQUM7QUFDMUMsV0FBRyxPQUFPLEVBQUUsV0FBVyxJQUFJLEVBQUUsWUFBWSxFQUFFLFNBQVMsQ0FBQztBQUNyRCxXQUFHLE9BQU8sRUFBRSxTQUFTLEVBQUUsVUFBVSxDQUFDO0FBQ2xDLFdBQUcsVUFBVTtBQUNiLFdBQUcsU0FBUztBQUdaLFdBQUcsVUFBVSxHQUFHLFVBQVUsS0FBSyxLQUFLLElBQUksTUFBTSxZQUFZLEdBQUcsQ0FBQztBQUM5RCxXQUFHLFlBQVksRUFBRSxTQUFTLEVBQUUsU0FBUyxFQUFFLFdBQVcsSUFBSSxFQUFFLFdBQVc7QUFBQSxNQUNyRTtBQUdBLFlBQU0sU0FBUztBQUNmLFlBQU0sV0FBVyxjQUFBQSxRQUFPLEtBQUssT0FBTyxLQUFLLGVBQWUsTUFBTSxJQUFJLEdBQUcsQ0FBQztBQUN0RSxVQUFJLFdBQVcsTUFBTTtBQUNuQixXQUFHLFVBQVUsVUFBVSxXQUFXLElBQUk7QUFDdEMsV0FBRztBQUFBLFVBQ0QsRUFBRSxXQUFXLFNBQVMsTUFBTTtBQUFBLFVBQzVCLEVBQUUsWUFBWTtBQUFBLFVBQ2QsU0FBUztBQUFBLFVBQ1QsRUFBRSxTQUFTO0FBQUEsVUFDWDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsU0FBRyxVQUFVLE1BQU0sWUFBWSxDQUFDO0FBQ2hDLFNBQUcsZ0JBQWdCLEVBQUUsV0FBVyxTQUFTLEtBQUssRUFBRSxXQUFXLFFBQVEsRUFBRSxRQUFRLENBQUM7QUFDOUUsU0FBRyxVQUFVLEdBQUcsS0FBSyxhQUFhLFdBQVcsTUFBTSxhQUFhLElBQUk7QUFDcEUsU0FBRyxrQkFBa0IsRUFBRSxXQUFXLFNBQVMsS0FBSyxFQUFFLFdBQVcsUUFBUSxFQUFFLFFBQVEsQ0FBQztBQUdoRixZQUFNLE9BQU87QUFDYixTQUFHLFVBQVUsU0FBVSxDQUFDO0FBQ3hCLFNBQUcsZ0JBQWdCLEVBQUUsYUFBYSxPQUFPLEtBQUssRUFBRSxXQUFXLE1BQU0sRUFBRSxRQUFRLENBQUM7QUFFNUUsWUFBTSxTQUFTLEVBQUUsU0FBUyxNQUFNLEtBQUssWUFBWTtBQUNqRCxVQUFJLFFBQVEsR0FBRztBQUNiLFdBQUcsVUFBVSxLQUFLLGFBQWEsTUFBTSxVQUFXLFNBQVUsSUFBSTtBQUM5RCxXQUFHO0FBQUEsVUFDRCxFQUFFLGFBQWEsT0FBTyxNQUFNO0FBQUEsVUFDNUIsRUFBRSxZQUFZLEVBQUUsU0FBUyxJQUFJO0FBQUEsVUFDN0IsT0FBTztBQUFBLFVBQ1A7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxTQUFHLFVBQVUsR0FBRyxLQUFLLGFBQWEsTUFBTSxVQUFXLFNBQVUsR0FBRztBQUNoRSxTQUFHLGtCQUFrQixFQUFFLGFBQWEsT0FBTyxLQUFLLEVBQUUsV0FBVyxNQUFNLEVBQUUsUUFBUSxDQUFDO0FBRzlFLFNBQUcsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUNoQyxTQUFHLGtCQUFrQixFQUFFLGFBQWEsRUFBRSxZQUFZLEtBQUssS0FBSyxFQUFFO0FBRzlELFdBQUssZ0JBQWdCLFFBQVEsTUFBTSxFQUFFO0FBQ3JDLFdBQUssY0FBYyxRQUFRLFVBQUssTUFBTSxlQUFlLFFBQVEsQ0FBQyxDQUFDLElBQUk7QUFFbkUsVUFBSSxLQUFLLFlBQVk7QUFDbkIsYUFBSyxpQkFBaUIsUUFBUSxzQ0FBaUM7QUFDL0QsYUFBSyxpQkFBaUIsU0FBUyxTQUFTO0FBQUEsTUFDMUMsV0FBVyxLQUFLLGdCQUFnQixHQUFHO0FBQ2pDLGFBQUssaUJBQWlCLFFBQVEsaUNBQTRCO0FBQzFELGFBQUssaUJBQWlCLFNBQVMsU0FBUztBQUFBLE1BQzFDLFdBQVcsQ0FBQyxPQUFPO0FBQ2pCLGFBQUssaUJBQWlCLFFBQVEsZ0RBQWlDO0FBQy9ELGFBQUssaUJBQWlCLFNBQVMsU0FBUztBQUFBLE1BQzFDLE9BQU87QUFDTCxhQUFLLGlCQUFpQixRQUFRLHNCQUFtQixLQUFLLFFBQVEsQ0FBQyxDQUFDLEtBQUs7QUFDckUsYUFBSyxpQkFBaUIsU0FBUyxTQUFTO0FBQUEsTUFDMUM7QUFHQSxZQUFNLEtBQUssS0FBSztBQUNoQixTQUFHLE1BQU07QUFHVCxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLEtBQUssY0FBQUEsUUFBTyxLQUFLLE9BQU8sRUFBRSxTQUFTLEVBQUUsV0FBVyxJQUFJLEVBQUUsQ0FBQztBQUM3RCxjQUFNLEtBQUssY0FBQUEsUUFBTyxLQUFLO0FBQUEsVUFDckIsRUFBRTtBQUFBLFVBQ0YsRUFBRSxjQUFjLEVBQUUsY0FBYyxFQUFFLFNBQVM7QUFBQSxVQUMzQyxFQUFFO0FBQUEsUUFDSjtBQUdBLGNBQU0sYUFBYSxPQUFRLG9CQUFvQixFQUFFLGlCQUFpQixvQkFBb0IscUJBQXNCO0FBQzVHLGNBQU0sWUFBWTtBQUNsQixXQUFHLFVBQVUsR0FBRyxFQUFFLFVBQVUsSUFBSTtBQUNoQyxXQUFHLFVBQVU7QUFDYixpQkFBUyxJQUFJLElBQUksS0FBSyxHQUFHLEtBQUs7QUFDNUIsZ0JBQU0sS0FBSyxLQUFNLElBQUksS0FBTSxZQUFZO0FBQ3ZDLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUksSUFBSSxhQUFhLEtBQUssVUFBVSxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQ3pFLGNBQUksTUFBTSxHQUFJLElBQUcsT0FBTyxJQUFJLEVBQUU7QUFBQSxjQUN6QixJQUFHLE9BQU8sSUFBSSxFQUFFO0FBQUEsUUFDdkI7QUFDQSxXQUFHLFdBQVc7QUFHZCxXQUFHLFVBQVUsVUFBVSxHQUFHO0FBQzFCLFdBQUcsV0FBVyxJQUFJLElBQUksR0FBRztBQUFBLE1BQzNCO0FBR0EsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsY0FBTSxLQUFLLGNBQUFBLFFBQU8sS0FBSyxPQUFPLEVBQUUsV0FBVyxJQUFJLEVBQUUsYUFBYSxJQUFJLEVBQUUsQ0FBQztBQUNyRSxjQUFNLEtBQUssRUFBRSxjQUFjLEVBQUUsU0FBUyxFQUFFLFNBQVM7QUFHakQsV0FBRyxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzlCLFdBQUcsWUFBWSxLQUFLLElBQUksRUFBRSxXQUFXLElBQUksS0FBSyxFQUFFLEtBQUssR0FBRyxJQUFJLElBQUksRUFBRTtBQUNsRSxXQUFHLFVBQVUsS0FBSyxTQUFVLEdBQUc7QUFDL0IsV0FBRyxZQUFZLEtBQUssSUFBSSxFQUFFLFdBQVcsSUFBSSxLQUFLLEVBQUUsUUFBUSxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFHekUsV0FBRyxVQUFVLFNBQVUsR0FBRztBQUMxQixXQUFHLFdBQVcsSUFBSSxJQUFJLEdBQUc7QUFDekIsV0FBRyxVQUFVLFVBQVUsQ0FBQztBQUN4QixXQUFHLFdBQVcsSUFBSSxJQUFJLENBQUc7QUFBQSxNQUMzQjtBQUdBLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBQzNCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxFQUFFLE9BQU8sRUFBRSxPQUFPO0FBQzVDLFdBQUcsVUFBVSxFQUFFLE9BQU8sS0FBSztBQUMzQixXQUFHLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLFNBQVMsS0FBSztBQUFBLE1BQzFDO0FBR0EsaUJBQVcsUUFBUSxLQUFLLFFBQVE7QUFDOUIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLLE9BQU87QUFDbEQsV0FBRyxVQUFVLEtBQUssT0FBTyxTQUFVLFFBQVEsSUFBSTtBQUMvQyxXQUFHLFlBQVksRUFBRSxTQUFTLEVBQUUsVUFBVSxHQUFHLEtBQUssU0FBUyxLQUFLLE9BQU87QUFDbkUsV0FBRyxVQUFVLElBQUksT0FBTyxTQUFVLFFBQVEsR0FBRztBQUM3QyxXQUFHLFlBQVksRUFBRSxTQUFTLEVBQUUsVUFBVSxHQUFHLEtBQUssU0FBUyxLQUFLLE9BQU87QUFDbkUsV0FBRyxVQUFVLE1BQU0sT0FBTyxVQUFVLEtBQUs7QUFDekMsV0FBRyxZQUFZLEVBQUUsU0FBUyxFQUFFLFVBQVUsR0FBRyxLQUFLLFNBQVMsS0FBSyxPQUFPO0FBRW5FLFdBQUcsVUFBVSxVQUFVLFFBQVEsR0FBRztBQUNsQyxXQUFHLFdBQVcsS0FBSyxTQUFTLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUN0RDtBQUdBLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUNULFVBQUksS0FBSyxlQUFlLFVBQVUsS0FBSyxXQUFXLFdBQVc7QUFDM0QsY0FBTSxVQUFVLEtBQUssZUFBZTtBQUNwQyxjQUFNLGNBQWMsVUFBVSxXQUFXO0FBQ3pDLGNBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLEtBQUssV0FBVyxVQUFVLEtBQUssRUFBRTtBQUV0RSxXQUFHLFVBQVUsVUFBVSxJQUFJLEdBQUcsYUFBYSxLQUFLO0FBQ2hELFdBQUcsV0FBVyxHQUFHLEdBQUcsRUFBRSxRQUFRLEdBQUcsRUFBRSxTQUFTLEVBQUUsUUFBUSxDQUFDO0FBR3ZELGNBQU0sV0FBVyxVQUFVLElBQUk7QUFDL0IsaUJBQVMsSUFBSSxHQUFHLElBQUksVUFBVSxLQUFLO0FBQ2pDLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxPQUFPLElBQUksSUFBSTtBQUNwRCxjQUFJLFFBQVEsVUFBVSxRQUFRLE9BQU87QUFDbkMsa0JBQU0sS0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssVUFBVSxPQUFPLElBQUksR0FBRyxDQUFDLEtBQUssRUFBRSxTQUFTLEVBQUU7QUFDL0Usa0JBQU0sS0FBSyxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssVUFBVSxFQUFFLENBQUMsS0FBSyxFQUFFLFFBQVE7QUFDOUUsa0JBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksTUFBTSxLQUFLLFVBQVUsRUFBRSxDQUFDLEtBQUssRUFBRSxRQUFRO0FBQ3hFLGVBQUcsVUFBVSxVQUFVLFdBQVcsU0FBVSxVQUFVLE9BQU8sR0FBRztBQUNoRSxlQUFHLFNBQVMsSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFBQSxVQUM3QztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsVUFBSSxLQUFLLGVBQWU7QUFDdEIsYUFBSyxjQUFjLEtBQUssWUFBWSxDQUFDO0FBQUEsTUFDdkM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FJenBDTyxNQUFNLFFBQU4sTUFBWTtBQUFBLElBQ0EsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM3QyxZQUFZLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDakQsWUFBWSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2pELGVBQWUsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUN4RCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsY0FBYyxTQUFTLGVBQWUsWUFBWTtBQUFBLElBRWxELG1CQUFtQixTQUFTLGVBQWUsdUJBQXVCO0FBQUEsSUFDbEUsb0JBQW9CLFNBQVMsZUFBZSxrQkFBa0I7QUFBQSxJQUM5RCxZQUFZLE1BQU07QUFBQSxNQUNqQyxTQUFTLGlCQUFvQyxZQUFZO0FBQUEsSUFDM0Q7QUFBQSxJQUVpQixhQUFhLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUN4RCxrQkFBa0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzVELGNBQWMsU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNsRCxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDbEQscUJBQXFCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUNoRSxtQkFBbUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzVELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFFdEQsa0JBQWtCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUMxRCxlQUFlLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDcEQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDdEQsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFFbEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDeEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsV0FBVyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzVDLGNBQWMsU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNsRCxpQkFBaUIsU0FBUyxlQUFlLGVBQWU7QUFBQSxJQUVqRTtBQUFBLElBQ0EsV0FBVyxvQkFBSSxJQUFZO0FBQUEsSUFDM0IsWUFBWTtBQUFBLElBRXBCLFlBQVksT0FBaUI7QUFDM0IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxXQUFXO0FBQ2hCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssbUJBQW1CO0FBQUEsSUFDMUI7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFdBQVcsT0FBTyxhQUFhLG1CQUFtQixHQUFHO0FBQzNELFVBQUksVUFBVTtBQUNaLGFBQUssZUFBZSxjQUNsQjtBQUFBLE1BQ0o7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLFNBQVMsTUFBTSxTQUFTLGtCQUFrQjtBQUNoRCxhQUFPLGlCQUFpQixlQUFlLFFBQVEsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUM3RCxhQUFPLGlCQUFpQixXQUFXLFFBQVEsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUV6RCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxhQUFLLE1BQU0sVUFBVTtBQUFBLE1BQ3ZCLENBQUM7QUFFRCxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTTtBQUM5QyxhQUFLLE1BQU0sWUFBWTtBQUFBLE1BQ3pCLENBQUM7QUFFRCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxpQkFBUyxrQkFBa0I7QUFDM0IsY0FBTSxRQUFRLFNBQVMsV0FBVztBQUNsQyxhQUFLLFlBQVksY0FBYyxRQUFRLFVBQVU7QUFBQSxNQUNuRCxDQUFDO0FBRUQsV0FBSyxRQUFRLGlCQUFpQixTQUFTLE1BQU07QUFDM0MsaUJBQVMsa0JBQWtCO0FBQzNCLGFBQUssTUFBTSxVQUFVO0FBQUEsTUFDdkIsQ0FBQztBQUVELGlCQUFXLE9BQU8sS0FBSyxXQUFXO0FBQ2hDLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxtQkFBUyxrQkFBa0I7QUFDM0IsZ0JBQU0sS0FBSyxJQUFJLFFBQVE7QUFDdkIsZUFBSyxNQUFNLFNBQVMsRUFBRTtBQUFBLFFBQ3hCLENBQUM7QUFBQSxNQUNIO0FBRUEsV0FBSyxXQUFXLGlCQUFpQixTQUFTLE1BQU07QUFDOUMsaUJBQVMsa0JBQWtCO0FBQzNCLGFBQUssTUFBTSxjQUFjLE9BQU8sS0FBSyxXQUFXLEtBQUssQ0FBQztBQUFBLE1BQ3hELENBQUM7QUFFRCxXQUFLLGdCQUFnQixpQkFBaUIsU0FBUyxNQUFNO0FBQ25ELGlCQUFTLGtCQUFrQjtBQUMzQixhQUFLLE1BQU0sYUFBYSxPQUFPLEtBQUssZ0JBQWdCLEtBQUssQ0FBQztBQUFBLE1BQzVELENBQUM7QUFFRCxhQUFPLGlCQUFpQixXQUFXLENBQUMsTUFBTTtBQUN4QyxjQUFNLE9BQU8sRUFBRTtBQUNmLFlBQUksQ0FBQyxhQUFhLGNBQWMsV0FBVyxhQUFhLE9BQU8sRUFBRSxTQUFTLElBQUksR0FBRztBQUMvRSxZQUFFLGVBQWU7QUFBQSxRQUNuQjtBQUVBLFlBQUksU0FBUyxTQUFVLE1BQUssTUFBTSxTQUFTLElBQUk7QUFBQSxpQkFDdEMsU0FBUyxTQUFVLE1BQUssTUFBTSxTQUFTLElBQUk7QUFBQSxpQkFDM0MsU0FBUyxTQUFVLE1BQUssTUFBTSxTQUFTLElBQUk7QUFBQSxpQkFDM0MsU0FBUyxTQUFVLE1BQUssTUFBTSxTQUFTLElBQUk7QUFBQSxpQkFDM0MsU0FBUyxRQUFRO0FBQ3hCLGdCQUFNLFFBQVEsU0FBUyxXQUFXO0FBQ2xDLGVBQUssWUFBWSxjQUFjLFFBQVEsVUFBVTtBQUFBLFFBQ25ELFdBQVcsU0FBUyxXQUFXLFNBQVMsU0FBUztBQUMvQyxnQkFBTSxPQUFPLEtBQUssTUFBTSxZQUFZO0FBQ3BDLGNBQUksS0FBSyxXQUFXLFNBQVM7QUFDM0IsaUJBQUssTUFBTSxVQUFVO0FBQUEsVUFDdkIsV0FBVyxLQUFLLFdBQVcsWUFBWTtBQUNyQyxpQkFBSyxNQUFNLFlBQVk7QUFBQSxVQUN6QixXQUFXLFNBQVMsU0FBUztBQUMzQixpQkFBSyxNQUFNLFVBQVU7QUFBQSxVQUN2QjtBQUFBLFFBQ0Y7QUFFQSxhQUFLLFNBQVMsSUFBSSxJQUFJO0FBQUEsTUFDeEIsQ0FBQztBQUVELGFBQU8saUJBQWlCLFNBQVMsQ0FBQyxNQUFNO0FBQ3RDLGFBQUssU0FBUyxPQUFPLEVBQUUsSUFBSTtBQUFBLE1BQzdCLENBQUM7QUFFRCxhQUFPLGlCQUFpQixRQUFRLE1BQU07QUFDcEMsYUFBSyxTQUFTLE1BQU07QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEscUJBQTJCO0FBQ2pDLFlBQU0sT0FBTyxNQUFNO0FBQ2pCLFlBQUksS0FBSyxTQUFTLE9BQU8sR0FBRztBQUMxQixnQkFBTSxPQUFPLEtBQUssTUFBTSxZQUFZO0FBQ3BDLGNBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsZ0JBQUksS0FBSyxTQUFTLElBQUksV0FBVyxLQUFLLEtBQUssU0FBUyxJQUFJLE1BQU0sR0FBRztBQUMvRCxtQkFBSyxNQUFNLGNBQWMsS0FBSyxlQUFlLENBQUM7QUFBQSxZQUNoRDtBQUNBLGdCQUFJLEtBQUssU0FBUyxJQUFJLFlBQVksS0FBSyxLQUFLLFNBQVMsSUFBSSxNQUFNLEdBQUc7QUFDaEUsbUJBQUssTUFBTSxjQUFjLEtBQUssZUFBZSxDQUFDO0FBQUEsWUFDaEQ7QUFDQSxnQkFBSSxLQUFLLFNBQVMsSUFBSSxTQUFTLEtBQUssS0FBSyxTQUFTLElBQUksTUFBTSxHQUFHO0FBQzdELG1CQUFLLE1BQU0sYUFBYSxLQUFLLGVBQWUsQ0FBQztBQUFBLFlBQy9DO0FBQ0EsZ0JBQUksS0FBSyxTQUFTLElBQUksV0FBVyxLQUFLLEtBQUssU0FBUyxJQUFJLE1BQU0sR0FBRztBQUMvRCxtQkFBSyxNQUFNLGFBQWEsS0FBSyxlQUFlLENBQUM7QUFBQSxZQUMvQztBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQ0EsYUFBSyxZQUFZLE9BQU8sc0JBQXNCLElBQUk7QUFBQSxNQUNwRDtBQUNBLFdBQUssWUFBWSxPQUFPLHNCQUFzQixJQUFJO0FBQUEsSUFDcEQ7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLGFBQU8scUJBQXFCLEtBQUssU0FBUztBQUFBLElBQzVDO0FBQUEsSUFFUSxhQUFxQjtBQUFBLElBRXRCLEtBQUssTUFBeUI7QUFFbkMsWUFBTSxZQUFZLEtBQUssV0FBVztBQUNsQyxXQUFLLFVBQVUsVUFBVSxPQUFPLFVBQVUsQ0FBQyxTQUFTO0FBQ3BELFdBQUssV0FBVyxVQUFVLE9BQU8sVUFBVSxLQUFLLFdBQVcsT0FBTztBQUNsRSxXQUFLLGNBQWMsVUFBVSxPQUFPLFVBQVUsS0FBSyxXQUFXLFVBQVU7QUFFeEUsVUFBSSxLQUFLLGVBQWUsS0FBSyxRQUFRO0FBQ25DLGFBQUssYUFBYSxLQUFLO0FBQ3ZCLFlBQUksV0FBVztBQUNiLGlCQUFPLHNCQUFzQixNQUFNLEtBQUssTUFBTSxjQUFjLENBQUM7QUFBQSxRQUMvRDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssV0FBVyxZQUFZO0FBQzlCLGFBQUssVUFBVSxjQUFjLE9BQU8sS0FBSyxLQUFLO0FBQzlDLGFBQUssU0FBUyxjQUFjLE9BQU8sS0FBSyxTQUFTO0FBQ2pELGFBQUssWUFBWSxjQUFjLE9BQU8sS0FBSyxPQUFPO0FBQUEsTUFDcEQ7QUFHQSxXQUFLLFFBQVEsY0FBYyxPQUFPLEtBQUssS0FBSztBQUM1QyxXQUFLLFVBQVUsY0FBYyxPQUFPLEtBQUssT0FBTztBQUNoRCxXQUFLLFlBQVksY0FBYyxLQUFLLFFBQVEsVUFBVTtBQUV0RCxZQUFNLE9BQU8sS0FBSyxVQUFVO0FBQzVCLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxRQUFRLEtBQUs7QUFDcEMsYUFBSyxDQUFDLEVBQUUsVUFBVSxPQUFPLFFBQVEsS0FBSyxLQUFLLEtBQUs7QUFBQSxNQUNsRDtBQUdBLFdBQUssYUFBYSxVQUFVLE9BQU8sV0FBVyxRQUFRO0FBQ3RELFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxlQUFlLFdBQVc7QUFDOUQsYUFBSyxhQUFhLFVBQVUsSUFBSSxTQUFTO0FBQ3pDLGFBQUssWUFBWSxjQUFjLGtCQUFrQixLQUFLLEtBQUssS0FBSyxVQUFVLENBQUM7QUFBQSxNQUM3RSxXQUFXLEtBQUssV0FBVyxhQUFhLEtBQUssZUFBZSxVQUFVO0FBQ3BFLGFBQUssYUFBYSxVQUFVLElBQUksUUFBUTtBQUN4QyxhQUFLLFlBQVksY0FBYyx1QkFBdUIsS0FBSyxLQUFLLEtBQUssVUFBVSxDQUFDO0FBQUEsTUFDbEY7QUFDQSxXQUFLLGdCQUFnQixVQUFVLE9BQU8sYUFBYSxLQUFLLGVBQWUsUUFBUTtBQUcvRSxZQUFNLFFBQVEsVUFBVSxLQUFLLEtBQUs7QUFDbEMsV0FBSyxpQkFBaUIsY0FBYyxrQkFBUSxNQUFNLFdBQVc7QUFDN0QsaUJBQVcsT0FBTyxLQUFLLFdBQVc7QUFDaEMsWUFBSSxVQUFVLE9BQU8sWUFBWSxJQUFJLFFBQVEsVUFBVSxLQUFLLEtBQUs7QUFBQSxNQUNuRTtBQUNBLFlBQU0sYUFDRixNQUFNLGNBQWMsc0JBQXNCLG9CQUFvQixxQkFBc0I7QUFDeEYsV0FBSyxrQkFBa0IsTUFBTSxPQUFPLEdBQUcsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksU0FBUyxDQUFDLENBQUM7QUFHM0UsVUFBSSxPQUFPLEtBQUssV0FBVyxLQUFLLE1BQU0sS0FBSyxjQUFjO0FBQ3ZELGFBQUssV0FBVyxRQUFRLE9BQU8sS0FBSyxZQUFZO0FBQUEsTUFDbEQ7QUFDQSxVQUFJLE9BQU8sS0FBSyxnQkFBZ0IsS0FBSyxNQUFNLEtBQUssY0FBYztBQUM1RCxhQUFLLGdCQUFnQixRQUFRLE9BQU8sS0FBSyxZQUFZO0FBQUEsTUFDdkQ7QUFFQSxZQUFNLE9BQU8sa0JBQWtCLEtBQUssWUFBWTtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLEVBQUUsQ0FBQztBQUN2RCxZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLEVBQUUsQ0FBQztBQUN2RCxZQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssSUFBSSxPQUFPLEVBQUUsQ0FBQztBQUN2RCxXQUFLLFlBQVksY0FBYyxHQUFHLEtBQUssWUFBWTtBQUNuRCxXQUFLLFlBQVksTUFBTSxRQUFRLE9BQU8sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFO0FBQ3RELFdBQUssWUFBWSxjQUFjLEdBQUcsS0FBSyxlQUFlLFFBQVEsQ0FBQyxDQUFDO0FBQ2hFLFdBQUssbUJBQW1CLGNBQWMsR0FBRyxLQUFLLFlBQVk7QUFDMUQsV0FBSyxpQkFBaUIsY0FBYyxHQUFHLEtBQUssY0FBYztBQUMxRCxXQUFLLGlCQUFpQixZQUFZLEtBQUssaUJBQWlCLElBQUksT0FBTztBQUVuRSxZQUFNLE9BQU8sYUFBYSxLQUFLLFlBQVksRUFBRSxRQUFRLENBQUM7QUFDdEQsV0FBSyxjQUFjLGNBQWMsR0FBRyxLQUFLLElBQUksU0FBTSxJQUFJO0FBRXZELFVBQUksS0FBSyxZQUFZO0FBQ25CLGFBQUssZ0JBQWdCLGNBQWM7QUFDbkMsYUFBSyxnQkFBZ0IsWUFBWTtBQUFBLE1BQ25DLFdBQVcsS0FBSyxnQkFBZ0IsR0FBRztBQUNqQyxhQUFLLGdCQUFnQixjQUFjO0FBQ25DLGFBQUssZ0JBQWdCLFlBQVk7QUFBQSxNQUNuQyxXQUFXLENBQUMsS0FBSyxnQkFBZ0I7QUFDL0IsYUFBSyxnQkFBZ0IsY0FBYztBQUNuQyxhQUFLLGdCQUFnQixZQUFZO0FBQUEsTUFDbkMsT0FBTztBQUNMLGFBQUssZ0JBQWdCLGNBQWMsc0JBQW1CLEtBQUssZ0JBQWdCLFFBQVEsQ0FBQyxDQUFDO0FBQ3JGLGFBQUssZ0JBQWdCLFlBQVk7QUFBQSxNQUNuQztBQUdBLFdBQUssZ0JBQWdCLGNBQWMsR0FBRyxLQUFLLFNBQVM7QUFDcEQsV0FBSyxhQUFhLE1BQU0sUUFBUSxHQUFHLEtBQUssU0FBUztBQUVqRCxXQUFLLGNBQWMsY0FBYyxHQUFHLEtBQUssWUFBWTtBQUNyRCxXQUFLLFdBQVcsTUFBTSxRQUFRLEdBQUcsS0FBSyxZQUFZO0FBRWxELFlBQU0sUUFBUSxLQUFLLGFBQWEsT0FBTyxLQUFLLFdBQVc7QUFDdkQsV0FBSyxRQUFRLFVBQVUsT0FBTyxTQUFTLEtBQUs7QUFDNUMsV0FBSyxZQUFZLGNBQWMsUUFBUSxlQUFlLFlBQVksS0FBSyxTQUFTO0FBQUEsSUFDbEY7QUFBQSxFQUNGOzs7QUxoUkEsaUJBQWUsZUFBOEI7QUFDM0MsUUFBSSxPQUFPLGFBQWEsZUFBZSxDQUFDLFNBQVMsTUFBTztBQUN4RCxRQUFJO0FBQ0YsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQ3pELENBQUM7QUFBQSxJQUNILFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFVBQU0sYUFBYTtBQUVuQixVQUFNLFdBQVcsSUFBSSxTQUFTO0FBRTlCLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsUUFBUTtBQUFBLElBQ2xCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFDbkMsVUFBTSxLQUFLLElBQUksTUFBTSxRQUFRO0FBRzdCLFNBQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTTtBQUMvQyxZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxTQUFTO0FBQUEsTUFDYixJQUFJLFFBQXFCO0FBQ3ZCLGVBQU8sU0FBUyxZQUFZO0FBQUEsTUFDOUI7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsaUJBQVMsSUFBSSxPQUFPO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFFBQWM7QUFDWixpQkFBUyxVQUFVLElBQUk7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsU0FBZTtBQUNiLGlCQUFTLFVBQVUsS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxZQUFrQjtBQUNoQixpQkFBUyxVQUFVO0FBQUEsTUFDckI7QUFBQSxNQUNBLGNBQW9CO0FBQ2xCLGlCQUFTLFlBQVk7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsU0FBUyxJQUFtQjtBQUMxQixpQkFBUyxTQUFTLEVBQUU7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsY0FBYyxJQUFrQjtBQUM5QixpQkFBUyxjQUFjLEVBQUU7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsYUFBYSxLQUFtQjtBQUM5QixpQkFBUyxhQUFhLEdBQUc7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsWUFBcUI7QUFDbkIsZUFBTyxTQUFTLFVBQVU7QUFBQSxNQUM1QjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFFZCxhQUFTLGlCQUFpQixDQUFDLFNBQVM7QUFDbEMsU0FBRyxLQUFLLElBQUk7QUFBQSxJQUNkLENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
